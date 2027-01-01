const $=id=>document.getElementById(id), el=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text||''})
const scenes=TOKENS.scenes, symbols='✓↙◌▧▰◍⊗↳◉⌗▤▢◇↓≡▣⇆⇅＃⌁≣M✧◇'
const views=['studio','library','compare','preview'],fields=['duration','delay','scale','opacity','title','ease','color','reduced','figma']
const systemMotion=matchMedia('(prefers-reduced-motion: reduce)')
const boards={...SCREENS,phone:[390,844],compact:[320,568]}
const sceneNames=new Map(scenes.map(([id,title])=>[id,title]))
const defaults={theme:'dark',device:SCREENS.desktop,scene:'success',title:'注册成功',variant:1,duration:1200,delay:0,ease:'emphasized',color:'#9473ff',scale:.72,opacity:0,reduced:false,figma:'',tracks:TOKENS.tracks,curve:[],keys:[],transparent:false,hidden:[],art:'',locked:false}
function valid(x){
 const [,duration,ease,scale]=TOKENS.presets[x.variant??1]||[]
 const s={...defaults,duration,ease,scale,title:sceneNames.get(x.scene??defaults.scene)}
 for(const k of Object.keys(s))if(typeof x[k]===typeof s[k])s[k]=x[k]
 if(!sceneNames.has(s.scene)||![0,1,2].includes(s.variant)||!['light','dark'].includes(s.theme)||
 !Object.values(boards).some(d=>JSON.stringify(d)===JSON.stringify(s.device))||!Object.keys(TOKENS.easing).includes(s.ease)||
 !/^#[a-f0-9]{6}$/i.test(s.color)||s.title.length>36||s.figma.length>512)throw Error('参数格式不符')
 for(const k of ['duration','delay','scale','opacity'])if(!Number.isFinite(s[k])||s[k]<+$(k).min||s[k]>+$(k).max)throw Error('参数越界')
 if(s.figma&&!/^https:\/\/(www\.)?figma\.com\/[\w/?=.:&%-]+$/.test(s.figma))throw Error('请填写 Figma 节点链接')
 if(!Array.isArray(s.tracks)||s.tracks.length!==4||!s.tracks.every((row,i)=>Array.isArray(row)&&row.length===3&&row[0]===TOKENS.tracks[i][0]&&Number.isFinite(row[1])&&Number.isFinite(row[2])&&0<=row[1]&&row[1]<row[2]&&row[2]<=1))throw Error('时间轴必须在 0–100% 内，结束应晚于开始')
 if(!Array.isArray(s.curve)||![0,4].includes(s.curve.length)||!s.curve.every(v=>Number.isFinite(v)&&v>=0&&v<=1))throw Error('曲线范围 0–1')
 if(!Array.isArray(s.keys)||s.keys.length>32||!s.keys.every((k,i)=>Array.isArray(k)&&k.length===5&&k.every(Number.isFinite)&&k[0]>=0&&k[0]<=1&&(!i||k[0]>s.keys[i-1][0])&&Math.abs(k[1])<=200&&Math.abs(k[2])<=200&&k[3]>=.1&&k[3]<=2&&k[4]>=0&&k[4]<=1))throw Error('关键帧时间不能重复，最多 32 帧，请检查范围')
 if(!Array.isArray(s.hidden)||!s.hidden.every(v=>[0,1,2].includes(v)))throw Error('图层错误')
 if(s.art&&!/^data:image\/png;base64,[A-Za-z0-9+/=]{1,140000}$/.test(s.art))throw Error('图片格式错误')
 return s
}
let s={...defaults},drafts={},view=location.pathname.match(/motion-(library|compare|preview)/)?.[1]||'studio'
const project=(new URLSearchParams(location.search).get('project')||'').trim().slice(0,64)
const storageKey='moka-motion'+(project?':'+project:'')
const linked=location.hash.length>1||!!window.EMBED
try{
 const cfg=window.EMBED||JSON.parse(linked?decodeURIComponent(location.hash.slice(1)):localStorage.getItem(storageKey)||'{}')
 s=valid(cfg)
 if(!linked&&cfg.scene){drafts=cfg.drafts||{};drafts[s.scene+s.variant]=structuredClone(s)}
 if(linked&&Array.isArray(cfg.plans))for(const plan of cfg.plans){
  const a=valid(plan)
  if(a.scene===s.scene)drafts[a.scene+a.variant]={...a,figma:''}
 }
 if(views.includes(cfg.view)&&(linked||!location.pathname.includes('/motion-library/')))view=cfg.view
 if(!linked&&(document.documentElement.dataset.shelf||new URLSearchParams(location.search).has('shelf')))view='library'
}catch{console.warn('未加载草稿，使用默认方案')}
const hasLibraries=!window.EMBED&&!window.MokaPages
if(hasLibraries&&!linked){
 try{
  const mode=localStorage.getItem('moka.assets.mode')
  if(mode==='dark'||mode==='light')s.theme=mode
 }catch{}
}
const reducedPreview=()=>s.reduced||systemMotion.matches
let ms=0,playing=false,last=0,raf=0,cards=[],paused=new Map()
const end=a=>a.delay+a.duration
const total=()=>Math.max(1,...cards.filter((_,i)=>!paused.has(i)).map(a=>end(a.spec)))
const preset=(a,v)=>valid({...drafts[a.scene+v],scene:a.scene,variant:v,theme:a.theme,device:a.device,reduced:a.reduced})
const past=[],future=[]
let previous=JSON.stringify(s)
function save(record=true){
 const next=JSON.stringify(s)
 if(record&&next!==previous){
  past.push(previous)
  if(past.length>50)past.shift()
  future.length=0
 }
 previous=next
 drafts[s.scene+s.variant]=structuredClone(s)
 if(!linked)try{localStorage.setItem(storageKey,JSON.stringify({...s,drafts}))}
 catch{$('notice').textContent='浏览器存储空间不足，请导出 JSON 备份'}
}
function restore(from,to){
 if(!from.length)return
 to.push(previous);s=valid(JSON.parse(from.pop()));save(false);setup()
}
function choose(scene){
 if(seamlessScene(scene)!==seamlessScene(s.scene))$('loop').checked=seamlessScene(scene)
 s=preset({...s,scene},s.variant)
 view='studio';save();setup()
}
function menu(){
 $('menu').replaceChildren()
 let group=''
 scenes.forEach(([id,name,g],i)=>{
  if(!(name+id+g).toLowerCase().includes($('filter').value.trim().toLowerCase()))return
  if(group!==g)$('menu').append(el('p',group=g))
  const b=el('button',name);b.dataset.symbol=Array.from(symbols)[i]||'·';b.setAttribute('aria-pressed',id===s.scene);b.onclick=()=>choose(id);$('menu').append(b)
 })
}
let compactIndex=0
function switchChoice(index){
 compactIndex=index
 Array.from($('choices').children).forEach((button,i)=>{
  button.setAttribute('aria-pressed',index===i)
  cards[i].canvas.parentElement.classList.toggle('selected',index===i)
 })
 if(paused.size){paused.clear();tracks();seek(ms)}
 resize()
}
function resize(){
 const stage=$('stage'),narrow=innerWidth<=760
 const widths=cards.map(({canvas})=>canvas.parentElement.clientWidth)
 const height=stage.clientHeight
 cards.forEach(({canvas,spec},index)=>{
  const [w,h]=spec.device
  const maxH=view==='library'?180:view==='compare'&&narrow?Math.max(64,height-104):Math.max(60,height-(view==='compare'?140:84))
  const scale=Math.min(widths[index]/w,maxH/h)
  const width=w*scale+'px',pixelHeight=h*scale+'px'
  if(canvas.style.width!==width)canvas.style.width=width
  if(canvas.style.height!==pixelHeight)canvas.style.height=pixelHeight
 })
}
function tracks(){
 const active=paused.size?cards.find((_,i)=>!paused.has(i)).spec:s
 $('tracks').replaceChildren()
 for(const [index,[name,a,b]] of active.tracks.entries()){
  const row=el('div'),bar=el('div'),i=el('i')
  const edit=el('button',name+'  ›')
  edit.onclick=()=>{
   dialog('调整'+name,'起止时间按动画时长的百分比填写，不含全局延迟。')
   const fields=[a,b].map((v,i)=>{
    const label=el('label',i?'结束 %':'开始 %'),input=el('input')
    input.type='number';input.min=0;input.max=100;input.value=Math.round(v*100)
    label.append(input);$('body').append(label);return input
   })
   const error=el('span');$('body').append(error)
   action('应用时间轴',()=>{
    const updated=s.tracks.slice()
    updated[index]=[name,...fields.map(i=>i.valueAsNumber/100)]
    try{s=valid({...s,tracks:updated});save();$('close').click();setup()}
    catch(e){error.textContent=e.message}
   })
  }
  edit.disabled=!!paused.size
  row.className='track';i.style.marginLeft=(active.delay+active.duration*a)/total()*100+'%';i.style.width=(b-a)*active.duration/total()*100+'%'
  i.title=Math.round(active.delay+active.duration*a)+'–'+Math.round(active.delay+active.duration*b)+' ms'
  bindTrack(i,bar,index,a,b);bar.append(i);row.append(edit,bar);$('tracks').append(row)
 }
 const line=el('i');line.id='needle';$('tracks').append(line);$('seek').max=total()
}
function render(){
 if(view==='library'){for(const {canvas,spec} of cards)poster(canvas,spec);return}
 cards.forEach(({canvas,spec},i)=>draw(canvas,spec,paused.get(i)??ms))
 const duration=total()
 $('seek').value=ms;$('clock').value=Math.round(ms)+' / '+duration+' ms'
 $('needle').style.left='calc(72px + (100% - 72px) * '+ms/duration+')'
}
const playbackMeter=playbackReview()
function stop(){playbackMeter.cancel();playing=false;cancelAnimationFrame(raf);$('play').textContent='▶'}
function frame(now){
 if(playbackMeter.sample(now))return
 ms+=Math.max(0,now-last)*Number($('speed').value);last=now
 if(ms>=total()){
  if($('loop').checked||playbackMeter.active()){
   const offset=seamlessScene(s.scene)&&view!=='compare'?s.delay:0
   ms=offset+(ms-offset)%(total()-offset)
  }
  else{ms=total();stop()}
 }
 render();if(playing)raf=requestAnimationFrame(frame)
}
function play(start=false){
 if(view==='library'){render();return}
 stop();if(start||ms>=total())ms=0
 if(reducedPreview()){ms=total();render();return}
 render();playing=true;last=performance.now();$('play').textContent='Ⅱ';raf=requestAnimationFrame(frame)
}
function seek(n){stop();ms=reducedPreview()?total():Math.min(total(),Math.max(0,n));render()}
const pageSize=20
let pageIndex=0,previewFrame=0,previewCard=null
const groups=new Map()
for(const row of scenes){
 if(!groups.has(row[2]))groups.set(row[2],[])
 groups.get(row[2]).push(row)
}
// 每行交替展示不同系列，保留分类内原顺序。
const featured=[...groups.values()].sort((a,b)=>b.length-a.length)
const gallery=[]
for(let i=0;i<featured[0].length;i++){
 featured.forEach((rows,j)=>{
  if(rows[i])gallery.push(rows[(i*(rows.length===40?7:1)+j*7)%rows.length])
 })
}
document.querySelector('aside h2 small').textContent=gallery.length
const library=resourceIndex(gallery)
function libraryList(){
 const matches=library.filter()
 const pages=Math.max(1,Math.ceil(matches.length/pageSize))
 pageIndex=Math.min(pageIndex,pages-1)
 $('pageBack').disabled=!pageIndex
 $('pageNext').disabled=pageIndex+1>=pages
 $('pageInfo').textContent=(pageIndex+1)+' / '+pages
 $('matchCount').textContent=matches.length+' 项'
 $('stage').scrollTop=0
 return matches.slice(pageIndex*pageSize,(pageIndex+1)*pageSize).map(row=>{
  if(row.kind!=='可编辑动效')return {demo:row}
  const scene=row.id
  const spec=preset({...s,scene},s.variant)
  const [w,h]=spec.device,ratio=Math.min(590/w,360/h)
  return {...spec,thumbnail:true,device:[Math.round(w*ratio),Math.round(h*ratio)]}
 })
}
function changePage(index){
 pageIndex=index
 setup(false)
}
$('pageBack').onclick=()=>changePage(pageIndex-1)
$('pageNext').onclick=()=>changePage(pageIndex+1)
$('findScene').oninput=()=>changePage(0)
function poster(canvas,spec){
 const at=reducedPreview()||!spec.scene.startsWith('fx-')?1:
  seamlessScene(spec.scene)?.18:web3Pattern.test(spec.scene)?.69:
  spec.scene.startsWith('fx-promo')?.68:spec.scene.startsWith('fx-orbit')?.59:.46
 draw(canvas,spec,spec.delay+spec.duration*at)
}
// 键盘焦点可能在滚动后仍留在屏幕外的卡片上。
const previewObserver=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
 const last=entries[entries.length-1]
 if(last.target===previewCard?.canvas&&!last.isIntersecting)stopPreview()
}):null
function stopPreview(){
 previewObserver?.disconnect()
 cancelAnimationFrame(previewFrame)
 if(previewCard?.canvas.isConnected)poster(previewCard.canvas,previewCard.spec)
 previewCard=null
}
function bindPreview(canvas,spec){
 canvas.setAttribute('aria-label',spec.title+'，点击编辑')
 function preview(){
  if(reducedPreview()||document.hidden||previewCard?.canvas===canvas)return
  stopPreview()
  previewCard={canvas,spec}
  previewObserver?.observe(canvas)
  const start=performance.now()
  function loop(now){
   const elapsed=Math.max(0,now-start)
   const cycle=seamlessScene(spec.scene)&&!spec.art
   const at=cycle&&elapsed>spec.delay?spec.delay+(elapsed-spec.delay)%spec.duration:Math.min(end(spec),elapsed)
   draw(canvas,spec,at)
   if(cycle||elapsed<end(spec))previewFrame=requestAnimationFrame(loop)
  }
  previewFrame=requestAnimationFrame(loop)
 }
 canvas.onpointerenter=e=>{if(e.pointerType==='mouse')preview()}
 canvas.onfocus=preview
 canvas.onpointerleave=canvas.onblur=()=>{if(previewCard?.canvas===canvas)stopPreview()}
}

