"""资源库真实页面、交互覆盖、离线文件与移动布局。"""
import sys
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
from motion import STUDIO,bundle

with sync_playwright() as pw,tempfile.TemporaryDirectory() as folder:
    browser=pw.chromium.launch(channel='chrome')
    page=browser.new_page(viewport=dict(width=1440,height=900))
    page.set_default_timeout(3000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('requestfailed',lambda r:errors.append(r.url[:110]) if 'ERR_ABORTED' not in (r.failure or '') else None)
    page.goto(sys.argv[1] if len(sys.argv)>1 else (STUDIO/'index.html').as_uri())
    page.click('nav [data-view=library]')
    page.fill('#findScene','开源案例')
    items=[]
    while True:
        items+=page.evaluate("""()=>Array.from(document.querySelectorAll('.example'),card=>{
          const host=card.firstChild,root=host.shadowRoot
          const content=root.querySelector('main')
          if(/NaN|Infinity|undefined/.test(content.innerText)||content.scrollWidth>host.clientWidth+1||content.clientHeight>host.clientHeight+1)throw Error('invalid layout '+card.dataset.demo)
          const controls=[...root.querySelectorAll('button,input')]
          if(!controls.length||host.clientHeight<160)throw Error(card.dataset.demo)
          for(const n of controls){
            if(!n.isConnected)continue
            if(n.tagName==='BUTTON')n.click()
            else if(n.type==='range'){n.value=42;n.dispatchEvent(new Event('input'))}
            else if(n.type==='search'){n.value='V';n.dispatchEvent(new Event('input'))}
            else if(n.type==='text')n.value='Moka'
          }
          return card.dataset.demo
        })""")
        if page.is_disabled('#pageNext'):break
        page.click('#pageNext')
    assert items==page.evaluate('MokaGrowthSources.map(r=>r[0])') and len(set(items))==len(items)==123
    page.fill('#findScene','splidejs/splide')
    rail=page.locator('.rail')
    rail.press('End')
    assert page.locator('.example output').inner_text()=='5 / 5'
    rail.press('Home')
    assert page.locator('.example output').inner_text()=='1 / 5'
    page.fill('#findScene','Vue 重排')
    page.select_option('#collection','基础动效')
    assert page.locator('.example').count()==1
    page.click('.example>div:last-child button')
    page.click('.experience .row button')
    page.click('#close')
    assert page.input_value('#findScene')=='Vue 重排'
    page.click('#clearLibrary')
    for name,count in [('交互实验',28),('Web 增长',11)]:
        page.fill('#findScene',name)
        seen=[]
        while True:
            for idx in range(page.locator('.live-scene').count()):
                card=page.locator('.live-scene').nth(idx)
                seen.append(card.get_attribute('data-demo'))
                card.scroll_into_view_if_needed()
                frame=card.frame_locator('iframe')
                frame.locator('section:visible').first.wait_for()
                assert frame.locator('section:visible').count()==1,(name,idx)
                if idx==0:
                    card.locator('div:last-child button').click()
                    page.locator('.live-scene :popover-open').wait_for()
                    page.keyboard.press('Escape')
                    page.locator('.live-scene :popover-open').wait_for(state='hidden')
            if page.is_disabled('#pageNext'):break
            page.click('#pageNext')
        assert len(set(seen))==len(seen)==count,(name,seen)
    for width in [320,390,768,1440]:
        page.set_viewport_size(dict(width=width,height=840))
        page.fill('#findScene','开源案例')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert page.evaluate('document.getElementById("stage").clientHeight>180')
    html=Path(folder)/'test.html'
    html.write_text(bundle(dict(scene='reward')))
    page.goto(html.as_uri())
    page.click('nav [data-view=library]')
    page.fill('#findScene','Web 增长')
    page.locator('.live-scene').nth(4).scroll_into_view_if_needed()
    frame=page.locator('.live-scene').nth(4).frame_locator('iframe')
    frame.locator('#plus').click()
    assert '39' in frame.locator('#total').inner_text()
    cart=page.locator('.live-scene').nth(4)
    cart.locator('div:last-child button').click()
    page.locator('.live-scene :popover-open').wait_for()
    cart.get_by_text('收起预览',exact=True).click()
    assert '39' in frame.locator('#total').inner_text()
    for path,dest in [('growth.html#refs','projects'),('interactions.html','lab'),('growth.html','growth')]:
        page.goto((STUDIO/path.split('#')[0]).as_uri()+('#refs' if '#' in path else ''),wait_until='domcontentloaded')
        page.wait_for_url('**/index.html?shelf='+dest)
        page.locator('#conditions button').wait_for()
    assert not errors,errors[:6]
    browser.close()
print('PASS 123 local examples, 39 embedded scenarios, searches, 4 widths and offline cart')
