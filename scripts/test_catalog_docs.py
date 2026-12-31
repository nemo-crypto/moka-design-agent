"""目录入口、示例映射、虚拟滚动和固定列回归。"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

local='--react' in sys.argv
url='http://127.0.0.1:5196/design-system/catalog/?react=1' if local else (
    Path(__file__).resolve().parents[1]/'design-system/catalog/index.html').as_uri()
slug='ui-advancedtable--virtual-scroll-with-fixed-columns'
with sync_playwright() as engine:
    browser=engine.chromium.launch(channel='chrome')
    page=browser.new_page(viewport=dict(width=1280,height=820))
    page.set_default_timeout(6000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('request',lambda req: errors.append(req.url.split('/')[2]) if req.url.startswith('http') and not req.url.startswith('http://127.0.0.1:5196/') else None)
    page.goto(url)
    assert page.locator('nav a').count()==100
    if local:
        page.locator('#recipes details').first.wait_for()
        assert page.evaluate('Object.values(mokaRecipes).flat().length')==51
        assert page.evaluate("Object.keys(mokaRecipes).filter(k=>!entries[k]&&!Object.values(usageCases).flat().includes(k))")==[]
    assert page.evaluate("Object.entries(stories).filter(([k])=>k!=='CHANGELOG').flatMap(([,v])=>v.filter(r=>r[1]==='story')).length")==233
    page.locator('[data-story="'+slug+'"]').click()
    frame=page.frame_locator('#case-'+slug+' iframe')
    frame.locator('tbody tr').first.wait_for(state='attached')
    host=frame.locator('.overflow-auto' if local else '.gridbox').first
    host.evaluate('e=>e.style.width="720px"')
    page.wait_for_timeout(250)
    cells=frame.locator('thead th')
    def positions():
        return cells.evaluate_all('cells=>cells.map(c=>Math.round(c.getBoundingClientRect().left))')
    before=positions()
    host.evaluate('e=>{e.scrollLeft=e.scrollWidth;e.scrollTop=e.scrollHeight}')
    page.wait_for_timeout(450)
    after=positions()
    assert before[:2]==after[:2] and before[-1]==after[-1] and before[3]!=after[3],(before,after)
    assert frame.locator('tbody tr').count()<60
    assert '999' in frame.locator('tbody').inner_text()
    page.locator('#theme').click()
    expect(frame.locator('html')).to_have_attribute('data-theme','dark')
    assert not errors,errors
    print('PASS docs, pinned columns and virtual scroll', 'React' if local else 'static')
