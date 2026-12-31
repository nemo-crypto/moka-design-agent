from pathlib import Path
from tempfile import TemporaryDirectory
import json,hashlib,subprocess,sys
from assets import check
from trends import summarize

with TemporaryDirectory() as tmp:
    base=Path(tmp)
    (base/'icon.svg').write_text('<svg/>')
    item=dict(source='fixture',license='own',file='icon.svg',page='home',maxBytes=20,
              fallback='icon.svg',sameThemeReason='monochrome',sha256=hashlib.sha256(b'<svg/>').hexdigest())
    inventory=base/'assets.json'
    inventory.write_text(json.dumps([item]))
    assert not list(check(inventory))
    (base/'icon.svg').write_text('<svg>changed</svg>')
    assert list(check(inventory))
    files=[]
    for n in range(3):
        f=base/f'{n}.json'
        data=dict(created=f'2026-01-01T00:00:0{n}+00:00',browser='chrome',route='home',cases=[dict(id='demo',baseline=str(n//2))])
        f.write_text(json.dumps(data))
        files.append(f)
    first,second,last=summarize(files)
    assert first['group']==second['group']!=last['group']
code=subprocess.check_output([sys.executable,'skills/moka-figma-design/scripts/compose.py','frames-check'],text=True)
mock="""const figma={variables:{getLocalVariableCollectionsAsync:async()=>[{id:'c',name:'Moka Library / Color',modes:[{modeId:'d',name:'Dark'}]}]},currentPage:{selection:[{type:'FRAME',name:'desktop-light',width:1440,height:900,resolvedVariableModes:{c:'d'},findAll:()=>[]}]}};
(async()=>{"""+code+"""})().then(rows=>{
 if(rows[0].themeStatus!=='主题不符'||rows.length!==6||!rows[0].sizeMatches||rows.filter(r=>r.error).length!==5)process.exit(1)
})"""
subprocess.run(['node'],input=mock,text=True,check=True)
print('PASS local assets, trend grouping and six-frame Figma readback mock')

with TemporaryDirectory() as tmp:
    base=Path(tmp)
    paths=[]
    for n,time in enumerate(['2026-01-01T09:00:00+08:00','2026-01-01T02:00:00Z']):
        file=base/str(n)
        file.write_text(json.dumps(dict(data,created=time)))
        paths.append(file)
    assert list(summarize(paths))[0]['created'].endswith('+08:00')
    (base/'icon.svg').touch()
    item['sha256']=hashlib.sha256(b'').hexdigest()
    inventory=base/'assets.json'
    inventory.write_text(json.dumps([item]))
    assert any('空文件' in e for _,e in check(inventory))
    (base/'icon.svg').write_text('bad')
    assert any('解码失败' in e for _,e in check(inventory))

with TemporaryDirectory() as tmp:
    base=Path(tmp)
    for name in ('icon','fallback','dark'):
        (base/(name+'.svg')).write_text('<svg/>')
    checksum=hashlib.sha256(b'<svg/>').hexdigest()
    manifest=base/'assets.json'
    manifest.write_text(json.dumps([dict(item,sha256=checksum,dark='dark.svg',fallback='fallback.svg',
                                         darkSha256=checksum,fallbackSha256=checksum)]))
    assert not list(check(manifest))
    for name in ('dark','fallback'):
        (base/(name+'.svg')).write_text('<svg>edit</svg>')
    assert len(list(check(manifest)))==2
    issue=dict(title='按钮错位',ruleId='submit')
    paths=[]
    for dpr in (1,2):
        file=base/str(dpr)
        file.write_text(json.dumps(dict(data,cases=[dict(id=k,dpr=dpr,baseline='a',issues=[issue]) for k in ('a','b')])))
        paths.append(file)
    a,b=summarize(paths)
    assert a['group']!=b['group'] and (a['issueGroups'],a['hits'],a['affectedScenes'])==(1,2,2)
mock=mock.replace('findAll:()=>[]',"""findAll:()=>['bad','missing','ok'].map(id=>({type:'INSTANCE',id,
 getMainComponentAsync:async()=>{if(id==='bad')throw Error();return id==='ok'?{id:'main'}:null}}))""")
subprocess.run(['node'],input=mock.replace("if(rows[0].themeStatus","if(rows[0].unreadable[0]!=='bad'||rows[0].broken[0]!=='missing'||rows[0].references.length!==1||rows[0].themeStatus"),text=True,check=True)
