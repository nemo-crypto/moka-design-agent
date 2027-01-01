"""离线管理基准，从指定页面采集证据。"""
import argparse
import math
from io import BytesIO
import hashlib
import json
import re
from datetime import datetime
from pathlib import Path
from urllib.parse import urlsplit

from PIL import Image, ImageChops, ImageDraw
from playwright.sync_api import sync_playwright, Error

from report import render
from review import digest, identify, retest, evidence

ROOT = Path(__file__).resolve().parents[3]
SETTINGS=json.loads((ROOT/'moka.json').read_text())
SIZES=SETTINGS['screens']
DEFAULTS=[dict(id=f'{name}-{theme}',size=size,theme=theme)
          for name,size in SIZES.items() for theme in SETTINGS['themes']]


def route(url):
    u=urlsplit(url)
    if u.scheme not in ('http','https') or not u.hostname or u.username or u.password:
        raise ValueError('请使用不含凭据的 HTTP(S) 页面地址')
    path=u.scheme+'://'+u.netloc.lower()+(u.path or '/')
    if u.query or u.fragment:
        path+='@'+digest([u.query,u.fragment])
    return path


def regions(masks):
    boxes=[]
    for locator in masks:
        matches=locator.all()
        if not matches:
            raise ValueError('遮盖目标缺失')
        for loc in matches:
            rect=loc.bounding_box()
            if not rect or not loc.is_visible():
                raise ValueError('遮盖目标不可见')
            x,y,w,h=[rect[k] for k in ('x','y','width','height')]
            boxes.append((math.floor(x),math.floor(y),math.ceil(x+w)-1,math.ceil(y+h)-1))
    return boxes


def redact(img,boxes):
    # 在落盘前清除元数据并统一两侧遮盖范围。
    img=img.convert('RGB')
    img.info.clear()
    for box in boxes:
        ImageDraw.Draw(img).rectangle(box,fill='#888888')
    return img


def combined_masks(case, size):
    boxes = list(case.get('maskedBoxes', []))
    for rect in case.get('designMasks', []):
        if not isinstance(rect, (list, tuple)) or len(rect)!=4 or any(type(n)!=int for n in rect):
            raise ValueError('遮盖框需要四个整数')
        x,y,w,h=rect
        if min(x,y)<0 or min(w,h)<=0 or x+w>size[0] or y+h>size[1]:
            raise ValueError('遮盖框超出截图')
        boxes.append((x,y,x+w-1,y+h-1))
    return boxes


def capture_board(page, case, url, target):
    """仅在显式启用的无掩码场景保存标记节点，不影响截图对比。"""
    if case.get('mask') or case.get('designMasks'):
        return '已配置遮盖，跳过节点导出'
    try:
        root = page.locator(case['boardRoot'])
        if root.count() != 1 or not root.is_visible():
            return '节点根元素缺失、重复或不可见'
        script = (ROOT / 'scripts/capture-layout.js').read_text()
        board = root.evaluate('(el) => {' + script + '\nreturn captureLayout(el)}')
        if route(page.url) != route(url):
            return '采集时路由改变，跳过节点导出'
        payload = json.dumps(board, ensure_ascii=False, allow_nan=False).encode()
        if len(payload) > 2_000_000:
            return '节点数据超过 2 MB，请缩小采集范围'
        target.write_bytes(payload)
        return f"board.json · {len(board['nodes'])} 个标记节点"
    except (Error, OSError, ValueError):
        return '未导出节点，请检查选择器、标记和输出目录'


