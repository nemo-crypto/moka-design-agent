'use strict'
const byId=id=>document.getElementById(id)
const categories=new Map(Object.entries({
 naming:'变量命名',theme:'主题继承',deprecated:'废弃变量',missing:'变量缺失',cycle:'循环引用',syntax:'语法异常',color:'颜色',spacing:'间距与圆角',type:'排版',duration:'时长'
}))
const priority=['missing','cycle','syntax']
const runs=new Map()
let issues=null
function node(tag,text){
 const element=document.createElement(tag)
 element.textContent=text
 return element
}
function panel(){
 const box=node('div','')
 box.className='panel'
 return box
}
function filterIssues(){
 const kind=byId('rule').value
 const term=byId('query').value.trim().toLowerCase()
 const list=byId('list')
 list.replaceChildren()
 for(const item of issues||[]){
  if(kind&&item.rule!==kind)continue
  const location=[item.file,item.line,item.column].join(':')
  const label=location+' · '+item.property+' '+item.value
  if(!label.toLowerCase().includes(term))continue
  const box=panel()
  const title=node('strong',categories.get(item.rule))
  if(priority.includes(item.rule))title.className='warn'
  box.append(title,node('div',label),node('small',item.suggestion))
  list.append(box)
 }
 byId('counts').textContent=(categories.get(kind)||'全部分类')+' · '+list.childElementCount+' 项'+(term?' · '+term:'')
}
const positive=n=>Number.isFinite(n)&&n>0
const pair=a=>Array.isArray(a)&&a.length===2&&a.every(positive)
const number=n=>Number.isFinite(n)&&n>=0
const validIssue=i=>i&&categories.has(i.rule)&&['file','property','value','suggestion'].every(k=>typeof i[k]==='string')
 &&[i.line,i.column].every(n=>Number.isInteger(n)&&n>0)
