"""在独立浏览器上下文验证模拟表单，禁止外部请求。"""
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

guide = Path(__file__).resolve().parents[1] / 'design-system/guide'
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    page = browser.new_page(offline=True, viewport={'width': 320, 'height': 740})
    page.set_default_timeout(4000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto((guide / 'index.html').as_uri()+'#desk')
    page.click('#desk a[href="alert.html"]')
    page.click('#submit')
    expect(page.locator('#amount')).to_be_focused()
    for value, message in [('0', '大于零'), ('2515', '高于'), ('2600.001', '不能超过 2 位'), ('1e8', '正数')]:
        page.fill('#amount', value)
        expect(page.locator('#error')).to_contain_text(message)
    page.select_option('#asset', 'SOL')
    page.fill('#amount', '153.001')
    expect(page.locator('#score')).to_contain_text('100 分')
    expect(page.locator('#checks')).to_contain_text('提交保护 · 未触发')
    page.select_option('#direction', 'down')
    expect(page.locator('#error')).to_contain_text('低于')
    page.fill('#amount', '151.030')
    page.reload()
    expect(page.locator('#summaryLine')).to_contain_text('SOL 下跌至 151.030')
    expect(page.locator('#storage')).to_contain_text('已恢复')
    page.check('#fail')
    page.click('#submit')
    expect(page.locator('#submit')).to_be_disabled()
    expect(page.locator('#clear')).to_be_disabled()
    page.evaluate("document.querySelector('form').requestSubmit()")
    expect(page.locator('#feedback')).to_contain_text('失败')
    expect(page.locator('#amount')).to_have_value('151.030')
    page.click('#submit')
    expect(page.locator('#feedback')).to_contain_text('已创建')
    expect(page.locator('#submit')).to_be_disabled()
    expect(page.locator('#checks')).to_contain_text('提交保护 · 符合')
    page.reload()
    expect(page.locator('#amount')).to_have_value('')
    page.fill('#amount', '999999999999.99')
    for width in (320, 390, 768, 1440):
        page.set_viewport_size(dict(width=width, height=780))
        page.click('#again')
        expect(page.locator('#score')).to_contain_text('100 分')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    page.click('#clear')
    page.reload()
    expect(page.locator('#amount')).to_have_value('')
    assert not errors, errors
    browser.close()
print('PASS price alert, precision, validation, tab draft, duplicate guard, retry and responsive checks')
