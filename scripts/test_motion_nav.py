"""检查导航断点、操作区重叠和分类切换。"""
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    page = browser.new_page()
    page.set_default_timeout(3500)
    url = Path(__file__).resolve().parents[1] / 'motion-studio/index.html'
    page.goto(url.as_uri() + '?shelf=editable')
    for view in ['studio','compare','preview','library']:
        page.click('figure.selected .present' if view=='preview' else f'nav [data-view="{view}"]')
        for width in [320,360,390,600,760,761,768,900,951,1024,1440]:
            page.set_viewport_size(dict(width=width,height=844))
            issues = page.evaluate("""()=>{
              const visible = [...document.querySelectorAll('header strong,header button,#libraryBar button,#findScene,#matchCount,#pageInfo')]
                .filter(el=>el.offsetWidth)
              const overlaps = []
              for(const [i,el] of visible.entries()){
                const a = el.getBoundingClientRect()
                if(a.left<0||a.right>innerWidth+1)overlaps.push(el.id||el.textContent)
                for(const other of visible.slice(i+1)){
                  const b = other.getBoundingClientRect()
                  if(a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1)
                    overlaps.push([el.textContent,other.textContent])
                }
              }
              return overlaps
            }""")
            assert not issues,(view,width,issues)
    page.click('#clearLibrary')
    embedded = sum(page.evaluate('''html=>new DOMParser().parseFromString(html,'text/html')
        .querySelectorAll('.panels>section:not(#refs)').length''', url.with_name(name).read_text())
        for name in ['interactions.html','growth.html'])
    total=page.evaluate('scenes.length+MokaGrowthSources.length+MokaStudies.rows.length') + embedded
    assert page.evaluate('library.filter().length')==total
    assert page.evaluate('library.filter().every(r=>r.tags.length)')
    assert page.evaluate("document.querySelectorAll('#shelves').length===0")
    page.set_viewport_size(dict(width=1280,height=850))
    page.click('[data-field=scenario] button')
    for title in ['加载与等待','结果与异常']:
        page.get_by_role('option', name=title, exact=True).click()
    page.locator('.mk-options').get_by_text('确认',exact=True).click()
    combined=page.evaluate('library.filter().map(r=>r.id)')
    assert len(set(combined))==len(combined)>0
    page.get_by_role('button',name='移除筛选 加载与等待').click()
    assert page.evaluate('library.filter().every(r=>r.tags.includes("结果与异常"))')
    page.select_option('#scenario','交易与资产')
    assert page.evaluate('new Set(library.filter().map(r=>r.kind)).size')>=3
    page.select_option('#modeFilter','flow')
    assert page.evaluate('library.filter().every(r=>r.flow)')
    page.select_option('#collection','DEX 兑换')
    assert page.inner_text('#matchCount')=='12 项'
    page.select_option('#scenario','开发与调试')
    assert not page.input_value('#collection')
    page.click('#clearLibrary')
    assert page.inner_text('#matchCount')==f'{total} 项'
    browser.close()
print('PASS 4 views, 11 widths, scenario selection, deduplication, dependent filters and reset')
