"""验证资源库分页、画面差异和离线场景。"""
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, expect
from motion import STUDIO, bundle
from motion_presets import presets, business

with sync_playwright() as pw, TemporaryDirectory() as d:
    browser = pw.chromium.launch(channel='chrome')
    page = browser.new_page()
    errors = []
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto((STUDIO/'index.html').as_uri())
    page.click('nav [data-view=library]')
    assert page.evaluate("scenes.filter(row=>row[0].startsWith('fx-'))")==list(presets())
    page.goto((STUDIO/'index.html').as_uri()+'?shelf=new')
    groups = [('炫彩加载',40),('文案加载',40)] + [(group,len(names.split())) for _,group,names in business]
    expect(page.locator('#matchCount')).to_have_text(f'{sum(n for _,n in groups)} 项')
    for group, count in groups:
        page.select_option('#collection',value=group)
        expect(page.locator('#matchCount')).to_have_text(f'{count} 项')
    page.click('#clearLibrary')
    page.select_option('#modeFilter','edit')
    page.fill('#findScene','通知叠放 侧边滑入')
    expect(page.locator('#stage canvas')).to_have_count(5)
    page.fill('#findScene','')
    page.click('#clearLibrary')
    page.select_option('#modeFilter','edit')
    ids = []
    while True:
        ids += page.evaluate('cards.map(item=>item.spec.scene)')
        assert page.evaluate('cards.length<=20 && cards.every(item=>item.canvas.width<=590 && item.canvas.height<=360)')
        if page.is_disabled('#pageNext'):
            break
        page.click('#pageNext')
    assert sorted(ids)==sorted(page.evaluate('scenes.map(row=>row[0])'))
    page.fill('#findScene','不匹配的关键词')
    expect(page.locator('#stage canvas')).to_have_count(0)
    page.fill('#findScene','优惠券 翻转')
    expect(page.locator('#stage canvas')).to_have_count(1)
    page.locator('#stage canvas').press('Enter')
    assert page.evaluate("view==='studio' && s.scene==='fx-promo-0-1' && !s.thumbnail")
    assert page.evaluate('cards[0].canvas.width===s.device[0]')
    page.evaluate("""()=>{
      const canvas=document.createElement('canvas'),seen=new Set()
      for(const [scene] of scenes.filter(row=>row[0].startsWith('fx-'))){
        const spec={...defaults,scene,title:'',device:[176,216],variant:1}
        const frames=[356,517,624,794].map(ms=>{draw(canvas,spec,ms);return canvas.toDataURL()})
        const key=frames.join()
        if(seen.has(key)||new Set(frames).size<2)throw Error(scene)
        seen.add(key)
      }
    }""")
    html=Path(d)/'offline.html'
    html.write_text(bundle(dict(scene='fx-promo-0-1',title='优惠券')))
    page.goto(html.as_uri())
    assert page.evaluate("s.scene==='fx-promo-0-1' && view==='preview'")
    assert not errors,errors
    browser.close()
    print('PASS library pages, thumbnails, preset frames, search and standalone HTML')
