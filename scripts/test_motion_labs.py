"""检查专项实验的卡片、手势、键盘调参和离线入口。"""
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, expect
from motion import STUDIO, bundle

with sync_playwright() as pw, TemporaryDirectory() as folder:
    browser = pw.chromium.launch(channel='chrome')
    page = browser.new_page(viewport={'width':375, 'height':720})
    page.set_default_timeout(4000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto((STUDIO/'index.html').as_uri()+'?shelf=lab')
    expect(page.locator('#matchCount')).to_have_text('28 项')
    for i in range(4,20):
        card = page.locator(f'[data-demo=lab{i}]')
        card.scroll_into_view_if_needed()
        lab = card.frame_locator('iframe').locator('[data-lab]:visible')
        expect(lab.locator('p')).not_to_be_empty()
        slider = lab.locator('input[type=range]')
        slider.press('End')
        expect(slider).to_have_value(slider.get_attribute('max'))
        assert lab.evaluate('el=>el.scrollWidth<=el.clientWidth+1')
        buttons = lab.locator('.lab-actions button')
        if i == 4:
            for k in (0,1,1,2):
                buttons.nth(k).click()
            expect(lab.locator('p')).to_contain_text('目标 0.00')
        elif i == 5:
            buttons.first.click()
            buttons.nth(1).click()
            expect(lab.locator('p')).to_contain_text('4 条')
            buttons.last.click()
            expect(lab.locator('p')).to_contain_text('3 条')
        elif i == 6:
            lab.get_by_text('暂停',exact=True).click()
            expect(lab.locator('p')).to_have_text('已暂停')
            lab.get_by_text('继续',exact=True).click()
        elif i == 7:
            lab.locator('.lab-copy').fill('交易🚀')
            expect(lab.locator('p')).to_contain_text('3 个字符')
        elif i in (8,9):
            canvas=lab.locator('canvas')
            canvas.scroll_into_view_if_needed()
            r=canvas.bounding_box()
            for y in ([.5] if i==8 else [.35,.65]):
                page.mouse.move(r['x']+.12*r['width'], r['y']+y*r['height'])
                page.mouse.down()
                page.mouse.move(r['x']+.86*r['width'], r['y']+y*r['height'],steps=4)
                page.mouse.up()
            if i==8:
                expect(buttons.nth(1)).to_be_enabled()
            else:
                expect(lab.locator('p')).to_contain_text('已揭晓')
                buttons.last.click()
                expect(lab.locator('p')).to_contain_text('0%')
        elif i == 12:
            buttons.first.click()
            expect(lab.locator('p')).to_contain_text('64979')
            buttons.nth(1).click()
            expect(lab.locator('p')).to_contain_text('64980')
        elif i == 13:
            canvas = lab.locator('canvas')
            assert canvas.evaluate("el=>el.getContext('2d').getImageData(560,40,1,1).data[3]") > 0
            canvas.scroll_into_view_if_needed()
            r=canvas.bounding_box()
            page.mouse.move(r['x']+.5*r['width'], r['y']+.56*r['height'])
            page.mouse.down()
            page.mouse.move(r['x']+.5*r['width'], r['y']+.8*r['height'],steps=5)
            page.mouse.up()
            expect(lab.locator('p')).to_contain_text('止损')
            buttons.last.click()
            expect(lab.locator('p')).to_contain_text('尚未成交')
        elif i == 14:
            slider.fill('99')
            buttons.first.click()
            expect(lab.locator('p')).to_contain_text('低于最低')
            slider.fill('100')
            expect(lab.locator('p')).to_contain_text('满足')
            buttons.nth(1).click()
            expect(buttons.first).to_be_disabled()
            buttons.last.click()
            expect(buttons.first).to_be_enabled()
        elif i == 15:
            slider.press('Home')
            buttons.last.click()
            expect(lab.locator('p')).to_contain_text('第三行失败')
            buttons.first.click()
            expect(lab.locator('p')).to_contain_text('已加载')
        elif i == 16:
            assert lab.locator('canvas').evaluate("el=>el.getContext('2d').getImageData(200,200,1,1).data[3]") > 0
            buttons.nth(1).click()
            expect(buttons.first).to_be_disabled()
            buttons.last.click()
            expect(lab.locator('p')).to_contain_text('已停止')
            slider.press('Home')
            buttons.first.click()
            expect(lab.locator('p')).to_contain_text('成功回执')
        elif i == 17:
            lab.locator('.lab-copy').fill('Moka🚀')
            expect(lab.locator('p')).to_contain_text('5 个字符')
        elif i == 18:
            slider.press('Home')
            buttons.nth(1).click()
            expect(lab.locator('p')).to_contain_text('预设奖格 15')
            buttons.first.click()
            expect(lab.locator('p')).to_contain_text('指针落点 15')
        elif i == 19:
            buttons.nth(1).click()
            expect(buttons.first).to_be_disabled()
            expect(lab.locator('p')).to_contain_text('已计入')
            buttons.last.click()
            expect(buttons.first).to_be_enabled()
        else:
            buttons.last.click()
            expect(buttons.last).to_have_attribute('aria-pressed','true')
    page.goto((STUDIO/'index.html').as_uri()+'?shelf=visual')
    expect(page.locator('#matchCount')).to_have_text('8 项')
    for i in range(20,28):
        card = page.locator(f'[data-demo=lab{i}]')
        card.scroll_into_view_if_needed()
        lab = card.frame_locator('iframe').locator('[data-visual]:visible')
        lab.locator('canvas').scroll_into_view_if_needed()
        expect(lab.locator('p')).not_to_be_empty()
        slider = lab.locator('input[type=range]')
        slider.press('End')
        expect(slider).to_have_value(slider.get_attribute('max'))
        assert lab.evaluate('el=>el.scrollWidth<=el.clientWidth+1')
        buttons = lab.locator('.lab-actions button')
        canvas = lab.locator('canvas')
        if i == 21:
            box = canvas.bounding_box()
            touch = canvas.evaluate("el=>getComputedStyle(el).touchAction")
            assert "pan-y" not in touch and touch != "auto"
            for level in (15,50,85):
                canvas.click(position={'x':box['width']/2,'y':box['height']*(179-level*1.5)/208})
                assert abs(int(slider.input_value())-level)<=2
        elif i == 26:
            canvas.dispatch_event('wheel',{'deltaY':-60,'cancelable':True})
            expect(slider).to_have_value('88')
        else:
            buttons.last.click()
        if i == 22:
            expect(lab.locator('p')).to_contain_text('已触发')
        if i == 23:
            expect(lab.locator('p')).to_contain_text('背面')
        if i == 24:
            exit_button = lab.locator('.viz-exit')
            exit_button.click()
            expect(exit_button).to_be_hidden()
            expect(buttons.last).to_be_focused()
        if i in (20,21,24):
            pause = lab.locator('.viz-pause')
            pause.click()
            expect(pause).to_have_text('继续')
            pause.click()
    offline = Path(folder)/'labs.html'
    offline.write_text(bundle(dict(scene='success',title='完成')))
    page.emulate_media(reduced_motion='reduce')
    page.goto(offline.as_uri()+'?demo=lab6')
    expect(page.frame_locator('dialog iframe').locator('[data-lab=loading] p')).to_contain_text('静态预览')
    assert not errors, errors
    browser.close()
    print('PASS 24 canvas labs, range keys, pointer gestures, offline reduced motion')
