"""合成画板验证跨端覆盖、证据隔离与可撤销操作。"""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

guide = Path(__file__).resolve().parents[1] / 'design-system/guide'
button = dict(id='confirm', role='button', component='Button', variant='solid',
              state='default', width=120, height=44, x=0, y=0, color='#fff')


def upload(platform, *nodes):
    files = []
    for i, node in enumerate(nodes):
        board = dict(width=320, height=720, nodes=[node])
        files.append(dict(name=f'{i}.json', mimeType='application/json', buffer=json.dumps(board).encode()))
    page.get_by_label(platform, exact=True).set_input_files(files)
    expect(page.locator('#demo')).to_be_enabled()


def download():
    with page.expect_download() as event:
        page.click('#save')
    return json.loads(event.value.path().read_text())


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    page = browser.new_page(offline=True, viewport=dict(width=320, height=740))
    page.set_default_timeout(4000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto((guide / 'index.html').as_uri())
    page.fill('#brief', '组件状态矩阵')
    page.evaluate('recommend()')
    with page.expect_popup() as popup:
        page.locator('#answer a[href="states.html"]').click()
    expect(popup.value.locator('#demo')).to_be_visible()
    popup.value.close()
    page.click('nav a[href="#platform"]')
    pending = []
    page.route('**/states.js*', lambda route: pending.append(route))
    with page.expect_request('**/states.js*'):
        page.locator('#platform a[href="states.html"]').click()
    expect(page.locator('#demo')).to_be_disabled()
    expect(page.locator('#submit')).to_be_disabled()
    pending[0].continue_()
    expect(page.locator('#demo')).to_be_enabled()
    page.click('#demo')
    demo = download()
    assert demo['synthetic'] and [i[0] for i in demo['issues']] == [1, 1, 3]
    expect(page.locator('#missing option')).to_have_count(4)
    page.select_option('#missing', label='H5 · 异常')
    page.fill('#reason', '   ')
    page.click('#exclude')
    assert download() == demo
    page.fill('#reason', '由页面统一处理 <img src=x>')
    page.click('#exclude')
    expect(page.get_by_role('button', name='撤销 H5 · 异常')).to_be_focused()
    excluded = download()
    assert [i[0] for i in excluded['issues']] == [1, 1]
    assert excluded['coverage'][1]['states']['error']['count'] == 0
    expect(page.locator('#exceptions img')).to_have_count(0)
    page.get_by_role('button', name='撤销 H5 · 异常').click()
    expect(page.locator('#missing')).to_be_focused()
    assert download() == demo
    for _ in range(4):
        page.fill('#reason', '合成样例排除理由'*20)
        page.click('#exclude')
    expect(page.locator('#scope')).to_be_hidden()
    expect(page.locator('#resultText')).to_contain_text('不适用 4 项')
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    page.get_by_role('button', name='撤销 H5 · 异常').click()
    expect(page.locator('#scope')).to_be_visible()
    upload('Web', button, dict(button, color='rgb(255, 255, 255)'), dict(button, state='hover'))
    first = download()
    assert not first['synthetic'] and len(first['issues']) == 4
    assert first['coverage'][0]['states']['default']['count'] == 2
    assert not any(row['loaded'] for row in first['coverage'][1:])
    expect(page.locator('#missing option')).to_have_count(4)
    page.select_option('#missing', label='Web · 加载')
    page.fill('#reason', '同步操作')
    page.press('#reason', 'Enter')
    assert len(download()['issues']) == 3
    upload('Web', button, dict(button, color='rgb(255, 255, 255)'), dict(button, state='hover'))
    assert download() == first
    upload('Android', button, dict(button, color='#000'), dict(button, state='error', height=48),
           dict(button, variant='outline', id='<img src=x onerror=bad()>'))
    report = download()
    assert [i[0] for i in report['issues']] == [1, 1, 2, 3, 3, 3, 3]
    assert '#000' in report['issues'][2][1] and '#fff' in report['issues'][2][1]
    assert any('只提交一次' in text for _, text in report['issues'])
    assert report['coverage'][3]['states']['hover']['hint'] == '按设备复核'
    page.select_option('#missing', label='Android · 悬浮')
    page.fill('#reason', '仅触摸设备')
    page.click('#exclude')
    report = download()
    assert report['coverage'][3]['states']['hover']['reason'] == '仅触摸设备'
    upload('Android', button, dict(button, state='invalid'))
    expect(page.locator('#message')).to_contain_text('未更新')
    assert download() == report
    page.select_option('#component', index=1)
    expect(page.locator('#exceptions button')).to_have_count(0)
    assert all('Web' not in title for title in page.locator('#missing option').all_text_contents())
    expect(page.locator('#issues')).to_contain_text('<img')
    expect(page.locator('#issues img')).to_have_count(0)
    for width in (320, 375, 768, 1440):
        page.set_viewport_size(dict(width=width, height=800))
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), width
    page.click('#reset')
    expect(page.locator('#save')).to_be_disabled()
    expect(page.locator('#matrix')).to_be_hidden()
    page.evaluate("document.querySelector('#submit').click();document.querySelector('#submit').click()")
    expect(page.locator('#resultTextDemo')).to_contain_text('已发送 1 次')
    page.click('#offline')
    for name in ('submit', 'success', 'fail'):
        expect(page.locator('#'+name)).to_be_disabled()
    page.click('#lookup')
    page.click('#success')
    expect(page.locator('#submit')).to_have_text('撤销收藏')
    page.click('#submit')
    page.click('#late')
    expect(page.locator('#resultTextDemo')).to_have_text('已收藏 · 提交中 · 已发送 2 次')
    page.click('#fail')
    expect(page.locator('#submit')).to_have_text('撤销收藏')
    page.click('#submit')
    page.click('#success')
    expect(page.locator('#resultTextDemo')).to_have_text('未收藏 · 可操作 · 已发送 3 次')
    assert not errors, errors
    browser.close()
print('PASS platform state coverage, style drift, import isolation, retry, undo and stale receipts')
