"""合成间隔验证算法，实际浏览器只检查采样流程和报告完整性。"""
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
url = (root / 'motion-studio/index.html').as_uri() + '?shelf=editable'
with TemporaryDirectory() as tmp, sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    page = browser.new_page(offline=True, viewport={'width': 320, 'height': 740})
    page.set_default_timeout(5000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(url)
    for hz in (30, 60, 90, 120):
        result = page.evaluate('hz=>frameMetrics(Array(4*hz).fill(1000/hz),hz)', hz)
        assert result['verdict'] == '达到参考目标' and result['callbackFps'] == hz
        assert result['estimatedMissed'] == 0
    result = page.evaluate('frameMetrics(Array(120).fill(1000/30),60)')
    assert result['estimatedMissed'] == 120 and result['longFrames'] == 120
    assert result['verdict'] == '建议复核'
    assert page.evaluate('frameMetrics([100,...Array(200).fill(16)],60).verdict') == '建议复核'
    assert page.evaluate('frameMetrics([],60).verdict') == '样本不足'
    page.click('nav [data-view="studio"]')
    page.evaluate("choose('paid');s.title='never-export';s.figma='https://example.invalid/private'")
    page.uncheck('#loop')
    page.click('#measure')
    page.get_by_role('button', name='60 Hz').click()
    page.get_by_text('开始测量', exact=True).click()
    expect(page.locator('#measure')).to_have_text('停止测量')
    page.wait_for_selector('dialog[open]', timeout=12000)
    expect(page.locator('#body')).to_contain_text('P95')
    assert page.evaluate('''() => {
        const d = document.querySelector('dialog')
        return d.scrollWidth <= d.clientWidth
    }''')
    assert not page.is_checked('#loop')
    assert page.evaluate('!playing && !playbackMeter.active() && document.documentElement.scrollWidth<=innerWidth')
    with page.expect_download() as event:
        page.get_by_text('下载测量 JSON').click()
    target = Path(tmp) / 'metrics.json'
    event.value.save_as(target)
    raw = target.read_text()
    report = json.loads(raw)
    assert report['targetHz'] == 60 and report['durationMs'] >= 3000 and report['intervals'] > 0
    assert 'never-export' not in raw and 'example.invalid' not in raw
    page.click('#close')
    page.click('nav [data-view="compare"]')
    page.click('#measure')
    page.get_by_text('开始测量', exact=True).click()
    page.click('#play')
    assert not page.evaluate('playbackMeter.active()')
    page.click('#measure')
    expect(page.locator('#body')).to_contain_text('已中断')
    page.click('#close')
    page.click('#measure')
    page.get_by_text('开始测量', exact=True).click()
    page.set_viewport_size({'width': 375, 'height': 740})
    expect(page.locator('#body')).to_contain_text('视口或像素比已改变')
    assert not page.evaluate('playing || playbackMeter.active()')
    page.click('#close')
    page.emulate_media(reduced_motion='reduce')
    page.click('#measure')
    expect(page.locator('#body')).to_contain_text('已启用减弱动态')
    expect(page.get_by_text('开始测量', exact=True)).to_have_count(0)
    assert not errors, errors
    browser.close()
print('PASS playback intervals, long frames, short samples, privacy, interruption and reduced motion')
