"""离线验证设计系统预览、主题快照和交互。"""
from pathlib import Path
from playwright.sync_api import sync_playwright

url = (Path(__file__).resolve().parents[1]/'design-system/index.html').as_uri()
with sync_playwright() as w:
    browser = w.chromium.launch(channel='chrome')
    for width, columns in [(320,4), (390,4), (768,8), (1440,12)]:
        page = browser.new_page(viewport={'width':width,'height':860}, color_scheme='light')
        page.set_default_timeout(3000)
        errors = []
        page.on('pageerror', lambda error: errors.append(error))
        page.add_init_script("Object.defineProperty(navigator,'clipboard',{value:null})")
        page.goto(url)
        assert page.locator('nav').evaluate('el=>el.scrollWidth<=el.clientWidth')
        assert page.locator('nav a').evaluate_all('links=>links.every(el=>el.scrollWidth<=el.clientWidth && el.getBoundingClientRect().right<=innerWidth)')
        for name, selector in [('overview','.hero'), ('color','.chips'), ('type','#spec'),
                               ('layout','.grid'), ('components','#amount'), ('icons','.icons')]:
            page.locator(f'nav a[href="#{name}"]').click()
            page.wait_for_selector(selector)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), (width,name)
            if name == 'overview':
                assert not page.get_by_role('link', name='现货交易工作台').count()
            if name == 'color':
                assert page.locator('.chips button').count() == 12
                for style in ('violet','grove','ink','wave'):
                    page.select_option('#style', style)
                    for mode in ('light','dark'):
                        assert page.evaluate('getComputedStyle(document.documentElement).colorScheme') in (mode,'light dark')
                        if width == 1440:
                            with page.expect_download() as download:
                                page.click('#export')
                            item = download.value
                            assert item.suggested_filename == f'moka-{style}-{mode}.css'
                            css = item.path().read_text()
                            assert 'light-dark(' not in css and '--accent: #' in css and ': ;' not in css
                        page.click('#mode')
            if name == 'type':
                page.fill('#spec','<abc>中文')
                assert page.locator('.sample').all_text_contents() == ['<abc>中文']*5
            if name == 'layout':
                assert page.locator('.grid i').count() == columns
            if name == 'components':
                field = page.locator('#amount')
                for style in ('violet','grove','ink','wave'):
                    page.select_option('#style', style)
                    for mode in ('light','dark'):
                        field.fill('121212')
                        assert field.evaluate('''e=>{
                            const s=getComputedStyle(e);
                            return s.outlineStyle==='none' && s.boxShadow==='none'
                                && s.borderColor===getComputedStyle(document.querySelector('form .primary')).borderColor;
                        }'''), (width,style,mode)
                        page.click('#mode')
                for amount, tone in [('0','error'),('1.234','error'),('1.20','success')]:
                    page.fill('#amount',amount)
                    page.click('form .primary')
                    assert page.get_attribute('#msg','data-tone') == tone
                    if tone == 'error':
                        assert field.evaluate("e=>e.matches(':focus') && getComputedStyle(e).borderColor===getComputedStyle(document.querySelector('#msg')).color")
                page.click('button[type=reset]')
                assert not field.get_attribute('aria-invalid')
                assert not page.input_value('#amount')
            if name == 'icons':
                page.wait_for_selector(".icons button")
                page.select_option("#ic-source", "moka")
                expected=page.evaluate("Object.keys(window.mokaIcons).map(name=>'moka:'+name).sort()")
                assert expected
                page.wait_for_function("()=>document.querySelector('.icons button')?.value.startsWith('moka:') && !document.querySelector('.icons').hasAttribute('aria-busy')")
                actual=[]
                while True:
                    ids=page.locator('.icons button').evaluate_all("buttons=>buttons.map(b=>b.value)")
                    assert ids and not set(actual).intersection(ids)
                    actual.extend(ids)
                    if page.is_disabled('#ic-next'):
                        break
                    page.click('#ic-next')
                    page.wait_for_function("first=>document.querySelector('.icons button')?.value!==first && !document.querySelector('.icons').hasAttribute('aria-busy')",arg=ids[0])
                assert sorted(actual)==expected, (width,len(actual),len(expected))
                page.locator('.icons button').first.click()
                assert page.input_value('dialog textarea').startswith('<svg')
        page.keyboard.press('Escape')
        page.click('nav a[href="#overview"]')
        page.click('#mode')
        page.click('main a[href*="wallet"]')
        assert page.locator('section').evaluate('el=>getComputedStyle(el).backgroundColor') == 'rgb(27, 32, 52)'
        assert not errors, errors
        print('PASS studio', width)
        page.close()
    browser.close()
