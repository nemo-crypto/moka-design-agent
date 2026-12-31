"""轮播、空间与滚动示例的输入和边界回归。"""
from pathlib import Path
from playwright.sync_api import sync_playwright

url = (Path(__file__).resolve().parents[1]/'motion-studio/index.html').as_uri()
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    page = browser.new_page(viewport={'width':390,'height':844}, has_touch=True, reduced_motion='reduce')
    page.set_default_timeout(3000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(url+'?shelf=journey')
    rows = page.evaluate('library.filter()')
    assert len(rows)==24
    seen = []
    for _ in range(2):
        for card in page.locator('#stage .example').all():
            name = card.get_attribute('data-demo')
            row = rows[len(seen)]
            seen.append(name)
            slider = card.locator('input')
            canvas = card.locator('canvas')
            assert card.locator('output').evaluate('e=>e.scrollWidth<=e.clientWidth'),name
            slider.fill('1000')
            assert slider.input_value()=='1000',name
            slider.fill('500')
            canvas.press('ArrowRight')
            assert int(slider.input_value())>500,name
            canvas.scroll_into_view_if_needed()
            box = canvas.bounding_box()
            page.mouse.move(box['x']+175,box['y']+50)
            page.mouse.down()
            page.mouse.move(box['x']+105,box['y']+50)
            assert slider.input_value()!='625',name
            canvas.dispatch_event('pointercancel',{'pointerId':1})
            page.mouse.up()
            assert slider.input_value()=='625',name
            if row['journey']==2:
                canvas.focus()
                wheel='el=>el.dispatchEvent(new WheelEvent("wheel",{deltaY:90,cancelable:true}))'
                assert not canvas.evaluate(wheel),name
                canvas.press('End')
                assert canvas.evaluate(wheel),name
                canvas.press('Home')
                assert slider.input_value()=='0',name
            card.locator('footer button').last.tap()
            assert not errors,errors[:2]
        if not page.is_disabled('#pageNext'):
            page.click('#pageNext')
    assert seen==[r['id'] for r in rows]
    print('PASS 24 journeys')
