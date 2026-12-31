"""只使用本地合成画板，验证采集、规则、验收和版本汇总。"""
import json
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright

root = Path(__file__).resolve().parents[1]
folder = root/'design-system/guide'


def save_record(index):
    p.click('#run')
    with p.expect_download() as download:
        p.click('#snapshot')
    path = Path(tmp)/f'{index}.json'
    download.value.save_as(path)
    return path


with TemporaryDirectory() as tmp, sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    p = browser.new_page(offline=True, viewport={'width':320,'height':800})
    p.set_default_timeout(3000)
    errors = []
    p.on('pageerror', lambda error: errors.append(str(error)))
    p.set_content('<main style="width:390px;height:844px"><input data-moka-id="field" data-moka-role="input" value="never-export"></main>')
    p.add_script_tag(content=(root/'scripts/capture-layout.js').read_text())
    data = p.evaluate("captureLayout(document.querySelector('main'))")
    assert 'never-export' not in json.dumps(data) and data['nodes'][0]['x']==0
    p.goto((folder/'index.html').as_uri()+'#compare')
    assert p.evaluate("sameStyle('color','#abc','rgb(170, 187, 204)')")
    assert not p.evaluate("sameStyle('background','#fff','rgba(255,255,255,0.2)')")
    for file,count in [('baseline',0),('implementation',5)]:
        board=json.loads((folder/f'{file}.json').read_text())
        assert len(p.evaluate('b=>inspect(b)',board))==count
    p.set_input_files('#Aboard',folder/'baseline.json')
    p.set_input_files('#Bboard',folder/'implementation.json')
    p.fill('#context','合成数据 390')
    p.locator('#special summary').first.click()
    p.locator('#special select').first.select_option('通过')
    rows = p.evaluate("dimensions.map(([name])=>({name,state:'1',note:'合成依据'}))")
    review = Path(tmp)/'review.json'
    files = []
    for index in [1,2]:
        for row in rows:
            row['state']=str(index)
        review.write_text(json.dumps(dict(subject=f'v{index}',includeStyle=False,rows=rows)))
        p.set_input_files('#Breview',review)
        if index==2:
            p.locator('#special input').first.fill('private-note')
        p.locator('#special select').first.select_option('通过')
        files.append(save_record(index))
        record=json.loads(files[-1].read_text())
        assert record['checks'][0]==('未测' if index==1 else '通过')
        assert 'private-note' not in files[-1].read_text()
    expect(p.locator('#result')).to_contain_text('24 → 20')
    p.set_input_files('#records',files[::-1])
    expect(p.locator('#trend')).to_contain_text('较上版 +50 分')
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    p.fill('#context','其他环境')
    third=save_record(3)
    p.set_input_files('#records',[files[0],third])
    expect(p.locator('#trend')).to_contain_text('请分组导入')
    p.set_input_files('#records',review)
    expect(p.locator('#trend')).to_contain_text('格式错误')
    assert not errors, errors
    browser.close()
print('PASS capture, tokens, node comparison, evidence and trends')
