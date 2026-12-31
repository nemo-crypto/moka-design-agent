"""使用原创轮廓生成 Moka 的数字品牌资产。运行 python3 scripts/moka_brand.py。"""
from pathlib import Path
import re, base64, io
from zipfile import ZipFile, ZIP_DEFLATED
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
BASE=ROOT/'brand'
INK='#151516'
PAPER='#F6F5F1'
VIOLET='#7040B8'
WHITE='#FFFFFF'
# 05 的字形与 07 的星环，按完整旋转包围盒留白。
def paths(number):
    return re.findall(r' d="([^"]+)"',(BASE/f'studies/violet-10/{number}.svg').read_text())

letters,_=paths('05')
_,KA,PLANET,RING=paths('07')
assert letters.endswith(KA)
M=letters[:-len(KA)]
BOX='-5 -5 412 132'
PERIOD=6000
STYLE="""<style>
@media (prefers-reduced-motion:no-preference){
.moka-orbit{transform-origin:0 0;animation:moka-orbit-turn 6s linear infinite}
}
@keyframes moka-orbit-turn{to{transform:rotate(360deg)}}
</style>"""

def word(color,accent=None,animated=False):
    label=monogram(color)+f'<path transform="translate(39 0)" fill="{color}" fill-rule="evenodd" d="{KA}"/>'
    planet=f'<path fill="{accent or color}" d="{PLANET}"/><path fill="none" stroke="{color}" stroke-width="5" stroke-linecap="round" d="{RING}"/>'
    if animated:
        planet=STYLE+'<g class="moka-orbit">'+planet+'</g>'
    return label+f'<g transform="translate(183 62) rotate(-22) scale(.96)">{planet}</g>'

def signature(fg,accent):
    return svg(412,132,word(fg,accent,True),BOX)

def monogram(color):
    return f'<path fill="{color}" d="{M}"/>'

def svg(w,h,body,box=None):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{box or f"0 0 {w} {h}"}" role="img" aria-label="Moka">{body}</svg>'

def tile(bg,fg,r=0):
    placement='translate(19 29)' if r else 'translate(26.32 35.12) scale(.88)'
    return svg(160,160,f'<rect width="160" height="160" rx="{r}" fill="{bg}"/><g transform="{placement}">{monogram(fg)}</g>')

def assets():
    for variant,fg in [('ink',INK),('reverse',WHITE),('violet',VIOLET),('black','#000000'),('white',WHITE)]:
        yield 'signature-'+variant,svg(412,132,word(fg,VIOLET if variant=='ink' else '#BE9DFF' if variant=='reverse' else fg),BOX)
        yield 'wordmark-'+variant,svg(412,132,word(fg),BOX)
        yield 'monogram-'+variant,svg(130,110,monogram(fg),'-4 -5 130 110')
    yield 'avatar-violet',tile(VIOLET,WHITE)
    yield 'avatar-ink',tile(INK,PAPER)
    yield 'favicon',tile(VIOLET,WHITE,35)
    yield 'app-icon',tile(INK,WHITE)
    yield 'watermark',svg(412,132,'<g opacity=".64">'+word(WHITE)+'</g>',BOX)
    for variant,bg,fg in [('light',PAPER,INK),('dark',INK,WHITE),('violet',VIOLET,WHITE)]:
        yield 'cover-'+variant,svg(1200,630,f'<rect width="1200" height="630" fill="{bg}"/><g transform="translate(178 188) scale(2.1)">{word(fg,VIOLET if variant=="light" else "#BE9DFF" if variant=="dark" else WHITE)}</g>')
