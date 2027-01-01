"""独立的合成设计与实现页面，验证 URL 走查流程，不接触实际业务数据。"""
import json
import subprocess
import sys
import tempfile
import threading
from pathlib import Path
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer

from PIL import Image
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
tool=root/'skills/moka-ui-audit/scripts/audit.py'
design="""<!doctype html><html lang="zh-CN"><meta charset="utf-8"><style>
*{box-sizing:border-box}body{margin:0;display:grid;place-items:center;height:100vh;background:#edf3fa;color:#1d3045;font:16px system-ui}
main{background:white;width:min(380px,92%);padding:28px;border-radius:20px}b{color:#5472dc}h1{font-size:26px}p{color:#8294ad}
label{display:block;padding:14px;border:1px solid #8795b8;border-radius:8px;margin:16px 0}
button{display:block;background:#284de0;color:white;border:none;width:100%;height:48px;font-size:16px;border-radius:10px}
@media(prefers-color-scheme:dark){body{background:#101830;color:#f1f7ff}main{background:#1e2a46}b{color:#acc4ff}}
</style><main><b>✳　MOKA STUDIO</b><h1>欢迎回来</h1><p>登录后继续设计</p><label>电子邮箱</label><label>密码</label><button data-moka-id="submit" data-moka-role="button">登录</button></main></html>"""
actual=design.replace('height:48px;font-size:16px','height:40px;margin-bottom:8px;font-size:13px;transform:translateX(8px)')


