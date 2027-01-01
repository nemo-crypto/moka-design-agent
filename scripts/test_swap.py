"""只操作离线合成页面，覆盖签名失效、重复广播防护及回执乱序。"""
import json
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

guide = Path(__file__).resolve().parents[1] / 'design-system/guide'
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    page = browser.new_page(offline=True, viewport=dict(width=320, height=780))
    page.set_default_timeout(4000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto((guide / 'index.html').as_uri() + '#simulate')
    page.click('#simulate a[href="swap.html"]')

    def run(*ids):
        for name in ids:
            page.click('#' + name)

    def locked(*ids):
        for name in ids:
            expect(page.locator('#' + name)).to_be_disabled()

    locked('save', 'send', 'query', 'credit')
    run('sign')
    locked('sign', 'late', 'send')
    run('account')
    expect(page.locator('#context')).to_contain_text('账户 B')
    for cause in ('reject', 'network', 'expire'):
        locked('approve', 'sign', 'send')
        expect(page.locator('#quote')).to_contain_text('已失效')
        run('fresh', 'sign', 'late')
        expect(page.locator('#note')).to_contain_text('已忽略旧签名')
        locked('send')
        if cause != 'reject':
            run('approve')
        run(cause)
    run('fresh', 'sign', 'approve', 'send')
    page.evaluate("document.querySelector('#send').click()")
    for _ in range(2):
        run('timeout')
        locked('sign', 'send', 'fresh', 'credit')
        expect(page.locator('#swap .primary')).to_have_text('查询原记录')
        expect(page.locator('#swap .primary:disabled')).to_have_count(0)
        run('query')
        expect(page.locator('#note')).to_contain_text('T1')
    run('timeout', 'fail')
    locked('send', 'sign', 'confirm')
    run('fresh', 'sign', 'approve', 'send', 'timeout', 'confirm')
    locked('fail', 'sign', 'send', 'fresh', 'query')
    expect(page.locator('#stage')).to_contain_text('等待入账')
    run('credit')
    locked('credit', 'send', 'sign', 'fresh')
    expect(page.locator('#note')).to_contain_text('账户 B 收到')
    for width in (320, 390, 768, 1440):
        page.set_viewport_size(dict(width=width, height=780))
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    with page.expect_download() as file:
        run('save')
    data = json.loads(file.value.path().read_text())
    events = data['events']
    assert data['synthetic'] and events[-1]['stage'] == 'done'
    assert [e['sends'] for e in events if e['action'] == 'send'] == [1, 2]
    assert all(a['stage'] == b['before'] for a, b in zip(events, events[1:]))
    page.once('dialog', lambda d: d.accept())
    run('reset')
    expect(page.locator('#sign')).to_be_focused()
    expect(page.locator('#history li')).to_have_count(0)
    assert not errors, errors
    browser.close()
print('PASS simulated swap, delayed signature, unknown outcome, reconciliation and export')
