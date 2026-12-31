from inspect_page import inspect, sync_playwright,ROOT
import subprocess,sys
with sync_playwright() as w:
    browser=w.chromium.launch(channel='chrome')
    p=browser.new_page()
    p.set_content('<html lang="zh"><title>示例</title><button></button><div style="width:10px;overflow:hidden;white-space:nowrap">long text</div></html>')
    p.evaluate('''document.body.insertAdjacentHTML('beforeend','<div style="height:3px;overflow:hidden">line<br>line</div>')''')
    result=inspect(p)
    assert result['vertical']
    assert result['clipping'] and result['untitled']
    assert any(i['id']=='button-name' for i in result['accessibility']['violations'])
    p.set_content('<html lang="zh"><title>测试</title><main><div id="host"></div></main></html>')
    p.evaluate('''()=>{
        const root=document.getElementById('host').attachShadow({mode:'open'});
        root.innerHTML='<div style="width:80px;overflow:auto"><div style="width:240px">滚动</div></div><section></section>';
        root.querySelector('section').attachShadow({mode:'open'}).innerHTML=
          '<div style="width:80px;overflow:hidden"><div style="width:240px">截断</div></div><button></button>';
    }''')
    result=inspect(p)
    assert result['shadowRoots']==2 and not result['overflow']
    assert len(result['clipping'])==1 and result['untitled']
    assert len(result['localScroll'])==1 and result['localScroll'][0]['extra']==160
    for name in ('login','wallet'):
        p.goto((ROOT/'examples'/name/'index.html').as_uri())
        errors=inspect(p)['accessibility']['violations']
        assert not errors,(name,errors)
    browser.close()
script=ROOT/'skills/moka-color-system/scripts/contrast.py'
for color,expected in [('00000000',1),('000000ff',0)]:
    assert subprocess.run([sys.executable,str(script),color,'ffffff']).returncode==expected

from inspect_page import summarize_samples,stability
stats=summarize_samples([dict(visit='fresh' if not n else 'repeat',metrics=dict(lcp=v))
                         for n,v in enumerate([55,10,100,None,20])])
assert stats['repeat']['lcp']==dict(count=3,missing=1,median=20,spread=90)
assert stats['fresh']['lcp']['median']==55
with sync_playwright() as w:
    b=w.chromium.launch(channel='chrome')
    p=b.new_page()
    p.set_content('<main>示例</main>')
    assert stability(p)['domQuietAtMs']>=800
    p.evaluate("setInterval(()=>document.body.dataset.tick=performance.now(),100)")
    assert stability(p)==dict(domQuietAtMs=None,quietTimeout=True)
    b.close()
