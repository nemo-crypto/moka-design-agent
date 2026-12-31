"""离线动效工作台验收，不连接 Figma。"""
from pathlib import Path
import json,sys,tempfile
from motion import ROOT,STUDIO,bundle
from playwright.sync_api import sync_playwright

tokens=json.loads((ROOT/'design-system/motion/tokens.json').read_text())
screens=json.loads((ROOT/'moka.json').read_text())['screens']
with sync_playwright() as pw,tempfile.TemporaryDirectory() as d:
    browser=getattr(pw,sys.argv[1]).launch() if len(sys.argv)>1 else pw.chromium.launch(channel='chrome')
    page=browser.new_page(viewport=dict(width=1440,height=900))
    page.set_default_timeout(4000)
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.goto((STUDIO/'index.html').as_uri())
    assert page.evaluate('TOKENS')==tokens and page.evaluate('SCREENS')==screens
    assert page.locator('#menu button').count()==len(tokens["scenes"])
    page.evaluate("""()=>{seek(400);for(const [scene] of TOKENS.scenes)for(const variant of [0,1,2]){
      const c=document.createElement('canvas'),spec={...s,scene,variant,device:[320,390]};
      draw(c,spec,0);const first=c.toDataURL();draw(c,spec,1200);const last=c.toDataURL();
      if(seamlessScene(scene)){
        if(first!==last)throw Error(scene+' loop seam')
        draw(c,spec,411)
        if(first===c.toDataURL())throw Error(scene+' motion missing')
      }else if(first===last)throw Error(scene)
      draw(c,spec,1200);
      if(last!==c.toDataURL())throw Error(scene+' unstable')
    }}""")
    page.locator('.track button').first.click()
    page.locator('dialog input').last.fill('60')
    page.get_by_text('应用时间轴').click()
    assert page.evaluate('s.tracks[0][2]')==.6
    page.evaluate('seek(400)')
    page.click('#theme')
    assert page.evaluate('s.theme')=='light' and page.evaluate('ms')==400
    page.click('#next')
    assert 432<page.evaluate('ms')<435
    page.select_option('#device','768x1024')
    assert page.locator('canvas').get_attribute('width')=='768'
    page.click('button[data-view=compare]')
    assert page.locator('canvas').count()==3
    page.get_by_text('编辑 C').click()
    assert page.evaluate('s.variant')==2
    page.click('#reduced')
    assert page.evaluate('ms===total()&&!playing')
    page.reload()
    assert page.evaluate('s.reduced && s.variant===2')
    for width in (320,390,768,1024,1440):
        page.set_viewport_size(dict(width=width,height=844))
        for mode in ('library','compare','studio','preview'):
            page.click('#present' if mode=='preview' else f'nav button[data-view={mode}]')
            page.wait_for_timeout(60)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,mode)
            assert page.evaluate("document.querySelector('canvas').getBoundingClientRect().width>50"),(width,mode)
    html=Path(d)/'test.html'
    html.write_text(bundle(dict(scene='paid',title='到账 <示例>')))
    page.goto(html.as_uri())
    assert page.evaluate("s.title==='到账 <示例>' && view==='preview'")
    assert not errors,errors
    browser.close()
print('PASS all scenes × 3 variants, playback, persistence, 5 widths × 4 views and offline HTML')
