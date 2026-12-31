"""离线验证主题切换不会重置登录状态。"""
from pathlib import Path
import json
settings=json.loads((Path(__file__).resolve().parents[1]/"moka.json").read_text())
heights={w:h for w,h in settings["screens"].values()}
from playwright.sync_api import sync_playwright,expect
url=(Path(__file__).resolve().parents[1]/'examples/login/index.html').as_uri()
with sync_playwright() as w:
    b=w.chromium.launch(channel='chrome')
    for width in settings["widths"]:
        p=b.new_page(viewport={'width':width,'height':heights.get(width,844)},color_scheme='dark')
        errors=[]
        p.on('pageerror',lambda e:errors.append(e))
        p.on('request',lambda r:errors.append(r.url) if r.url.startswith('http') else None)
        p.goto(url)
        toggle=p.locator('#theme')
        def check(mode):
            expect(p.locator('html')).to_have_attribute('data-theme',mode)
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert toggle.bounding_box()['width']>=44
        check('dark')
        if width==390:p.screenshot(path='/tmp/moka-login-dark.png')
        p.emulate_media(color_scheme='light')
        check('light')
        p.fill('#email','demo@example.com')
        p.fill('#password','example')
        p.click('#eye')
        toggle.click()
        check('dark')
        assert p.input_value('#email')=='demo@example.com'
        assert p.get_attribute('#password','type')=='text' and p.input_value('#password')=='example'
        p.click('#submit')
        toggle.click()
        check('light')
        assert p.is_disabled('#submit')
        expect(p.locator('#status')).to_contain_text('不正确')
        toggle.click()
        check('dark')
        assert p.get_attribute('#password','aria-invalid')=='true'
        assert '不正确' in p.inner_text('#status')
        assert p.evaluate('Object.keys(localStorage)')==['moka-login-theme']
        p.reload()
        check('dark')
        assert not errors,errors
        print('PASS',width)
        p.close()
    b.close()
