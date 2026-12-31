"""验证图层透明度、短动画分镜、系统动效偏好和损坏素材保护。"""
import io
import json
import tempfile
import zipfile
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

from motion import STUDIO, export
from motion_review import frames

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    page = browser.new_page(reduced_motion='no-preference')
    errors = []
    page.on('pageerror',lambda error: errors.append(str(error)))
    page.set_default_timeout(3500)
    page.goto((STUDIO/'index.html').as_uri())
    page.evaluate("""()=>{
      const c=document.createElement('canvas')
      for(const [scene] of scenes)for(const variant of [0,1,2]){
        const spec={...defaults,scene,variant,hidden:[0,2],device:[320,568],keys:[[0,0,0,1,0]]}
        draw(c,spec,1200)
        if(c.getContext('2d').getImageData(0,0,320,568).data.some(v=>v))throw Error(scene)
      }
      seek(600)
    }""")
    page.click('#layers')
    for _ in range(2):
        page.get_by_text('在播放头添加关键帧').click()
    assert page.locator('.keys').count()==1
    x=page.locator('.keys input').nth(1)
    x.fill('23')
    page.get_by_label('锁定主体位置').check()
    assert x.is_disabled()
    page.get_by_text('应用图层').click()
    page.click('#layers')
    page.get_by_label('锁定主体位置').uncheck()
    x.fill('42')
    page.get_by_text('应用图层').click()
    assert page.evaluate('s.keys[0][1]===42 && !s.locked')
    page.emulate_media(reduced_motion='reduce')
    page.wait_for_selector('#systemHint')
    assert page.evaluate('!s.reduced && !playing && ms===total()')
    page.check('#reduced')
    page.emulate_media(reduced_motion='no-preference')
    page.wait_for_selector('#systemHint',state='hidden')
    assert page.evaluate('s.reduced && !playing && ms===total()')
    before=page.evaluate('JSON.stringify(s)')
    bad=dict(scene='paid',art='data:image/png;base64,YWJj')
    page.set_input_files('#import',dict(name='bad.json',mimeType='application/json',buffer=json.dumps(bad).encode()))
    page.get_by_text('素材损坏，当前草稿已保留').wait_for()
    assert before==page.evaluate('JSON.stringify(s)')
    page.click('#close')
    page.click('#layers')
    svg=b'<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"><rect width="16" height="16" fill="red"/></svg>'
    page.set_input_files('#body input[type=file]',dict(name='icon.svg',mimeType='image/svg+xml',buffer=svg))
    page.get_by_text('已加载 icon.svg').wait_for()
    page.get_by_text('应用图层').click()
    assert page.evaluate("s.art.startsWith('data:image/png;base64,')")
    assert not errors,errors
    browser.close()

with tempfile.TemporaryDirectory() as d:
    folder=Path(d)
    config=dict(scene='switch',duration=100,device=[320,568],transparent=True,theme='light')
    archive=export(config,'zip',folder)
    with zipfile.ZipFile(io.BytesIO(archive)) as package:
        with Image.open(io.BytesIO(package.read('frames/f2.png'))) as image:
            assert image.getpixel((0,0))[3]==0
        with Image.open(io.BytesIO(package.read('storyboard.png'))) as sheet:
            assert all(min(sheet.getpixel((i*320+160,20)))>240 for i in range(5))
    for kind in ('mp4','webm','gif'):
        first=next(frames(folder/('preview.'+kind)))
        assert min(first.getpixel((0,0)))>230,kind
print('PASS zero opacity, locked keys, reduced motion, SVG import, invalid asset, 100 ms storyboard and alpha')
