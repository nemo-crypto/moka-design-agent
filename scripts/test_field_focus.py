"""验证目录输入框的焦点、校验和布局稳定性。"""
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

catalog = Path(__file__).resolve().parents[1] / 'design-system/catalog/index.html'
with sync_playwright() as w:
    browser = w.chromium.launch(channel='chrome')
    page = browser.new_page()
    page.set_default_timeout(3000)
    for width in (320, 390, 768, 1024, 1440):
        for theme in ('light', 'dark'):
            page.set_viewport_size(dict(width=width, height=850))
            page.goto(catalog.as_uri() + '?size=' + str(width) + theme + '#Form')
            page.evaluate('t => document.documentElement.dataset.theme=t', theme)
            first, second = page.locator('#demo input').all()
            first.fill('21212')
            offset = 'e => e.offsetTop'
            top = second.evaluate(offset)
            first.press('Tab')
            expect(second).to_be_focused()
            expect(first).to_have_attribute('aria-invalid', 'true')
            assert top == second.evaluate(offset)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            for field in (first, second):
                assert field.evaluate("""e => {
                    const s = getComputedStyle(e);
                    const token = e.matches(':focus') ? '--color-l3' : '--color-l4';
                    const probe = document.createElement('span');
                    e.parentElement.append(probe);
                    probe.style.color = 'var(' + token + ')';
                    const color = getComputedStyle(probe).color;
                    probe.remove();
                    return s.borderColor === color && s.outlineStyle === 'none'
                        && s.boxShadow === 'none' && s.borderWidth === '2px';
                }"""), (width, theme)
    first.fill('taken@example.com')
    second.fill('other@example.com')
    second.press('Enter')
    expect(second).to_be_focused()
    expect(page.locator('#demo')).to_contain_text('两次邮箱不一致')
    second.fill('taken@example.com')
    second.press('Enter')
    expect(first).to_be_focused()
    first.press('Tab')
    expect(page.locator('#demo')).to_contain_text('邮箱已占用')
    page.emulate_media(forced_colors='active')
    expect(second).to_have_css('outline-style', 'solid')
    browser.close()
    print('PASS Form focus, validation, high contrast, 5 widths × 2 themes')
