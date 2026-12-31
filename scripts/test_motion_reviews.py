"""从评审文件实际下载意见，回传到独立项目，再复验恢复和撤销。"""
from pathlib import Path
from tempfile import TemporaryDirectory
import json
from playwright.sync_api import sync_playwright
from motion import STUDIO,bundle

with TemporaryDirectory() as d, sync_playwright() as pw:
    folder=Path(d)
    demo=folder/'review.html'
    plans=[dict(scene='reward',variant=i,title='提案') for i in range(3)]
    demo.write_text(bundle({**plans[1],'plans':plans}))
    browser=pw.chromium.launch(channel='chrome')
    p=browser.new_page(viewport={'width':390,'height':844})
    p.set_default_timeout(3000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(demo.as_uri())
    p.evaluate('seek(1500)')
    p.get_by_text('评审 A').click()
    p.locator('#body input').fill('最后停顿再短一点')
    p.get_by_text('需要修改').click()
    with p.expect_download() as event:
        p.get_by_text('下载评审快照').click()
    raw=folder/'note.json'
    event.value.save_as(raw)
    assert json.loads(raw.read_text())['ms']==800
    assert p.evaluate('Object.keys(localStorage).length===0')
    p.click('#close')
    p.set_viewport_size(dict(width=320,height=568))
    p.locator('#choices button').nth(2).click()
    assert p.evaluate("document.body.scrollHeight<=innerHeight && $('stage').scrollHeight<=$('stage').clientHeight")
    p.click('#export')
    assert p.locator('#body select').input_value()=='2'
    with p.expect_download() as event:
        p.get_by_text('动画参数 JSON').click()
    assert json.loads(event.value.path().read_text())['variant']==2
    with p.expect_download() as event:
        p.get_by_text('离线三方案 HTML').click()
    again=folder/'again.html'
    event.value.save_as(again)
    p.click('#close')
    p.locator('figure.selected .present').click()
    assert p.evaluate('s.variant===2')
    p.get_by_text('评审当前帧').click()
    assert p.is_visible('#body canvas')
    p.goto(again.as_uri())
    assert p.evaluate("view==='compare'&&cards.length===3")
    p.goto((STUDIO/'index.html').as_uri()+'?project=private')
    p.evaluate("""()=>{choose('reward');s=valid({scene:'reward',variant:0,title:'新稿',figma:'https://figma.com/design/demo'});save();setup()}""")
    before=p.evaluate('JSON.stringify(s)')
    for message in ('已归档 · 需要修改','该意见已归档'):
        p.set_input_files('#import',raw)
        p.get_by_text('与本地稿对比').click()
        p.get_by_text('返回评审').click()
        p.get_by_text('仅归档意见，保留本地稿').click()
        assert message in p.inner_text('#body')
        p.click('#close')
        assert before==p.evaluate('JSON.stringify(s)')
    p.reload()
    assert p.evaluate('versions(s).length===1')
    p.click('#history')
    assert '最后停顿再短一点' in p.inner_text('#body')
    p.get_by_text('查看方案 A').click()
    p.get_by_text('恢复此版到工作台').click()
    assert p.evaluate("s.title==='提案' && s.figma==='https://figma.com/design/demo' && ms===800")
    p.click('#undo')
    assert before==p.evaluate('JSON.stringify(s)')
    p.goto((STUDIO/'index.html').as_uri()+'?project=other')
    assert p.evaluate("versions({scene:'reward'}).length===0")
    assert not errors,errors
    browser.close()
print('PASS review round trip, solo timestamp, deduplication, isolation, Figma preservation and undo')
