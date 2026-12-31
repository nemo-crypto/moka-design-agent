"""合成节点与离线窗口测试，不代替真机或真实 Figma 文件。"""
import csv
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, expect

root=Path(__file__).resolve().parents[1]
size=root/'skills/moka-responsive-design/scripts/sizing.py'
states=root/'skills/moka-interaction-design/scripts/states.py'
guide=root/'design-system/guide/index.html'

def run(script,*args,ok=True):
    p=subprocess.run([sys.executable,'-B',script,*args],text=True,capture_output=True)
    assert (p.returncode==0)==ok,(p.stdout,p.stderr)

with TemporaryDirectory() as folder, sync_playwright() as pw:
    table=Path(folder)/'fold.csv'
    args=[table,'--layers','submit','--fold']
    run(size,'new',*args,'--phone',ok=False)
    run(size,'new',*args)
    with table.open(encoding='utf-8-sig') as stream:
        header,*rows=csv.reader(stream)
    assert len(rows)==8
    for row in rows:
        row[2:]=['Fill','Hug','min H 44','pane','scroll']
    with table.open('w',encoding='utf-8-sig',newline='') as stream:
        csv.writer(stream).writerows([header]+rows)
    run(size,'check',*args)
    run(size,'check',table,'--layers','submit',ok=False)
    matrix=Path(folder)/'actions.csv'
    run(states,'new',matrix,'--groups','fold','--action','confirm','--sizes','320','890')
    with matrix.open(encoding='utf-8-sig') as stream:
        assert sum(r['场景ID'].startswith('fold-') for r in csv.DictReader(stream))==40
    browser=pw.chromium.launch(channel='chrome')
    p=browser.new_page(offline=True,viewport={'width':1200,'height':960})
    p.set_default_timeout(2500)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(guide.as_uri()+'#fold')
    p.fill('#draft','71.50')
    p.click('#advance')
    p.click('#poses button:nth-child(3)')
    expect(p.locator('#advance')).to_have_text('模拟提交')
    p.click('#advance')
    for width in [1200,320]:
        p.set_viewport_size({'width':width,'height':900})
        for i,row in enumerate(rows):
            p.locator('#poses button').nth(i).click()
            expect(p.locator('#draft')).to_have_value('71.50')
            expect(p.locator('#advance')).to_have_text('查询原记录')
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
            data=p.evaluate('measurePose()')
            assert str(data['width'])+'x'+str(data['height'])==row[0].split('=')[1]
            assert not p.evaluate('inspect(measurePose())'),(row,data)
            if data['hinge']:
                p.check('#fault')
                p.click('#inspectPose')
                expect(p.locator('#findings')).to_contain_text('与遮挡区相交')
                p.click('a[href="#fold"]')
                p.uncheck('#fault')
    p.click('#advance')
    expect(p.locator('#notice')).to_contain_text('已确认')
    p.click('a[href="#style"]')
    for button in p.locator('#sectors button').all():
        button.click()
        assert p.locator('#comparison strong').all_text_contents()[0]==p.locator('#comparison strong').all_text_contents()[1]
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    p.click('#rateStyle')
    expect(p.locator('#fields select:visible')).to_have_count(7)
    for field in p.locator('#fields select:visible').all():
        field.select_option('2')
    for note in p.locator('#fields textarea:visible').all():
        note.fill('合成测试记录')
    p.locator('#fields select:visible').last.select_option('block')
    expect(p.locator('#score')).to_contain_text('阻断')
    p.uncheck('#aesthetic')
    expect(p.locator('#score')).to_have_text('100 / 100 分')
    expect(p.locator('#fields select:visible')).to_have_count(6)
    p.click('a[href="#lint"]')
    p.click('#bad')
    expect(p.locator('#findings article')).to_have_count(3)
    p.click('#good')
    expect(p.locator('#findings article')).to_have_count(0)
    fixture="""
    const f={type:'FRAME',id:'art',name:'preview',width:740,height:800}
    const node=(name,x,w,parent=f)=>({name,id:name,width:w,height:48,parent,relativeTransform:[[1,0,x],[0,1,0]]})
    const group=node('wrapper',300,400),button=node('#button place',20,100,group)
    const gap=node('#hinge',360,20);gap.height=800
    f.findAll=()=>[group,button,gap]
    const figma={currentPage:{selection:[f]}}
    """
    raw=subprocess.check_output(['node'],input=fixture+'console.log(JSON.stringify((()=>{'+(root/'scripts/figma-lint.js').read_text()+'})()))',text=True)
    assert json.loads(raw)['frames'][0]['nodes'][0]['x']==320
    for content,message in [(raw,'与遮挡区相交'),('{}','画板宽高'),('{','无法解析')]:
        p.set_input_files('#source',{'name':'sample.json','mimeType':'application/json','buffer':content.encode()})
        expect(p.locator('#lint')).to_contain_text(message)
    assert not errors,errors
    browser.close()
    print('PASS fold sizing, transitions, industry pairs, scoring, occlusion and Figma import')
