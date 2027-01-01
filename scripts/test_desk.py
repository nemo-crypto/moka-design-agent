"""本地合成数据验证，不连接交易或签名服务。"""
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
guide = root/'design-system/guide'
with TemporaryDirectory() as tmp, sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    p = browser.new_page(offline=True, viewport={'width':1280,'height':960})
    p.set_default_timeout(3500)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.goto((guide/'index.html').as_uri()+'#desk')
    p.locator('#critique textarea').first.fill('首屏核对')
    assert p.locator('#looks button').count()==6
    for width in [1280,320]:
        p.set_viewport_size({'width':width,'height':960})
        for index,button in enumerate(p.locator('#looks button').all()):
            button.click()
            expect(p.locator('#panels')).to_have_attribute('data-look',str(index))
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        for button in p.locator('#plots button').all():
            button.click()
            expect(p.locator('#chartData p')).to_have_count(6)
            assert 'NaN' not in p.locator('#graph').inner_html()
        expect(p.locator('#chartData')).to_contain_text('总估值 10,300 USDC')
        expect(p.locator('#graph')).to_contain_text('5,030 USDC · 48.8%')
        p.click('#theme')
    p.locator('#looks button').first.click()
    expect(p.locator('#critique textarea').first).to_have_value('首屏核对')
    p.get_by_role('button',name='行情图表后移').press('Enter')
    expect(p.locator('#panels h2').first).to_have_text('持仓概览')
    p.click('#defaultDesk')
    p.set_viewport_size({'width':1280,'height':960})
    p.locator('#panels h2').first.drag_to(p.locator('#panels h2').nth(1))
    expect(p.locator('#panels h2').first).to_have_text('持仓概览')
    p.click('#defaultDesk')
    p.locator('#plots button').first.click()
    p.locator('#looks button').nth(3).click()
    p.evaluate('window.scrollTo(0,0)')
    p.screenshot(path='/tmp/moka-desk-test.png')
    p.click('a[href="#handoff"]')
    p.click('#demoDelivery')
    result=p.locator('#deliveryResult')
    expect(result).to_contain_text('废弃 → Confirm')
    expect(result).to_contain_text('submit-03')
    expect(result).to_contain_text('移除')
    text=result.inner_text()
    p.set_input_files('#deliveryFile',guide/'delivery.json')
    expect(p.locator('#deliveryMsg')).to_contain_text('已生成')
    assert result.inner_text()==text
    with p.expect_download() as download:
        p.click('#exportDelivery')
    out=Path(tmp)/'delivery.html'
    download.value.save_as(out)
    assert '<script' not in out.read_text() and 'submit-02' in out.read_text()
    data=json.loads((guide/'delivery.json').read_text())
    data['current'].pop()
    data['owner']='<img src=x>'
    def upload():
        p.set_input_files('#deliveryFile',dict(name='test.json',mimeType='application/json',buffer=json.dumps(data).encode()))
    upload()
    expect(result).to_contain_text('缺少可用替代组件')
    assert not result.locator('img').count()
    data['current'].append(data['current'][0])
    upload()
    expect(p.locator('#exportDelivery')).to_be_disabled()
    expect(result).to_be_empty()
    assert not errors,errors
    browser.close()
print('PASS desk, chart details, notes, pointer and keyboard sorting, migration and offline handoff')
