"""离线合成数据，仅验证工具行为。"""
import base64
import csv
import io
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

from PIL import Image
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
guide = root / 'design-system/guide/index.html'


def upload(selector, data):
    if isinstance(data, Image.Image):
        stream = io.BytesIO()
        data.save(stream, format='PNG')
        payload = dict(name='frame.png', mimeType='image/png', buffer=stream.getvalue())
    else:
        payload = dict(name='record.json', mimeType='application/json', buffer=json.dumps(data).encode())
    p.set_input_files(selector, payload)


def check(message):
    p.click('#run')
    expect(p.locator('#result')).to_contain_text(message)


with TemporaryDirectory() as folder, sync_playwright() as pw:
    table = Path(folder) / 'wide.csv'
    cmd = [sys.executable, '-B', root/'skills/moka-responsive-design/scripts/sizing.py',
           'new', table, '--layers', 'submit', '--wide']
    assert subprocess.run(cmd+['--phone'], capture_output=True).returncode != 0
    subprocess.run(cmd, check=True)
    with table.open(encoding='utf-8-sig') as stream:
        assert len(list(csv.DictReader(stream))) == 7
    matrix = Path(folder) / 'actions.csv'
    groups = ['native', 'gesture', 'pointer', 'window']
    subprocess.run([sys.executable, '-B', root/'skills/moka-interaction-design/scripts/states.py',
                    'new', matrix, '--action', 'preview', '--sizes', '480', '--groups', *groups], check=True)
    with matrix.open(encoding='utf-8-sig') as stream:
        ids = [row['场景ID'] for row in csv.DictReader(stream)]
        for group in groups:
            assert sum(i.startswith(group+'-') for i in ids) == 12, ids[:5]
    browser = pw.chromium.launch(channel='chrome')
    p = browser.new_page(offline=True, viewport={'width': 1440, 'height': 960})
    errors = []
    p.on('pageerror', lambda error: errors.append(str(error)))
    p.set_default_timeout(3000)
    p.goto(guide.as_uri()+'#platform')
    p.press('#allocation', 'ArrowRight')
    expect(p.locator('#percent')).to_have_text('55%')
    p.click('#systems button:nth-child(2)')
    expect(p.locator('#nativeTitle')).to_contain_text('48')
    f = p.frames[1]
    f.locator('button').last.click()
    for index, width in enumerate([480,834,1194,1440,1920,2560,3440]):
        p.locator('#windows button').nth(index).click()
        f.wait_for_function('w=>innerWidth===w', arg=width)
        assert f.evaluate('document.documentElement.scrollWidth<=innerWidth')
        expect(f.locator('#pair')).to_contain_text('BTC')
    p.click('#theme')
    expect(f.locator('html')).to_have_attribute('data-mode', p.locator('html').get_attribute('data-mode'))
    p.set_viewport_size({'width':320,'height':740})
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    p.click('a[href="#compare"]')
    p.click('#example')
    expect(p.locator('#result')).to_contain_text('同范围分差 +50 分')
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    with p.expect_download() as download:
        p.click('#saveReport')
    dest = Path(folder)/'demo.html'
    download.value.save_as(dest)
    report = browser.new_page(offline=True)
    report.goto(dest.as_uri())
    assert report.locator('script').count()==0 and report.locator('img').count()==3
    assert report.evaluate('Array.from(document.images).every(i=>i.naturalWidth>0)')
    if '--demo' in sys.argv:
        (root/'artifacts').mkdir(exist_ok=True)
        (root/'artifacts/moka-ab-demo.html').write_bytes(dest.read_bytes())
    p.fill('#context','测试 <script>throw 1</script>')
    expect(p.locator('#saveReport')).to_be_disabled()
    a = Image.new('RGB',(20,20))
    upload('#Ashot',a)
    a.putpixel((4,6),(255,255,255))
    upload('#Bshot',a)
    check('变化 1 像素')
    assert not p.locator('#result script').count()
    a = Image.new('RGB',(70,68))
    upload('#Ashot',a)
    for xy in [(0,0),(69,67),(68,67)]:
        a.putpixel(xy,(255,255,255))
    upload('#Bshot',a)
    check('左上角 (64, 64) · 6 × 4 · 2 个变化像素')
    report = p.locator('#result').inner_text()
    assert report.index('左上角 (64, 64)') < report.index('左上角 (0, 0)')
    upload('#Bshot',Image.new('RGB',(21,20)))
    check('截图尺寸不同')
    base = Image.new('RGB', (100, 200))
    old, current = base.copy(), base.copy()
    old.putpixel((0, 0), (255, 255, 255))
    old.putpixel((25, 127), (100, 100, 100))
    current.putpixel((25, 127), (200, 200, 200))
    current.putpixel((99, 199), (255, 255, 255))
    upload('#Ashot', base)
    upload('#Bshot', current)
    upload('#previousShot', old)
    check('上版 99.990% → 本次 99.990%')
    for title in ('新增差异', '仍有差异', '已恢复'):
        expect(p.locator('#result')).to_contain_text(title+' · 1 像素')
    expect(p.locator('#result')).to_contain_text('左上角 (64, 192) · 36 × 8')
    expect(p.locator('#result')).to_contain_text('坐标 25, 127, 99, 199')
    with p.expect_download() as download:
        p.click('#saveReport')
    path = Path(folder)/'three.html'
    download.value.save_as(path)
    report_page = browser.new_page(offline=True)
    report_page.goto(path.as_uri())
    assert report_page.locator('img').count() == 3
    src = report_page.locator('img').last.get_attribute('src')
    pixels = Image.open(io.BytesIO(base64.b64decode(src.split(',')[1]))).convert('RGB')
    assert pixels.getpixel((0, 0)) == (0, 145, 123)
    assert pixels.getpixel((25, 127)) == (219, 139, 0)
    assert pixels.getpixel((99, 199)) == (224, 30, 80)
    report_page.close()
    upload('#Bshot', base)
    check('已恢复 · 2 像素')
    expect(p.locator('#result')).to_contain_text('上版 99.990% → 本次 100%')
    upload('#previousShot', Image.new('RGB', (10,10)))
    expect(p.locator('#saveReport')).to_be_disabled()
    check('上版截图尺寸不同，仅比较 A 与 B')
    p.click('#clearInputs')
    expect(p.locator('#previousShot')).to_have_value('')
    p.fill('#context','单像素差异')
    large = Image.new('RGB',(500,500))
    upload('#Ashot',large)
    large.putpixel((499,499),(1,1,1))
    upload('#Bshot',large)
    check('变化 1 像素 · <0.001%')
    expect(p.locator('#result')).to_contain_text('像素一致率 >99.999%')
    p.click('#clearInputs')
    p.fill('#context','测试')
    upload('#Bboard',dict(width=100,height=100,nodes=[dict(id='submit',role='button',x=0,y=0,width=46,height=46)]))
    check('B · 待核实 0 项')
    p.select_option('#targetSize','48')
    expect(p.locator('#saveReport')).to_be_disabled()
    check('B · 待核实 1 项')
    rows = p.evaluate("dimensions.map(([name])=>({name,state:'2',note:'合成依据'}))")
    record = dict(subject='示例',includeStyle=False,rows=rows,score=13)
    upload('#Areview',record)
    upload('#Breview',record)
    check('同范围分差 0 分')
    expect(p.locator('#result')).to_contain_text('100 分')
    rows[0]['state']='1'
    upload('#Breview',record)
    check('评分下降')
    rows[0]['state']='na'
    upload('#Breview',record)
    check('适用范围不同')
    expect(p.locator('#result')).not_to_contain_text('评分下降')
    rows[0].update(state='2',note='')
    upload('#Breview',record)
    check('存在未计分版本')
    upload('#Breview',{})
    p.click('#run')
    expect(p.locator('#compareStatus')).to_contain_text('评审缺少')
    expect(p.locator('#saveReport')).to_be_disabled()
    assert not errors,errors
    browser.close()
print('PASS platform, wide windows, review comparison and standalone report')
