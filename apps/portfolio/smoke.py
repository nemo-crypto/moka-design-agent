"""从仓库 Python 环境运行。可传本地或已部署的站点根地址。"""
import sys
from playwright.sync_api import expect, sync_playwright

origin = (sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:3186').rstrip('/')
with sync_playwright() as w:
    browser = w.chromium.launch(channel='chrome')
    page = browser.new_page(reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    libraries = {}
    for lang in ('zh', 'en'):
        for route in ('', '/work/motion', '/work/system', '/work/wallet'):
            assert page.goto(f'{origin}/{lang}{route}').status == 200
            expect(page.locator('h1')).to_have_count(1)
            expect(page.locator('footer a[href*="github.com"], .talk, #contact')).to_have_count(0)
            trigger = page.locator('header .contact')
            trigger.click()
            card = page.get_by_role('dialog')
            expect(card).to_contain_text('Virtuos_z')
            expect(card.locator('a')).to_have_attribute('href', 'mailto:zhoug285@gmail.com')
            page.keyboard.press('Escape')
            expect(trigger).to_be_focused()
            if not route:
                assert page.locator('a.lab').evaluate_all('els => els.map(e => e.getAttribute("href"))') == [
                    f'/{lang}/motion-studio/', f'/{lang}/design-system/icon-library.html',
                    f'/{lang}/design-system/font-library.html', f'/{lang}/design-system/catalog/']
                libraries[lang] = page.locator('a.lab').evaluate_all('els => els.map(e => e.href)')
            else:
                assert page.locator('main a.contact').get_attribute('href').startswith(f'/{lang}/')
            for width in (320,390,768,1024,1440):
                page.set_viewport_size(dict(width=width,height=900))
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(lang,route,width)
    page.goto(origin)
    expect(page).to_have_url(origin+'/zh')
    expect(page.locator('vercel-live-feedback, iframe[src*="vercel.live"]')).to_have_count(0)
    if '--libraries' in sys.argv:
        preview = browser.new_page()
        for links in libraries.values():
            for link, title in zip(links, ('Motion Studio', '图标库', '字体库', '公共组件库')):
                response = preview.goto(link, wait_until='domcontentloaded', timeout=60000)
                assert response.status == 200 and preview.url == link, (link, preview.url)
                assert title in preview.title(), (link, preview.title())
                if title == '图标库':
                    assert preview.locator('.asset-links a').evaluate_all(
                        'els => els.every(e => e.pathname.split("/")[1] === location.pathname.split("/")[1])')
        preview.close()
        print('PASS zh/en × 4 same-origin libraries')
    page.locator('.theme').click()
    expect(page.locator('html')).to_have_attribute('data-theme','light')
    slider = page.get_by_role('slider')
    slider.press('ArrowRight')
    expect(slider).to_have_attribute('aria-valuenow','10')
    page.locator('.reset').click()
    expect(slider).to_have_attribute('aria-valuenow','0')
    page.locator('.wallet').click()
    expect(page).to_have_url(origin+'/zh/work/wallet')
    expect(page.locator('html')).to_have_attribute('data-theme','light')
    page.get_by_text('EN',exact=True).click()
    expect(page).to_have_url(origin+'/en/work/wallet')
    assert not errors, errors
    print('PASS 8 routes × 5 widths, language, theme, rotation and navigation')
