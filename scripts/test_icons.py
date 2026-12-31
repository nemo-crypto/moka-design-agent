"""Regression coverage for local icon packs, browser interactions and custom import."""
from pathlib import Path
import sys
import tempfile
import xml.etree.ElementTree as ET
from playwright.sync_api import sync_playwright, expect
from icons import custom, index, read_pack, ROOT

sources = index()
for key, meta in sources.items():
    assert sorted(read_pack(key)) == meta['names']
    if key != 'custom':
        assert (ROOT / 'licenses' / (key + '.txt')).stat().st_size > 500

with tempfile.TemporaryDirectory() as tmp:
    sample = Path(tmp) / 'sample.svg'
    for tag in ['<script/>', '<use href="https://example.com/"/>', '<path onclick="alert(1)"/>',
                '<path fill="url(https://example.com)"/>', '<foreignObject/>']:
        sample.write_text('<svg viewBox="0 0 24 24">' + tag + '</svg>')
        try:
            custom(sample)
        except ValueError:
            continue
        raise AssertionError(tag)
    sample.write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M0 0h24"/></svg>')
    assert custom(sample)[:2] == [24, 24]

with sync_playwright() as w:
    browser = getattr(w, sys.argv[1]).launch() if len(sys.argv)>1 else w.chromium.launch(channel='chrome')
    page = browser.new_page(color_scheme='light')
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.on('request', lambda req: errors.append(req.url) if req.url.startswith('http') else None)
    page.add_init_script("Object.defineProperty(navigator,'clipboard',{value:{writeText:s=>window.copied=s}})")
    page.goto((ROOT.parent / 'index.html').as_uri() + '#icons')
    page.wait_for_selector('.icons button svg')
    assert not page.evaluate('Object.keys(mokaPacks).length')
    for key in sources:
        page.select_option('#ic-source', key)
        page.wait_for_selector(f'.icons button[value^="{key}:"] svg')
        page.wait_for_selector('.icons:not([aria-busy])')
        assert page.locator('.icons button').count() <= 60
    page.click('#ic-clear')
    search = page.locator('.ic-search input')
    search.fill('钱包')
    target = page.locator('button[value="lucide:wallet"]')
    target.click()
    expect(page.locator('#ic-name')).to_have_text('lucide:wallet')
    assert 'currentColor' in page.evaluate('window.copied')
    page.click('#ic-star')
    page.click('#ic-tabs [value=stars]')
    expect(page.locator('.icons button')).to_have_count(1)
    page.click('#ic-clear')
    search.fill('lucide:wallet')
    page.click('.ic-sizes [value="32"]')
    page.select_option('#ic-tone','var(--accent)')
    page.select_option('#ic-stroke','1.5')
    page.click('#ic-copy')
    svg = page.evaluate('window.copied')
    assert 'width="32"' in svg and 'stroke-width="1.5"' in svg and 'var(--accent)' in svg
    page.click('#ic-react')
    assert 'strokeWidth=' in page.evaluate('window.copied')
    page.click('#ic-vue')
    assert page.evaluate('window.copied').startswith('<template>')
    page.click('#ic-component')
    expect(page.locator('#ic-code')).to_be_visible()
    expect(page.locator('#ic-animated')).to_be_visible()
    expect(page.locator('#ic-snippet')).to_contain_text('import { Wallet } from "lucide-react"')
    expect(page.locator('#ic-snippet')).to_contain_text('strokeWidth={1.5}')
    page.select_option('#ic-package', label='React Icons')
    page.click('[data-copy="#ic-install"]')
    assert page.evaluate('window.copied').startswith('npm install react-icons@')
    page.click('[data-copy="#ic-snippet"]')
    assert 'import { LuWallet } from "react-icons/lu"' in page.evaluate('window.copied')
    page.select_option('#ic-package', label='Iconify React · 离线 SVG')
    expect(page.locator('#ic-snippet')).to_contain_text('@iconify/react/offline')
    page.keyboard.press('Escape')
    expect(page.locator('#ic-component')).to_be_focused()
    for icon, component in [('ai:AiOutlineWallet','AiOutlineWallet'),('hugeicons:Wallet01Icon','HugeiconsIcon')]:
        search.fill(icon)
        expect(page.locator('#ic-name')).to_have_text(icon)
        page.click('#ic-component')
        expect(page.locator('#ic-animated')).to_be_hidden()
        expect(page.locator('#ic-snippet')).to_contain_text(component)
        page.click('#ic-code form button')
    search.fill('lucide:wallet')
    expect(page.locator('#ic-name')).to_have_text('lucide:wallet')
    with page.expect_download() as download:
        page.click('#ic-save')
    assert ET.parse(download.value.path()).getroot().attrib['width'] == '32'
    page.click('#ic-multi')
    page.locator('.icons button').first.click()
    page.locator('.icons button').nth(1).click()
    with page.expect_download() as download:
        page.click('#ic-save')
    assert len(ET.parse(download.value.path()).getroot()) == 2
    page.click('#ic-multi')
    search.fill('不存在的图标abcdef')
    expect(page.locator('.icons p')).to_contain_text('暂无')
    page.click('#ic-clear')
    page.click('#ic-next')
    expect(page.locator('.ic-pages span')).to_contain_text('2 /')
    page.click('#ic-prev')
    page.select_option('#ic-source','web3')
    search.fill('BTC')
    page.wait_for_selector('.icons button[value^="web3:"]')
    for width, height in [(320,667),(375,812),(768,1024),(1024,768),(1440,900)]:
        page.set_viewport_size(dict(width=width,height=height))
        if width < 680:
            page.click('#ic-expand')
        page.click('#ic-component')
        expect(page.locator('#ic-code')).to_be_visible()
        assert page.eval_on_selector('#ic-code', 'e=>e.scrollWidth<=e.clientWidth && e.getBoundingClientRect().right<=innerWidth')
        page.keyboard.press('Escape')
        for style in ['grove','ink','wave']:
            page.select_option('#style',style)
            for mode in ['light','dark']:
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), (width,style,mode)
                assert search.input_value() == 'BTC'
                page.click('#mode')
        if width < 680:
            page.click('#ic-expand')
    page.reload()
    page.click('#ic-tabs [value=stars]')
    expect(page.locator('#ic-name')).to_have_text('lucide:wallet')
    assert not errors, errors
    browser.close()
print('PASS offline icons', len(sources), 'packs,',sum(len(x['names']) for x in sources.values()),'external icons')
