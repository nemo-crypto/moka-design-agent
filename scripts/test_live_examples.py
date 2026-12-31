"""核验真实依赖的交互结果，而非仅检查按钮存在。"""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome')
    p=b.new_page(viewport={'width':1440,'height':1080},device_scale_factor=.65)
    p.set_default_timeout(2400)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto((Path(__file__).resolve().parents[1]/'motion-studio/index.html').as_uri()+'?shelf=projects')
    p.wait_for_timeout(350)
    p.screenshot(path='artifacts/motion-review/live-projects.png')
    def demo(name):return p.locator(f'[data-demo="{name}"]').locator('main')
    def act(card,name):card.get_by_role('button',name=name,exact=True).click()
    assert p.evaluate('Object.keys(MokaLive.names).length')==9
    d=demo('formkit/auto-animate')
    act(d,'插入');act(d,'重排')
    expect(d.locator('.stack')).to_have_text('DABC')
    d=demo('davidjerleke/embla-carousel')
    act(d,'下一件')
    expect(d.locator('output')).to_have_text('2 / 3')
    d=demo('barvian/number-flow')
    act(d,'月付')
    assert d.locator('number-flow').evaluate('n=>n.value')==576
    d=demo('emilkowalski/sonner')
    act(d,'删除');act(d,'撤销')
    expect(d.locator('output')).to_have_text('1 项')
    d=demo('dip/cmdk')
    d.locator('input').fill('导出')
    d.locator('input').press('Enter')
    expect(d.locator('output')).to_have_text('导出预览')
    d=demo('shadcn-ui/ui')
    d.locator('[role=slider]').press('ArrowRight')
    act(d,'下一步 · 46%');act(d,'确认')
    expect(d.locator('output')).to_have_text('已应用 46%')
    assert not errors,errors[:3]
    b.close()
print('PASS reorder, slides, billing, undo, commands, slider and confirmation')
