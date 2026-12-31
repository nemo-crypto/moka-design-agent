"""逐项检查模拟流程的两个分支、回退与窄屏布局。"""
from playwright.sync_api import sync_playwright, expect
from motion import STUDIO

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    page = browser.new_page(viewport={'width': 375, 'height': 667}, reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto((STUDIO / 'index.html').as_uri() + '?shelf=web3')
    page.click('nav [data-view=library]')
    total=page.evaluate('Object.values(web3Flows).flat().length')
    expect(page.locator('#matchCount')).to_have_text(f'{total} 项')
    seen = set()
    while True:
        for button in page.locator('.flow-start').all():
            button.click(timeout=2500)
            name = page.locator('#heading').inner_text()
            assert name and name not in seen
            seen.add(name)
            assert page.evaluate("""()=>{
              const modal=document.querySelector('dialog')
              return modal.scrollWidth<=modal.clientWidth && modal.clientWidth<=innerWidth
            }""")
            slider = page.locator('.flow-control input')
            if slider.is_visible():
                initial = slider.input_value()
                slider.press('Home')
                assert slider.input_value() == slider.get_attribute('min')
                slider.press('End')
                assert slider.input_value() == slider.get_attribute('max')
                page.get_by_role('button', name='重新体验', exact=True).click()
                assert slider.input_value() == initial
            for branch in range(2):
                hint = page.locator('.flow-note').inner_text()
                page.locator('.flow-actions button').nth(branch).click(timeout=2000)
                assert hint != page.locator('.flow-note').inner_text(), name
                page.get_by_role('button', name='上一步', exact=True).click(timeout=2000)
                assert page.locator('#heading').inner_text() == name
            page.locator('.flow-actions button').first.click()
            page.get_by_role('button', name='重新体验', exact=True).click()
            assert page.locator('#heading').inner_text() == name
            page.click('#close')
        if page.is_disabled('#pageNext'):
            break
        page.click('#pageNext')
    assert len(seen) == total and not errors, (len(seen), errors)
    print(f'PASS {total} Web3 flows, {2*total} choices, back, reset and mobile layouts')
    browser.close()