class Site(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.send_header('Content-Type','text/html;charset=utf-8')
        self.end_headers()
        markup=actual
        if self.path.startswith('/long'):
            markup=markup.replace('height:100vh','height:1500px').replace('prefers-color-scheme:dark','min-width:5000px')
        self.wfile.write(markup.encode())

    def log_message(self,*args):
        pass


def run(*options):
    result=subprocess.run([sys.executable,str(tool),url,'--base',str(home/'refs'),
        '--out',str(home/'runs'),*options],capture_output=True,text=True)
    if result.returncode: raise RuntimeError(result.stderr)
    return Path(result.stdout.strip())


with tempfile.TemporaryDirectory() as tmp, ThreadingHTTPServer(('127.0.0.1',0),Site) as server:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    home=Path(tmp)
    url=f'http://127.0.0.1:{server.server_port}/login?sample=never-print-this'
    manifest=run('--init')
    config=json.loads(manifest.read_text())
    assert len(config['cases'])==6 and 'never-print-this' not in str(config)
    with sync_playwright() as w:
        b=w.chromium.launch(channel='chrome')
        for i,c in enumerate(config['cases']):
            width,height=c['size']
            page=b.new_page(viewport=dict(width=width,height=height),color_scheme=c['theme'])
            page.set_content(design)
            box=page.locator('button').bounding_box()
            c.update(source='合成登录页 · 设计版 v1',ready='button',lang='zh-CN',checks=[dict(
                name='登录按钮偏右、变矮且字号偏小',selector='button',box=[box[k] for k in ['x','y','width','height']],
                expect=dict(x=box['x'],height=48,fontSize='16px'),level='P2',
                fix='去掉按钮水平位移，恢复 48px 高度和 16px 字号，与上方输入框左右对齐。')])
            page.screenshot(path=str(manifest.parent/(c['id']+'.png')))
            page.close()
        b.close()
    config['cases'][0]['boardRoot']='main'
    config['cases'][1]['boardRoot']='label'
    manifest.write_text(json.dumps(config))
    result=run('--pdf')
    board=json.loads((result/'1/board.json').read_text())
    assert board['nodes'][0]['id']=='submit' and board['nodes'][0]['height']==40
    assert '登录' not in str(board) and not (result/'2/board.json').exists()
    assert 'board.json' in (result/'report.html').read_text()
    data=json.loads((result/'audit.json').read_text())
    assert 'board.json' in data['cases'][0]['evidenceHashes']
    assert '重复' in data['cases'][1]['boardStatus']
    assert 'never-print-this' not in (result/'report.html').read_text()
    for c in data['cases']:
        assert not c['blocked'] and c['pixels']>0,c
        assert '40.0px' in c['issues'][0]['detail'] and '13px' in c['issues'][0]['detail']
    assert (result/'report.pdf').read_bytes().startswith(b'%PDF')
    with sync_playwright() as w:
        browser=w.chromium.launch(channel='chrome')
        page=browser.new_page()
        page.goto((result/'report.html').as_uri())
        for width in (320,390,768,1024,1440):
            page.set_viewport_size(dict(width=width,height=810))
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
        assert page.locator('article .measure').count()==6
        page.locator('td a[href="#UI-01-01"]').click()
        toggle=page.locator('article .compare-tools button').first
        toggle.click()
        assert page.locator('article .overlay').count()==1
        toggle.click()
        page.locator('article figure button').first.click()
        assert page.locator('dialog').is_visible()
        page.keyboard.press('Escape')
        browser.close()
    if '--demo' in sys.argv:
        import shutil
        demo=root/'artifacts'/'ui-audit-demo'/result.name
        data['title']='登录页 · 界面走查'
        data['verdict']='三个尺寸的浅色和深色页面都需要调整登录按钮。'
        data['route']='合成示例　/　登录页　/　设计稿 v1'
        for c in data['cases']:
            issue=c['issues'][0]
            issue['status']='已确认'
            issue['retest']='按钮右边缘与输入框未对齐。恢复高度和字号后，核对左右边缘及触控范围。'
        (result/'audit.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
        subprocess.run([sys.executable,str(tool),'--render',str(result),'--pdf'],check=True)
        shutil.copytree(result,demo)
        print(demo,flush=True)
    (result/'1/board.json').write_text('{}')
    subprocess.run([sys.executable,str(tool),'--render',str(result)],check=True)
    assert '证据缺失或不一致' in (result/'report.html').read_text()
    for i,c in enumerate(config['cases'][:3]):
        path=manifest.parent/(c['id']+'.png')
        if i==0: path.unlink()
        if i==1: Image.new('RGB',(400,300)).save(path)
        if i==2:
            path.write_bytes((result/'3/actual.png').read_bytes())
            c['checks']=[]
    config['cases']=config['cases'][:3]
    manifest.write_text(json.dumps(config))
    cases=json.loads((run()/'audit.json').read_text())['cases']
    assert '缺少' in cases[0]['blocked'] and '尺寸' in cases[1]['blocked']
    assert not cases[2]['blocked'] and not cases[2]['issues'] and cases[2]['pixels']==0
    url=url.replace('/login','/long')
    manifest=run('--init')
    config=json.loads(manifest.read_text())
    cases=config['cases']
    for c in cases:
        c.update(size=[390,600],wait=50,theme='light')
    cases[0].update(fullPage=True,mask=['button'],boardRoot='main')
    cases[1].update(scrollY=500,mask=['button'])
    cases[2].update(mask=['.missing'])
    cases.append(dict(id='same-dark',theme='dark',size=[390,600],scrollY=500,mask=['button']))
    cases[3].update(scrollY=4000)
    cases[4].update(mask=['button'],fullPage=True)
    cases[5].update(scrollY=500,fullPage=True)
    manifest.write_text(json.dumps(config))
    for i,height in [(0,1500),(1,600),(4,300)]:
        Image.new('RGB',(390,height),'white').save(manifest.parent/(cases[i]['id']+'.png'))
    result=run()
    checks=json.loads((result/'audit.json').read_text())['cases']
    for i,height in [(0,1500),(1,600)]:
        assert not checks[i]['blocked'],checks[i]
        box=checks[i]['maskedBoxes'][0]
        for name in ['actual','design']:
            im=Image.open(result/str(i+1)/(name+'.png'))
            assert im.height==height
            assert im.getpixel((box[0]+8,box[1]+8))==(136,136,136)
    assert all(checks[i]['blocked'] for i in range(2,6))
    assert '遮盖' in checks[0]['boardStatus'] and not (result/'1/board.json').exists()
    assert checks[1]['themeWarning'] and checks[6]['themeWarning']
    assert '主题存疑 2 场景' in (result/'report.html').read_text()
    assert not (result/'5/design.png').exists()
    assert not (result/'3/actual.png').exists()
    print('PASS full page / scroll position / mask failure / redacted evidence')
    server.shutdown()
print('PASS URL matching, six frames, rendered evidence, missing, mismatch, identical')
