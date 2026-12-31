"""本地场景与交易模拟回归，可选传入 Storybook index.json 核对目录。"""
from pathlib import Path
import sys,json
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'design-system'
with sync_playwright() as w:
    b=w.chromium.launch(channel='chrome')
    p=b.new_page(viewport=dict(width=320,height=840))
    p.set_default_timeout(3000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(e))
    p.on('request',lambda r:errors.append(r.url) if r.url.startswith('http') else None)
    p.goto((root/'catalog/index.html').as_uri())
    assert p.locator('#remote').is_hidden() and not p.locator('#links a').count()
    p.goto((root/'catalog/index.html').as_uri()+'?storybook=https://storybook.example.org')
    stories=p.evaluate('stories')
    assert len(stories)==41 and sum(map(len,stories.values()))==272
    if len(sys.argv)>1:
        data=json.loads(Path(sys.argv[1]).read_text())['entries']
        assert sorted([k,n,t,i] for k,items in stories.items() for n,t,i in items)==sorted([x['title'].split('/')[-1],x['name'],x['type'],x['id']] for x in data.values())
    for width in (320,1440):
        p.set_viewport_size(dict(width=width,height=840))
        p.click('#theme')
        for k,items in stories.items():
            p.evaluate('(k)=>{history.replaceState(null,"","#"+k);render()}',k)
            assert p.locator('h1').inner_text()==k
            assert p.locator('#demo>*').count() and p.locator('#note').inner_text(), k
            assert p.eval_on_selector_all('#links a','els=>els.map(a=>a.href)')==['https://storybook.example.org/?path=/'+t+'/'+i for n,t,i in items]
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,k)
            assert not errors,errors
    print('PASS catalog 41 groups')
    p.fill('#query','Virtual Scroll')
    assert p.locator('nav a').count()==1
    p.click('th button')
    assert p.locator('#demo tbody tr').count()==10
    p.get_by_text('下一页',exact=True).click()
    p.get_by_text('下一页',exact=True).click()
    assert p.locator('#demo tbody tr').count()==5
    p.fill('#query','')
    p.click('a[href="#Checkbox"]')
    p.locator('#demo input').first.check()
    assert p.locator('#demo button').is_disabled()
    p.locator('#demo input').last.check()
    assert p.locator('#demo button').is_enabled()
    p.click('a[href="#Dialog"]')
    p.click('#demo button')
    p.keyboard.press('Escape')
    assert not p.locator('dialog').is_visible()
    assert not errors,errors
    b.close()
