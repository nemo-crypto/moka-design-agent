"""检查三个库之间的往返、主题状态及动效工作视图中的导航可达性。"""
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    for base in ['http://127.0.0.1:5173/design-system/',(root/'design-system').as_uri()+'/']:
        page=browser.new_page(offline=base.startswith('file:'))
        page.set_default_timeout(4500)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(base+'icon-library.html')
        page.click('#appearance')
        for width in [1440,768,390,320]:
            page.set_viewport_size(dict(width=width,height=900))
            for title in ['动效库','字体库','动效库','图标库']:
                page.locator('.asset-links').get_by_text(title,exact=True).click()
                page.wait_for_selector('.asset-links [aria-current]')
                assert page.inner_text('.asset-links [aria-current]')==title
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                if title=='动效库':
                    assert page.evaluate('view')=='library'
                    for view in ['studio','compare','library']:
                        page.click(f'nav button[data-view="{view}"]')
                        assert page.locator('.asset-links a:visible').count()==3
                if base.startswith('http'):
                    assert page.evaluate('document.documentElement.dataset.theme||document.documentElement.dataset.mode')=='light'
        assert not errors,errors[:3]
        print('PASS',base)
        page.close()
    browser.close()
