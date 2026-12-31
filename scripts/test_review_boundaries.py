"""验证截图首次写入、缺失控件、容差和版本变化。"""
from pathlib import Path
from tempfile import TemporaryDirectory
import sys
from PIL import Image
from playwright.sync_api import sync_playwright
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'skills/moka-ui-audit/scripts'))
from audit import take,compare
from review import retest

with TemporaryDirectory() as tmp, sync_playwright() as w:
    folder=Path(tmp)
    browser=w.chromium.launch(channel='chrome')
    page=browser.new_page(viewport=dict(width=320,height=400))
    url='https://fixture.invalid/'
    page.route('**/*',lambda r:r.fulfill(content_type='text/html',body='<body style="background:red"><button style="font-size:15px">确认</button></body>'))
    case=dict(size=[320,400],designMasks=[[90,90,30,30]],wait=10)
    shot=folder/'actual.png'
    assert not take(page,case,url,shot)
    assert Image.open(shot).getpixel((100,100))==(136,136,136)
    ref=folder/'ref.png'
    Image.new('RGB',(321,400),'white').save(ref)
    assert compare(folder,case,page,16,ref)
    assert Image.open(shot).getpixel((100,100))==(136,136,136)
    ref.write_bytes(shot.read_bytes())
    case['checks']=[dict(name='缺失',selector='.missing',level='P0',box=[0,0,10,10],expect={}),
                    dict(name='字号',selector='button',tolerance=1,box=[0,0,40,40],expect={'fontSize':'16px'})]
    assert not compare(folder,case,page,16,ref)
    assert len(case['issues'])==1 and case['issues'][0]['level']=='P0'
    case['checks'][1]['styleTolerance']=0
    assert not compare(folder,case,page,16,ref)
    assert len(case['issues'])==2
    missing=folder/'missing.png'
    assert '身份' in take(page,dict(case,identity='#wrong'),url,missing)
    assert not missing.exists()
    assert '遮盖面积' in take(page,dict(case,maxMaskRatio=.001),url,missing)
    assert not missing.exists()
    assert not take(page,dict(case,identity='button',designMasks=case['designMasks']*2,maxMaskRatio=.01),url,missing)
    for selector in ('head','body,button'):
        target=folder/'wrong-theme.png'
        assert '主题' in take(page,dict(case,themeSelector=selector),url,target)
        assert not target.exists()
    case['designMasks']=[[0,0,999,30]]
    try:
        take(page,case,url,folder/'bad.png')
    except ValueError:
        pass
    assert not (folder/'bad.png').exists()
    browser.close()
now=dict(route='/x',browser='Chrome 2',cases=[dict(id='test',baseline='a',issues=[])])
retest(now,dict(now,browser='Chrome 1'))
assert now['retest'][0]['result']=='不可比较'

from audit import preflight
duplicate=dict(name='按钮',selector='.cta',box=[0,0,20,20],expect=dict(width=20))
try:
    preflight([dict(id='mobile',checks=[duplicate,duplicate])])
except ValueError as error:
    assert 'mobile' in str(error) and '规则 2' in str(error)
else:
    raise AssertionError('重复规则需要在采集前拦截')
preflight([dict(id='mobile',checks=[dict(duplicate,id='x'),dict(duplicate,id='y')])])

for changed in [dict(locale='en'),dict(lang='ar'),dict(scrollY=40),dict(touch=True),dict(fullPage=True)]:
    retest(now,dict(now,cases=[dict(now['cases'][0],**changed)]))
    assert now['retest'][0]['result']=='不可比较'

from audit import flag_theme_duplicates
with TemporaryDirectory() as root:
    root=Path(root)
    cases=[]
    for i,(lang,theme) in enumerate([('en','dark'),('de','light'),('de','dark')],1):
        d=root/str(i)
        d.mkdir()
        Image.new('RGB',(10,10),'white').save(d/'actual.png')
        cases.append(dict(size=[10,10],lang=lang,theme=theme))
    flag_theme_duplicates(cases,root)
    assert [bool(c.get('themeWarning')) for c in cases]==[False,True,True]
