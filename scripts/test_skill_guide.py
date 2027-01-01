"""验证离线技能说明、行业对照和评分隔离。"""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
names = sorted(path.parent.name for path in (root / 'skills').glob('*/SKILL.md'))
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    page = browser.new_page(offline=True, viewport={'width': 320, 'height': 740})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto((root / 'design-system/guide/index.html').as_uri())
    page.set_default_timeout(4000)
    assert page.evaluate("Object.keys(skillGuide).sort()") == names
    for name in names:
        assert page.evaluate("""name=>{
          $('brief').value='$'+name
          recommend()
          const copy=$('answer').querySelector('details[open]').innerText
          return skillGuide[name].every(line=>copy.includes(line)) &&
                 document.documentElement.scrollWidth<=innerWidth
        }""", name), name
    page.fill('#brief', 'Figma 转代码')
    page.evaluate('recommend()')
    expect(page.locator('#answer output')).to_contain_text('0 / 1')
    page.locator('#answer details input').first.check()
    progress = page.locator('#answer output')
    expect(progress).to_contain_text('1 / 1')
    extra = page.locator('#answer details').nth(1)
    extra.locator('summary').click()
    toggle, done = extra.locator('input').all()
    expect(done).to_be_disabled()
    toggle.check()
    expect(progress).to_contain_text('1 / 2')
    done.check()
    expect(progress).to_contain_text('2 / 2')
    toggle.uncheck()
    expect(done).not_to_be_checked()
    expect(progress).to_contain_text('1 / 1')
    page.fill('#brief', '$moka-typography $moka-color-system 只改字号和颜色')
    page.evaluate('recommend()')
    expect(progress).to_contain_text('0 / 2')
    expect(page.locator('#answer details input')).to_have_count(2)
    page.fill('#brief','排除 $moka-design 和 $moka-typography，只改字号')
    page.evaluate('recommend()')
    expect(page.locator('#answer')).to_contain_text('没有符合范围')
    page.fill('#brief','Figma 转代码')
    page.evaluate('recommend()')
    expect(page.locator('#answer output')).to_contain_text('0 / 1')
    page.goto(page.url.split('#')[0] + '#style')
    cases = page.locator('#sectors button')
    assert cases.count() >= 19
    for button in cases.all():
        button.click()
        pair = page.locator('#comparison>div>p').all_text_contents()
        assert len(set(pair)) == 2 and all(pair)
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    page.click('#rateStyle')
    expect(page.locator('#caseContext')).to_contain_text('会员增长')
    assert page.locator('#fields textarea').last.input_value() == ''
    page.locator('#fields textarea').last.fill('实际页面观察')
    axes = page.locator('#visualAxes fieldset')
    expect(axes).to_have_count(4)
    for row, value in zip(axes.all(), [0, 2, 2, 1]):
        row.locator('label').nth(value).click()
    expect(page.locator('#visualResult')).to_contain_text('1.25 / 2')
    expect(page.locator('#visualResult')).to_contain_text('零分项')
    assert page.locator('#fields select').last.input_value() == ''
    assert page.evaluate("summary().score===null")
    page.fill('#subject', '合成视觉样例')
    with page.expect_download() as event:
        page.click('#download')
    data=json.loads(event.value.path().read_text())
    assert [v['level'] for v in data['visual']] == [0,2,2,1]
    assert data['score'] is None
    for width in (320, 390, 768, 1440):
        page.set_viewport_size({'width': width, 'height': 820})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    page.goto(page.url.split('#')[0] + '#style')
    cases.first.click()
    page.click('#rateStyle')
    expect(page.locator('#visualResult')).to_contain_text('还需观察 4 项')
    expect(page.locator('#fields textarea').last).to_have_value('实际页面观察')
    page.uncheck('#aesthetic')
    expect(page.locator('#visualRubric')).to_be_hidden()
    assert page.evaluate('summary().rows.length===6')
    page.goto(page.url.split('#')[0] + '#compare')
    for row in data['rows']:
        row.update(state='2',note='同范围合成证据')
    for side in 'AB':
        if side=='B':
            data['visual'][0]['level']=None
            data['visual'][1]['level']=0
        page.set_input_files('#'+side+'review',dict(name='style.json',mimeType='application/json',
                                                     buffer=json.dumps(data).encode()))
    page.fill('#context','合成画板 · 320 px')
    page.click('#run')
    expect(page.locator('#result')).to_contain_text('分组对齐 · 2 → 0 · 优先复核')
    expect(page.locator('#result')).to_contain_text('首读层级 · 缺少观察，不比较')
    expect(page.locator('#result')).to_contain_text('同范围分差 0 分')
    data['visual'][0]['level']=3
    page.set_input_files('#Breview',dict(name='bad.json',mimeType='application/json',
                                         buffer=json.dumps(data).encode()))
    page.click('#run')
    expect(page.locator('#compareStatus')).to_contain_text('视觉参考分项与当前量表不匹配')
    expect(page.locator('#saveReport')).to_be_disabled()
    assert not errors, errors
    browser.close()
print(f'PASS {len(names)} skill briefs, industry comparisons and independent rubric')
