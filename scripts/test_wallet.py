"""Requires Python Playwright and Chrome. Uses only local example files."""
from pathlib import Path
import json
settings=json.loads((Path(__file__).resolve().parents[1]/"moka.json").read_text())
heights={w:h for w,h in settings["screens"].values()}
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
    browser=w.chromium.launch(channel='chrome')
    for width in settings["widths"]:
        for theme in ('light','dark'):
            page=browser.new_page(viewport={'width':width,'height':heights.get(width,840)},color_scheme=theme)
            errors=[]
            page.on('pageerror',lambda error:errors.append(error))
            page.goto((root/'examples/wallet/index.html').as_uri())
            assert page.locator("section").evaluate("el=>getComputedStyle(el).backgroundColor")==("rgb(255, 255, 255)" if theme=="light" else "rgb(24, 40, 35)")
            assert '0.0504 ETH' in page.locator('dl').inner_text()
            assert len(page.locator('code').inner_text())==42
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            select=page.locator('select')
            result=page.locator('[role=status]')
            button=page.locator('#action')
            page.keyboard.press('Tab')
            assert page.locator('.mk-trigger').evaluate('el=>el===document.activeElement')
            select.select_option('reject')
            page.keyboard.press('Tab')
            page.keyboard.press('Enter')
            assert '未发送' in result.inner_text() and 'M-001' not in result.inner_text()
            select.select_option('delay')
            button.click()
            assert select.is_disabled() and '查询' in button.inner_text() and 'M-001' in result.inner_text()
            button.click()
            assert 'M-001 已确认' in result.inner_text()
            button.click()
            select.select_option('ok')
            button.click()
            assert '已确认' in result.inner_text()
            assert not errors,errors
            page.close()
            print('PASS',width,theme)
    browser.close()
