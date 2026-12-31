"""逐项检查交互研究的实装、弹窗与窄屏布局。"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys

root = Path(__file__).resolve().parents[1]
url = sys.argv[1] if len(sys.argv)>1 else (root/'motion-studio/index.html').as_uri()
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    page = browser.new_page(reduced_motion='reduce')
    page.set_default_timeout(3200)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(url+'?shelf=bits')
    assert not errors, errors[:3]
    rows = page.evaluate('library.filter()')
    assert len(rows)==114 and len(set(r['id'] for r in rows))==114, len(rows)
    seen = []
    while True:
        cards = page.locator('#stage .example')
        for width in (320,390,768,1440):
            page.set_viewport_size({'width':width,'height':900})
            issues = cards.evaluate_all("""cards=>cards.filter(c=>{
              const root=c.firstElementChild.shadowRoot
              return !root || !root.querySelector('section')?.offsetWidth ||
                 [...root.querySelectorAll('main,footer,section')].some(n=>n.scrollWidth>n.clientWidth+2)
            }).map(c=>c.dataset.demo)""")
            assert not issues,(width,issues,errors[:3])
        for card in cards.all():
            name = card.get_attribute('data-demo')
            seen.append(name)
            if rows[len(seen)-1].get('hover'):
                area=card.locator('section')
                area.hover(position={'x':22,'y':23})
                before=area.screenshot()
                area.hover(position={'x':int(area.bounding_box()['width']*.8),'y':91})
                if name=='study/warm-tooltip':
                    assert area.locator('aside').evaluate('e=>getComputedStyle(e).opacity')=='1'
                else:
                    assert before!=area.screenshot(),name
                card.locator('footer button').last.click()
                area.locator('canvas,button').first.press('ArrowRight')
            if card.locator('canvas').count():
                changed = card.evaluate("""c=>{
                  const r=c.firstElementChild.shadowRoot, a=r.querySelector('canvas')
                  const prev=a.toDataURL()
                  const slider=r.querySelector('input[max="1000"]')
                  if(slider){slider.value=287;slider.dispatchEvent(new Event('input'));return prev!==a.toDataURL()}
                  r.querySelector('footer button:last-child').click()
                  r.querySelector('footer button').click()
                  return prev!==a.toDataURL()
                }""")
                assert changed,(name,errors[:2])
            elif name=="study/context-meter":
                card.locator("input").fill("92")
                assert card.locator("output").inner_text()=="92%"
            else:
                card.locator('footer button').first.click()
            card.locator('.present').click()
            modal = page.locator('dialog.experience')
            assert modal.locator('main').is_visible(),name
            assert modal.locator('a').last.get_attribute('href')==rows[len(seen)-1]['source']
            modal.get_by_text('重置示例').click()
            page.keyboard.press('Escape')
            modal.wait_for(state='hidden')
            assert not errors,(name,errors[:3])
        if page.locator('#pageNext').is_disabled():
            break
        page.click('#pageNext')
    assert seen==[r['id'] for r in rows]
    page.click('#clearLibrary')
    page.fill('#findScene','react bits')
    assert page.evaluate('library.filter().length')==114
    page.fill('#findScene','React Bits hover')
    assert page.evaluate('library.filter().filter(r=>r.hover).length')==40
    print('114 demos OK',url)
    browser.close()
