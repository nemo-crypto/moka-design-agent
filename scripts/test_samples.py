"""从目录复制所有公共模板，脱离目录检查双主题、方向和实例隔离。"""
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1] / 'design-system'
with sync_playwright() as w:
    import sys
    browser = getattr(w,sys.argv[1]).launch() if len(sys.argv)>1 else w.chromium.launch(channel='chrome')
    page = browser.new_page()
    page.set_default_timeout(3000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('request', lambda req: errors.append(req.url) if req.url.startswith('http') else None)
    page.goto((root/'catalog/index.html').as_uri())
    samples = page.evaluate("""()=>{
      const keys=Object.keys(stories).filter(k=>k!=='CHANGELOG');
      return keys.map(key=>{
        render(key);
        if(document.querySelectorAll('#rules dd').length!==5||!specs[key]||$('#snippet').hidden||!$('#remote').hidden)
          throw Error(key);
        return $('#snippet textarea').value;
      });
    }""")
    assert len(samples)==40
    page.goto((root/'catalog/index.html').as_uri()+'?storybook=https://storybook.example.org')
    page.evaluate("render(Object.keys(stories).find(key=>key!=='CHANGELOG'))")
    assert page.locator('#remote').is_visible()
    assert not errors, errors
    prefix = samples[0].split('<moka-sample')[0]
    assert all(s.startswith(prefix) for s in samples)
    markup = ''.join(s[len(prefix):] for s in samples)
    # 使用空白文档，避免沿用目录或工作台的全局定义。
    page.close()
    page=browser.new_page()
    page.set_default_timeout(4000)
    page.on('pageerror',lambda e:errors.append(str(e)))
    from tempfile import NamedTemporaryFile
    with NamedTemporaryFile(dir=root,suffix='.html',mode='w',encoding='utf-8') as standalone:
        standalone.write('<!doctype html><html data-theme="light"><meta charset="utf-8">'+prefix+prefix+markup+
                         '<moka-sample component="Radio"></moka-sample></html>')
        standalone.flush()
        page.goto(Path(standalone.name).as_uri())
    page.wait_for_function("""()=>[...document.querySelectorAll('moka-sample')].every(e=>
      e.shadowRoot?.styleSheets.length>=3 && e.shadowRoot.querySelector('#demo>*'))""")
    for width,height in [(1440,900),(1024,768),(768,1024),(390,844),(320,568)]:
        page.set_viewport_size(dict(width=width,height=height))
        for theme in ('light','dark'):
            for direction in ('ltr','rtl'):
                bad = page.evaluate("""([theme,dir])=>{
                 const doc=document.documentElement;doc.dataset.theme=theme;doc.dir=dir;
                 const bad=[...document.querySelectorAll('moka-sample')].filter(e=>{
                  const demo=e.shadowRoot.querySelector('#demo');
                  return demo.scrollWidth>demo.clientWidth+1 || e.scrollWidth>e.clientWidth+1;
                 }).map(e=>e.getAttribute('component'));
                 if(doc.scrollWidth>innerWidth)bad.push('page');
                 return bad;
                }""",[theme,direction])
                assert not bad,(width,theme,direction,bad)
    page.evaluate("document.documentElement.dir='ltr'")
    area=page.locator('moka-sample[component=ScrollArea]')
    for mode,axes in [('纵向',[False,True]),('横向',[True,False]),('双向',[True,True]),('短内容',[False,False])]:
        area.get_by_role('button',name=mode).click()
        bucket=area.get_by_role('region')
        assert bucket.evaluate('e=>[e.scrollWidth>e.clientWidth,e.scrollHeight>e.clientHeight]')==axes,mode
        if axes[1]:
            bucket.focus()
            page.keyboard.press('End')
            page.wait_for_function("""()=>document.querySelector('moka-sample[component=ScrollArea]').shadowRoot.querySelector('.scroll').scrollTop>0""")
    radios=page.locator('moka-sample[component=Radio]')
    radios.first.get_by_role('radio').first.check()
    radios.last.get_by_role('radio').nth(1).check()
    assert radios.first.get_by_role('radio').first.is_checked()
    trigger=page.locator('moka-sample[component=Dialog] button').first
    trigger.click()
    page.keyboard.press('Escape')
    from playwright.sync_api import expect
    expect(trigger).to_be_focused()
    tabs=page.locator('moka-sample[component=Tabs]')
    tab=tabs.get_by_role('tab').first
    tab.focus()
    # 等待上一弹窗的异步 close 事件，核实没有抢回焦点。
    page.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
    expect(tab).to_be_focused()
    page.keyboard.press('ArrowRight')
    expect(tabs.get_by_role('tabpanel')).to_contain_text('ETH')
    tabs.evaluate("e=>e.dir='rtl'")
    assert tab.evaluate("e=>getComputedStyle(e).direction")=='rtl'
    expect(tabs.get_by_role('tab').nth(1)).to_be_focused()
    page.keyboard.press('ArrowLeft')
    expect(tabs.get_by_role('tabpanel')).to_contain_text('SOL')
    page.keyboard.press('Home')
    expect(tab).to_be_focused()
    page.evaluate("document.documentElement.dir='ltr'")
    menu=page.locator('moka-sample[component=DropdownMenu]')
    sort=menu.get_by_role('button')
    sort.focus()
    page.keyboard.press('ArrowUp')
    expect(menu.get_by_role('menuitem').last).to_be_focused()
    page.keyboard.press('Escape')
    expect(sort).to_be_focused()
    expect(menu.get_by_role('menu')).to_be_hidden()
    page.keyboard.press('ArrowDown')
    page.keyboard.press('Enter')
    expect(menu.locator('#result')).to_have_text('按价格排序')
    expect(sort).to_be_focused()
    page.evaluate("document.body.style.fontSize='200%'")
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    if browser.browser_type.name!='firefox':
        touch=browser.new_page(has_touch=True,viewport=dict(width=390,height=844))
        touch.goto((root/'catalog/index.html').as_uri()+'#SelectMobile')
        touch.locator('#demo button').tap()
        touch.get_by_text('取消',exact=True).tap()
        trigger=touch.locator('#demo button')
        expect(trigger).to_have_attribute('aria-expanded','false')
        expect(trigger).to_have_text('选择交易对')
        expect(touch.locator('#demo select')).to_have_js_property('selectedIndex',-1)
        touch.goto((root/'catalog/index.html').as_uri()+'#Tooltip')
        touch.locator('#demo [aria-describedby=hint]').wait_for()
        touch.locator('#demo button').tap()
        assert touch.get_by_role('tooltip').is_visible()
    assert not errors,errors
    print('PASS 40 templates × 5 widths × 2 themes × 2 directions, scroll axes, radios, dialog')
    browser.close()
