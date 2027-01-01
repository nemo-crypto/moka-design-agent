"""离线验证联合验收记录、环境隔离及报告导出。"""
import json
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright

guide = Path(__file__).resolve().parents[1] / 'design-system/guide'


def save(button, name):
    with page.expect_download() as event:
        page.click(button)
    file = Path(tmp) / name
    event.value.save_as(file)
    return file.read_text()


def restore(data):
    page.set_input_files('#jointImport', dict(
        name='joint.json', mimeType='application/json', buffer=json.dumps(data).encode()))


with TemporaryDirectory() as tmp, sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    page = browser.new_page(offline=True, viewport={'width': 320, 'height': 700})
    page.set_default_timeout(4000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto((guide / 'index.html').as_uri())
    page.fill('#brief', 'DEX 兑换异常验收')
    page.evaluate('recommend()')
    page.click('#answer a[href="#joint"]')
    expect(page.locator('#jointAdd')).to_be_visible()
    page.set_input_files('#Bboard', guide / 'implementation.json')
    page.fill('#context', '合成验收 v1')
    page.select_option('#joint-locale', 'ar')
    page.select_option('#joint-device', 'fold')
    page.select_option('#joint-access', 'large')
    page.select_option('#joint-scenario', 'swap')
    page.click('#jointAdd')
    rows = page.locator('#jointGroups article')
    expect(rows).to_have_count(3)
    expect(page.locator('#jointGroups')).to_contain_text('RTL')
    first = rows.first
    first.locator('select').select_option('失败')
    expect(page.locator('#jointSummary')).to_contain_text('未测 3')
    first.locator('textarea').fill('测试 <img src=x onerror=bad()>')
    page.click('#jointAdd')
    expect(page.locator('#jointStatus')).to_contain_text('已存在')
    page.select_option('#joint-source', 'physical')
    page.click('#jointAdd')
    expect(rows).to_have_count(6)
    expect(page.locator('#jointSummary')).to_contain_text('未测 5 · 通过 0 · 失败 1')
    for width in (320, 390, 768, 1440):
        page.set_viewport_size({'width': width, 'height': 820})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), width
    page.click('#run')
    expect(page.locator('#result')).to_contain_text('联合失败 · DEX 兑换')
    report = save('#saveReport', 'report.html')
    assert '&lt;img' in report and '<img src=x' not in report and '真实设备' in report
    legacy = json.loads(save('#snapshot', 'legacy.json'))
    assert len(legacy['checks']) == 12 and 'groups' not in legacy
    page.click('#example')
    expect(page.locator('#result')).not_to_contain_text('联合验收')
    page.fill('#context', '合成验收 v2')
    expect(first.locator('textarea')).to_be_disabled()
    page.click('#run')
    expect(page.locator('#compareStatus')).to_contain_text('范围已变更')
    record = json.loads(save('#jointSave', 'joint.json'))
    assert record['context'] == '合成验收 v1'
    page.once('dialog', lambda dialog: dialog.dismiss())
    page.click('#clearInputs')
    expect(rows).to_have_count(6)
    page.once('dialog', lambda dialog: dialog.accept())
    page.click('#jointClear')
    restore(record)
    expect(page.locator('#jointStatus')).to_contain_text('必须与原记录一致')
    page.fill('#context', '合成验收 v1')
    restore(dict(record, groups=record['groups'] * 2))
    expect(page.locator('#jointStatus')).to_contain_text('格式错误')
    expect(rows).to_have_count(0)
    restore(record)
    expect(rows).to_have_count(6)
    expect(first.locator('textarea')).to_have_value('测试 <img src=x onerror=bad()>')
    restore(record)
    expect(page.locator('#jointStatus')).to_contain_text('避免覆盖')
    page.set_input_files('#Bboard', guide / 'baseline.json')
    expect(page.locator('#jointAdd')).to_be_disabled()
    page.once('dialog', lambda dialog: dialog.accept())
    page.click('#jointClear')
    for choice in page.locator('#joint-scenario option').evaluate_all('opts=>opts.map(o=>o.value)'):
        page.select_option('#joint-scenario', choice)
        page.click('#jointAdd')
    expect(rows).to_have_count(48)
    assert len(set(rows.locator('strong').all_text_contents())) == 48
    # 当前只有真机组合。旧版模拟失败保持未复验，即使真机相应用例已通过。
    prior = json.loads(save('#jointSave', 'before.json'))
    prior['context'] = '合成验收 v0'
    prior['groups'].append(record['groups'][0])
    finance = next(g for g in prior['groups'] if g['keys'][0] == 'financial')
    for r, state in zip(finance['records'], ['通过', '失败', '失败']):
        r.update(state=state, note='旧版依据')
    finance_rows = page.locator('#jointGroups details').filter(has_text='金额与交易确认').locator('article')
    for index, state in enumerate(['失败', '失败', '通过']):
        row = finance_rows.nth(index)
        row.locator('select').select_option(state)
        if index != 2:
            row.locator('textarea').fill('本次依据')

    def compare(data):
        page.set_input_files('#jointPrior', dict(name='prior.json', mimeType='application/json',
                                                 buffer=json.dumps(data).encode()))

    compare(dict(prior, target=48))
    expect(page.locator('#jointStatus')).to_contain_text('触控参考不同')
    page.once('dialog', lambda dialog: dialog.accept())
    compare(prior)
    expect(page.locator('#priorLabel')).to_contain_text('合成验收 v0')
    compare({})
    expect(page.locator('#jointStatus')).to_contain_text('仍使用原对照记录')
    page.click('#run')
    result = page.locator('#result')
    expect(result).to_contain_text('建议 P0 1 · 建议 P1 1 · 待核对 2 · 复测通过 0')
    expect(result).to_contain_text('新增失败')
    expect(result).to_contain_text('持续失败')
    expect(result).to_contain_text('本次未覆盖该组合')
    finance_rows.nth(2).locator('textarea').fill('新版依据')
    expect(page.locator('#saveReport')).to_be_disabled()
    page.click('#run')
    report = save('#saveReport', 'compare.html')
    assert '待核对 1 · 复测通过 1' in report and '旧版依据' in report and '新版依据' in report
    assert '&lt;img' in report and '<img src=x' not in report
    assert '旧版依据' not in save('#jointSave', 'after.json')
    page.click('#priorClear')
    expect(page.locator('#saveReport')).to_be_disabled()
    page.click('#run')
    expect(result).not_to_contain_text('旧版依据')
    assert not errors, errors
    browser.close()
print('PASS 48 joint checks, devices, locale, evidence, scope, compatibility and HTML')
