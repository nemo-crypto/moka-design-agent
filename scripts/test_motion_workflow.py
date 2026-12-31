"""隔离浏览器与临时目录验证动效评审及交付。"""
import json,tempfile,io,zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright
from motion import STUDIO,export

with tempfile.TemporaryDirectory() as tmp:
    folder=Path(tmp)
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel='chrome')
        p=b.new_page(viewport={'width':1280,'height':820})
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto((STUDIO/'index.html').as_uri())
        assert p.evaluate("""()=>{
          s.title='首单奖励';s.delay=455;s.figma='https://www.figma.com/design/test';save()
          choose('paid');if(s.delay||s.figma)return false
          choose('success');return s.title==='首单奖励'&&s.delay===455
        }""")
        p.evaluate("choose('reward')")
        p.click('#layers')
        p.get_by_text('在播放头添加关键帧').click()
        p.locator('.keys input').nth(1).fill('12')
        p.get_by_text('应用图层').click()
        assert p.evaluate('s.keys[0][1]===12')
        p.click('#reset')
        assert p.evaluate('!s.keys.length&&drafts.success1.delay===455')
        p.click('#undo')
        assert p.evaluate('s.keys.length===1')
        p.click('#redo')
        p.click('[data-view=compare]')
        p.locator('figure').first.get_by_role('button',name='单独播放',exact=True).click()
        assert p.evaluate('total()===800')
        p.click('#replay')
        assert p.evaluate('total()===1600')
        p.evaluate('seek(1100)')
        p.get_by_text('评审 B').click()
        p.locator('#body input').fill('核对终态')
        p.get_by_text('确认通过').click()
        assert p.evaluate('versions(s)[0].ms===1100')
        p.click('#close')
        state=p.evaluate('shareState()')
        assert len(state['plans'])==3 and 'figma.com' not in json.dumps(state)
        assert not errors,errors
        b.close()
    html=folder/'compare.html'
    html.write_bytes(export(state,'html',folder))
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel='chrome')
        p=b.new_page()
        p.goto(html.as_uri())
        assert p.evaluate("view==='compare'&&cards.length===3")
        b.close()
    html.unlink()
    archive=export({'scene':'paid','variant':2},'zip',folder)
    with zipfile.ZipFile(io.BytesIO(archive)) as package:
        assert package.testzip() is None
        assert 'frames/f47.png' in package.namelist()
        for filename in ('MotionFrames.kt','MotionFrames.swift','motion_frames.dart','Motion.tsx','Motion.vue'):
            assert b'__MS__' not in package.read(filename)
    spec=json.loads((folder/'animation.json').read_text())
    assert [spec[k] for k in ('title','duration','scale','ease')]==['充值到账',1600,.55,'standard']
    assert (folder/'preview.mp4').stat().st_size>0
print('PASS draft isolation, keys, undo, redo, solo, snapshots, offline review, ZIP')
