// 离线编辑与评审。每个版本保留独立参数，不修改已确认的快照。
function shareState(){
 const clean=a=>({...a,figma:''})
 return {...clean(s),view:view==='compare'?'compare':'preview',plans:view==='compare'?cards.map(c=>clean(c.spec)):undefined}
}
function bindTrack(i,bar,index,a,b){
 if(paused.size)return
 i.onpointerdown=e=>{
  const start=e.clientX,width=bar.clientWidth*s.duration/total()
  if(!width)return
  stop();i.setPointerCapture(e.pointerId)
  let x=a
  i.onpointermove=ev=>{
   x=Math.max(0,Math.min(1-b+a,Math.round((a+(ev.clientX-start)/width)*100)/100))
   i.style.marginLeft=(s.delay+s.duration*x)/total()*100+'%'
  }
  i.onpointercancel=()=>tracks()
  i.onpointerup=()=>{
   const updated=structuredClone(s.tracks)
   updated[index]=[updated[index][0],x,Math.min(1,x+(b-a))]
   s=valid({...s,tracks:updated});save();setup(false)
  }
 }
}
function inputRow(label,value,type='text',parent=$('body')){
 const row=el('label',label),input=el('input')
 input.type=type
 if(type==='checkbox')input.checked=value
 else if(type!=='file')input.value=value
 row.append(input);parent.append(row);return input
}
function applyChanges(patch){
 try{s=valid({...s,...patch});save();$('close').click();setup(false)}
 catch(e){$('body').append(el('p',e.message))}
}
function layers(){
 dialog('图层与关键帧','主体路径按相邻关键帧线性插值。没有关键帧时沿用原动画。')
 const flags=['背景','主体','标题'].map((label,i)=>inputRow(label,!s.hidden.includes(i),'checkbox'))
 const lock=inputRow('锁定主体位置',s.locked,'checkbox')
 const transparent=inputRow('透明底色（PNG）',s.transparent,'checkbox')
 let art=s.art,revision=0
 const file=inputRow('替换主体 · PNG / SVG','','file')
 file.accept='image/png,image/svg+xml'
 const state=el('small',art?'已使用自定义素材':'内置主体');$('body').append(state)
 file.onchange=async()=>{
  const f=file.files[0];if(!f)return
  const ticket=++revision
  apply.disabled=true;state.textContent='正在读取素材…'
  const url=URL.createObjectURL(f)
  try{
   if(f.size>2e6||!['image/png','image/svg+xml'].includes(f.type))throw Error()
   const img=new Image();img.src=url;await img.decode()
   const canvas=el('canvas');canvas.width=canvas.height=240
   const z=240/Math.max(img.width,img.height)
   canvas.getContext('2d').drawImage(img,(240-img.width*z)/2,(240-img.height*z)/2,img.width*z,img.height*z)
   const data=canvas.toDataURL()
   if(data.length>140000)throw Error()
   await artwork(data).decode()
   if(ticket===revision){art=data;state.textContent='已加载 '+f.name}
  }catch{
   if(ticket===revision)state.textContent='图片无效或过大，已保留原素材'
  }finally{
   URL.revokeObjectURL(url)
   if(ticket===revision)apply.disabled=false
  }
 }
 action('恢复内置主体',()=>{revision++;apply.disabled=false;file.value='';art='';state.textContent='内置主体'})
 $('body').append(el('small','时间 % · X / Y ±200 · 缩放 0.1–2 · 透明度 0–1'))
 const host=el('section');$('body').append(host)
 function add(values){
  const row=el('div');row.className='keys'
  values.forEach((v,i)=>{
   const field=el('input');field.type='number';field.step='any';field.value=+v.toFixed(5)
   field.setAttribute('aria-label',['时间百分比','X','Y','缩放','透明度'][i]);row.append(field)
  })
  const copy=el('button','＋'),remove=el('button','×')
  copy.title='复制并调整时间';remove.title='删除'
  copy.onclick=()=>add([...row.querySelectorAll('input')].map(n=>n.valueAsNumber))
  remove.onclick=()=>row.remove();row.append(copy,remove);host.append(row)
 }
 s.keys.forEach(([t,...r])=>add([100*t,...r]))
 const insert=action('在播放头添加关键帧',()=>{
  const t=clamp((ms-s.delay)/s.duration)
  const existing=[...host.children].find(row=>Math.abs(row.firstChild.valueAsNumber-t*100)<.00001)
  if(existing){existing.children[1].focus();return}
  add([t*100,...transformAt(s.keys,t)])
 })
 lock.onchange=()=>{
  insert.disabled=lock.checked
  host.querySelectorAll('input,button').forEach(n=>n.disabled=lock.checked)
 }
 lock.onchange()
 const apply=action('应用图层',()=>{
  const keys=[...host.children].map(row=>[...row.querySelectorAll('input')].map((n,i)=>n.valueAsNumber/(i?1:100))).sort((a,b)=>a[0]-b[0])
  applyChanges({keys,locked:lock.checked,art,transparent:transparent.checked,hidden:flags.flatMap((f,i)=>f.checked?[]:[i])})
 })
}
function curveEditor(){
 dialog('自定义缓动','调整两组控制点，范围 0–1。')
 const svg=$('curve').cloneNode(true);svg.removeAttribute('id')
 const path=svg.querySelector('#bezier');path.removeAttribute('id');$('body').append(svg)
 const fields=(s.curve.length?s.curve:TOKENS.easing[s.ease]).map((v,i)=>{
  const n=inputRow(['X1','Y1','X2','Y2'][i],v,'range')
  n.min=0;n.max=1;n.step=.01;n.value=v
  n.oninput=()=>{const [x,y,u,v]=fields.map(f=>+f.value);path.setAttribute('d',`M10 58 C${10+200*x} ${58-48*y} ${10+200*u} ${58-48*v} 210 10`)}
  return n
 })
 action('应用曲线',()=>applyChanges({curve:fields.map(f=>+f.value)}))
 action('恢复预设',()=>applyChanges({curve:[]}))
}
const decisions=['确认通过','需要修改','保存草稿']
const reviewKey=a=>'moka-review:'+JSON.stringify([storageKey])+':'+a.scene
// 共享文件只在本次会话保留意见，防止读到同源设计项目的历史。
const temporaryReviews=new Map()
function versions(a){
 if(linked)return temporaryReviews.get(a.scene)||[]
 const list=JSON.parse(localStorage.getItem(reviewKey(a))||'[]')
 if(!Array.isArray(list))throw Error('版本记录异常，请先备份')
 return list
}
function archive(item){
 const list=versions(item.spec)
 if(list.some(old=>JSON.stringify(old)===JSON.stringify(item)))return false
 const updated=[item,...list]
 if(linked)temporaryReviews.set(item.spec.scene,updated)
 else localStorage.setItem(reviewKey(item.spec),JSON.stringify(updated))
 return true
}
function snapshot(raw){
 const spec=valid(raw.spec)
 if(!raw.spec.scene||!Number.isInteger(raw.spec.variant)||!decisions.includes(raw.decision)||
    typeof raw.date!=='string'||raw.date.length>40||!Number.isFinite(Date.parse(raw.date))||
    typeof raw.note!=='string'||raw.note.length>500||!Number.isFinite(raw.ms)||raw.ms<0||raw.ms>8000)throw Error('评审记录缺少有效方案、日期、意见或时间点')
 return {date:raw.date,decision:raw.decision,note:raw.note,ms:Math.min(end(spec),raw.ms),spec:{...spec,figma:''}}
}
function downloadReview(item){
 const name=[item.spec.scene,'ABC'[item.spec.variant],item.ms+'ms',Date.parse(item.date)].join('-')
 download(new Blob([JSON.stringify(item,null,2)],{type:'application/json'}),name+'.json')
}
function paintStill(canvas,spec,ms){
 draw(canvas,spec,ms)
 if(spec.art)artwork(spec.art).decode().then(()=>draw(canvas,spec,ms)).catch(()=>canvas.replaceWith(el('p','无法解码快照素材')))
}
function review(spec,time){
 const at=Math.min(end(spec),Math.round(time))
 dialog('方案 '+ 'ABC'[spec.variant]+' · '+at+' ms',linked?'关闭文件前请下载评审 JSON，发送给设计师。':'快照保存在本项目，可下载 JSON。')
 const canvas=el('canvas');$('body').append(canvas);paintStill(canvas,spec,at)
 const note=inputRow('评审意见','','text');note.maxLength=500
 for(const decision of decisions){
  action(decision,()=>{
   const item=snapshot({date:new Date().toISOString(),decision,note:note.value,ms:at,spec})
   try{
    archive(item)
    $('body').replaceChildren(el('p',(linked?'本次会话已记录 · ':'已保存 · ')+decision))
   }catch{$('body').replaceChildren(el('p','本地保存失败，请下载快照'))}
   action('下载评审快照',()=>downloadReview(item))
  })
 }
}
function targetDraft(item){
 const {scene,variant}=item.spec
 return drafts[scene+variant]||((scene===s.scene&&variant===s.variant)?s:null)
}
function restoreReview(item){
 const figma=targetDraft(item)?.figma||''
 s=valid({...item.spec,figma})
 view='studio';save();$('close').click();setup();seek(item.ms)
}
function inspectReview(raw,importing=true){
 const item=snapshot(raw),spec=item.spec,localSpec=targetDraft(item)
 dialog((importing?'导入评审':'查看快照')+' · '+'ABC'[spec.variant]+' · '+item.ms+' ms',
   (linked?'临时会话':project||'默认项目')+' / '+scenes.find(a=>a[0]===spec.scene)[1]+' · '+item.decision)
 const host=$('body'),canvas=el('canvas')
 host.append(canvas,el('small',item.date),el('p',item.note||'未填写意见'))
 paintStill(canvas,spec,item.ms)
 const names={duration:'时长',delay:'延迟',title:'文案',curve:'曲线',ease:'缓动',device:'尺寸',theme:'主题',color:'颜色',keys:'关键帧',art:'素材',hidden:'图层',scale:'缩放',opacity:'透明度',tracks:'轨道',transparent:'背景',reduced:'减少动态效果',locked:'锁定'}
 const changes=Object.keys(names).filter(k=>JSON.stringify(spec[k])!==JSON.stringify(localSpec?.[k]))
 host.append(el('p',!localSpec?'本项目暂无对应稿件':changes.length?'与本地稿不同 · '+changes.map(k=>names[k]).join('、'):'参数与本地稿一致'))
 if(localSpec)action('与本地稿对比',()=>compareHistory(item,localSpec,()=>inspectReview(item,importing)))
 if(importing)action('仅归档意见，保留本地稿',()=>{
  try{
   const added=archive(item)
   host.replaceChildren(el('p',added?'已归档 · '+item.decision:'该意见已归档，无需重复添加'))
  }catch{host.append(el('p','归档失败，请保留原文件并检查浏览器空间'))}
 })
 else{
  action('下载评审快照',()=>downloadReview(item))
  action('恢复此版到工作台（可撤销）',()=>restoreReview(item))
 }
}
function historyPanel(){
 dialog('本场景版本','选择一条记录查看意见、对比或恢复。')
 action('保存当前版本',()=>review(s,ms))
 for(const item of versions(s)){
  $('body').append(el('p',item.date+' · '+item.decision+' · '+item.ms+'ms '+item.note))
  action('查看方案 '+ 'ABC'[item.spec.variant],()=>inspectReview(item,false))
 }
}
function contextPreview(){
 dialog('页面试放','选择本地设计稿作为背景。结果由本地模拟，未连接业务接口。')
 const file=inputRow('背景截图','','file');file.accept='image/png,image/jpeg'
 const frame=el('div'),canvas=el('canvas'),status=el('output')
 frame.className='mock';frame.style.aspectRatio=s.device.join('/');frame.append(canvas);$('body').append(frame,status)
 const scale=inputRow('覆盖宽度 %',65,'range'),x=inputRow('中心 X %',50,'range'),y=inputRow('中心 Y %',50,'range')
 scale.min=10
 const place=()=>Object.assign(canvas.style,{width:scale.value+'%',left:x.value+'%',top:y.value+'%'})
 scale.oninput=x.oninput=y.oninput=place;place()
 file.onchange=()=>{if(file.files[0]){const r=new FileReader();r.onload=()=>frame.style.backgroundImage='url("'+r.result+'")';r.readAsDataURL(file.files[0])}}
 let id=0,done=false
 function reset(text){
  cancelAnimationFrame(id);canvas.hidden=true;status.textContent=text;done=false
 }
 reset('等待事件')
 action('触发当前动效',()=>{
  if(done){status.textContent='已处理，重复事件已忽略';return}
  done=true;canvas.hidden=false;status.textContent=s.title
  const start=performance.now()
  function tick(now){
   draw(canvas,{...s,transparent:true},reducedPreview()?end(s):now-start)
   if(!reducedPreview()&&now-start<end(s))id=requestAnimationFrame(tick)
  }
  tick(start)
 })
 for(const name of ['等待确认','失败','超时 · 结果未知','离开页面','重置'])action(name,()=>reset(name))
 document.querySelector('dialog').addEventListener('close',()=>cancelAnimationFrame(id),{once:true})
}
function initTools(){
 document.querySelector('aside small').textContent=scenes.length
 $('project').hidden=!!linked
 $('project').onclick=()=>{
  dialog('打开或新建项目','项目按名称保存在当前浏览器，默认项目请留空。')
  const n=inputRow('项目名',project);n.maxLength=64
  const keys=Object.keys(localStorage).filter(k=>k.startsWith('moka-motion:'))
  const list=el('select');list.setAttribute('aria-label','切换项目');list.add(new Option('默认项目',''))
  keys.forEach(k=>list.add(new Option(k.slice(12),k.slice(12))))
  list.onchange=()=>n.value=list.value;$('body').append(list)
  action('打开',()=>{const u=new URL(location.href);u.searchParams.set('project',n.value.trim());location.assign(u)})
 }
 $('pathEdit').onclick=()=>{
  const enabled=$('pathEdit').getAttribute('aria-pressed')!=='true'
  $('pathEdit').setAttribute('aria-pressed',enabled)
  $('notice').textContent=enabled?(s.locked||reducedPreview()?'请先解锁主体并关闭减少动效':'暂停后拖动画布调整主体位置，首尾分别设置关键帧'):''
  setup(false)
 }
 $('undo').onclick=()=>restore(past,future);$('redo').onclick=()=>restore(future,past)
 $('history').onclick=historyPanel;$('layers').onclick=layers;$('custom').onclick=curveEditor
 $('judge').onclick=()=>review(s,ms);$('context').onclick=contextPreview
 document.addEventListener('keydown',e=>{
  if(!(e.metaKey||e.ctrlKey)||e.key.toLowerCase()!=='z'||document.querySelector('dialog').open||e.target.matches('input,textarea,select'))return
  e.preventDefault();$(e.shiftKey?'redo':'undo').click()
 })
}

