"""Search 的四个本地示例，验证规格、交互和双向排版。"""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1] / 'design-system/catalog'
sizes = {'playground':[48], 'type':[48,48], 'size':[32,40,48], 'state':[48]*10}
with sync_playwright() as w:
    browser = w.chromium.launch(channel='chrome')
    page = browser.new_page()
    page.set_default_timeout(3000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    for name, heights in sizes.items():
        page.goto((root/'preview.html').as_uri()+'?story=ui-search--'+name)
        for width in (320,390,768,850,1440):
            page.set_viewport_size(dict(width=width,height=800))
            for theme in ('light','dark'):
                for direction in ('rtl','ltr'):
                    page.evaluate("""([t,d])=>{
                        document.documentElement.dataset.theme=t;
                        document.documentElement.dir=d;
                    }""", [theme,direction])
                    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), (name,width)
                    assert page.locator('.search-control').evaluate_all('els=>els.map(e=>e.offsetHeight)') == heights
        if name == 'state':
            expect(page.locator('input:disabled')).to_have_count(2)
            expect(page.locator('input[aria-invalid=true]')).to_have_count(2)
        if name != 'playground':
            continue
        field = page.get_by_role('searchbox')
        result = page.locator('.search-result')
        clear = page.locator('.search-clear')
        expect(clear).to_be_hidden()
        field.fill('BTC')
        expect(clear).to_be_visible()
        field.dispatch_event('keydown',dict(key='Enter',isComposing=True))
        expect(result).to_contain_text('Not searched yet')
        field.press('Enter')
        expect(result).to_contain_text('BTC')
        clear.click()
        expect(field).to_be_focused()
        expect(field).to_have_value('')
        expect(result).to_contain_text('BTC')
        page.set_viewport_size(dict(width=320,height=640))
        field.fill('x'*220)
        field.press('Enter')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    page.goto((root/'index.html').as_uri()+'#Search/ui-search--playground')
    expect(page.frame_locator('#case-ui-search--playground iframe').get_by_role('searchbox')).to_be_visible()
    assert not errors, errors
    browser.close()
    print('PASS Search × 4 stories × 5 widths × 2 themes × 2 directions, IME and clear')