// 演示只借用当前方案，不把资源库缩略图写入设计草稿。
let originView=null
function present(spec){
 originView={view,scene:s,position:ms,scroll:$('stage').scrollTop,loop:$('loop').checked,variant:spec.variant,id:spec.scene}
 if(seamlessScene(spec.scene)!==seamlessScene(s.scene))$('loop').checked=seamlessScene(spec.scene)
 s=structuredClone(spec)
 view='preview'
 setup()
 $('returnView').focus({preventScroll:true})
}
function returnView(){
 const from=originView
 originView=null
 view=from?.view||'studio'
 if(from){
  s={...from.scene,theme:s.theme,device:s.device}
  $('loop').checked=from.loop
  ms=from.position
 }
 setup(false)
 $('stage').scrollTop=from?.scroll||0
 const target=view==='studio'?$('present'):[...$('stage').querySelectorAll('.present')].find(n=>n.dataset.scene===from.id&&+n.dataset.variant===from.variant)
 target?.focus({preventScroll:true})
}
function presentButton(spec){
 const button=el('button','演示')
 button.className='present'
 button.dataset.scene=spec.scene
 button.dataset.variant=spec.variant
 button.setAttribute('aria-label','演示 · '+spec.title+' · '+'ABC'[spec.variant])
 button.onclick=()=>present(spec.thumbnail?preset({...s,scene:spec.scene},spec.variant):spec)
 return button
}
$('present').onclick=()=>present(s)
$('returnView').onclick=returnView
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&view==='preview'&&!document.fullscreenElement&&!document.querySelector('dialog[open]')&&!e.defaultPrevented)returnView()
})
function setup(restart=true){
 stopPreview()
 if(view!=='preview')originView=null
 $('returnView').textContent='← 返回'+({library:'资源库',compare:'对比',studio:'设计'}[originView?.view]||'设计')
 $('project').textContent=project||'默认项目'
 stop();paused.clear();document.body.dataset.view=view;if(view!=='library'||!$('menu').childElementCount)menu()
 document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===view))
 $('device').value=s.device.join('x');applyTheme()
 $('variant').value=s.variant
 const names=view!=='library'&&['reward','paid'].includes(s.scene)?['按钮确认',s.scene==='reward'?'礼盒展开':'到账徽章','余额联动']:TOKENS.presets.map(v=>v[0])
 Array.from($('variant').options).forEach((o,i)=>o.text='ABC'[i]+'　'+names[i])
 for(const k of fields)$(k)[k==='reduced'?'checked':'value']=s[k]
 $('systemHint').hidden=!systemMotion.matches
 $('sv').value=s.scale+'×';$('ov').value=Math.round(100*s.opacity)+'%'
 const [x,y,u,v]=s.curve.length?s.curve:TOKENS.easing[s.ease];$('bezier').setAttribute('d',`M10 58 C${10+200*x} ${58-48*y} ${10+200*u} ${58-48*v} 210 10`)
 $('stage').replaceChildren()
 const list=view==='compare'?[0,1,2].map(i=>i===s.variant?s:preset(s,i)):view==='library'?libraryList():[s]
 cards=list.map((spec,i)=>{
  if(spec.demo){library.card(spec.demo);return null}
  const f=el('figure'),canvas=el('canvas'),cap=el('figcaption',spec.title+'  ·  '+('ABC'[spec.variant]+' '+names[spec.variant])+'  /  '+end(spec)+' ms')
  canvas.tabIndex=0;canvas.setAttribute('role','button');canvas.setAttribute('aria-label',spec.title+'，点击播放')
  canvas.onclick=()=>view==='library'?choose(spec.scene):play(true)
  canvas.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();canvas.click()}}
  if(view==='library')bindPreview(canvas,spec)
  else if(['scroll','swipe','pull','drag'].includes(spec.scene)){
   canvas.onwheel=e=>{if(view==='studio'){e.preventDefault();seek(ms+e.deltaY*2)}}
   let start,moved=false
   const coord=e=>spec.scene==='swipe'?e.clientX:e.clientY
   canvas.style.touchAction='none'
   canvas.onpointerdown=e=>{moved=false;start=coord(e);canvas.setPointerCapture(e.pointerId)}
   canvas.onpointermove=e=>{if(start!=null&&Math.abs(coord(e)-start)>3){moved=true;seek(Math.abs(coord(e)-start)*6)}}
   canvas.onpointerup=()=>start=null;canvas.onpointercancel=()=>{start=null;play(true)}
   canvas.onclick=()=>view==='library'?choose(spec.scene):moved?null:playing?stop():play()
  }
  if(view==='studio'&&$('pathEdit').getAttribute('aria-pressed')==='true')editPath(canvas,spec)
  if(view==='library'){
   const controls=el('div')
   controls.className='card-actions'
   controls.append(presentButton(spec))
   cap.append(controls)
  }
  if(view==='library'&&web3Pattern.test(spec.scene)){
   const tryFlow=el('button','体验流程 →')
   tryFlow.className='flow-start'
   tryFlow.setAttribute('aria-label','体验流程 · '+sceneNames.get(spec.scene))
   tryFlow.onclick=()=>openWeb3(spec.scene)
   cap.lastChild.append(tryFlow)
  }
  f.append(canvas,cap)
  if(view==='preview'){
   const button=el('button','评审当前帧')
   button.onclick=()=>review(spec,ms);cap.append(button)
  }
  if(view==='compare'){
   const actions=el('div'),edit=el('button','编辑 '+('ABC'[i])),solo=el('button','单独播放')
   edit.onclick=()=>{s=spec;view='studio';save();setup()}
   solo.onclick=()=>{paused.clear();list.forEach((a,j)=>{if(j!==i)paused.set(j,end(a))});tracks();play(true)}
   const vote=el('button','评审 '+('ABC'[i]));vote.onclick=()=>review(spec,paused.get(i)??ms);actions.append(presentButton(spec),solo,edit,vote);f.append(actions)
  }
  $('stage').append(f);return {canvas,spec}
 }).filter(Boolean)
 if(!list.length){
  const empty=el('p','没有匹配的动效。')
  const reset=el('button','查看全部')
  reset.onclick=library.clear
  empty.append(reset);$('stage').append(empty)
 }
 for(const {spec,canvas} of cards)if(spec.art)artwork(spec.art).decode().then(()=>{if(canvas.isConnected)render()}).catch(()=>$('notice').textContent='素材解码失败')
 $('choices').replaceChildren()
 if(view==='compare'){
  names.forEach((name,i)=>{
   const button=el('button','ABC'[i]+' · '+name)
   button.onclick=()=>switchChoice(i)
   $('choices').append(button)
  })
  switchChoice(compactIndex)
 }
 if(view==='library'){resize();render();return}
 tracks();resize();if(restart)play(true);else seek(ms)
}
for(const [k,d] of Object.entries(boards))$('device').add(new Option(k+'  '+d.join(' × '),d.join('x')))
for(const k of Object.keys(TOKENS.easing))$('ease').add(new Option(k,k))
$('filter').oninput=menu
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{
 if(view==='preview'&&originView?.view===b.dataset.view)return returnView()
 if(view==='compare'&&innerWidth<=760&&b.dataset.view==='studio'){
  s=cards[compactIndex].spec;save()
 }
 view=b.dataset.view;setup()
})
function syncSceneTheme(frame){
 // file:// 文件的来源不透明，只向场景窗口发送配色值。
 frame.contentWindow?.postMessage({type:'moka-theme',theme:s.theme},location.protocol==='file:'?'*':location.origin)
}
function applyTheme(){
 document.documentElement.dataset.theme=s.theme
 const label=s.theme==='dark'?'切换到日间模式':'切换到夜间模式'
 $('theme').title=label
 $('theme').setAttribute('aria-label',label)
}
$('theme').onclick=()=>{
 const was=playing
 s.theme=s.theme==='dark'?'light':'dark'
 if(hasLibraries)try{localStorage.setItem('moka.assets.mode',s.theme)}catch{}
 save()
 if(view==='library'){
  stopPreview()
  applyTheme()
  for(const card of cards)if(card)card.spec.theme=s.theme
  for(const frame of $('stage').querySelectorAll('iframe')){
   syncSceneTheme(frame)
  }
  render()
  return
 }
 setup(false)
 if(was)play()
}
$('device').onchange=e=>{s.device=e.target.value.split('x').map(Number);save();setup()}
$('variant').onchange=e=>{s=preset(s,+e.target.value);save();setup()}
$('reset').onclick=()=>{delete drafts[s.scene+s.variant];s=preset(s,s.variant);save();setup()}
for(const k of fields){
 const input=$(k)
 input[['color','range'].includes(input.type)?'oninput':'onchange']=()=>{
  const value=input.type==='checkbox'?input.checked:typeof s[k]==='number'?input.valueAsNumber:input.value
  try{s=valid({...s,...(k==='ease'?{curve:[]}:{}),[k]:value});save();setup()}catch(e){input.value=s[k];dialog('参数无效',e.message)}
 }
}
$('seek').oninput=e=>seek(+e.target.value)
$('play').onclick=()=>{playing?stop():play()}
$('replay').onclick=()=>{paused.clear();tracks();play(true)}
$('prev').onclick=()=>seek(ms-1000/30);$('next').onclick=()=>seek(ms+1000/30)
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('center').requestFullscreen?.()
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();stopPreview()}})
systemMotion.onchange=()=>setup(!document.querySelector('dialog').open)
window.onresize=resize
new ResizeObserver(resize).observe($('stage'))
function dialog(title,message=''){
 stop();$('heading').textContent=title;$('body').replaceChildren(el('div',message))
 document.querySelector('dialog').showModal()
}
$('close').onclick=()=>document.querySelector('dialog').close()
function action(name,fn){
 const b=el('button',name);b.className='primary';b.onclick=fn;$('body').append(b);return b
}
function download(blob,name){
 const a=el('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
const local=!window.EMBED&&/^(localhost|127\.0\.0\.1)$/.test(location.hostname)
const launch='请双击仓库中的「启动动效工作台.command」开启本地导出服务。'
$('share').onclick=()=>{
 dialog('分享预览','对比视图分享三套方案，其他视图分享当前方案。已排除 Figma 地址。图片随链接分享，请检查授权。')
 if(local)action('下载离线评审 HTML',async()=>{
  const res=await fetch('/export/html',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(shareState())})
  if(res.ok)download(await res.blob(),'review.html')
  else $('body').append(el('p','评审文件生成失败，请检查素材及参数'))
 })
 if(window.EMBED||location.protocol==='file:'){ $('body').append(el('p','本地文件链接无法跨设备使用，请分享离线文件。'));return }
 const url=new URL(location.href);url.search='';url.hash=encodeURIComponent(JSON.stringify(shareState()))
 if(url.href.length>16000){$('body').append(el('p','素材较大，请使用离线 HTML。'));return}
 action('复制当前环境的演示链接',async e=>{try{await navigator.clipboard.writeText(url.href);e.target.textContent='已复制'}catch{$('body').append(el('p',url.href))}})
 if(local&&url.hash.length<=1700)action('生成手机二维码',()=>{
  const img=el('img');img.src='/qr?state='+encodeURIComponent(url.hash.slice(1));img.onerror=()=>img.replaceWith(el('p','请在同一可信网络开启「手机预览.command」。'));$('body').append(img)
 })
}
$('export').onclick=()=>{
 let selected=s
 dialog('导出当前方案',local?'导出完整交付包包含分镜、视频、源码和验收记录。':'参数可直接下载。'+launch)
 $('body').append(el('small','透明底色由 PNG 保留，视频和 GIF 使用方案主题底色。'))
 if(view==='compare'){
  const picker=el('select')
  picker.setAttribute('aria-label','导出方案')
  cards.forEach(({spec},i)=>picker.add(new Option('ABC'[i]+' · '+spec.title+' · '+end(spec)+' ms',i)))
  picker.selectedIndex=innerWidth<=760?compactIndex:paused.size?cards.findIndex((_,i)=>!paused.has(i)):s.variant
  picker.onchange=()=>{selected=cards[picker.selectedIndex].spec}
  picker.onchange()
  $('body').append(picker)
 }
 action('当前帧 PNG',async()=>{
  const c=el('canvas'),spec=selected,at=Math.min(ms,end(spec))
  try{await prepareArtwork(spec)}catch{$('body').append(el('p','素材解码失败，请先替换素材'));return}
  draw(c,spec,at);c.toBlob(blob=>download(blob,'frame-'+Math.round(at)+'.png'))
 })
 action('动画参数 JSON',()=>download(new Blob([JSON.stringify(selected,null,2)]),'animation.json'))
 if(window.EMBED)action(view==='compare'?'离线三方案 HTML':'离线 HTML',async()=>{
   const doc=document.documentElement.cloneNode(true)
   doc.querySelector('#conditions').replaceChildren()
   doc.querySelector('#scenario').replaceChildren()
   doc.querySelector('#modeFilter').value=''
   doc.querySelector('#collection').replaceChildren()
   doc.querySelectorAll('.mk-select-style,.mk-options').forEach(n=>n.remove())
   doc.querySelectorAll('.mk-picker').forEach(n=>n.replaceWith(n.querySelector('select')))
   doc.querySelector('dialog').removeAttribute('open')
   doc.querySelector('#body').replaceChildren()
   doc.querySelector('#notice').replaceChildren()
   for(const key of ['stage','tracks','menu','ease','device','choices'])doc.querySelector('#'+key).replaceChildren()
   const scripts=doc.querySelectorAll('script')
   for(const script of scripts)if(script.textContent.startsWith('window.EMBED='))script.remove()
   const boot=document.createElement('script')
   boot.textContent='window.EMBED='+JSON.stringify(shareState()).replaceAll('<','\\u003c')
   doc.querySelector('body').prepend(boot)
   if(doc.querySelector('script[src]')){
    $('body').append(el('p',launch));return
   }
   download(new Blob(['<!doctype html>'+doc.outerHTML],{type:'text/html'}),'preview.html')
 })
 if(local)for(const [type,name] of Object.entries({html:'独立预览 HTML',mp4:'MP4 视频',gif:'GIF 动图',webm:'WebM 视频',zip:'完整交付包 ZIP'})){
  action(name,async e=>{
   const b=e.target;b.disabled=true;b.textContent='正在生成…'
   try{
    const res=await fetch('/export/'+type,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(selected)})
    if(!res.ok)throw Error(await res.text())
    download(await res.blob(),'moka-'+s.scene+'.'+type);b.textContent='已生成 · '+name
   }catch(err){b.textContent='重试 · '+name;$('body').append(el('p',err.message.slice(0,180)))}finally{b.disabled=false}
  })
 }
}
$('import').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;e.target.value=''
 try{
  if(f.size>12e6)throw Error('资源超过 12 MB')
  const json=f.name.endsWith('.riv')?null:JSON.parse(await f.text())
  if(json?.spec||json?.scene){
   const spec=json.spec?snapshot(json).spec:valid(json)
   try{await prepareArtwork(spec)}catch{throw Error('素材损坏，当前草稿已保留')}
   if(json.spec){inspectReview(json);return}
   s=spec;save();setup();return
  }
  if(!local)throw Error(launch)
  dialog('矢量资源预览','仅在本地预览可信文件。工作台导出适用于内置场景。')
  const host=el('div');host.style.height='300px';$('body').append(host)
  const type=json?'lottie':'rive'
  if(!window[type])await new Promise((ok,fail)=>{const js=el('script');js.src='/vendor/'+type+'.js';js.onload=ok;js.onerror=()=>fail(Error('请安装矢量依赖'));document.head.append(js)})
  let anim
  if(json){
   if(!json.layers||json.assets?.some(a=>a.p&&!a.p.startsWith('data:')))throw Error('只支持内嵌资源的 Lottie JSON')
   anim=lottie.loadAnimation({container:host,renderer:'svg',loop:true,autoplay:!reducedPreview(),animationData:json})
  }else{
   const canvas=el('canvas');canvas.width=canvas.height=300;host.append(canvas)
   rive.RuntimeLoader.setWasmUrl('/vendor/rive.wasm')
   anim=new rive.Rive({canvas,buffer:await f.arrayBuffer(),autoplay:!reducedPreview(),onLoadError:()=>host.textContent='无法解析 Rive 文件'})
  }
  action('播放',()=>anim.play());action('暂停',()=>anim.pause())
  document.querySelector('dialog').addEventListener('close',()=>json?anim.destroy():anim.cleanup(),{once:true})
 }catch(err){dialog('导入失败',err.message)}
}
// 独立导出文件没有其他库，仅在完整工作台展示资源导航。
if(hasLibraries){
 const header=document.querySelector('header')
 const links=document.createElement('div')
 links.className='asset-links asset-shortcuts'
 links.setAttribute('role','navigation')
 links.setAttribute('aria-label','资源库')
 for(const [kind,title] of [['motion','动效库'],['icon','图标库'],['font','字体库']]){
  const link=document.createElement('a')
  link.textContent=title
  if(kind==='motion'){
   link.href='../motion-studio/index.html?shelf=all'
   link.setAttribute('aria-current','page')
   link.onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return
    e.preventDefault()
    header.querySelector('[data-view="library"]').click()
   }
  }else link.href='../design-system/'+kind+'-library.html'
  links.append(link)
 }
 header.classList.add('has-libraries')
 header.querySelector('strong').after(links)
}
initTools()
setup()
