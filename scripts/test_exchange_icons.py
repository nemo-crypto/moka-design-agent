"""离线核对业务词典、分页、主题色、切换和下载。"""
import re
from playwright.sync_api import sync_playwright, expect
from icons import ROOT

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    page = browser.new_page()
    errors = []
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto((ROOT.parent/'icon-library.html').as_uri()+'?exchange=1')
    page.wait_for_selector('.icons button svg')
    print(page.inner_text('#ic-count'),flush=True)
    missing = page.evaluate("""async () => {
      const packs=await mokaIconLibrary.catalog();
      return Object.values(mokaExchange).flatMap(s=>s.split(' ')).map(s=>s.split('=')[1])
        .filter(id=>{const [key,name]=id.includes(':')?id.split(':'):['lucide',id];return !packs[key]?.names.includes(name)});
    }""")
    assert not missing, missing
    scenes=page.locator('#ic-kind option').evaluate_all('o=>o.slice(1).map(e=>e.value)')
    assert len(scenes)>=20
    for scene in scenes:
        page.select_option('#ic-kind',scene)
        page.wait_for_selector('.icons:not([aria-busy])')
        assert page.locator('.icons button svg').count(),scene
        assert len(page.locator('.icons button').all())==min(60,int(page.locator('#ic-kind option:checked').inner_text().split(' · ')[1])),scene
    page.click('#ic-clear')
    for word in ['逐仓','跨链桥','跟单','充币','K线','BTC']:
        page.fill('.ic-search input',word)
        page.wait_for_selector('.icons:not([aria-busy])')
        assert page.locator('.icons button svg').count(),word
    assert '#123456' in page.evaluate("mokaIconLibrary.svg('web3-mono:tokens-BTC',{color:'#123456'})")
    page.fill('.ic-search input','逐仓')
    expect(page.locator('#ic-name')).to_have_text('moka:isolated-margin')
    with page.expect_download() as result:
        page.click('#ic-save')
    assert '<path' in result.value.path().read_text()
    page.click('#ic-motion')
    page.click('#ic-static')
    page.click('#ic-exchange')
    for width in (1440,768,390,320):
        page.set_viewport_size({'width':width,'height':900})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
    assert not errors,errors
    print(len(scenes),'scenes OK')
    browser.close()
