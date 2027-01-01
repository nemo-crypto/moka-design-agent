"""生成可独立分发的 HTML 和打印版。"""
import base64
from collections import Counter
from review import verdict_for, group_key, valid_images, evidence
import re
from html import escape
from io import BytesIO
from pathlib import Path
import json
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright


def e(value):
    return escape(str(value))


def image(path,caption,box=None):
    if not path.exists():
        return f'<figure><figcaption>{caption}</figcaption><p>未取得此图</p></figure>'
    raw=path.read_bytes()
    if box:
        img=Image.open(path).convert('RGB')
        x,y,w,h=map(round,box)
        l,t=max(0,x-60),max(0,y-48)
        r,b=min(img.width,x+w+60),min(img.height,y+h+48)
        if l<r and t<b:
            img=img.crop((l,t,r,b))
            ImageDraw.Draw(img).rectangle((x-l-3,y-t-3,x+w-l+3,y+h-t+3),outline='#ce422b',width=1)
            buf=BytesIO()
            img.save(buf,'PNG')
            raw=buf.getvalue()
    src=base64.b64encode(raw).decode()
    return f'<figure><figcaption>{caption}</figcaption><button aria-label="放大{caption}"><img src="data:image/png;base64,{src}" alt="{caption}"></button></figure>'


def pair(folder,box=None):
    return '<div class="pair">'+image(folder/'design.png','设计稿',box)+image(folder/'actual.png','开发实现',box)+'</div>'


def measurements(text):
    rows=[]
    for part in text.strip('。').split('。'):
        match=re.fullmatch(r'(.+?)设计 (.+?)，实现 (.+?)（([+-].+?)）',part)
        if not match:
            return '<p class="finding">'+e(text)+'</p>'
        rows.append('<tr>'+''.join('<td>'+e(v)+'</td>' for v in match.groups())+'</tr>')
    return '<table class="measure"><thead><tr><th>属性</th><th>设计值</th><th>实现值</th><th>偏差</th></tr></thead><tbody>'+''.join(rows)+'</tbody></table>'


def distribution(data):
    issues=[i for c in data['cases'] for i in c.get('issues',[])]
    counts=[
        ('级别',Counter(i.get('level') or '待定' for i in issues)),
        ('组件或定位',Counter(i.get('component') or i.get('selector') or '待定位' for i in issues)),
        ('复验',Counter(r['result'] for r in data.get('retest',[])))
    ]
    rows=[]
    for label,values in counts:
        if not values: continue
        detail='　'.join(f'{e(name)} × {count}' for name,count in values.most_common())
        rows.append(f'<dt>{label}</dt><dd>{detail}</dd>')
    return '<details><summary>按命中次数统计</summary><dl>'+''.join(rows)+'</dl></details>' if rows else ''


