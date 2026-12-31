"""离线校验需求分流、案例导航和评审分数边界。"""
from pathlib import Path
from tempfile import TemporaryDirectory
import json
from playwright.sync_api import sync_playwright, expect

root=Path(__file__).resolve().parents[1]
guide=root/'design-system/guide/index.html'
requests=[
    ('iPhone Duo 折叠屏适配','Standard','responsive-design',None),
    ('iphone dou 展开后怎么布局','Standard','responsive-design',None),
    ('双屏铰链跨缝检查','Audit','design-lint',None),
    ('折叠屏设计验收','Audit','design-review',None),
    ('$moka-accessibility 检查登录页','Audit','accessibility',None),
    ('只改余额滚动动画','Quick','motion-data','lab4'),
    ('优化多条 Toast 堆叠动效','Standard','motion-feedback','lab5'),
    ('兑换报价过期后重试','Standard','interaction-design','quote.html'),
    ('修复验证码弹窗点遮罩关闭','Standard','interaction-design',None),
    ('只改金额字号，不要动画','Quick','typography',None),
    ('仅调整按钮颜色','Quick','color-system',None),
    ('做一套品牌 logo 动画','Standard','motion-brand','lab27'),
    ('抽奖转盘动画','Standard','motion-marketing','lab18'),
    ('复验历史报告里的登录问题 https://example.test','Audit','design-retest',None),
    ('检查 https://example.test/login 的 UI','Audit','ui-audit',None),
    ('两张截图找不同','Audit','visual-regression',None),
    ('评审 Figma 设计 https://www.figma.com/design/abc','Audit','design-review',None),
    ('发布前检查交付清单','Audit','design-quality',None),
    ('从零设计钱包全流程','Full','design','wallet'),
    ('将 Figma 转代码','Standard','figma-to-code',None),
    ('根据 Figma 生成设计画板','Standard','figma-design',None),
    ('登录页面长译文换行','Standard','localization-design',None),
    ('优化平板断点适配','Standard','responsive-design',None),
    ('消除模板感','Standard','design-style',None),
    ('设计新页面','Standard','visual-design',None)
]
with sync_playwright() as pw, TemporaryDirectory() as folder:
    browser=pw.chromium.launch(channel='chrome')
    page=browser.new_page(offline=True,viewport={'width':320,'height':668})
    page.set_default_timeout(3500)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(guide.as_uri())
    for text,mode,skill,target in requests:
        result=page.evaluate('text=>route(text)',text)
        assert (result['mode'],result['skill'])==(mode,'moka-'+skill),(text,result)
        assert (root/'skills'/result['skill']/'SKILL.md').is_file()
        if target:
            assert any(target in r['href'] for r in result['examples']),text
        if '不要动画' in text or mode=='Audit':
            assert not any(r['motion'] for r in result['examples'])
    page.locator('#samples button').first.click()
    expect(page.locator('#answer h2')).to_contain_text('moka-motion-data')
    def fits():
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),page.url
    fits()
    page.fill('#brief', '$moka-unknown Figma 转代码')
    page.evaluate('recommend()')
    expect(page.locator('#answer')).to_contain_text('已忽略 moka-unknown')
    expect(page.locator('#answer')).to_contain_text('moka-visual-regression')
    fits()
    page.click('a[href="#library"]')
    links=page.locator('#cards article a').evaluate_all('links=>links.map(a=>a.href)')
    assert len(links)==len(set(links))>=17
    fits()
    for link in links:
        assert link.startswith('file:')
        if '?demo=' in link:
            page.goto(link)
            expect(page.locator('dialog[open]')).to_be_visible()
            expect(page.frame_locator('dialog iframe').locator('section:visible')).to_have_count(1)
        else:
            page.goto(link)
            assert page.title(),link
    page.goto(guide.as_uri()+'#review')
    page.click('#theme')
    fits()
    page.fill('#subject','合成评审 v1')
    score=page.locator('#score')
    for i,select in enumerate(page.locator('#fields select:visible').all()):
        select.select_option('2')
        expect(score).to_contain_text('待评')
        page.locator('#fields textarea:visible').nth(i).fill(f'合成观察 {i}')
    expect(score).to_have_text('100 / 100 分')
    page.locator('#fields select:visible').first.select_option('block')
    expect(score).to_contain_text('阻断')
    page.locator('#fields select:visible').first.select_option('na')
    page.locator('#fields select:visible').last.select_option('1')
    expect(score).to_have_text('90 / 100 分')
    with page.expect_download() as saved:
        page.click('#download')
    dest=Path(folder)/'report.json'
    saved.value.save_as(dest)
    data=json.loads(dest.read_text())
    assert data['score']==90 and data['rated']==5 and len(data['rows'])==6
    for select in page.locator('#fields select:visible').all():
        select.select_option('na')
    expect(score).to_contain_text('无适用项')
    assert not errors,errors
    browser.close()
    print('PASS',len(requests),'routes,',len(links),'examples, compact layout and score export')
