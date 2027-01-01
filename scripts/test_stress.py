"""合成数据验证文案、金额与窄屏重排，不连接业务系统。"""
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, expect

guide = Path(__file__).resolve().parents[1] / 'design-system/guide'
with TemporaryDirectory() as folder, sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    page = browser.new_page(offline=True, viewport=dict(width=320, height=760))
    page.set_default_timeout(5000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto((guide / 'stress.html').as_uri())
    page.select_option('#lang', 'ar')
    page.select_option('#growth', '100')
    page.select_option('#size', '200')
    expect(page.locator('.good')).to_have_attribute('dir', 'rtl')
    expect(page.locator('.good bdi')).to_have_attribute('dir', 'ltr')
    expect(page.locator('.good bdi')).to_have_text('123456789012345678901234567890.12345678 USDC')
    expect(page.locator('.good span')).to_have_text('تأكيد التحويلتأكيد التحويل')
    for width in [288, 343, 420]:
        page.select_option('#width', str(width))
        expect(page.locator('#save')).to_be_disabled()
        page.click('#run')
        with page.expect_download() as event:
            page.click('#save')
        path = Path(folder) / 'report.json'
        event.value.save_as(path)
        data = json.loads(path.read_text())
        rows = data['rows']
        assert len(rows) == len({(r['lang'], r['rate'], r['amount'], r['size']) for r in rows}) == 160
        assert all(r['width'] == width for r in rows)
        assert data['counts']['bad'] > 0 and data['counts']['good'] == 0, data['counts']
        print(width, data['counts'])
    page.click('#details summary')
    for width in (320, 390, 768, 1440):
        page.set_viewport_size(dict(width=width, height=800))
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), width
    page.goto((guide / 'index.html').as_uri() + '#lint')
    findings = page.evaluate("""inspect({width:320,height:600,nodes:[
        {id:'ok',role:'button',x:0,y:0,width:100,height:50,contentWidth:124}]})""")
    assert any('可用 100，内容 124' in item['fix'] and '点击区' in item['fix'] for item in findings)
    assert not errors, errors
    browser.close()
print('PASS stress matrix, export, RTL, exact amounts, overflow and button advice')
