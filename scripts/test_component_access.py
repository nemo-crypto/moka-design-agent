"""逐组件验证独立挂载、主题、RTL 和默认态无障碍。"""
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
base=root/'design-system'
with sync_playwright() as w, TemporaryDirectory() as tmp:
    browser=w.chromium.launch(channel='chrome')
    page=browser.new_page()
    page.goto((base/'catalog/index.html').as_uri())
    items=page.evaluate("""()=>Object.entries(acceptance).map(([key,rule])=>{
      render(key);
      if(commonExamples[key] && (extensionSpec[key]?.length!==4||extensionSpec[key].some(v=>!v.trim())))throw Error(key);
      if(!document.querySelector('#rules').textContent.includes(rule))throw Error(key);
      return [key,document.querySelector('#snippet textarea').value];
    })""")
    assert len(items)==99
    p=browser.new_page(viewport=dict(width=320,height=800))
    entry=Path(tmp)/'demo.html'
    entry.write_text('<!doctype html><html lang="zh-CN"><title>组件测试</title><main><button></button></main></html>')
    p.goto(entry.as_uri())
    for f in ['library/tokens.css','catalog/common.css']:
        p.add_style_tag(url=(base/f).as_uri())
    for f in ['icons.js','catalog/demos.js','catalog/common.js','../node_modules/axe-core/axe.min.js']:
        p.add_script_tag(url=(base/f).resolve().as_uri())
    assert p.evaluate("async()=> (await axe.run()).violations.some(v=>v.id==='button-name')")
    def mount(html):
        p.evaluate("""html=>{
          const t=document.createElement('template'); t.innerHTML=html;
          t.content.querySelectorAll('link,script').forEach(el=>el.remove());
          document.querySelector('main').replaceChildren(t.content);
          MokaCommon.init()
        }""",html)
        p.wait_for_function("""()=>{const el=document.querySelector('main>*');
          return el?.getBoundingClientRect().height && (!el.matches('moka-sample')||
            el.shadowRoot?.styleSheets.length>=3 && el.shadowRoot.querySelector('#demo>*'))}""",timeout=3500)

    errors=[]
    from itertools import product
    for mode,direction,scale in product(('light','dark'),('ltr','rtl'),(100,200)):
        p.evaluate("s=>document.documentElement.style.fontSize=s+'%'",scale)
        p.evaluate("([t,d])=>{document.documentElement.dir=d;document.documentElement.dataset.theme=t}",[mode,direction])
        for key,html in items:
            mount(html)
            issues=p.evaluate("""async()=>{
              const a=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}});
              return a.violations.map(v=>[v.id,v.nodes[0].target]);
            }""")
            if issues or p.evaluate('document.documentElement.scrollWidth>innerWidth'):
                errors.append((mode,direction,scale,key,issues))
    # 视口不变，只收窄宿主。组件内部允许独立滚动。
    p.set_viewport_size(dict(width=1440,height=900))
    p.evaluate("document.querySelector('main').style.width='240px'")
    for mode,direction,scale in product(('light','dark'),('ltr','rtl'),(100,200)):
        p.evaluate("s=>document.documentElement.style.fontSize=s+'%'",scale)
        p.evaluate("([t,d])=>{document.documentElement.dir=d;document.documentElement.dataset.theme=t}",[mode,direction])
        for key,html in items:
            mount(html)
            extra=p.evaluate("()=>{const m=document.querySelector('main');return m.scrollWidth-m.clientWidth}")
            if extra>1:
                errors.append(('host overflow',mode,direction,scale,key,extra))
    browser.close()
    assert not errors,errors
print('PASS 99 × 8 accessibility and 99 × 8 narrow host checks')
