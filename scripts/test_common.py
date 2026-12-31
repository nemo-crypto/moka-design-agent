"""公共组件目录及脱离目录后的复用检查。"""
from pathlib import Path
from tempfile import NamedTemporaryFile
from playwright.sync_api import sync_playwright

base=Path(__file__).resolve().parents[1]/'design-system/catalog'
with sync_playwright() as w:
    import sys
    engine=sys.argv[1] if len(sys.argv)>1 else 'chrome'
    browser=w.chromium.launch(channel='chrome') if engine=='chrome' else getattr(w,engine).launch()
    p=browser.new_page()
    errors=[]
    p.on('pageerror',lambda e:errors.append(e))
    p.set_default_timeout(2500)
    p.goto((base/'index.html').as_uri())
    examples=p.evaluate('commonExamples')
    assert len(examples)==59
    assert p.evaluate("Object.keys(entries).every(k=>Object.values(scenes).some(s=>s.split(' ').includes(k)))")
    for width in (320,390,768,1024,1440):
        p.set_viewport_size(dict(width=width,height=800))
        for theme in ('dark','light'):
            p.click('#theme')
            for key,(_,_,markup) in examples.items():
                p.evaluate('(key)=>render(key)',key)
                prefix = '<script src="select.js"></script>\n' if key=='Cascader' else ''
                assert p.locator('#snippet textarea').input_value()==prefix+markup, key
                assert p.locator('#remote').is_hidden()
                assert p.evaluate("['html','#demo'].every(s=>{let e=document.querySelector(s);return e.scrollWidth<=e.clientWidth})"),(width,key)
    print('PASS catalog 59 x 5 x 2')
    assert not errors,errors
    p.close()
    p=browser.new_page()
    p.on('pageerror',lambda e:errors.append(e))
    p.set_default_timeout(3500)
    p.set_viewport_size(dict(width=320,height=800))
    # 保留真实 CSS 基址，让 WebKit 也能解析 common.css 中的相对导入。
    with NamedTemporaryFile(dir=base,suffix='.html',mode='w',encoding='utf-8') as html:
        html.write('<!doctype html><meta charset="utf-8">'
                   '<link rel="stylesheet" href="../library/tokens.css">'
                   '<link rel="stylesheet" href="common.css">'
                   '<main>'+''.join(v[2] for v in examples.values())+'</main>')
        html.flush()
        p.goto(Path(html.name).as_uri())
    assert p.locator('.mk-password input').evaluate(
        "el=>getComputedStyle(el).getPropertyValue('--field-edge').trim()") == 'transparent'
    p.add_script_tag(path=base/'../select.js')
    p.add_script_tag(path=base/'common.js')
    p.evaluate('MokaCommon.init(); MokaCommon.init()')
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert p.locator('.mk-stepper button').first.is_disabled()
    p.locator('.mk-stepper button').last.click()
    assert p.input_value('[type=number]')=='2'
    p.fill('[type=number]','12')
    p.press('[type=number]','Tab')
    assert p.input_value('[type=number]')=='10'
    assert p.locator('.mk-stepper button').last.is_disabled()
    p.fill('textarea','中文🎨')
    assert p.inner_text('.mk-count output')=='4 / 120'
    number=p.locator('.mk-stepper input')
    number.evaluate("el=>{el.min='-5000';el.max='5000';el.step='0.01';document.documentElement.lang='zh-CN'}")
    number.fill('-1234.56')
    number.press('Tab')
    assert p.inner_text('.mk-stepper output')=='-1,234.56'
    p.fill('[type=password]','demo')
    p.click('.mk-password button')
    assert p.input_value('.mk-password [type=text]')=='demo'
    p.locator('[type=radio]').first.press('ArrowRight')
    assert p.locator('[type=radio]').nth(1).is_checked()
    p.locator('details[name=help] summary').last.click()
    assert p.locator('details[name=help][open]').count()==1
    p.emulate_media(reduced_motion='reduce')
    assert p.eval_on_selector('.mk-skeleton','e=>getComputedStyle(e).animationName')=='none'
    otp=p.locator('[data-kind=OTPInput] input')
    otp.fill('01 23-456')
    assert otp.input_value()=='012345'
    p.locator('[data-kind=FormItem] input').fill(' ')
    assert p.locator('[data-kind=FormItem] input').get_attribute('aria-invalid')=='true'
    sheet=p.locator('[data-kind=BottomSheet]')
    sheet.get_by_text('打开').click()
    sheet.get_by_text('取消').click()
    assert not sheet.locator('dialog').is_visible()
    transfer=p.locator('[data-kind=Transfer]')
    transfer.get_by_text('加入').click()
    assert transfer.locator('select').last.locator('option').count()==1
    transfer.get_by_text('移回').click()
    assert transfer.get_by_text('移回').is_disabled()
    assert not errors,errors
    browser.close()
    print('PASS standalone')
