"""使用合成数据检查原型、曲线及静态导出。"""
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import expect, sync_playwright

root=Path(__file__).resolve().parents[1]
with TemporaryDirectory() as folder,sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    p=browser.new_page(offline=True,viewport={'width':1240,'height':1050},reduced_motion='no-preference')
    p.set_default_timeout(3200)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto((root/'design-system/guide/index.html').as_uri()+'#builder')

    def download(button):
        with p.expect_download() as event:
            p.click(button)
        path=Path(folder)/event.value.suggested_filename
        event.value.save_as(path)
        return path

    def fits():
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')

    layer=p.locator('#boardCanvas>div').last
    layer.press('ArrowRight')
    expect(p.locator('#prop-x')).to_have_value('25')
    p.click('#undoEdit')
    expect(p.locator('#prop-x')).to_have_value('24')
    rect=layer.bounding_box()
    p.mouse.move(rect['x']+40,rect['y']+20)
    p.mouse.down()
    p.mouse.move(rect['x']+40,rect['y']+52,steps=5)
    p.mouse.up()
    expect(p.locator('#prop-y')).to_have_value('376')
    p.click('#present')
    p.locator('#demoCanvas button').click()
    expect(p.locator('#demoName')).to_have_text('模拟记录')
    p.click('#pauseDemo')
    p.click('#pauseDemo')
    expect(p.locator('#demoName')).to_have_text('模拟记录')
    p.click('#previousPage')
    p.click('#endDemo')
    p.select_option('#transition',index=3)
    p.click('#present')
    p.locator('#demoCanvas button').first.click()
    expect(p.locator('.sheetPopup')).to_be_visible()
    p.keyboard.press('Escape')
    expect(p.locator('.sheetPopup')).to_have_count(0)
    expect(p.locator('#previewDialog')).to_be_visible()
    p.click('#endDemo')
    p.fill('#caption','<script>test</script> {x} " &')
    p.press('#caption','Tab')
    path=download('#saveProject')
    data=json.loads(path.read_text())
    assert data['pages'][0]['nodes'][-1]['y']==376
    for i in range(4):
        p.select_option('#outputType',index=i)
        file=download('#emit')
        if i==0:
            assert p.evaluate('v=>inspect(v)',json.loads(file.read_text()))==[]
        if i==1:
            page=browser.new_page(offline=True)
            page.goto(file.as_uri())
            assert page.locator('script').count()==0
            expect(page.locator('button')).to_contain_text('<script>')
            page.close()
        if i>=2:
            assert '<script>' not in file.read_text() and 'export default' in file.read_text()
    p.click('#blankSheet')
    p.click('#newButton')
    p.select_option('#controlState',index=2)
    p.click('#present')
    expect(p.locator('#demoCanvas button')).to_be_disabled()
    p.click('#endDemo')
    p.set_input_files('#loadProject',path)
    expect(p.locator('#sheet option')).to_have_count(2)
    data['pages'][0]['nodes'][0]['width']=500
    p.set_input_files('#loadProject',dict(name='bad.json',mimeType='application/json',buffer=json.dumps(data).encode()))
    expect(p.locator('#editorMsg')).to_contain_text('无效')
    expect(p.locator('#sheet option')).to_have_count(2)
    p.set_viewport_size({'width':320,'height':800})
    p.click('#ideas summary')
    p.select_option('#industry',label='金融')
    p.select_option('#art',label='科技')
    expect(p.locator('#ideaList button')).to_have_count(1)
    fits()
    p.click('#ideaList button')
    expect(p.locator('#sheet option')).to_have_count(3)
    fits()
    p.click('a[href="#sequence"]')
    for i,count in [(3,4),(4,2)]:
        p.select_option('#curve',index=i)
        expect(p.locator('#curveInputs input:visible')).to_have_count(count)
        p.locator('#curveInputs input:visible').first.press('ArrowRight')
        p.locator('#keyMarks button').first.click()
        expect(p.locator('#seek')).to_have_value('450')
        config=json.loads(download('#saveMotion').read_text())
        assert len(config['parameters'])==count
        points=p.locator('#curvePath').get_attribute('points')
        assert points.startswith('0,145 ') and points.endswith('320,65') and 'NaN' not in points
        fits()
    assert not errors,errors
    browser.close()
print('PASS responsive canvas, prototype, project validation, code exports and curves')