def take(page, case, url, target):
    response=page.goto(url, wait_until='domcontentloaded',timeout=25000)
    if not response or response.status>=400 or route(page.url)!=route(url):
        return '页面错误或跳转到了其他路由，请核对登录与访问权限'
    if case.get('ready'):
        page.locator(case['ready']).wait_for(state='visible')
    for step in case.get('steps',[]):
        loc=page.locator(step['selector'])
        op=step['action']
        if op=='hover': loc.hover()
        elif op=='focus': loc.focus()
        elif op=='visible': loc.wait_for(state='visible')
        elif op=='expand' and loc.evaluate("e=>e.matches('summary')&&e.parentElement.tagName==='DETAILS'"):
            if not loc.evaluate('e=>e.parentElement.open'): loc.click()
        else: return '不支持的交互，请使用只读演示状态'
    full=case.get('fullPage',False)
    offset=case.get('scrollY',0)
    if (full and offset) or not isinstance(offset,int) or offset<0:
        return '整页与滚动位置配置冲突或无效'
    page.evaluate('document.fonts.ready')
    if offset:
        page.evaluate("y=>window.scrollTo({top:y,behavior:'instant'})",offset)
    page.wait_for_timeout(case.get('wait',450))
    if route(page.url)!=route(url):
        return '等待期间页面跳转，停止采集'
    if case.get('themeSelector'):
        marker=page.locator(case['themeSelector'])
        if marker.count()!=1 or not marker.is_visible():
            return '主题标记缺失、隐藏或重复，停止采集'
    if case.get('lang') and page.locator('html').get_attribute('lang')!=case['lang']:
        return '文档语言不符'
    if case.get('identity'):
        identity=page.locator(case['identity'])
        if identity.count()!=1 or not identity.is_visible():
            return '页面身份标记缺失、隐藏或重复，停止采集'
    masks=[page.locator(s) for s in case.get('mask',[])]
    if page.evaluate('window.scrollY')!=offset:
        return '实际滚动位置与目标不符'
    case['pageHeight']=page.evaluate('document.documentElement.scrollHeight')
    case['overflowX']=page.evaluate('Math.max(0,document.documentElement.scrollWidth-innerWidth)')
    if full and (case['pageHeight']>16000 or case['pageHeight']*(case['size'][0]+case['overflowX'])>32000000):
        return '页面过长，请拆分为多个滚动位置'
    try:
        boxes=regions(masks)
    except ValueError:
        return '遮盖区域未匹配或不可见，停止保存截图'
    def shot():
        return page.screenshot(full_page=full,animations='disabled',caret='hide',mask=masks,mask_color='#888888',scale='css')
    first=shot()
    page.wait_for_timeout(300)
    second=shot()
    if route(page.url)!=route(url):
        return '截图期间路由发生变化'
    if page.evaluate('window.scrollY')!=offset or regions(masks)!=boxes:
        return '滚动或遮盖区域变化，停止保存截图'
    if first!=second:
        return '连续截图有变化，请先固定动态数据或核对加载状态'
    case['maskedBoxes']=boxes
    raw=Image.open(BytesIO(second))
    areas=combined_masks(case,raw.size)
    covered=Image.new('L',raw.size)
    draw=ImageDraw.Draw(covered)
    for area in areas:
        draw.rectangle(area,fill=255)
    ratio=covered.histogram()[255]/(raw.width*raw.height)
    case['maskRatio']=round(ratio,6)
    limit=case.get('maxMaskRatio',0.5)
    if not isinstance(limit,(float,int)) or not 0<=limit<1 or ratio>limit:
        return '遮盖面积超出允许范围或阈值无效，请重新核对遮盖框'
    img=redact(raw,areas)
    case['captureSize']=img.size
    img.save(target)
    if case.get('boardRoot'):
        case['boardStatus']=capture_board(page,case,url,target.with_name('board.json'))
    return ''


