"""离线验证生成参数与 JS 语法，不向设计文件写入。"""
from pathlib import Path
import sys,subprocess,json
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'skills/moka-figma-design/scripts'))
from compose import compose,read
from prepare import prepare,KEYS

a,b=[prepare(t,KEYS) for t in ('light','dark')]
assert len(a)==16 and a['color-bg']!=b['color-bg']
assert a['color-p1']==a['color-bt1'] and a['color-black']==a['color-t1']
assert a['radius-r3-8']==8
specs=json.loads(read('controls.json'))
assert sum(len(x['states']) for x in specs)==7
assert specs[0]['labels'][specs[0]['selected']]=='Moka Studio'
for step in ['variables','board',*[s['name'] for s in specs],'inspect']:
    subprocess.run(['node','--check'],input='(async()=>{\n'+compose(step)+'\n})()',text=True,check=True)
print('PASS Figma token mapping and 6 script bundles')

for themes,count in [(['dark'],3),(['light'],3),(None,6)]:
    code=compose('frames-check',themes)
    frame_check="const figma={currentPage:{selection:[]}}; (async()=>{"+code+"})().then(r=>console.log(JSON.stringify(r)))"
    rows=json.loads(subprocess.check_output(['node'],input=frame_check,text=True))
    assert len(rows)==count and all(row['name'].split('-')[-1] in (themes or ['light','dark']) for row in rows)

fixture="""
const frame={id:'f',name:'画板',type:'FRAME',width:100,height:100,clipsContent:true,overflowDirection:'NONE'};
const child=(id,parent,x,y)=>({id,name:id,parent,width:10,height:10,relativeTransform:[[1,0,x],[0,1,y]]});
const group=child('group',frame,80,0);
const outside=child('outside',group,15,5);
const rotated=child('rotated',group,0,0);
rotated.relativeTransform=[[0,-1,5],[1,0,0]];
const fine=child('fine',group,0,0);
const scroll=child('scroll',frame,0,0);
scroll.clipsContent=true;scroll.overflowDirection='VERTICAL';
const row=child('row',scroll,0,50);
const hidden=child('hidden',frame,150,0);hidden.visible=false;
frame.findAll=()=>[group,outside,rotated,fine,scroll,row,hidden];
const figma={currentPage:{selection:[frame,outside]}};
"""
source=Path(__file__).with_name('figma-lint.js').read_text()
result=json.loads(subprocess.check_output(['node'],text=True,input=fixture+'console.log(JSON.stringify((()=>{'+source+'})()))'))
assert [(r['node'],r['clipAncestor']) for r in result['findings']]==[('outside','f')]
assert [r['node'] for r in result['skipped']]==['row']
print('PASS single-theme frames, nested clipping, transforms, scroll exclusions and deduplication')
