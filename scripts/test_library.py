"""离线检查交易主题、断点和源变量导出。"""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as w:
    browser = w.chromium.launch(channel='chrome')
    p = browser.new_page()
    p.set_default_timeout(4000)
    errors = []
    p.on('pageerror', lambda e: errors.append(e))
    p.goto((root/'design-system/index.html').as_uri())
    p.click('.library-link')
    for width in (320,768,769,1440):
        p.set_viewport_size(dict(width=width,height=800))
        for theme in ('light','dark'):
            if p.get_attribute('html','data-theme')!=theme:
                p.click('#mode')
            for trade,up,down in [('green-red','p2','p3'),('red-green','p3','p2'),('red-blue','p3','p6')]:
                p.select_option('#trade',trade)
                values=p.evaluate("""()=>{
                  const s=getComputedStyle(document.documentElement)
                  return Object.fromEntries(Object.keys(library).map(k=>[k,s.getPropertyValue(k).trim()]))
                }""")
                assert len(values)==354 and all(values.values())
                assert values['--color-bg']==('#ffffff' if theme=='light' else '#080808')
                assert values['--color-trade-up']==values['--color-'+up]
                assert values['--color-trade-down']==values['--color-'+down]
                assert values['--font-size-hm-56']==('32px' if width<=768 else '56px')
                assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'), width
    p.select_option('#group','colors')
    assert p.locator('article').count()==224
    assert p.locator('.color-pair button').count()==448
    p.check('#changed')
    assert p.locator('article').count()==118
    p.uncheck('#changed')
    p.fill('[type=search]','--color-bg')
    card=p.locator('article').filter(has=p.get_by_role('button',name='--color-bg',exact=True))
    assert card.locator('.color-pair code').all_text_contents()==['#ffffff','#080808']
    p.fill('[type=search]','--cf-color-market-up')
    assert p.locator('article').count()==1
    p.click('summary')
    assert 'var(--color-p2)' in p.inner_text('details')
    with p.expect_download() as download:
        p.click('#json')
    assert len(json.loads(download.value.path().read_text()))==354
    assert not errors,errors
    browser.close()
    print('PASS library: 24 combinations, search, aliases and JSON')
