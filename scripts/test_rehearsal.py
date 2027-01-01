"""离线验证设计工具，不运行真实支付、身份或交易操作。"""
from pathlib import Path
from tempfile import TemporaryDirectory
import json
from playwright.sync_api import sync_playwright, expect

guide = Path(__file__).resolve().parents[1]/'design-system/guide/index.html'
with TemporaryDirectory() as tmp, sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    p=browser.new_page(offline=True, viewport={'width':320,'height':780},reduced_motion='no-preference')
    p.set_default_timeout(3000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(guide.as_uri())

    def visit(name):
        p.click('nav a[href="#'+name+'"]')
        expect(p.locator('#'+name)).to_be_visible()

    def fits():
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),p.url

    def download(button):
        with p.expect_download() as info:
            p.click(button)
        dest=Path(tmp)/'file.json'
        info.value.save_as(dest)
        return json.loads(dest.read_text())

    p.fill('#brief','钱包不要动画')
    p.press('#brief','Enter')
    expect(p.locator('#answer')).to_contain_text('静态终态')
    visit('library')
    p.locator('#cards input').first.fill('演练标签')
    p.locator('#cards button').first.click()
    p.reload()
    p.fill('#findCase','演练标签')
    expect(p.locator('#cards article')).to_have_count(1)
    assert download('#package')['resources'][0]['tags']=='演练标签'
    p.locator('#cards a').first.evaluate('(a)=>a.addEventListener("click",e=>e.preventDefault())')
    p.locator('#cards a').first.click()
    p.select_option('#collectionScope',index=2)
    expect(p.locator('#cards article')).to_have_count(1)
    p.click('#forgetRecent')
    expect(p.locator('#cards article')).to_have_count(0)
    fits()
    visit('sequence')
    p.press('#seek','Home')
    expect(p.locator('#toastLayer')).to_have_css('opacity','0')
    p.click('#playMotion')
    expect(p.locator('#seek')).to_have_value('1000')
    p.select_option('#curve',label='线性')
    assert download('#saveMotion')['curve']=='linear'
    p.emulate_media(reduced_motion='reduce')
    expect(p.locator('#playMotion')).to_be_disabled()
    fits()
    visit('simulate')
    expect(p.locator('#journeys button')).to_have_count(9)
    for i,button in enumerate(p.locator('#journeys button').all()):
        button.click()
        p.click('#forward')
        p.click('#interrupt')
        expect(p.locator('#forward')).to_be_focused()
        p.click('#forward')
        if i in (5,6):
            expect(p.locator('#phase')).to_contain_text('1 / 3')
            p.click('#forward')
        expect(p.locator('#phase')).to_contain_text('2 / 3')
        p.click('#forward')
        expect(p.locator('#phase')).to_contain_text('3 / 3')
    p.locator('#accessChecks input').first.check()
    p.select_option('#largeText','200%')
    p.select_option('#vision',index=2)
    expect(p.locator('#accessCount')).to_contain_text('0 / 4')
    fits()
    visit('desk')
    p.click('#zoomIn')
    p.press('#cursor','Home')
    expect(p.locator('#valueAt')).to_contain_text('不足 5 期')
    p.press('#cursor','End')
    p.click('#feed')
    expect(p.locator('#valueAt')).to_contain_text('10:18')
    p.click('#seriesCanvas')
    expect(p.locator('#feed')).to_have_text('开始回放')
    fits()
    assert not errors,errors
    browser.close()
print('PASS recommendations, collection, timeline, nine paths, preview and price replay')