function editPath(canvas,spec){
 canvas.style.touchAction='none'
 let drag
 const position=e=>{
  const r=canvas.getBoundingClientRect(),[w,h]=spec.device
  const z=Math.min(w/440,h/540,1.8)
  return [(e.clientX-r.left)*w/r.width/z,(e.clientY-r.top)*h/r.height/z]
 }
 canvas.onpointerdown=e=>{
  if(s.locked||reducedPreview()||s.hidden.includes(1))return
  stop()
  const t=Math.round(clamp((ms-s.delay)/s.duration)*1000)/1000
  drag={t,start:position(e),values:transformAt(s.keys,t),keys:s.keys.filter(k=>Math.abs(k[0]-t)>.0005)}
  canvas.setPointerCapture(e.pointerId)
 }
 canvas.onpointermove=e=>{
  if(!drag)return
  const xy=position(e),values=drag.values.slice()
  for(let j=0;j<2;j++)values[j]=Math.max(-200,Math.min(200,Math.round(values[j]+xy[j]-drag.start[j])))
  const keys=[...drag.keys,[drag.t,...values]].sort((a,b)=>a[0]-b[0])
  if(keys.length>32){$('notice').textContent='最多 32 个关键帧';return}
  drag.next={...spec,keys}
  draw(canvas,drag.next,ms)
 }
 canvas.onpointerup=()=>{
  if(drag?.next){s=valid(drag.next);save();setup(false)}
  drag=null
 }
 canvas.onpointercancel=()=>{drag=null;render()}
 canvas.onclick=null
}
function compareHistory(item,localSpec,back){
 dialog('历史版本与当前方案','上方为历史快照，下方为当前编辑。按同一毫秒对比，短方案停在终态。')
 const specs=[valid(item.spec),localSpec],surfaces=specs.map(()=>el('canvas'))
 $('body').append(...surfaces)
 const limit=Math.max(...specs.map(end)),time=inputRow('播放位置 ms',0,'range')
 time.max=limit
 const label=el('output');$('body').append(label)
 function paint(n){
  time.value=n;label.textContent=Math.round(n)+' ms'
  specs.forEach((v,i)=>draw(surfaces[i],v,n))
 }
 let id=0
 time.oninput=()=>{cancelAnimationFrame(id);paint(+time.value)}
 action('同步播放',()=>{
  cancelAnimationFrame(id)
  if(reducedPreview()){paint(limit);return}
  const start=performance.now()
  function run(now){
   if(reducedPreview()){paint(limit);return}
   paint(Math.min(limit,now-start))
   if(now-start<limit)id=requestAnimationFrame(run)
  }
  run(start)
 })
 document.querySelector('dialog').addEventListener('close',()=>cancelAnimationFrame(id),{once:true})
 action('返回评审',()=>{cancelAnimationFrame(id);back()})
 paint(item.ms)
 for(const spec of specs)if(spec.art)artwork(spec.art).decode().then(()=>paint(+time.value)).catch(()=>{})
}