def compare(folder, case, page, threshold, source):
    with Image.open(source) as original:
        if original.format!='PNG':
            raise ValueError('请提供 PNG 画板')
        ref=original.convert('RGBA')
    actual=Image.open(folder/'actual.png').convert('RGB')
    if ref.size!=actual.size or ref.width!=case['size'][0] or (not case.get('fullPage') and ref.height!=case['size'][1]):
        return f'尺寸不一致，设计 {ref.size}，实现 {actual.size}，未缩放比较'
    if ref.getchannel('A').getextrema()[0]<255:
        return '设计稿含透明背景，请导出完整不透明画板'
    boxes=combined_masks(case,ref.size)
    if case.get('designMasks'):
        actual=redact(actual,boxes)
        actual.save(folder/'actual.png')
    ref=redact(ref,boxes)
    ref.save(folder/'design.png')
    r,g,b=ImageChops.difference(ref,actual).split()
    mask=ImageChops.lighter(ImageChops.lighter(r,g),b).point(lambda v:255 if v>threshold else 0)
    heat=actual.convert('L').convert('RGB')
    heat.paste('#ee2656',(0,0,*actual.size),mask)
    heat.save(folder/'diff.png')
    case['pixels']=mask.histogram()[255]
    case['issues']=[]
    # 先核对设计中有明确尺寸或样式的区域，再聚合剩余像素差。
    for rule in case.get('checks',[]):
        loc=page.locator(rule['selector'])
        if loc.count()!=1 or not loc.is_visible():
            case['issues'].append(dict(component=rule.get('component'),ruleId=rule.get('id'),level=rule.get('level','待定'),selector=rule['selector'],title=rule['name'],box=rule['box'],detail='目标不可见或定位不唯一，请检查选择器和页面状态。',fix='核对渲染条件和标注对应节点。'))
            continue
        values=loc.evaluate("""e=>{const {x,y,width,height}=e.getBoundingClientRect(),s=getComputedStyle(e);
        return {x,y,width,height,fontSize:s.fontSize,lineHeight:s.lineHeight,fontWeight:s.fontWeight,
        color:s.color,backgroundColor:s.backgroundColor,borderRadius:s.borderRadius,gap:s.gap,padding:s.padding,margin:s.margin,
        fontFamily:s.fontFamily,letterSpacing:s.letterSpacing,textAlign:s.textAlign,objectFit:s.objectFit,
        opacity:s.opacity,borderColor:s.borderColor,boxShadow:s.boxShadow,display:s.display,
        rowGap:s.rowGap,columnGap:s.columnGap,justifyContent:s.justifyContent,alignItems:s.alignItems,
        clipped:e.scrollWidth>e.clientWidth+1 && ['hidden','clip'].includes(s.overflowX),
        imageLoaded:e.tagName==='IMG'?e.complete&&e.naturalWidth>0:null}}""")
        deviations=[]
        for k,v in rule['expect'].items():
            a=values[k]
            delta=''
            if type(a) in (int,float):
                delta=f'（{a-v:+g}px）'
                if abs(a-v)<=rule.get('tolerance',1): continue
                a,v=f'{a:.1f}px',f'{v}px'
            elif k in ('fontSize','lineHeight','gap','borderRadius') and all(re.fullmatch(r'[0-9.]+px',str(z)) for z in (v,a)):
                diff=float(a[:-2])-float(v[:-2])
                if abs(diff)<=rule.get('styleTolerance',rule.get('tolerance',1)): continue
                delta=f'（{diff:+g}px）'
            label={'x':'横坐标','y':'纵坐标','width':'宽度','height':'高度','fontSize':'字号','lineHeight':'行高','gap':'间距','borderRadius':'圆角'}.get(k,k)
            if a!=v: deviations.append(f'{label}设计 {v}，实现 {a}{delta}')
        if deviations:
            x,y,w,h=rule['box']
            x1,y1=min(x,values['x']),min(y,values['y'])
            x2,y2=max(x+w,values['x']+values['width']),max(y+h,values['y']+values['height'])
            case['issues'].append(dict(component=rule.get('component'),ruleId=rule.get('id'),title=rule['name'],selector=rule['selector'],box=[x1,y1,x2-x1,y2-y1],
                 detail='。'.join(deviations),fix=rule.get('fix','按设计值核对组件属性和父容器约束。'),level=rule.get('level','待定')))
            ImageDraw.Draw(mask).rectangle((x1,y1,x2,y2),fill=0)
    # 用相邻网格归并差异，避免每个字形都生成一张卡片。
    tiles=set()
    size=32
    for y in range(0,ref.height,size):
        for x in range(0,ref.width,size):
            if mask.crop((x,y,x+size,y+size)).getbbox(): tiles.add((x,y))
    groups=[]
    while tiles:
        group=[tiles.pop()]
        for x,y in group:
            for point in [(x-size,y),(x+size,y),(x,y-size),(x,y+size)]:
                if point in tiles:
                    tiles.remove(point)
                    group.append(point)
        xs,ys=zip(*group)
        left,top=min(xs),min(ys)
        part=mask.crop((left,top,max(xs)+size,max(ys)+size))
        l,t,r,b=part.getbbox()
        groups.append((part.histogram()[255],[left+l,top+t,r-l,b-t]))
    case['extra']=0
    for count,box in sorted(groups,reverse=True):
        x,y,w,h=box
        tag='长页' if y+h/2>=case['size'][1] else page.evaluate("""([x,y])=>{const e=document.elementFromPoint(x,y);return e?.tagName.toLowerCase()||'页面'}""",[x+w/2,y+h/2])
        case['issues'].append(dict(title=f'{tag} 附近的视觉差异',box=box,
           detail=f'此区域有 {count} 个变化像素，尚未确认原因。',fix='对照双图核查位置、内容、字体和颜色，排除数据和渲染差异。'))
    return ''


def flag_theme_duplicates(cases,output):
    seen={}
    for i,case in enumerate(cases,1):
        case.pop('themeWarning',None)
    for i,case in enumerate(cases,1):
        img=output/str(i)/'actual.png'
        if not img.exists():
            continue
        key=(tuple(case['size']),case.get('locale'),case.get('lang'),case.get('state'),
             case.get('touch'),case.get('dpr'),
             case.get('scrollY',0),case.get('fullPage',False),hashlib.sha256(img.read_bytes()).digest())
        for other in seen.setdefault(key,[]):
            if other['theme']!=case['theme']:
                other['themeWarning']=case['themeWarning']='明暗截图相同，请核对页面主题开关'
        seen[key].append(case)