def render(output,pdf):
    data=json.loads((output/'audit.json').read_text())
    cases=data['cases']
    for n,case in enumerate(cases,1):
        folder=output/str(n)
        if case.get('blocked'):
            trustworthy=case.get('evidenceHashes')==evidence(folder)
        else:
            trustworthy=valid_images(folder,case)
        if not trustworthy:
            case['blocked']='证据缺失或不一致，已隐藏图片，请重新采集'
            case['hideEvidence']=True
    blocked=sum(bool(c.get('blocked')) for c in cases)
    pending=sum(issue.get('status','待复核')=='待复核' for c in cases for issue in c.get('issues',[]))
    warnings=sum(bool(c.get('themeWarning')) for c in cases)
    extra=sum(c.get('extra',0) for c in cases)
    verdict=data.get('verdict','待设计复核')
    if blocked or pending or warnings or extra:
        verdict='待复核 · '+'，'.join(f'{name} {value} {unit}' for name,value,unit in [
            ('未完成',blocked,'场景'),('主题存疑',warnings,'场景'),('待核对',pending,'项'),('未展开',extra,'区域')] if value)
    verdict=verdict_for(data,output,verdict)
    history=''.join(f'<tr><td>{e(r["case"])}</td><td>{e(r["title"])}</td><td>{e(r["result"])}</td></tr>' for r in data.get('retest',[]))
    if history: history='<h3>复验记录</h3><table>'+history+'</table>'
    grouped={}
    lead=''
    lead_values=''
    rows=[]
    pages=[]
    for n,c in enumerate(cases,1):
        folder=output/str(n)
        size=' × '.join(map(str,c['size']))
        mode='整页' if c.get('fullPage') else '滚动 '+str(c['scrollY'])+'px' if c.get('scrollY') else '首屏'
        label={'desktop':'桌面','ipad':'iPad','h5':'H5'}.get(c['id'].split('-')[0])
        theme={'light':'浅色','dark':'深色'}.get(c['theme'],c['theme'])
        title=e(label+' · '+theme if label and c['id'].endswith('-'+c['theme']) else c['id'])
        issues=c.get('issues',[])
        status=c.get('blocked') or ('存在差异' if issues or c.get('pixels') else '阈值内无像素差异')
        links=' '.join(f'<a href="#UI-{n:02}-{j:02}">UI-{n:02}-{j:02}</a>' for j in range(1,len(issues)+1))
        if c.get('maskRatio'):
            status+=f" · 遮盖 {c['maskRatio']:.2%}"
        if c.get('overflowX'):
            status+=' · 页面横溢 '+str(c['overflowX'])+'px'
        if c.get('themeWarning'):
            status+=' · '+c['themeWarning']
        rows.append(f'<tr><td><a href="#v{n}">{title}</a></td><td>{size} · {e(mode)}</td><td>{e(status)}</td><td>{links or "—"}</td></tr>')
        meta='DPR '+str(c.get('dpr',1))+' · '+' · '.join([c.get('locale','zh-CN'),c['theme'],c.get('source','未登记设计版本'),c.get('state','默认态')])
        if c.get('captureSize'):
            meta+=f" · 截图高 {c['captureSize'][1]}px / 页面高 {c.get('pageHeight','—')}px"
        if c.get('overflowX'):
            meta+=f" · 横向溢出 {c['overflowX']}px"
        if c.get('boardRoot') and not c.get('hideEvidence'):
            meta+=' · '+c.get('boardStatus','未采集节点')
        def pictures(box=None):
            return '' if c.get('hideEvidence') else pair(folder,box)
        pages.append(f'<section id="v{n}"><div class="mast"><a href="#top">Moka / 界面走查</a><span>{n:02}　/　{len(cases):02}</span></div><h2>{title} <em>{size} · {e(mode)}</em></h2><p class="meta">{e(meta)}　{e(status)}</p>'+pictures())
        if c.get('node','').startswith('https://www.figma.com/'):
            pages.append(f'<a href="{e(c["node"])}" rel="noreferrer">打开 Figma 节点 ↗</a>')
        if not c.get('hideEvidence') and (folder/'diff.png').exists():
            notes=[]
            if c.get('extra'):
                notes.append(f'尚有 {c["extra"]} 个区域待核对')
            if c.get('mask'):
                notes.append(f'已排除 {len(c.get("maskedBoxes",c["mask"]))} 处遮盖区域')
            if notes:
                pages.append('<p>'+e(' · '.join(notes))+'</p>')
            pages.append(f'<details><summary>查看差异分布 · {c["pixels"]:,} 个变化像素</summary>'+image(folder/'diff.png','红色为超阈值变化')+'</details>')
        pages.append('</section>')
        for j,issue in enumerate(issues,1):
            code=f'UI-{n:02}-{j:02}'
            box=issue['box']
            group=group_key(issue,code)
            grouped.setdefault(group,[]).append(code)
            if not lead and issue.get('status')=='已确认' and not c.get('blocked'):
                lead_values=measurements(issue['detail'])
                lead=f'<div class="lead"><h3><a href="#{code}">{e(issue["title"])}</a></h3>'+pair(folder,box)+'</div>'
            pos=' / '.join(str(round(v)) for v in box)
            track=' · '.join(e(issue[k]) for k in ('owner','ticket','version') if issue.get(k))
            pages.append(f"""<article id="{code}">
            <div class="line"><span>{code}　{e(issue.get('level','待定'))} · {e(issue.get('status','待复核'))}</span>
            <code>{e(issue.get('selector',''))}　x / y / w / h　{pos} px</code></div>
            <h3>{e(issue['title'])}</h3><small>{track}</small>{pictures(box)}{measurements(issue['detail'])}
            <dl><dt>修改建议</dt><dd>{e(issue['fix'])}</dd>
            <dt>复验要点</dt><dd>{e(issue.get('retest','相同视口、主题和数据下复拍，检查相邻组件及窄屏。'))}</dd></dl>
            <footer><a href="#v{n}">查看全景 ↑</a>　<a href="#top">返回总览 ↑</a></footer></article>""")
    summary=[]
    for (name,_,level,state,_),codes in grouped.items():
        summary.append(f'<li><a href="#{codes[0]}">{e(name)}</a><span>{e(level or "待定")} · {e(state or "待复核")} · {len(codes)} 处</span></li>')
    if len(summary)==1 and lead:
        lead=lead.replace('</h3>',f'</h3><p>{e(next(iter(grouped))[-1] or "")}</p>')
        if lead_values.startswith('<table'):
            lead+=lead_values
        summary=[]
    listing='<ul>'+''.join(summary)+'</ul>' if summary else ''
    date=data['created'][:16].replace('T',' ')
    css=(Path(__file__).with_name('report.css')).read_text()
    doc=f"""<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Moka · UI 走查报告</title><style>{css}</style><main id="top">
    <header><div class="mast"><b>Moka Design</b><time>{e(date)}</time></div>
    <h1>{e(data.get('title','界面走查报告'))}</h1>
    <p class="route">{e(data['route'])}</p>
    <div class="verdict">{e(verdict)}</div></header>
    {lead}{listing}{distribution(data)}{history}
    <section class="index"><h3>验收范围 <em>已比对 {len(cases)-blocked} / {len(cases)} 个场景</em></h3>
    <table><thead><tr><th>场景</th><th>视口</th><th>结果</th><th>问题编号</th></tr></thead><tbody>{''.join(rows)}</tbody></table>
    <p class="meta">{e(data['browser'])}　色差阈值 {data['threshold']} / 255</p></section>
    {''.join(pages)}</main><dialog><button>关闭 ×</button><img alt="原尺寸证据"></dialog>
    <script>{(Path(__file__).resolve().parents[3]/"design-system/select.js").read_text()}</script><script>{Path(__file__).with_name("tools.js").read_text()}</script><script>const modal=document.querySelector('dialog');document.querySelectorAll('figure button').forEach(b=>b.onclick=()=>{{modal.querySelector('img').src=b.firstChild.src;modal.showModal()}});modal.querySelector('button').onclick=()=>modal.close()</script></html>"""
    target=output/'report.html'
    target.write_text(doc)
    if pdf:
        with sync_playwright() as w:
            b=w.chromium.launch(channel='chrome')
            p=b.new_page()
            p.goto(target.resolve().as_uri())
            p.evaluate("Promise.all([...document.images].filter(i=>i.src).map(i=>i.decode()))")
            p.pdf(path=str(output/'report.pdf'),format='A4',print_background=True)
            b.close()
