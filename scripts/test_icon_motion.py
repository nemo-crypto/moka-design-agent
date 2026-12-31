"""本地动效、静态兼容、减弱动态效果和独立 SVG 导出。"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
import tempfile
import xml.etree.ElementTree as ET

root=Path(__file__).resolve().parents[1]
url=sys.argv[1] if len(sys.argv)>1 else (root/'design-system/icon-library.html').as_uri()
with sync_playwright() as pw, tempfile.TemporaryDirectory() as tmp:
    browser=pw.chromium.launch(channel='chrome')
    p=browser.new_page(offline=url.startswith('file:'),reduced_motion='no-preference')
    p.set_default_timeout(4000)
    errors=[]
    p.on('pageerror',lambda exc:errors.append(str(exc)))
    p.goto(url+'?animated=1')
    p.wait_for_selector('.icons button')
    assert p.locator('.icons button').count()==60
    results=p.evaluate("""()=>Array.from(document.querySelectorAll('.icons button'),b=>{
        b.dispatchEvent(new Event('focus'))
        const svg=b.querySelector('svg'), animations=svg.getAnimations({subtree:true})
        const data=mokaIconMotion.file(svg)
        const doc=new DOMParser().parseFromString(data,'image/svg+xml')
        const valid=animations.length && !doc.querySelector('parsererror,script') &&
          doc.querySelector('metadata').textContent.includes('Lucide') &&
          doc.querySelector('style').textContent.includes('prefers-reduced-motion')
        animations.forEach(a=>a.finish())
        return valid?null:b.value
    }).filter(Boolean)""")
    assert not results,results
    def playing(selector):
        return p.locator(selector).evaluate('e=>e.getAnimations({subtree:true}).some(a=>a.playState==="running")')
    p.locator('.icons button').nth(1).hover()
    assert playing('.icons button:nth-child(2)')
    p.locator('.icons button').nth(1).click()
    p.click('#ic-replay')
    assert playing('.ic-preview svg')
    p.fill('.ic-search input','钱包')
    p.wait_for_selector('.icons button[value="lucide:wallet"]')
    p.click('.icons button[value="lucide:wallet"]')
    p.click('.ic-sizes button[value="32"]')
    p.wait_for_selector('.ic-preview svg[width="32"]')
    with p.expect_download() as data:
        p.click('#ic-download-motion')
    path=Path(tmp)/'wallet.svg'
    data.value.save_as(path)
    assert ET.parse(path).getroot().get('width')=='32'
    standalone=browser.new_page(reduced_motion='no-preference',offline=True)
    standalone.goto(path.as_uri())
    assert standalone.evaluate('document.getAnimations().length')>0
    standalone.emulate_media(reduced_motion='reduce')
    assert standalone.evaluate('document.getAnimations().length')==0
    p.click('#ic-clear')
    p.emulate_media(reduced_motion='reduce')
    p.click('#ic-replay')
    assert not playing('.ic-preview svg')
    for w in [320,390,768,1024,1440]:
        p.set_viewport_size({'width':w,'height':840})
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
    p.click('#ic-static')
    p.wait_for_selector('.icons button[value="moka:grid"]')
    assert not p.locator('#ic-download-motion').is_visible()
    assert not errors,errors
    print('PASS 60 animated icons, SVG export, reduced motion, 5 widths, static mode')
    browser.close()
