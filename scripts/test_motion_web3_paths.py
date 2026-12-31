"""验证业务门槛、模拟参数传递和独立分类链接。"""
from urllib.parse import quote, parse_qs, urlsplit
import re
from playwright.sync_api import sync_playwright, expect
from motion import STUDIO
from motion_presets import business

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    page = browser.new_page(viewport={'width': 320, 'height': 640}, reduced_motion='reduce')
    page.set_default_timeout(3000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    base = (STUDIO / 'index.html').as_uri() + '?shelf=web3&group='
    slider = page.locator('.flow-control input')
    heading = page.locator('#heading')
    def choose(text):
        page.get_by_role('button', name=text, exact=True).click()

    recovery = {
        'payout': (['核对网络','模拟选错','重新选择','网络一致','模拟广播','模拟延迟','查到入账'],'收款已确认'),
        'limit': (['核对订单','模拟签单','成交四成','撤销余量','查到已成交'],'限价全部成交'),
        'redeem': (['试算到账','提交申请','查看批次','下一批结算','模拟领取','查到到账'],'赎回已入账'),
        'multisig': (['检查提案','成员 A 签名','成员 B 拒绝','成员 C 同意','检查失败','补足后复核','模拟检查通过并广播','确认执行'],'多签执行完成'),
    }
    for family, group, names in business:
        if family not in {'payout','limit','redeem','multisig','bridge','pool','stake','earn','p2p','copy','grid','rwa','drop','nft','dao','launch','dapp','explore','copilot','depth','promoextra'}:
            continue
        page.goto(base + quote(group))
        expect(page.locator('.flow-start')).to_have_count(8)
        choose('体验流程 · ' + names.split()[0])
        slider.press('Home')
        page.wait_for_function("document.querySelector('.flow-art').width===800")
        assert page.evaluate("document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth")
        if family in recovery:
            steps, final = recovery[family]
            minimum = int(slider.input_value())
            for step in steps:
                choose(step)
            expect(heading).to_have_text(final)
            scene = 'fx-'+family+'-'+str(names.split().index(final))+'-0'
            assert page.evaluate('''([scene,control])=>{
              const canvas=document.createElement('canvas')
              draw(canvas,{...valid({scene,variant:s.variant,theme:s.theme}),control,thumbnail:true,device:[800,480]},9999)
              return canvas.toDataURL()===document.querySelector('.flow-art').toDataURL()
            }''',[scene,minimum])
            if family == 'limit':
                choose('上一步')
                choose('查到已撤')
                expect(heading).to_have_text('剩余已撤')
        if family == 'drop':
            choose('检查任务')
            expect(heading).to_have_text('暂无资格')
            choose('上一步')
            slider.press('End')
            choose('检查任务')
            expect(heading).to_have_text('资格快照')
        if family == 'bridge':
            choose('核对路径')
            expect(heading).to_have_text('跨链复核')
            assert page.evaluate("""()=>{
              const canvas=document.createElement('canvas')
              draw(canvas,{...valid({scene:'fx-bridge-1-0',variant:s.variant,theme:s.theme}),control:10,thumbnail:true,device:[800,480]},9999)
              return canvas.toDataURL()===document.querySelector('.flow-art').toDataURL()
            }""")
            choose('上一步')
            expect(slider).to_have_value('10')
        if family == 'p2p':
            for step in ['检查限额','模拟下单','查看付款时间','模拟付款完成','卖方核对','未到账']:
                choose(step)
            expect(heading).to_have_text('订单申诉')
            expect(page.locator('.flow-note')).to_contain_text('锁定')
        if family == 'rwa':
            for step in ['查看资料','资格检查','模拟未通过']:
                choose(step)
            expect(page.locator('.flow-result')).to_contain_text('尚未提交')
        if family == 'dao':
            for votes, side, passed in [(20, '赞成', False), (21, '赞成', True), (300, '反对', False)]:
                slider.fill(str(votes))
                for step in ['阅读提案', '参与投票', side, '模拟截止']:
                    choose(step)
                expect(heading).to_have_text('投票结算')
                if passed:
                    choose('检查执行资格')
                    expect(heading).to_have_text('执行队列')
                else:
                    choose('核对结果')
                    expect(page.locator('.flow-result')).to_contain_text('未通过')
                choose('重新体验')
        if family in {'launch', 'dapp'}:
            slider.fill('200')
            events = ['核查资格', '模拟通过并锁定', '模拟结算', '查看退款'] if family == 'launch' else [
                '核对站点', '查看权限', '申请许可', '模拟授权确认', '断开连接']
            for step in events:
                choose(step)
            expect(heading).to_have_text('余款返还' if family == 'launch' else '断开站点')
            assert page.evaluate('''id=>{
                const c=document.createElement('canvas')
                draw(c,{...valid({scene:id,variant:s.variant,theme:s.theme}),control:200,thumbnail:true,device:[800,480]},9999)
                return c.toDataURL()===document.querySelector('.flow-art').toDataURL()
            }''', f'fx-{family}-5-0')
            if family == 'dapp':
                choose('管理授权')
                choose('确认撤销')
                expect(heading).to_have_text('授权清零')
        if family == 'depth':
            for step in ['选择卖一', '核对数量', '提交委托', '查询超时', '查询部分成交', '撤销剩余', '查看回执']:
                choose(step)
            expect(page.locator('.flow-result')).to_contain_text('成交 0.6 BTC，撤销 0.4 BTC')
        if family == 'promoextra':
            for step in ['九宫格抽奖', '打开结果', '领取奖品', '回执延迟', '查询已到账']:
                choose(step)
            expect(heading).to_have_text('奖品入包')
        page.keyboard.press('Escape')
    guide = (STUDIO.parent / 'workflows/web3-design.md').read_text()
    links = re.findall(r'\]\((\.\./motion-studio/index.html\?shelf=web3&group=[^)]+)\)', guide)
    groups = {group: len(names.split()) for _,group,names in business}
    assert len(set(links)) >= 9
    for link in links:
        group = parse_qs(urlsplit(link).query)['group'][0]
        page.goto((STUDIO/'index.html').as_uri() + '?' + urlsplit(link).query)
        expect(page.locator('.flow-start')).to_have_count(groups[group])
        expect(page.locator('#collection')).to_have_value(group)
    assert not errors, errors
    print('PASS mobile group routes, parameters, eligibility, governance, access and recovery paths')
    browser.close()
