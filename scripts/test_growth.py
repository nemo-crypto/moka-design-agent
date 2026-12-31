"""Web 增长实验室离线检查。"""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    page = browser.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.set_default_timeout(3000)
    page.goto((Path(__file__).resolve().parents[1]/'motion-studio/growth.html').as_uri()+'?standalone=1')
    click, find = page.click, page.locator
    expect(find('#catalog a')).to_have_count(12)
    for width, height in [(1440,900),(1024,768),(768,1024),(901,800),(375,667),(320,680)]:
        page.set_viewport_size(dict(width=width,height=height))
        for _ in range(2):
            page.wait_for_timeout(100)
            assert page.evaluate("""() => document.documentElement.scrollWidth<=innerWidth &&
                [...document.querySelectorAll('section,nav,button')].every(el=>el.scrollWidth<=el.clientWidth+1)"""),width
            click('#theme')
    click('#next')
    expect(find('#title')).to_contain_text('流失')
    click('#prev')
    page.press('#divider','ArrowRight')
    expect(find('#divider')).to_have_value('53')
    click('#plans button:last-child')
    expect(find('#bill')).to_contain_text('$576.00')
    page.press('#seats','End')
    expect(find('#bill')).to_contain_text('$5,760.00')
    click('#answers button:last-child')
    click('#answers button:first-child')
    expect(find('#question')).to_contain_text('邀请有礼模板')
    click('#back')
    click('#again')
    for _ in range(3):
        click('#plus')
    expect(find('#total')).to_contain_text('已免运费')
    click('#minus')
    expect(find('#total')).to_contain_text('22')
    for _ in range(3):
        click('#steps button:enabled')
    expect(find('#guide')).to_contain_text('已发布')
    for _ in range(3):
        click('#join')
    click('#claim')
    click('#restart')
    page.wait_for_timeout(800)
    expect(find('#claim')).to_be_disabled()
    expect(find('#reward')).to_contain_text('再邀请 3')
    for _ in range(3):
        click('#join')
    click('#fail')
    click('#claim')
    expect(find('#reward')).to_contain_text('领取失败')
    page.emulate_media(reduced_motion='reduce')
    click('#claim')
    expect(find('#reward')).to_contain_text('领取成功')
    expect(find('#claim')).to_be_disabled()
    expect(find('.particle')).to_have_count(0)
    page.keyboard.press('Control+k')
    page.fill('#query','GitHub')
    page.press('#query','ArrowDown')
    expect(find('#results button')).to_be_focused()
    page.keyboard.press('Enter')
    expect(find('dialog')).to_be_hidden()
    repos = page.evaluate('MokaGrowthSources.map(row=>row[0])')
    assert len(set(repos)) == len(repos) >= 123
    for _ in range((len(repos)-1)//12):
        click('#more')
    expect(find('#more')).to_be_hidden()
    links = find('#catalog a').evaluate_all('els=>els.map(el=>el.href)')
    from urllib.parse import unquote
    assert [unquote(link.split('?demo=')[1]) for link in links]==repos
    page.fill('#filter','Vue 重排')
    page.select_option('#category',label='基础动效')
    expect(find('#catalog a')).to_have_count(1)
    page.fill('#filter','Vue 重排 Python')
    expect(find('#catalog a')).to_have_count(0)
    click('#clearFilters')
    expect(find('#catalog a')).to_have_count(12)
    page.emulate_media(reduced_motion='no-preference')
    page.set_viewport_size(dict(width=1440,height=900))
    first = find('#lanes>div').first
    second = find('#lanes>div').last
    first.locator('button').first.drag_to(second.locator('b'))
    expect(second.locator('button')).to_have_count(2)
    second.locator('button').last.press('Enter')
    expect(first.locator('button')).to_have_count(2)
    click('#mock button:last-child')
    expect(find('#tip')).to_contain_text('分享报告')
    click('#coupon')
    expect(find('#coupon')).to_have_attribute('aria-pressed','true')
    click('#coupon')
    expect(find('#coupon')).to_have_attribute('aria-pressed','false')
    for i in range(7):
        if i:
            click('#tomorrow')
        click('#sign')
        expect(find('#sign')).to_be_disabled()
    expect(find('#score')).to_contain_text('100 模拟积分')
    expect(find('#tomorrow')).to_be_disabled()
    click('#fresh')
    expect(find('#score')).to_contain_text('连续 0 天')
    assert not errors,errors
    browser.close()
    print(f'PASS Web growth interactions, {len(repos)} references, 6 widths × 2 themes')
