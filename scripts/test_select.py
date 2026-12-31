"""在真实页面点击共享菜单，不绕过交互直接给 select 赋值。"""
import sys
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
from motion import ROOT,bundle

with sync_playwright() as pw, tempfile.TemporaryDirectory() as d:
    b=getattr(pw,sys.argv[1]).launch() if len(sys.argv)>1 else pw.chromium.launch(channel='chrome')
    p=b.new_page(viewport=dict(width=1280,height=800))
    p.set_default_timeout(3000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    def go(name,fragment=''):
        p.goto((ROOT/name).as_uri()+fragment)
        p.locator('.mk-trigger:visible').first.wait_for()
        assert p.evaluate("Array.from(document.querySelectorAll('select')).every(s=>s.size>1||s.closest('.mk-picker'))")
    def trigger(key):
        return p.locator(f'.mk-picker[data-field="{key}"] .mk-trigger')
    def option(name):
        return p.get_by_role('option',name=name,exact=True)
    def bounds():
        rect=p.locator('.mk-options').bounding_box()
        assert rect['x']>=0 and rect['y']>=0 and rect['x']+rect['width']<=p.viewport_size['width']+1 and rect['y']+rect['height']<=p.viewport_size['height']+1,rect
    go('motion-studio/index.html')
    trigger('device').click()
    bounds()
    p.keyboard.press('End')
    p.keyboard.press('Enter')
    assert p.input_value('#device')=='320x568'
    assert p.locator('.mk-trigger:focus').count()==1
    trigger('speed').click()
    option('2').click()
    assert p.input_value('#speed')=='2'
    trigger('ease').click()
    p.keyboard.press('Escape')
    assert p.locator('.mk-options').count()==0
    p.click('[data-view=compare]')
    p.click('#export')
    p.locator('#body .mk-trigger').click()
    p.locator('.mk-option').last.click()
    assert p.locator('#body select').input_value()=='2'
    p.click('#close')
    go('design-system/catalog/index.html','#Select')
    p.locator('#demo .mk-trigger').click()
    assert p.locator('.mk-group').count()==2
    assert option('SOL/USDC').get_attribute('aria-disabled')=='true'
    p.keyboard.press('End')
    p.keyboard.press('Enter')
    assert p.locator('#demo select').input_value()=='BTC/USDC'
    p.get_by_text('单选 / 多选').click()
    p.locator('#demo .mk-trigger').click()
    option('ETH/USDT').click()
    p.locator('.mk-bar').get_by_text('确认',exact=True).click()
    assert p.locator('#demo select').evaluate('s=>s.selectedOptions.length')==2
    go('design-system/catalog/index.html','#Cascader')
    p.locator('#demo .mk-trigger').first.click()
    option('开发').click()
    assert '前端' in p.locator('#demo .mk-trigger').last.inner_text()
    for name in ['design-system/index.html','design-system/trading/index.html','design-system/library/index.html','motion-studio/growth.html','examples/wallet/index.html']:
        go(name)
        p.locator('.mk-trigger:visible').first.click()
        bounds()
        p.keyboard.press('Escape')
    demo=Path(d)/'review.html'
    demo.write_text(bundle(dict(scene='reward')))
    p.set_viewport_size(dict(width=320,height=568))
    p.goto(demo.as_uri())
    for decision in ['取消','确认']:
        trigger('device').click()
        bounds()
        option('phone 390 × 844').click()
        assert p.input_value('#device')=='1440x900'
        p.locator('.mk-bar').get_by_text(decision,exact=True).click()
    assert p.input_value('#device')=='390x844'
    p.evaluate('''()=>{
      document.documentElement.dir='rtl'
      document.getElementById('device').options[0].text='VeryLongLabel'.repeat(14)
    }''')
    trigger('device').click()
    bounds()
    assert p.locator('.mk-list').evaluate('el=>el.scrollWidth<=el.clientWidth')
    p.keyboard.press('Escape')
    assert not errors,errors
    b.close()
print('PASS shared selects, keyboard, groups, disabled, cascading, nested dialog, mobile, offline')
