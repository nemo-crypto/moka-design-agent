"""验证两个独立资源页、浏览器下载和字体包内容。"""
import hashlib
import sys
import zipfile
from pathlib import Path
from xml.etree import ElementTree
from PIL import Image
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
base = sys.argv[1] if len(sys.argv)>1 else (root/'motion-studio/index.html').as_uri()+'?shelf=all'
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    page = browser.new_page(accept_downloads=True, offline=base.startswith('file:'))
    page.set_default_timeout(12000)
    errors = []
    page.on('pageerror',lambda e: errors.append(str(e)))
    def download(element):
        with page.expect_download() as info:
            element.click()
        return info.value.path()
    def layout():
        for width in [320,390,768,1024,1440]:
            page.set_viewport_size({'width':width,'height':900})
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), (page.url,width)
        page.click('#appearance')
        for bar in page.locator('.pills').all():
            for group in bar.locator('button').all():
                group.click()
                assert group.get_attribute('aria-pressed')=='true'
                assert page.locator('.icons button:visible,.specimen:visible').count()>0,group.inner_text()
            bar.locator('button').first.click()
    page.goto(base)
    page.locator('.asset-links').get_by_text('图标库',exact=True).click()
    page.wait_for_selector('.icons button')
    layout()
    assert not page.locator('[data-field="ic-weight"]').is_visible()
    page.fill('.ic-search input','lucide:wallet')
    page.wait_for_selector('.icons button[value="lucide:wallet"]')
    page.click('.icons button[value="lucide:wallet"]')
    page.click('.ic-sizes button[value="32"]')
    page.wait_for_function('document.querySelector(".ic-preview svg").getAttribute("width")==="32"')
    svg=download(page.locator('#ic-save'))
    assert ElementTree.parse(svg).getroot().tag.endswith('svg')
    png=download(page.get_by_role('button',name='PNG',exact=True))
    with Image.open(png) as im:
        assert im.size==(96,96) and im.mode=='RGBA' and im.getbbox(),(im.size,im.mode)
    page.click('#ic-clear')
    page.click('#ic-multi')
    page.locator('.icons button').first.click()
    page.locator('.icons button').nth(1).click()
    assert not page.locator('.png-export').is_visible()
    sprite=ElementTree.parse(download(page.locator('#ic-save'))).getroot()
    assert len(sprite.findall('{*}symbol'))==2
    print('PASS SVG + PNG + sprite',page.inner_text('#ic-total'))
    page.click('a[href="font-library.html"]')
    layout()
    page.evaluate('Promise.all(Array.from(document.fonts, f=>f.load()))')
    page.fill('#query','MetaMask')
    assert page.locator('.specimen:visible h2').all_inner_texts()==['Geist']
    page.fill('#query','IBM Plex Mono')
    page.fill('#weight','600')
    page.get_by_role('button',name='钱包地址',exact=True).click()
    assert page.locator('.specimen:visible .sample').inner_text().startswith('0x')
    fixed=download(page.get_by_role('button',name='导出 CSS').first).read_text()
    assert 'ibm-plex-mono-700.woff2' in fixed and 'font-weight: 700;' in fixed.split('.moka-')[-1]
    page.click('#reset')
    projects=page.evaluate('mokaFontProjects')
    page.click('.project-records summary')
    page.select_option('#project-kind','交易所')
    page.fill('#project-query','欧易')
    assert page.locator('.records article:visible').count()==1
    page.select_option('#project-match','local')
    assert page.locator('.records article:visible').count()==0
    page.click('#project-reset')
    assert page.locator('.records article:visible').count()==len(projects)
    page.click('.project-records summary')
    for row,data in zip(page.locator('.records article').all(),projects):
        for i,button in enumerate(row.locator('button').all()):
            page.click('.project-records summary')
            button.click()
            expected=data[3] if data[3] and not i else [data[7]]
            shown=page.locator('.specimen:visible .pack').evaluate_all('els=>els.map(el=>el.download.slice(0,-4))')
            assert sorted(shown)==sorted(expected),(data[0],shown,expected)
    page.click('#reset')
    page.fill('#sample','Moka 设计 012345 — Prüfungsgebühren')
    page.fill('#size','53')
    page.fill('#weight','950')
    page.fill('#query','Inter')
    assert page.locator('.specimen:visible').count()==1
    css=download(page.get_by_role('button',name='导出 CSS').first).read_text()
    assert '53px' in css and 'font-weight: 900;' in css and 'inter.woff2' in css
    page.click('#reset')
    fonts=page.evaluate('Array.from(document.querySelectorAll(".pack"),a=>mokaFonts.find(f=>a.download===f.key+".zip"))')
    for f,link in zip(fonts,page.locator('.pack').all()):
        link.scroll_into_view_if_needed()
        # 连续触发浏览器下载时给下载管理器留出处理时间。
        page.wait_for_timeout(140)
        try:
            file=download(link)
        except Exception as exc:
            raise AssertionError(f['key']) from exc
        with zipfile.ZipFile(file) as z:
            for face in f.get('faces',[f]):
                assert hashlib.sha256(z.read(face['file'])).hexdigest()==face['sha256']
                assert face['file'] in z.read('font.css').decode()
            assert 'OPEN FONT LICENSE' in z.read('OFL.txt').decode().upper()
    assert len(fonts)==page.locator('.pack').count()==page.evaluate('mokaFonts.length')>=116
    assert page.evaluate('Array.from(document.fonts).filter(f=>f.status==="loaded").length')==sum(len(f.get('faces',[f])) for f in fonts)
    assert not errors,errors
    print('PASS CSS + OFL',len(fonts),base)
    browser.close()
