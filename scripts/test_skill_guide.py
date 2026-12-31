"""验证离线技能说明、行业对照和评分隔离。"""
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
    page.goto(page.url.split('#')[0] + '#style')
    cases = page.locator('#sectors button')
    assert cases.count() >= 15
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
    assert not errors, errors
    browser.close()
print(f'PASS {len(names)} skill briefs, industry comparisons and independent rubric')
