"""检查组件标识、视觉建议、采集隐私和离线报告。"""
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import expect, sync_playwright

root = Path(__file__).resolve().parents[1]
url = (root / 'design-system/guide/index.html').as_uri()


def analyze(nodes):
    return page.evaluate('nodes=>pageReview.analyze({nodes})', nodes)


with TemporaryDirectory() as directory, sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    page = browser.new_page(offline=True, viewport={'width': 320, 'height': 740})
    page.set_default_timeout(4000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_content("""
    <main>
      <button data-moka-id="save" data-moka-role="button" data-moka-origin="custom"
        data-moka-implementation="SaveControl" data-moka-variant="solid"
        data-moka-state="default">private-text</button>
      <input type="password" data-moka-id="code" data-moka-role="input" value="private-value">
      <div style="opacity:.8"><div data-moka-id="a" data-moka-role="text"
        style="background:white;color:#ddd">private-text</div></div>
      <div data-moka-id="b" data-moka-role="text"
        style="background:linear-gradient(red,blue) white;color:white">private-text</div>
    </main>""")
    page.add_script_tag(path=root / 'scripts/capture-layout.js')
    captured = page.evaluate("captureLayout(document.querySelector('main'))")
    assert 'private-' not in json.dumps(captured)
    button, password, faded, gradient = captured['nodes']
    assert button['component'] == 'Button' and button['implementation'] == 'SaveControl'
    assert password['component'] == 'PasswordInput'
    assert faded['complexBackground'] and gradient['complexBackground']
    page.set_content('''<main style="height:200px"><button data-moka-id="save" data-moka-role="button"
        style="white-space:nowrap;width:100px;height:44px;font:16px monospace">1234567</button></main>''')
    page.add_script_tag(path=root / 'scripts/capture-layout.js')
    normal = page.evaluate("captureLayout(document.querySelector('main'))")
    page.evaluate("document.querySelector('button').style.fontSize='32px'")
    enlarged = page.evaluate("captureLayout(document.querySelector('main'))")
    page.goto(url + '#lint')
    compare = '([a,b])=>pageReview.compare(a,b)'
    assert any('横向溢出' in r for r in page.evaluate(compare, [normal, enlarged]))
    assert not page.evaluate(compare, [enlarged, enlarged])
    del normal['nodes'][0]['contentWidth']
    assert not page.evaluate(compare, [normal, enlarged])
    good = page.evaluate('componentSample(false)')
    bad = page.evaluate('componentSample(true)')
    changes = page.evaluate(compare, [good, bad])
    assert len(changes) == 3 and all(any(key in r for r in changes)
                                     for key in ('文字对比度', '纵向溢出', '同规格多实现')), changes
    assert not page.evaluate(compare, [good, dict(bad, width=375)])
    good['nodes'][1]['complexBackground'] = True
    assert not any('文字对比度' in r for r in page.evaluate(compare, [good, bad]))
    assert analyze([faded, gradient])['stats']['skipped'] == 2
    page.click('#reuseBad')
    advice = page.locator('#pageAdvice')
    expect(advice.locator('article')).to_have_count(5)
    expect(advice).to_contain_text('2 个实现标识')
    expect(advice).to_contain_text('内容超高 24')
    expect(advice).to_contain_text('2.08')
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    link = advice.locator('a').first.evaluate('el=>el.href')
    catalog = browser.new_page(offline=True)
    catalog.goto(link)
    assert catalog.evaluate("location.hash==='#Button'&&!!stories.Button")
    catalog.close()
    page.click('#reuseGood')
    expect(advice.locator('article')).to_have_count(0)
    board = page.evaluate('componentSample(true)')
    first, second, hint = board['nodes']
    twin = dict(first, id='other', background='rgb(24, 76, 56)')
    matches = analyze([first, twin])['issues']
    assert len(matches) == 1 and '公共组件' in matches[0]['title']
    assert not analyze([dict(first, origin='library'), dict(twin, origin='library')])['issues']
    for key in ('variant', 'state', 'role'):
        distinct = dict(second, **{key: 'other'})
        assert not any('不一致' in r['title'] or '实现标识' in r['title']
                       for r in analyze([first, distinct])['issues'])
    assert not analyze([dict(hint, visible=False), dict(second, role='decoration')])['issues']
    for color in ('#fff0', 'rgba(0,0,0,.5)', 'rgb(300,2,2)', 'inherit'):
        assert analyze([dict(hint, color=color)])['stats']['skipped'] == 1
    gray = dict(hint, height=44, color='#888')
    assert len(analyze([gray])['issues']) == 1
    assert not analyze([dict(gray, fontSize=24)])['issues']
    assert not analyze([dict(gray, fontSize=19, fontWeight=700)])['issues']
    names = page.evaluate("[...Object.keys(stories),...Object.keys(commonExamples)].filter(k=>k!=='CHANGELOG')")
    assert len(set(names)) == 99
    assert len(analyze([dict(first, id=name, component=name) for name in names])['issues']) == 99
    page.goto(url + '#compare')
    board['nodes'][0]['implementation'] = '<img src=x onerror=bad()>'
    page.set_input_files('#Bboard', dict(name='board.json', mimeType='application/json',
                                        buffer=json.dumps(board).encode()))
    page.set_input_files('#Aboard', dict(name='before.json', mimeType='application/json',
                                        buffer=json.dumps(page.evaluate('componentSample(false)')).encode()))
    page.fill('#context', '合成验证')
    page.click('#run')
    expect(page.locator('#result')).to_contain_text('2 个实现标识')
    with page.expect_download() as event:
        page.click('#saveReport')
    file = Path(directory) / 'output.html'
    event.value.save_as(file)
    html = file.read_text()
    assert '新增风险 · 3 项' in html
    assert '内容超高' in html and '&lt;img' in html and '<img src=x' not in html
    assert not errors, errors
    browser.close()
print('PASS 99 catalog groups, visual checks, variant separation, safe capture and HTML')