if __name__=='__main__':
    for key,body in assets():
        (BASE/(key+'.svg')).write_text(body+'\n')
    for mode,fg,accent in [('light',INK,VIOLET),('dark',WHITE,'#BE9DFF')]:
        (BASE/f'motion-{mode}.svg').write_text(signature(fg,accent))
    # 离线工作台使用内联 SVG，打包时同步更新导航和 favicon。
    icon=base64.b64encode((BASE/'favicon.svg').read_bytes()).decode()
    mark=signature('currentColor','var(--key, var(--accent, #BE9DFF))')
    mark=mark.replace('<svg ', '<svg class="moka-signature" style="color:inherit;width:104px;height:auto;flex:none" ').replace('width="412" height="132"','width="104" height="34"')
    for src in ('design-system/icon-library','design-system/font-library','design-system/index','motion-studio/index','motion-studio/interactions','motion-studio/growth'):
        target=ROOT/(src+'.html')
        text,count=re.subn('<svg class="moka-signature".*?</svg>',lambda _:mark,target.read_text(),count=1,flags=re.S)
        assert count,src
        target.write_text(re.sub(r'data:image/svg\+xml;base64,[^"]+','data:image/svg+xml;base64,'+icon,text,count=1))
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome')
        page=browser.new_page(viewport={'width':560,'height':216},reduced_motion='no-preference')
        page.set_content('<style>body{background:#1b1c21;margin:0;height:100vh;display:grid;place-items:center}svg{width:360px;height:auto}</style>'+signature('#f4f5fa','#BE9DFF'))
        frames=[]
        for t in range(0,PERIOD,40):
            page.evaluate('t=>{const a=document.getAnimations()[0];a.pause();a.currentTime=t}',t)
            frames.append(Image.open(io.BytesIO(page.screenshot())).convert('RGB'))
        assert frames[0].tobytes()!=frames[len(frames)//4].tobytes()
        frames[0].save(BASE/'Moka.gif',save_all=True,append_images=frames[1:],duration=40,loop=0)
        page.emulate_media(reduced_motion='reduce')
        for key,body in assets():
            w,h=map(int,re.search('width="(\\d+)" height="(\\d+)"',body).groups())
            width=1200 if key.startswith('cover') else 512 if key=='favicon' else 1024 if w<200 else 2048
            height=round(width*h/w)
            data=page.evaluate("""async ([svg,w,h])=>{
                const img=new Image()
                img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
                await img.decode()
                const canvas=document.createElement('canvas')
                canvas.width=w
                canvas.height=h
                canvas.getContext('2d').drawImage(img,0,0,w,h)
                return canvas.toDataURL().split(',')[1]
            }""",[body,width,height])
            path=BASE/(key+'.png')
            path.write_bytes(base64.b64decode(data))
            if key.startswith(('monogram','signature','wordmark','watermark')):
                with Image.open(path) as image:
                    left,top,right,bottom=image.getbbox()
                    assert min(left,top,width-right,height-bottom)>0,key
        with Image.open(BASE/'favicon.png') as icon:
            icon.save(BASE/'favicon.ico',sizes=[(16,16),(32,32),(48,48)])
            for size in (16,32,48,192):
                icon.resize((size,size),Image.Resampling.LANCZOS).save(BASE/f'favicon-{size}.png')
        with Image.open(BASE/'app-icon.png') as icon:
            icon.resize((180,180),Image.Resampling.LANCZOS).save(BASE/'apple-touch-icon.png')
        page.set_viewport_size(dict(width=1200,height=1150))
        page.goto((BASE/'index.html').as_uri())
        page.locator('section').screenshot(path=str(BASE/'identity.png'))
        page.add_style_tag(content='@media print{nav,#files,#list,#listLink,footer{display:none}body{print-color-adjust:exact;-webkit-print-color-adjust:exact}main{padding:0}h2{margin:22px 0 8px}}')
        page.pdf(path=str(BASE/'guide.pdf'),format='A4',margin=dict.fromkeys(['top','right','bottom','left'],'12mm'),print_background=True)
        page.set_viewport_size(dict(width=1440,height=900))
        page.goto((BASE/'home.html').as_uri())
        for mode in ['light','dark']:
            page.evaluate("Promise.all(Array.from(document.images,i=>i.decode()))")
            page.screenshot(path=str(BASE/f'homepage-{mode}.png'))
            page.click('button')
        browser.close()
    with ZipFile(ROOT/'Moka-Brand.zip','w',ZIP_DEFLATED) as z:
        for f in sorted(BASE.rglob('*')):
            if f.is_file() and not f.name.startswith('.'):
                z.write(f,'Moka-Brand/'+str(f.relative_to(BASE)))
