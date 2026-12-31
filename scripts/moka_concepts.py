"""Generate ten editable logo studies and a single comparison sheet."""
from moka_brand import M, OKA, SWASH, BASE
from playwright.sync_api import sync_playwright
W='#F5F5FA'
V='#BE9DFF'
D=BASE/'studies'/'violet-10'
D.mkdir(exist_ok=True)
logos=[]
def path(d,c=W):
    return f'<path fill="{c}" fill-rule="evenodd" d="{d}"/>'
def line(d,n,c=W):
    return f'<path fill="none" stroke="{c}" stroke-width="{n}" stroke-linejoin="round" stroke-linecap="round" d="{d}"/>'
def g(t,b):
    return f'<g transform="{t}">{b}</g>'
def star(x,y,r,c=V):
    return g(f'translate({x} {y}) scale({r/30})',path('M0-30Q3-4 30 0Q3 4 0 30Q-4 4-30 0Q-4-4 0-30Z',c))
def add(name,box,b,w=310):
    logos.append((name,w,f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}" role="img" aria-label="Moka">{b}</svg>'))
O,K,A=OKA.partition('M210')[0],'M210'+OKA.split('M210')[1].split('M338')[0],'M338'+OKA.split('M338')[1]
# 01
tail=M.replace('L122 100H95','L121 90C126 137 268 130 372 107C320 136 119 175 98 115L95 100')
add('彗尾','-4 -10 425 163',path(tail+OKA)+star(391,102,27)+star(406,71,10),335)
# 02
left='M0 100V0H29L54 65 79 0H108V100H86V35L61 100H47L22 35V100Z'
add('蝶翼','-4 -8 358 118',path(left)+g('translate(-12 0)',path(O))+path('M199 0H222V100H199Z')+path('M225 61Q235 22 262 20C285 22 265 55 225 61ZM225 65Q248 112 268 97C283 85 255 64 225 65Z',V)+g('translate(-11 0)',path(A)))
# 03
add('一笔连写','-4 -6 378 122',line('M10 93V51A26 26 0 0 1 62 51V93M62 51A26 26 0 0 1 114 51V60C114 107 188 110 188 60A23 23 0 1 0 142 60C142 99 217 108 217 54V8M217 49V93M218 67L265 25M238 50L272 93M359 94V29M359 59A33 33 0 1 1 293 59A33 33 0 1 1 359 59',16)+line('M10 13L25 7',9,V))
# 04
caps='M0 100V0H37L60 51 83 0H120V100H92V39L66 100H54L28 39V100ZM177 102C108 102 108 -2 177 -2C246 -2 246 102 177 102ZM177 79C208 79 208 21 177 21C146 21 146 79 177 79ZM234 0H263V42L298 0H334L292 46 333 100H296L272 66 263 76V100H234Z'
add('疾速','-48 -6 500 112',g('translate(15) skewX(-9)',path(caps)+path('M322 100L362 0H392L433 100H384L375 79H396L377 29L349 100Z',V)+path('M-52 18H-7V28ZM-39 39H-7V49ZM-26 60H-7V70Z',V)),353)
# 05
add('星核','-5 -5 374 114',path(M+K+A)+path('M165 24A39 39 0 1 0 165 102A39 39 0 1 0 165 24ZM165 33Q169 59 195 63Q169 67 165 93Q161 67 135 63Q161 59 165 33Z',V))
# 06
add('模块','-4 -5 490 110',path('M0 100V0H32L62 46L92 0H124V100H99V33L62 87L25 33V100ZM185 0H213Q242 0 242 29V71Q242 100 213 100H163Q134 100 134 71V29Q134 0 163 0ZM169 22Q159 22 159 32V68Q159 78 169 78H207Q217 78 217 68V32Q217 22 207 22ZM252 0H277V39H292L326 0H357L313 49L358 100H325L292 61H277V100H252ZM361 100L407 0H436L482 100H454L421 25L389 100Z')+path('M405 86L421 57L437 86Z',V),346)
# 07
add('星环','-5 -5 420 115',path(left)+g('translate(45 0)',path(K+A))+g('translate(180 62) rotate(-22)',path('M-41 0A41 41 0 0 1 41 0L41 1Q0 11-41 1ZM-40 9Q0 18 40 9A41 41 0 0 1-40 9Z',V)+line('M-48 -6C-101 12 95 16 48 -6',5)),329)
# 08
ribbon='M3 95L30 9Q33 1 41 1H60L44 53 84 6Q88 1 94 1H117L88 95H62L76 50 38 95Z'
add('折带','-4 -5 528 113',path(ribbon,V)+path('M100 95L120 30L136 95Z',V)+g('translate(162)',path(left)+g('translate(-13)',path(OKA))),365)
# 09
script='M7 100C14 72 44 3 60 5C73 8 45 68 44 88C68 49 98 1 109 8C121 16 64 136 126 92M174 60C178 31 147 41 135 70C118 116 168 105 175 68C177 50 146 57 166 69C211 93 251 -5 233 4C220 10 206 61 194 100M205 81Q252 29 257 48C261 62 228 78 218 76Q238 120 267 85M321 61C330 34 289 43 274 75C258 113 296 108 321 57C306 105 317 112 357 69'
add('手写签名','-7 -9 395 130',line(script,10)+line('M141 114Q232 100 349 111',5,V)+star(363,36,17),330)
# 10
add('切片','-5 -5 432 112',path('M0 100V0L50 50L100 0V100H73V56L50 80L27 56V100ZM159 0A50 50 0 1 0 159 100A50 50 0 1 0 159 0ZM159 27A23 23 0 1 0 159 73A23 23 0 1 0 159 27ZM218 0H245V100H218ZM250 50L301 0H265L250 15ZM250 55V100H302ZM308 100L364 0L420 100H388L364 54L340 100Z').replace('M250 50L301 0H265L250 15Z','M250 50L301 0H250Z')+path('M250 50L301 0H250Z',V)+path('M350 100L364 73L378 100Z',V),323)
html="""<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>Moka · 10 款字标对比</title><style>
*{box-sizing:border-box}body{margin:0;background:#101114;color:#f4f5fa;font:16px 'Helvetica Neue',sans-serif}main{width:1200px;padding:0 40px 36px;margin:auto}header,article{display:flex;align-items:center;justify-content:space-between}header{height:90px}header b{font-size:26px;letter-spacing:-1px}header small{font:14px Menlo;color:#be9dff}section{display:grid;grid-template-columns:1fr 1fr;gap:12px}article{height:208px;position:relative;background:#1b1c21;justify-content:center;border-radius:12px}a{color:#abb0bf;font-size:14px;text-decoration:none;position:absolute;bottom:16px;left:22px}i{font:14px Menlo;color:#be9dff;margin-right:10px}svg{display:block;max-height:132px;margin-bottom:16px}a:hover{color:white}</style><main><header><b>Moka　/　字标提案</b><small>VIOLET　　#BE9DFF　　01 — 10</small></header><section>"""
for i,(name,width,svg) in enumerate(logos,1):
 k=f'{i:02d}'
 (D/(k+'.svg')).write_text(svg)
 sized=svg.replace("<svg ",f'<svg width="{width}" ')
 html+=f'<article>{sized}<a href="{k}.svg" download><i>{k}</i>{name}</a></article>'
(D/'index.html').write_text(html+'</section></main></html>')
with sync_playwright() as pw:
 browser=pw.chromium.launch(channel='chrome')
 page=browser.new_page(viewport={'width':1200,'height':1100},device_scale_factor=3)
 page.goto((D/'index.html').as_uri())
 page.screenshot(path=str(D/'preview.png'),full_page=True,scale='css')
 page.screenshot(path=str(D/'comparison.png'),full_page=True)
 browser.close()
