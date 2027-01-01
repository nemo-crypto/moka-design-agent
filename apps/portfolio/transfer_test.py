"""钱包案例端到端检查。可选第二个参数指定作品集截图目录。"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

origin = sys.argv[1].rstrip('/')
with sync_playwright() as w:
    browser = w.chromium.launch(channel="chrome")
    page = browser.new_page(reduced_motion="reduce")
    demo = page.locator('.wallet-demo')
    next_step = demo.locator('.wd-next')

    def capture(n):
        if len(sys.argv) > 2 and width == 1440:
            demo.screenshot(path=str(Path(sys.argv[2]) / f'{lang}-{n}.png'))

    for lang in ['zh', 'en']:
        for width in [320, 390, 1440]:
            page.set_viewport_size(dict(width=width,height=920))
            page.goto(f'{origin}/{lang}/work')
            page.locator('.flow-entry[href*=wallet]').click()
            page.wait_for_url(f'{origin}/{lang}/work/wallet#transfer')
            expect(demo).to_be_visible()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            demo.locator('button[aria-pressed]').last.click()
            capture(0)
            next_step.click()
            field = demo.locator('input')
            field.fill('0.1')
            expect(next_step).to_be_disabled()
            capture('error')
            demo.locator('.wd-max').click()
            expect(field).to_have_value('0.0996')
            field.fill('0.05')
            capture(1)
            next_step.click()
            expect(demo).to_contain_text('Sam')
            expect(demo).to_contain_text('0.0504 ETH')
            capture(2)
            next_step.click()
            capture(3)
            demo.locator('.wd-actions button').last.click()
            expect(demo.get_by_role('status')).to_be_visible()
            expect(demo).not_to_contain_text('MOKA-DEMO')
            capture('decline')
            next_step.click()
            next_step.click()
            expect(demo).to_contain_text('MOKA-DEMO-001')
            next_step.click()
            expect(demo).to_contain_text('MOKA-DEMO-001')
            capture(4)
            next_step.click()
            expect(demo).to_contain_text('0.0496 ETH')
            capture(5)
            next_step.click()
            capture(6)
            demo.locator('button').first.click()
            expect(demo).to_contain_text('MOKA-DEMO-001')
            expect(demo).to_contain_text('0.0496 ETH')
            page.locator('.transfer-story button').click()
            expect(demo).not_to_contain_text('MOKA-DEMO')
            print(lang,width,'PASS')
    browser.close()
