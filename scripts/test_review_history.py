"""离线验收页的分组、过滤及批量导入。"""
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, expect
from token_audit import audit

root = Path(__file__).resolve().parents[1]
guide = root / 'design-system/guide'
with TemporaryDirectory() as folder, sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    p = browser.new_page(offline=True, viewport=dict(width=320, height=740))
    p.set_default_timeout(4000)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.goto((root / 'motion-studio/index.html').as_uri() + '?shelf=editable')
    p.click('nav [data-view="studio"]')
    p.click('#measure')
    p.get_by_text('开始测量', exact=True).click()
    p.wait_for_selector('dialog[open]', timeout=12000)
    with p.expect_download() as event:
        p.get_by_text('下载测量 JSON').click()
    raw = Path(folder) / 'actual.json'
    event.value.save_as(raw)
    record = json.loads(raw.read_text())
    url = (guide / 'review.html').as_uri()
    p.route('**/review.js*', lambda route: route.abort())
    p.goto(url)
    expect(p.locator('#files')).to_be_disabled()
    p.unroute('**/review.js*')
    p.reload()
    expect(p.locator('#files')).to_be_enabled()
    status = p.locator('#status')

    def upload(*items):
        files = [dict(name=f'{i}.json', mimeType='application/json',
                      buffer=json.dumps(item).encode()) for i, item in enumerate(items)]
        p.set_input_files('#files', files)
        expect(p.locator('#files')).to_be_enabled()

    upload(record)
    assert '已导入 1' in status.inner_text(), record
    p.click('#clear')
    first = dict(record, time='2025-01-01T00:00:00Z', intervals=180, durationMs=3000,
                 verdict='达到参考目标', p95Ms=17, callbackFps=60, maxMs=18)
    last = dict(first, time='2025-01-02T00:00:00Z', p95Ms=16)
    upload(last, first, first, dict(first, viewport=[390, 844]),
           dict(last, time='2025-01-03T00:00:00Z', verdict='已中断'))
    expect(status).to_contain_text('重复测量 1')
    expect(p.locator('#history .panel')).to_have_count(2)
    expect(p.locator('#history')).to_contain_text('P95 变化 -1.00 ms')
    expect(p.locator('#history progress')).to_have_count(3)
    css = Path(folder) / 'test.css'
    css.write_text('.x{padding:8px;color:var(--unknown)}')
    items = audit([css])
    items[0]['file'] = '<img src=x onerror=alert(1)>'
    upload(items)
    expect(p.locator('#list .panel').first).to_contain_text('变量缺失')
    expect(p.locator('#list img')).to_have_count(0)
    p.select_option('#rule', 'spacing')
    expect(p.locator('#list .panel')).to_have_count(1)
    p.fill('#query', 'color')
    expect(p.locator('#list .panel')).to_have_count(0)
    upload([], {'format': 'bad'})
    expect(status).to_contain_text('整批未导入')
    expect(p.locator('#rule')).to_have_value('spacing')
    upload(audit([guide / 'guide.css'], [guide.parent / 'tokens.css'], ['--hit']))
    for width in (320, 768, 1440):
        p.set_viewport_size(dict(width=width, height=800))
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'), width
    p.emulate_media(media='print')
    assert not p.locator('#filters').is_visible() and p.locator('#history').is_visible()
    p.emulate_media(media='screen')
    p.click('#clear')
    assert p.locator('#print').is_disabled() and not errors, errors
    browser.close()
print('PASS offline token and frame review, history, filters, import safety, responsive print')
