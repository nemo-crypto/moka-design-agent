"""交付门槛、历史复验、Figma 全库与遮盖回归。"""
from pathlib import Path
import json,sys,tempfile,subprocess
from PIL import Image
from quality import generate,check,FIELDS,CONFIG

root=Path(__file__).resolve().parents[1]
sys.path[:0]=[str(root/'skills'/('moka-'+s)/'scripts') for s in ['ui-audit','figma-design']]
from audit import route,compare
from review import evidence,identify,retest,verdict_for
from library import library
from compose import compose
from report import render

assert route('https://example.test/a?tab=1')!=route('https://example.test/a?tab=2')
assert route('https://example.test/a#/x?lang=en')!=route('https://example.test/a#/x?lang=fr')
assert 'secret' not in route('https://example.test/a?key=secret')
assert route('https://example.test/a')=='https://example.test/a'
issue=dict(title='未提交',level='P0',status='已确认',selector='button',box=[1,1,10,10])
data=dict(route='/x',cases=[dict(id='mobile',baseline='a',issues=[issue])])
identify(data)
assert '不通过' in verdict_for(data,root,'验收通过')
multiple=dict(cases=[data['cases'][0],dict(id='desktop',issues=[issue.copy()])])
assert '1 组未关闭 · 涉及 2 个场景 · 2 处' in verdict_for(multiple,root,'验收通过')
other=json.loads(json.dumps(data))
other['cases'][0]['issues'][0]['box'][0]=6
identify(other)
retest(other,data)
assert other['retest'][0]['result']=='仍存在'
other['cases'][0]['issues']=[]
retest(other,data)
assert '本次未检出' in other['retest'][0]['result']
other['cases'][0]['baseline']='b'
retest(other,data)
assert other['retest'][0]['result']=='不可比较'
with tempfile.TemporaryDirectory() as tmp:
    folder=Path(tmp)
    source=folder/'source.png'
    img=Image.new('RGB',(50,50),'white')
    (folder/'1').mkdir()
    for name in ('design.png','actual.png','diff.png'):
        img.save(folder/'1'/name)
    data['cases'][0].update(size=[50,50],captureSize=[50,50],evidenceHashes=evidence(folder/'1'))
    issue['status']='已修复'
    assert '缺少修复' in verdict_for(data,folder,'验收通过')
    issue['proof']='1/actual.png'
    assert '缺少修复' in verdict_for(data,folder,'验收通过')
    issue['proof']='result.md'
    (folder/'result.md').write_text('无关文字')
    assert '缺少修复' in verdict_for(data,folder,'验收通过')
    (folder/'result.md').write_text('版本：v2\n负责人：测试\n结论：已复核')
    assert verdict_for(data,folder,'验收通过')=='验收通过'
    Image.new('RGB',(50,50),'red').save(folder/'1/actual.png')
    assert '待复核' in verdict_for(data,folder,'验收通过')
    for name in ('design.png','actual.png','diff.png'):
        Image.new('RGB',(1,1)).save(folder/'1'/name)
    data['cases'][0]['evidenceHashes']=evidence(folder/'1')
    assert '待复核' in verdict_for(data,folder,'验收通过')
    case_record=dict(data['cases'][0],issues=[],pixels=0,theme='light')
    record=dict(route='/login',cases=[case_record],verdict='验收通过',created='2026-01-01T00:00:00Z',browser='demo',threshold=16)
    (folder/'audit.json').write_text(json.dumps(record))
    render(folder,False)
    html=(folder/'report.html').read_text()
    assert '验收通过' not in html and '已隐藏图片' in html and 'data:image/png;base64' not in html
    (folder/'1/diff.png').write_bytes(b'bad')
    assert '损坏' in verdict_for(data,folder,'验收通过')
    img.save(source)
    img.save(folder/'actual.png')
    case=dict(size=[50,50],maskedBoxes=[(0,0,4,4)],designMasks=[[20,20,4,4]])
    assert not compare(folder,case,None,16,source)
    for name in ['actual','design']:
        shot=Image.open(folder/(name+'.png'))
        assert shot.getpixel((1,1))==shot.getpixel((21,21))==(136,136,136)
    release=generate(['main'])
    path=folder/'release.json'
    (folder/'notes.md').write_text('\n'.join(f+'：合成测试记录' for f in FIELDS))
    def run():
        path.write_text(json.dumps(release))
        return check(path,['main'])
    for i,row in enumerate(release['frames']):
        row.update(image=f'{i}.png',evidence=dict.fromkeys(FIELDS,'notes.md'))
        frame=Image.new('RGB',CONFIG['screens'][row['screen']],(20*i,0,0))
        frame.putpixel((0,0),(255,255,255))
        frame.save(folder/row['image'])
    assert run()==0
    snap=folder/'v1.json'
    def verify(version='v1',create=False):
        return check(path,['main'],snapshot=snap,version=version,create=create)
    assert verify(create=True)==verify()==0
    assert verify('v2')==1
    try:
        verify(create=True)
    except FileExistsError:
        pass
    else:
        raise AssertionError('不应覆盖已有快照')
    for name in ['notes.md','release.json']:
        target=folder/name
        original=target.read_bytes()
        target.write_bytes(original+b' ')
        assert verify()==1
        target.write_bytes(original)
    original=(folder/'0.png').read_bytes()
    with Image.open(folder/'0.png') as changed:
        changed.putpixel((1,1),(1,2,3))
        changed.save(folder/'0.png')
    assert verify()==1
    (folder/'0.png').write_bytes(original)
    assert verify()==0
    frames=release['frames']
    frames[1]['image']=frames[0]['image']
    assert run()==1
    frames[1]['image']='1.png'
    Image.new('RGB',CONFIG['screens'][frames[1]['screen']]).save(folder/'1.png')
    assert run()==1
    frame=Image.new('RGB',CONFIG['screens'][frames[1]['screen']])
    frame.putpixel((0,0),(1,2,3))
    frame.save(folder/'1.png')
    assert run()==0
    release['issues']=[dict(id='01',status='已确认')]
    assert run()==1
    release['issues']=[]
    release['frames'].pop()
    assert run()==1
    release['frames'][0]['image']='missing.png'
    assert run()==1

lib=library()
assert len(lib)==354 and lib['rgb-t']['values']['Dark']['r']==1
assert any('ref' in v for x in lib.values() for v in x['values'].values() if isinstance(v,dict))
for step in ['library-preview','library-apply']:
    subprocess.run(['node','--check'],input='(async()=>{'+compose(step)+'})()',text=True,check=True)
subprocess.run(['node','--check'],input='(async()=>{'+(root/'scripts/figma-lint.js').read_text()+'})()',text=True,check=True)
print('PASS release, masked evidence, route separation, retest and Figma 354')