function validRun(r){
 if(!r||r.format!=='moka-frame-1'||typeof r.time!=='string'||!Number.isFinite(Date.parse(r.time)))return false
 if(!['达到参考目标','建议复核','已中断','样本不足'].includes(r.verdict))return false
 if(!pair(r.viewport)||!positive(r.pixelRatio)||!positive(r.speed)||![30,60,90,120].includes(r.targetHz)||typeof r.view!=='string')return false
 if(!Array.isArray(r.scenes)||!r.scenes.length||!r.scenes.every(s=>s&&typeof s.scene==='string'&&Number.isInteger(s.variant)
  &&pair(s.device)&&positive(s.duration)&&number(s.delay)))return false
 return [r.intervals,r.estimatedMissed,r.longFrames].every(n=>number(n)&&Number.isInteger(n))
  &&number(r.durationMs)&&[r.p95Ms,r.maxMs,r.callbackFps].every(n=>number(n)||(!r.intervals&&n===null))
}
function condition(r){
 return JSON.stringify([r.view,r.viewport,r.pixelRatio,r.speed,r.targetHz,
  r.scenes.map(s=>[s.scene,s.variant,s.device,s.duration,s.delay])])
}
function eligible(r){
 return r.intervals>=30&&r.durationMs>=3000&&['达到参考目标','建议复核'].includes(r.verdict)
}
function renderGroup(rows){
 rows.sort((a,b)=>Date.parse(a.time)-Date.parse(b.time))
 const first=rows[0]
 const box=panel()
 const scenes=first.scenes.map(s=>s.scene+' / '+s.variant+' · '+s.device.join('×')+' · '+s.duration+' ms + '+s.delay+' ms')
 box.append(node('h3',scenes.join('、')),node('p',[first.view,first.viewport.join('×'),'DPR '+first.pixelRatio,first.speed+'×',first.targetHz+' Hz'].join(' · ')))
 const samples=rows.filter(eligible)
 if(samples.length>1){
  const delta=samples.at(-1).p95Ms-samples[0].p95Ms
  box.append(node('p','P95 变化 '+(delta>0?'+':'')+delta.toFixed(2)+' ms · '+samples.length+' 次有效测量'))
 }else box.append(node('p','至少需要两次有效测量才能对比。'))
 for(const r of rows){
  const line=node('div','')
  line.className='run'
  line.append(node('small',new Date(r.time).toLocaleString('zh-CN')),node('strong',eligible(r)?r.verdict:'未纳入 · '+r.verdict))
  if(eligible(r)){
   const bar=node('progress','')
   bar.max=2000/r.targetHz
   bar.value=r.p95Ms
   bar.setAttribute('aria-label','P95 '+r.p95Ms+' ms')
   line.append(bar,node('span','P95 '+r.p95Ms+' ms · '+r.callbackFps+' FPS'),node('span','最长 '+r.maxMs+' ms · 预计漏帧 '+r.estimatedMissed))
  }
  box.append(line)
 }
 byId('history').append(box)
}
function render(){
 const groups=new Map()
 let count=0
 for(const r of runs.values()){
  const key=condition(r)
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(r)
  if(eligible(r))count++
 }
 byId('history').replaceChildren()
 groups.forEach(renderGroup)
 byId('frames').hidden=!runs.size
 byId('tokens').hidden=!issues
 byId('print').disabled=!issues&&!runs.size
 const summary=byId('summary')
 summary.replaceChildren()
 function metric(label,value){
  const box=panel()
  box.append(node('small',label),node('strong',value))
  summary.append(box)
 }
 if(issues){
  const urgent=issues.filter(i=>priority.includes(i.rule)).length
  metric('引用与语法',urgent)
  const policy=issues.filter(i=>['naming','theme','deprecated'].includes(i.rule)).length
  if(policy)metric('Token 规范',policy)
  metric('字面量候选',issues.length-urgent-policy)
 }
 if(runs.size){
  metric('有效测量',count+' / '+runs.size)
  metric('可对比组',Array.from(groups.values()).filter(g=>g.filter(eligible).length>1).length)
 }
}
function setIssues(data){
 const order=[...categories.keys()]
 issues=data.sort((a,b)=>order.indexOf(a.rule)-order.indexOf(b.rule))
 byId('query').value=''
 const select=byId('rule')
 select.replaceChildren(new Option('全部分类',''))
 for(const [key,label] of categories){
  const n=data.filter(i=>i.rule===key).length
  if(n)select.add(new Option(label+' · '+n,key))
 }
 filterIssues()
}
byId('files').onchange=async event=>{
 const files=Array.from(event.target.files)
 event.target.value=''
 const status=byId('status')
 if(!files.length)return
 if(files.length>100||files.reduce((n,f)=>n+f.size,0)>5*1024*1024){
  status.textContent='单次最多 100 个文件，共 5 MB。'
  return
 }
 event.target.disabled=byId('clear').disabled=true
 let data=null,duplicates=0
 const pending=new Map()
 try{
  for(const file of files){
   const r=JSON.parse(await file.text())
   if(Array.isArray(r)){
    if(data||r.length>5000||!r.every(validIssue))throw Error()
    data=r
   }else{
    if(!validRun(r))throw Error()
    const id=condition(r)+new Date(r.time).toISOString()
    if(runs.has(id)||pending.has(id))duplicates++
    else pending.set(id,r)
   }
  }
  if(pending.size+runs.size>100){
   status.textContent='最多保留 100 次测量，请先清空。'
   return
  }
  if(data)setIssues(data)
  pending.forEach((r,id)=>runs.set(id,r))
  render()
  status.textContent='已导入 '+(files.length-duplicates)+' 份 · 跳过重复测量 '+duplicates+' 份'
 }catch{
  status.textContent='整批未导入。请检查 JSON 格式，每批限一份样式清单，最多 5000 项。'
 }finally{
  event.target.disabled=byId('clear').disabled=false
 }
}
byId('clear').onclick=()=>{
 runs.clear()
 issues=null
 byId('list').replaceChildren()
 byId('rule').replaceChildren()
 byId('counts').textContent=''
 byId('query').value=byId('status').textContent=''
 render()
}
byId('print').onclick=()=>window.print()
byId('rule').onchange=byId('query').oninput=filterIssues
byId('status').textContent=''
byId('files').disabled=byId('clear').disabled=false
