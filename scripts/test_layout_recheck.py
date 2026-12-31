"""同一基准下复验两次采集值，并检查离线交付。"""
from copy import deepcopy
import json
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright

root = Path(__file__).resolve().parents[1]
guide = root / 'design-system/guide'
base = json.loads((guide / 'baseline.json').read_text())
prior = json.loads((guide / 'implementation.json').read_text())

with TemporaryDirectory() as folder, sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    page = browser.new_page(offline=True, viewport={'width': 320, 'height': 740})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_content('<main><div data-moka-role="text" data-moka-id="a">Short</div></main>')
    page.add_script_tag(path=root / 'scripts/capture-layout.js')
    assert page.evaluate("""()=>{
      const node=captureLayout(document.querySelector('main')).nodes[0]
      return node.contentWidth===node.width
    }""")
    page.goto((guide / 'index.html').as_uri() + '#compare')

    def check(current, previous=prior, reference=base):
        return page.evaluate('args=>recheckLayout(...args)', [reference, current, previous])

    assert len(check(prior, None)['rows']) == 5
    assert [r['state'] for r in check(base)['rows']] == ['本次未检出'] * 5
    assert check(dict(base, width=400))['notice']
    assert check(base, dict(prior, height=850))['notice']
    assert check(base, {'checkedFrames': 2})['notice']
    hidden = deepcopy(base)
    hidden['nodes'][0]['visible'] = False
    missing = [r for r in check(hidden)['rows'] if r['id'] == 'title']
    assert len(missing) == 3 and all(r['state'] == '无法复验' for r in missing)
    hidden['nodes'][0].update(visible=True, role='image')
    assert not any(r['state'] == '本次未检出' and r['id'] == 'title' for r in check(hidden)['rows'])
    mixed = deepcopy(base)
    mixed['nodes'][0].update(fontSize=21, height=36, color='rgb(24,45,39)')
    del mixed['nodes'][1]['contentWidth']
    states = {r['key']: r['state'] for r in check(mixed)['rows']}
    assert states == {'fontSize': '仍存在', 'height': '新增', 'color': '本次未检出',
                      'x': '本次未检出', 'y': '本次未检出', '横向溢出': '无法复验'}
    conflict = deepcopy(base)
    conflict['tokens']['type.title'] = 30
    del conflict['tokens']['text.primary']
    conflict['nodes'][1].update(x=25, gap=18)
    report = check(prior, base, conflict)
    assert len(report['conflicts']) == 4 and [r['key'] for r in report['rows']] == ['横向溢出']

    page.set_input_files('#previousBoard', guide / 'implementation.json')
    page.fill('#context', '测试 · 深色 · 390')
    page.click('#run')
    expect(page.locator('#compareStatus')).to_contain_text('同时导入')
    page.set_input_files('#Aboard', guide / 'baseline.json')
    page.set_input_files('#Bboard', guide / 'baseline.json')
    page.locator('#special summary').first.click()
    page.locator('#special select').first.select_option('失败')
    page.locator('#special input').first.fill('测试样例')
    page.click('#run')
    expect(page.locator('#result')).to_contain_text('专项失败 1 · 专项未测 11')
    expect(page.locator('#result')).to_contain_text('本次未检出 5')
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    with page.expect_download() as download:
        page.click('#saveReport')
    exported = Path(folder) / 'report.html'
    download.value.save_as(exported)
    html = exported.read_text()
    assert '同基准复验' in html and '上版 20 → 当前 24' in html
    page.set_input_files('#previousBoard', [])
    expect(page.locator('#saveReport')).to_be_disabled()
    page.click('#clearInputs')
    assert not page.locator('#previousBoard').input_value()
    assert not errors, errors
    browser.close()
print('PASS same-baseline recheck, conflicts, missing measurements and HTML report')
