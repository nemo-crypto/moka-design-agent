import zipfile
"""从仓库 Python 环境运行。可传本地或已部署的站点根地址。"""
import re
import sys
from playwright.sync_api import expect, sync_playwright

origin = (sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:3186').rstrip('/')
with sync_playwright() as w:
    browser = w.chromium.launch(channel='chrome')
    page = browser.new_page(reduced_motion='reduce')
    # 模拟系统剪贴板，避免改写本机内容。
    page.add_init_script("""Object.defineProperty(navigator, 'clipboard', {
        value: {writeText: async value => {window.copied = value}}
    })""")
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    for lang in ('zh', 'en'):
        for route in ('', '/work/motion', '/work/system', '/work/wallet'):
            assert page.goto(f'{origin}/{lang}{route}').status == 200
            expect(page.locator('h1')).to_have_count(1)
            home = page.locator('header nav a').first
            expect(home).to_have_text('首页' if lang == 'zh' else 'Home')
            expect(home).to_have_attribute('href', f'/{lang}')
            expect(page.locator('header nav [aria-current]')).to_have_attribute('href', f'/{lang}/work' if route else f'/{lang}')
            expect(page.locator('.nav-star')).to_be_visible()
            expect(page.locator('footer a[href*="github.com"], .talk, #contact')).to_have_count(0)
            trigger = page.locator('header .contact')
            trigger.click()
            card = page.get_by_role('dialog')
            expect(card).to_contain_text('Virtuos_z')
            expect(card.locator('a')).to_have_attribute('href', 'mailto:zhoug285@gmail.com')
            if not route:
                expect(page.locator(".employers img")).to_have_count(5)
                expect(page.locator(".employers ol")).not_to_contain_text(re.compile(r"20\d{2}|至今|Present"))
                expect(page.locator(".employers li").nth(2)).to_contain_text("Bitget Wallet")
                card.locator('.contact-channel button').last.click()
                notice = card.locator('.toast.success')
                expect(notice).to_be_visible()
                assert page.evaluate('window.copied') == 'zhoug285@gmail.com'
                icon = notice.locator('i').bounding_box()
                assert abs(icon['width'] - icon['height']) <= 1
                assert notice.bounding_box()['y'] <= 20
                expect(notice.locator('.life')).to_have_count(1)
            page.keyboard.press('Escape')
            expect(trigger).to_be_focused()
            if not route:
                expect(page.locator('.site-sky')).to_have_attribute('data-scene','home')
                expect(page.locator('.site-sky span').first).to_have_css('animation-name','none')
                expect(page.locator('#lab,#tools,#design-tools')).to_have_count(0)
                page.locator('nav a[href$="/libraries"]').click()
                expect(page).to_have_url(f'{origin}/{lang}/libraries')
                expect(page.locator('.site-sky')).to_have_attribute('data-scene','libraries')
                expect(page.locator('#library-title')).to_have_text('Moka Libraries' if lang == 'en' else 'Moka 设计资源库')
                expect(page.locator('#lab .library-art')).to_have_count(4)
                expect(page.locator('.library-play, .library-intro')).to_have_count(0)
                scenes = page.locator('.scene-controls button')
                expect(scenes).to_have_count(4)
                canvas = page.locator('#lab canvas').element_handle()
                for index in (1, 2, 3, 0):
                    scenes.nth(index).click()
                    expect(scenes.nth(index)).to_have_attribute('aria-pressed','true')
                    expect(page.locator('#lab canvas')).to_be_visible()
                    assert canvas.evaluate('el => el.isConnected'), '切换预览时画布被替换'
                expect(page.locator('nav a[href$="/libraries"]')).to_have_text('Libraries' if lang == 'en' else '资源库')
                assert page.locator('a.lab').evaluate_all('els => els.map(e => e.getAttribute("href"))') == [
                    '/motion-studio/', '/design-system/icon-library.html',
                    '/design-system/font-library.html', '/design-system/catalog/']
                footer_resources = page.locator('footer .footer-links a[target="_blank"][rel~="noopener"]')
                expect(footer_resources).to_have_text(page.locator('a.lab h2').all_text_contents())
                assert footer_resources.evaluate_all('els => els.map(e => e.href)') == page.locator('a.lab').evaluate_all('els => els.map(e => e.href)')
                expect(page.locator('a.lab[target="_blank"][rel~="noopener"]')).to_have_count(4)
            else:
                expect(page.locator('.case-notes li')).to_have_count(4)
                expect(page.locator('video.case-film')).to_have_count(1)
                expect(page.locator('main a.contact')).to_have_attribute('target', '_blank')
                assert page.locator('main a.contact').get_attribute('href').startswith(f'/{lang}/')
            for width in (320,390,768,1024,1440):
                page.set_viewport_size(dict(width=width,height=900))
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(lang,route,width)
        expect(page.locator('nav a[href$="#about"]')).to_have_count(0)
        page.locator('.portfolio-link').click()
        expect(page).to_have_url(f'{origin}/{lang}/work')
        expect(page.locator('.portfolio-hero,.orbit-print')).to_have_count(0)
        clips = page.locator('.highlights')
        expect(clips).to_have_attribute('data-running','false')
        for target in ('/work/wallet','/work/motion','/vibe-coding#motion-demo','/work/system','/vibe-coding#pass-demo'):
            expect(clips.locator('.clip-link')).to_have_attribute('href',f'/{lang}'+target)
            clips.locator('.clip-next').click()
        expect(clips.locator('.clip-wallet')).to_have_attribute('data-offset','0')
        expect(page.locator(".consumer-study")).to_have_count(7)
        expect(page.locator(".consumer-images img")).to_have_count(186)
        expect(page.locator("#bitget-wallet .case-shot")).to_have_count(50)
        expect(page.locator("#bitget-wallet .flow-group")).to_have_count(10)
        demo = page.locator("#bitget-wallet .wallet-demo")
        for index, state in [
            (0, "review"), (0, "fund"), (0, "active"), (0, "verify"),
            (1, "active"), (0, "verify"), (0, "paid"), (0, "freeze"),
            (1, "paid"), (0, "freeze"), (0, "frozen"), (0, "paid"), (1, "apply"),
        ]:
            demo.locator("button").nth(index).click()
            expect(demo).to_have_attribute("data-step", state)
            if state in ("active", "verify", "paid", "freeze", "frozen"):
                balance = "$99.00" if state in ("active", "verify") else "$75.00"
                expect(demo.locator(".wallet-plastic b")).to_have_text(balance)
        expect(page.locator(".mobile-shots img")).to_have_count(12)
        expect(page.locator("#oripa-wallet img")).to_have_count(2)
        expect(page.locator("#oripa-wallet-h5 img")).to_have_count(4)
        expect(page.locator("#pearl .flow-group")).to_have_count(4)
        expect(page.locator("#tennyo .consumer-images img")).to_have_count(16)
        expect(page.locator("#pearl .consumer-images img")).to_have_count(10)
        expect(page.locator("#prediction .consumer-images img")).to_have_count(36)
        page.locator('[data-shot="yoyo-order"]').click()
        viewer = page.locator('.shot-viewer[open]')
        expect(viewer).to_be_visible()
        page.keyboard.press("ArrowRight")
        expect(viewer.locator("img")).to_have_attribute("src", "/consumer/yoyo-limit.png")
        viewer.locator(".shot-stage img").click()
        expect(viewer.locator(".shot-stage")).to_have_attribute("data-zoom", "true")
        page.keyboard.press("Escape")
        expect(viewer).to_have_count(0)
        expect(page.locator(".consumer-images :is(a, span), .case-sheets a")).to_have_count(0)
        expect(page.locator('#company-work details')).to_have_count(0)
        expect(page.locator('#jd .case-index a')).to_have_count(3)
        expect(page.locator('.jd-board:visible')).to_have_count(18)
        board = page.locator('.jd-board').first
        board.locator('button').first.click()
        expect(board.locator('dialog')).to_be_visible()
        board.locator('dialog button').first.click()
        expect(board.locator('.jd-original')).to_have_attribute('data-zoom', 'true')
        page.keyboard.press('Escape')
        expect(board.locator('dialog')).not_to_be_visible()
        expect(page.locator('#hualala')).to_have_count(0)
        expect(page.locator('.portfolio-item')).to_have_count(3)
        expect(page.locator('#experience')).to_have_count(0)
        for layout in ('list', 'grid'):
            page.locator(f'.view-switch input[value="{layout}"]').check()
            expect(page.locator('.portfolio-cards')).to_have_css('display', 'block' if layout == 'list' else 'grid')
            for width in (320,390,768,1024,1440):
                page.set_viewport_size(dict(width=width,height=900))
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(lang,layout,width)
        page.locator('.portfolio-item').first.click()
        page.locator('main.case .eyebrow a').first.click()
        expect(page).to_have_url(f'{origin}/{lang}/work')
        page.locator('.workflow-link').click()
        expect(page).to_have_url(f'{origin}/{lang}/ai-workflow')
        expect(page.locator('.skill-orb')).to_have_count(47)
        expect(page.locator('.workflow a, #web-tools, .flow-tools')).to_have_count(0)
        expect(page.locator('header .language')).to_have_attribute('href', '/'+('en' if lang=='zh' else 'zh')+'/ai-workflow')
        expect(page.locator('.demo')).to_have_attribute('data-running','false')
        expect(page.locator('section#guides')).to_have_count(0)
        titles = set()
        for i, count in enumerate((4,4,5,4,5)):
            page.locator('.flow-steps button').nth(i).click()
            captions = set()
            for beat in range(3):
                page.locator('.cue-strip button').nth(beat).click()
                expect(page.locator('.board')).to_have_attribute('data-beat', str(beat))
                scene = ['.brief', '.branch', '.flow-wallet', '.flow-wallet', '.review'][i]
                expect(page.locator('.scene ' + scene)).to_have_css('opacity', '1')
                assert page.locator('.board').evaluate("""board => {
                    const box = s => board.querySelector(s).getBoundingClientRect()
                    return box('.cue-strip').top - box('.transfer-note').bottom >= 7
                }""")
                if i == 1:
                    assert page.locator('.branch').evaluate("""branch => {
                        const cards = [...branch.querySelectorAll('strong,span')].map(el => el.getBoundingClientRect())
                        const paths = branch.querySelectorAll(':scope > svg path')
                        return paths.length === 9 && [...paths].every(path => {
                            const box = path.getBoundingClientRect()
                            return cards.every(card => box.bottom <= card.top + 1 || box.top >= card.bottom - 1)
                        })
                    }""")
                receipt = page.locator('.flow-wallet .received small')
                if i == 3 and beat == 2:
                    expect(receipt).to_have_text('#MK-042')
                    assert page.locator('.flow-wallet').evaluate("""card => {
                        const button = card.querySelector('.received')
                        return button.getBoundingClientRect().bottom <= card.getBoundingClientRect().bottom
                            && button.scrollWidth <= button.clientWidth + 1
                    }""")
                else:
                    expect(receipt).to_have_count(0)
                if i == 4:
                    assert page.locator('.scene').evaluate("""scene => {
                        const rect = selector => scene.querySelector(selector).getBoundingClientRect()
                        const a = rect('.flow-wallet'), b = rect('.review')
                        const rows = [...scene.querySelectorAll('.review span')]
                        return ['top','bottom','width'].every(k => Math.abs(a[k]-b[k]) < 1)
                            && rows.length === 3 && rows.every(row =>
                                [...row.children].every((cell, col) =>
                                    Math.abs(cell.getBoundingClientRect().left -
                                        rows[0].children[col].getBoundingClientRect().left) < 1))
                    }""")
                captions.add(page.locator('.flow-example p[aria-hidden="false"]').inner_text())
            assert len(captions) == 3
            guides = page.locator('.demo #guides details')
            expect(guides).to_have_count(count)
            titles.update(page.locator('#guides summary').evaluate_all('els => els.map(el => el.textContent.slice(2))'))
            guides.first.locator('summary').click()
            expect(guides.first.locator('p')).to_be_visible()
            expect(page.locator('.demo')).to_have_attribute('data-running','false')
        assert len(titles) == 22
        expect(page.locator('.flow-example code')).to_have_text('$moka-ui-audit')
        expect(page.locator('.flow-prompt')).to_have_count(0)
        preview = page.locator('.repo-frame')
        preview.scroll_into_view_if_needed()
        expect(preview.locator('img')).to_have_js_property('naturalWidth', 908)
        for i, top in enumerate((333, 413, 169, 210)):
            page.locator('.repo-folders button').nth(i).click()
            position = page.locator('.repo-marker').evaluate('e => e.offsetTop / e.parentElement.offsetHeight')
            assert abs(position - top / 1140) < .004
        expect(page.locator('.repo dialog, .repo-frame button, .repo-frame a')).to_have_count(0)
        expect(page.locator('.repo')).not_to_contain_text('Select a folder' if lang == 'en' else '选择目录')
        preview.locator('img').click()
        expect(page.locator('dialog[open]')).to_have_count(0)
        expect(page.locator('#skills input,#skills .filters,#skills .orb-pause')).to_have_count(0)
        expect(page.locator('.workflow > :is(#skills,.demo,.repo)').first).to_have_class('demo')
        expect(page.locator('.demo + #skills')).to_have_count(1)
        expect(page.locator('.play-flow')).to_have_count(0)
        expect(page.locator('.workflow > :is(#skills,.demo,.repo)').last).to_have_class('repo')
        bubbles = page.locator('.skill-orb')
        expect(bubbles).to_have_count(47)
        assert bubbles.evaluate_all("""els => els.every(e => e.textContent.startsWith('$moka-')) &&
            new Set(els.map(e => getComputedStyle(e).getPropertyValue('--h'))).size === els.length""")
        expect(page.locator('#skills')).not_to_contain_text('Figma edits require' if lang == 'en' else '写入 Figma 需要')
        detail = page.locator('.orb-detail')
        bubbles.first.hover()
        expect(detail.locator('code')).to_have_text('$moka-design')
        expect(detail).to_have_css('rotate','none')
        expect(detail.locator('.orb-tail path')).to_be_visible()
        expect(page.locator('.site-sky')).to_have_css('pointer-events','none')
        bubbles.first.press('Escape')
        expect(detail).to_have_count(0)
        bubbles.first.press('Tab')
        expect(detail.locator('code')).to_have_text('$moka-product-analysis')
        bubbles.nth(1).press('Escape')
        for width in (320,390,768,1024,1440):
            page.set_viewport_size(dict(width=width,height=900))
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(lang,width)
        page.locator('.vibe-link').click()
        expect(page).to_have_url(f'{origin}/{lang}/vibe-coding')
        expect(page.locator('.language')).to_have_attribute('href', '/'+('zh' if lang=='en' else 'en')+'/vibe-coding')
        for i, width in enumerate((320,390,768,1024,1440)):
            page.set_viewport_size(dict(width=width,height=900))
            page.locator('.vc-controls button').nth(i%3).click()
            expect(page.locator('.vc-stage img')).to_have_js_property('naturalWidth', [1440,390,1200][i%3])
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(lang,width)
        page.locator('.vc-lang').click()
        expect(page.locator('.vc-foot a')).to_have_count(0)
        expect(page.locator('.vc-stage img')).to_have_attribute('src', '/vibe/'+('zh' if lang=='en' else 'en')+'1.jpg')
        expect(page.locator('.motion-stack dt a[href^="https://"]')).to_have_count(12)
        demo=page.frame_locator('#pass-demo iframe')
        for index,mode in enumerate((2,0,1)):
            page.locator('.vc-features button').nth(index).click()
            expect(page.locator('.vc-stage')).to_have_attribute('data-mode',str(mode))
        for width in (320,390,480,768,851,1100,1440):
            page.set_viewport_size(dict(width=width,height=900))
            assert demo.locator('body').evaluate('el=>el.scrollHeight<=innerHeight+1 && el.scrollWidth<=innerWidth+1'),(lang,width)
        demo.locator('#solar').check()
        demo.locator('input[type=range]').press('Home')
        expect(demo.locator('output')).to_have_text('200 ms')
        page.locator('#pass-demo iframe').evaluate('el=>el.scrollIntoView({block:"center",behavior:"instant"})')
        demo.locator('input[type=checkbox]').check()
        demo.locator('button').click()
        expect(demo.locator('button')).to_be_disabled()
        expect(demo.locator('main')).to_have_attribute('data-state','error')
        demo.locator('button').click()
        expect(demo.locator('main')).to_have_attribute('data-state','ok')
        expect(demo.locator('#solar')).to_be_checked()
        expect(demo.locator('aside svg')).to_have_css('opacity','1')
        with page.expect_download() as source:
            page.locator('#pass-demo a[download]').click()
        assert source.value.suggested_filename=='orbit-pass.html'
        with page.expect_download() as city:
            page.locator('#motion-demo a[download]').click()
        assert city.value.suggested_filename=='harbor-city.zip'
        with zipfile.ZipFile(city.value.path()) as archive:
            assert archive.testzip() is None
            assert 'harbor-city/app/city.ts' in archive.namelist()
    page.goto(origin)
    expect(page).to_have_url(origin+'/zh')
    expect(page.locator('vercel-live-feedback, iframe[src*="vercel.live"]')).to_have_count(0)
    if '--libraries' in sys.argv:
        for lang in ('en', 'zh'):
            home = f'{origin}/{lang}'
            page.goto(home+'/libraries')
            for i, title in enumerate(('Motion Studio', '图标库', '字体库', '公共组件库')):
                link = page.locator('a.lab').nth(i)
                destination = origin + link.get_attribute('href')
                with page.expect_popup() as popup:
                    link.click()
                preview = popup.value
                preview.wait_for_load_state('domcontentloaded', timeout=60000)
                expect(preview).to_have_url(destination)
                expect(preview).to_have_title(re.compile(re.escape(title)), timeout=15000)
                assert preview.evaluate('window.opener === null')
                preview.close()
                expect(page).to_have_url(home+'/libraries')
        page.goto(origin+'/zh')
        print('PASS zh/en × 4 same-origin libraries')
    expect(page.locator('#reel, #work, .gallery')).to_have_count(0)
    page.locator('.bio a').click()
    expect(page).to_have_url(origin+'/zh/work')
    expect(page.locator('#work-list')).to_contain_text('精选作品')
    reel = page.locator('#reel')
    expect(reel).to_be_hidden()
    page.locator('.view-switch input[value="reel"]').check()
    expect(reel).to_be_visible()
    expect(page.locator('.portfolio-cards')).to_be_hidden()
    expect(reel).to_have_attribute('data-play', 'false')
    for slug in ('wallet', 'system', 'motion'):
        reel.locator('.reel-foot button').last.click()
        expect(reel).to_have_attribute('data-scene', slug)
        expect(reel.locator('a')).to_have_attribute('href', '/zh/work/' + slug)
    chapters = reel.locator('.chapters button')
    chapters.nth(1).click()
    expect(reel).to_have_attribute('data-scene', 'wallet')
    expect(chapters.nth(1)).to_have_attribute('aria-current', 'true')
    expect(reel).to_have_attribute('data-play', 'false')
    page.locator('.view-switch input[value="grid"]').check()
    expect(reel).to_be_hidden()
    expect(page.locator('.portfolio-cards')).to_be_visible()
    page.goto(origin+'/zh')
    expect(page.locator('#about #experience li')).to_have_count(3)
    for slug in ('wallet', 'motion', 'system'):
        expect(page.locator(f'#about a[href="/zh/work/{slug}"]')).to_be_visible()
    compare = page.locator('.compare input')
    compare.press('ArrowRight')
    expect(compare).to_have_value('51')
    expect(page.locator('.identity')).to_contain_text('Motion & 3D')
    assert page.locator('#globe').evaluate("e => e.style.getPropertyValue('--split')") == '51%'
    for title, value in [('UI Design', '82'), ('Motion & 3D', '18'), ('Motion & 3D', '50')]:
        button = page.locator('.identity').get_by_role('button', name=title)
        button.click()
        expect(compare).to_have_value(value)
        expect(button).to_have_attribute('aria-pressed', 'false' if value == '50' else 'true')
    expect(page.locator('#globe canvas')).to_have_count(0)
    expect(page.locator('#globe .wire svg')).to_be_visible()
    page.locator('nav a[href="/zh/design-tools"]').click()
    page.locator('.filters button').nth(2).click()
    expect(page.locator('.kit-grid a[href="/zh/vibe-coding#motion-demo"]')).to_contain_text('Three.js')
    page.locator('.filters button').last.click()
    expect(page.locator('.kit > .kit-grid a')).to_have_count(3)
    expect(page.locator('footer a[href="#top"]')).to_have_count(0)
    expect(page.locator('footer .footer-links a')).to_have_count(7)
    top = page.locator('.back-top')
    page.evaluate('window.scrollTo({top:0,behavior:"instant"})')
    expect(top).to_be_hidden()
    page.evaluate('window.scrollTo({top:document.body.scrollHeight,behavior:"instant"})')
    expect(top).to_be_visible()
    top.click()
    expect(top).to_be_hidden()
    expect(page.locator('header .logo')).to_be_focused()
    shelf = page.locator('.design-shelf')
    expect(shelf.locator('a')).to_have_count(10)
    expect(shelf.locator('h2')).to_be_visible()
    search = shelf.get_by_role('searchbox')
    search.fill('剪映')
    expect(shelf.locator('a')).to_have_count(1)
    shelf.get_by_role('button', name='动画设计').click()
    shelf.get_by_role('button', name='重置筛选').click()
    expect(search).to_be_focused()
    expect(search).to_have_value('')
    search.fill('color grading')
    expect(shelf.locator('a')).to_contain_text('DaVinci Resolve')
    search.press('Escape')
    expect(shelf.locator('a')).to_have_count(10)
    shelf.get_by_role('button', name='动画设计').click()
    expect(shelf.locator('a')).to_have_count(5)
    expect(shelf.locator('a').first).to_contain_text('After Effects')
    shelf.get_by_role('button', name='全部工具').click()
    expect(shelf.locator('a[target="_blank"][href^="https://"]')).to_have_count(50)
    shelf.get_by_role('button', name='精选').click()
    page.locator('header .logo').click()
    expect(page.locator('#about h2')).to_have_text('关于我')
    page.locator('.theme').click()
    expect(page.locator('html')).to_have_attribute('data-theme','light')
    slider = page.locator('.planet [role=slider]')
    slider.press('ArrowRight')
    expect(slider).to_have_attribute('aria-valuenow','10')
    page.locator('.reset').click()
    expect(slider).to_have_attribute('aria-valuenow','0')
    page.locator('.bio a').click()
    page.locator('.portfolio-item[href$="/wallet"]').click()
    expect(page).to_have_url(origin+'/zh/work/wallet')
    expect(page.locator('html')).to_have_attribute('data-theme','light')
    page.get_by_text('EN',exact=True).click()
    expect(page).to_have_url(origin+'/en/work/wallet')
    # 悬停后按住再松开，指示器应留在同一位置，导航后也不重建星形。
    page.emulate_media(reduced_motion='no-preference')
    page.goto(origin+'/zh/design-tools')
    star = page.locator('header .nav-star')
    expect(star).to_be_visible()
    page.locator('header nav a[href$="/libraries"]').hover()
    star.evaluate("el => Promise.all(el.getAnimations().map(a => a.finished))")
    spark = star.locator('svg').element_handle()
    before = star.bounding_box()
    page.mouse.down()
    page.wait_for_timeout(100)
    assert star.bounding_box() == before
    page.mouse.up()
    expect(page).to_have_url(origin+'/zh/libraries')
    expect(page.locator('header nav [aria-current]')).to_have_text('资源库')
    assert spark.evaluate('el => el.isConnected') and star.bounding_box() == before
    assert not errors, errors
    print('PASS 18 routes × 5 widths, language, theme, rotation and navigation')