def preflight(cases):
    for case in cases:
        if 'boardRoot' in case and (not isinstance(case['boardRoot'],str) or not case['boardRoot'].strip()):
            raise ValueError('boardRoot 需要非空选择器')
        seen={}
        for n,rule in enumerate(case.get('checks',[]),1):
            label=f"{case['id']} 规则 {n}"
            if not all(isinstance(rule.get(k),str) and rule[k].strip() for k in ('selector','name')):
                raise ValueError(label+' 缺少定位或名称')
            anchor=rule.get('id') or (rule['selector'],rule['name'])
            if 'id' in rule and (not isinstance(rule['id'],str) or not rule['id'].strip()):
                raise ValueError(label+' ID 需要非空字符串')
            if anchor in seen:
                raise ValueError(label+f' 与规则 {seen[anchor]} 冲突，请设置不同的字符串 ID')
            seen[anchor]=n
            box=rule.get('box')
            if not isinstance(box,list) or len(box)!=4 or any(type(x) not in (int,float) for x in box) or min(box[2:])<=0:
                raise ValueError(label+' 标注框无效')
            if not isinstance(rule.get('expect'),dict):
                raise ValueError(label+' 需要 expect 对象')


def audit(args):
    key=route(args.url)
    slug=hashlib.sha256(key.encode()).hexdigest()[:16]
    home=args.base/slug
    manifest=home/'page.json'
    if args.init:
        home.mkdir(exist_ok=True,parents=True)
        with manifest.open('x') as f:
            json.dump(dict(route=key,cases=DEFAULTS),f,ensure_ascii=False,indent=2)
        print(manifest)
        return
    config=json.loads(manifest.read_text()) if manifest.exists() else dict(route=key,cases=DEFAULTS)
    if config['route']!=key: raise ValueError('基准路由不符')
    keys=[c['id'] for c in config['cases']]
    if not keys or len(set(keys))!=len(keys) or any(not re.fullmatch(r'[a-zA-Z0-9_-]+',k) for k in keys):
        raise ValueError('场景 ID 必须唯一且仅使用字母、数字、下划线及短横线')
    preflight(config['cases'])
    output=args.out/slug/datetime.now().strftime('%Y%m%d-%H%M%S-%f')
    output.mkdir(parents=True)
    print(output)
    data=dict(route=key,threshold=args.threshold,created=datetime.now().astimezone().isoformat(timespec='seconds'),cases=config['cases'])
    with sync_playwright() as w:
        browser=w.chromium.launch(channel='chrome') if args.browser=='chrome' else getattr(w,args.browser).launch()
        data['engine']=args.browser
        data['browser']=args.browser+' '+browser.version
        for i,case in enumerate(data['cases']):
            for field in ('boardStatus','maskRatio','baseline','evidenceHashes','blocked','pixels','extra','issues','maskedBoxes','pageHeight','overflowX','captureSize'):
                case.pop(field,None)
            folder=output/str(i+1)
            folder.mkdir()
            inputs=dict(case)
            width,height=case['size']
            case['dpr']=args.dpr or case.get('dpr',1)
            if case['dpr'] not in (1,2,3): raise ValueError('DPR 仅支持 1、2、3')
            case.setdefault('locale',SETTINGS['locale'])
            case.setdefault('touch',width<=1024)
            page=browser.new_page(viewport=dict(width=width,height=height),device_scale_factor=case['dpr'],
                color_scheme=case['theme'],locale=case['locale'],has_touch=case['touch'])
            page.set_default_timeout(6000)
            try:
                reason=take(page,case,args.url,folder/'actual.png')
                image=home/(case['id']+'.png')
                if not image.exists():
                    reason=reason or '缺少设计基准，仅采集实现截图'
                elif not reason:
                    case['baseline']=digest([inputs,case['dpr'],hashlib.sha256(image.read_bytes()).hexdigest()])
                    reason=compare(folder,case,page,args.threshold,image)
                case['blocked']=reason
            except (Error,OSError,ValueError,KeyError) as exc:
                case['blocked']=f'未完成采集或比对（{type(exc).__name__}），核对页面、设计图和规则'
            finally:
                page.context.close()
                case['evidenceHashes']=evidence(folder)
        browser.close()
    flag_theme_duplicates(data['cases'],output)
    identify(data)
    if args.previous: retest(data,json.loads(args.previous.read_text()))
    (output/'audit.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
    render(output,args.pdf)


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('url',nargs='?')
    p.add_argument('--base',type=Path,default=ROOT/'artifacts/designs')
    p.add_argument('--out',type=Path,default=ROOT/'artifacts/audits')
    p.add_argument('--browser',choices=['chrome','chromium','firefox','webkit'],default='chrome')
    p.add_argument('--previous',type=Path)
    p.add_argument('--dpr',type=int,choices=[1,2,3])
    p.add_argument('--threshold',type=int,default=SETTINGS['threshold'])
    p.add_argument('--init',action='store_true')
    p.add_argument('--pdf',action='store_true')
    p.add_argument('--render',type=Path)
    args=p.parse_args()
    if args.render: render(args.render,args.pdf)
    elif not args.url or not 0<=args.threshold<255: p.error('需要 URL 和 0–254 色差阈值')
    else: audit(args)
