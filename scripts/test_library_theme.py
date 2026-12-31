"""日夜切换保留筛选、滚动位置及交互状态。"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    page=browser.new_page()
    page.set_default_timeout(3500)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(sys.argv[1] if len(sys.argv)>1 else (root/'motion-studio/index.html').as_uri()+'?shelf=editable')
    assert page.locator('#stack').count()==0
    page.click('#pageNext')
    page.evaluate('document.querySelector("#stage").scrollTop=210')
    before=page.locator('#stage').evaluate('n=>n.scrollTop')
    page.get_by_role('button',name='切换到日间模式').click()
    assert page.locator('#stage').evaluate('n=>n.scrollTop')==before>0
    assert page.inner_text('#pageInfo').startswith('2 /')
    page.reload()
    expect(page.locator('html')).to_have_attribute('data-theme','light')
    for width in [1440,1024,768,390,320]:
        page.set_viewport_size(dict(width=width,height=844))
        expect(page.locator('#theme')).to_be_visible()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
        if width in [1440,390]:
            page.evaluate('()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))')
            page.screenshot(path=str(root/f'artifacts/motion-review/light-{width}.png'))
    page.click('#clearLibrary')
    page.fill('#findScene','Vue 重排')
    page.select_option('#collection','基础动效')
    page.click('#theme')
    expect(page.locator('.example')).to_have_count(1)
    assert page.input_value('#collection')=='基础动效'
    page.click('#clearLibrary')
    page.fill('#findScene','Web 增长')
    cart=page.locator('.live-scene').nth(4)
    cart.scroll_into_view_if_needed()
    frame=cart.frame_locator('iframe')
    frame.locator('#plus').click()
    page.click('#theme')
    expect(frame.locator('html')).to_have_attribute('data-theme','light')
    expect(frame.locator('#total')).to_contain_text('39')
    assert not errors,errors
    browser.close()
print('PASS theme, 5 widths, persistence, pagination, filters and cart state')
