"""组件级演示、返回位置及草稿隔离。"""
from playwright.sync_api import sync_playwright
from motion import STUDIO
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    page=browser.new_page(viewport=dict(width=1440,height=900))
    page.set_default_timeout(3000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto((STUDIO/'index.html').as_uri()+'?shelf=editable')
    assert page.locator('nav button').count()==3
    page.click('#pageNext')
    initial=page.evaluate('[s.scene,s.device]')
    target=page.locator('figure .present').nth(13)
    target.scroll_into_view_if_needed()
    before=page.locator('#stage').evaluate('n=>n.scrollTop')
    scene=target.get_attribute('data-scene')
    target.click()
    assert page.evaluate("[view,s.scene,s.device,!!s.thumbnail]")==['preview',scene,initial[1],False]
    page.keyboard.press('Escape')
    assert page.evaluate('[view,s.scene,pageIndex]')==['library',initial[0],1]
    assert abs(page.locator('#stage').evaluate('n=>n.scrollTop')-before)<2
    page.click('nav [data-view=studio]')
    page.evaluate('seek(320)')
    page.click('#present')
    page.click('#returnView')
    assert page.evaluate('[view,ms]')==['studio',320]
    page.click('nav [data-view=compare]')
    page.locator('figure .present').nth(2).click()
    assert page.evaluate('[view,s.variant]')==['preview',2]
    page.click('#returnView')
    assert page.evaluate('view')=='compare'
    assert not errors,errors
    browser.close()
print('PASS local preview, device, return position, time and variant C')
