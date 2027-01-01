'use strict'
const $=id=>document.getElementById(id)
const platforms=[['Web',0,'px'],['H5',44,'px'],['iOS',44,'pt'],['Android',48,'dp']]
const labels=new Map(Object.entries({default:'默认',hover:'悬浮',focus:'聚焦',disabled:'禁用',loading:'加载',error:'异常'}))
const actions={
  default:'首次进入时核对名称、单位和主次层级。',
  hover:'移入、移出后确认提示消失，键盘也应能访问相同信息。',
  focus:'用键盘或辅助工具移动焦点，检查焦点是否被浮层遮挡。',
  disabled:'核对禁用原因，检查点击与回车都不会提交。',
  loading:'连续触发两次，核对只提交一次并保留进度反馈。',
  error:'模拟失败，确认提示贴近对应控件，修正后可以继续。'
}
const sources=new Map()
const fields=[]
let report=null
function el(tag,text){
  const node=document.createElement(tag)
  node.textContent=text
  return node
}
const keyOf=n=>JSON.stringify([n.component,n.variant,n.role])
function collect(board){
  if(!Array.isArray(board?.nodes)||board.checkedFrames!==undefined||board.nodes.length>2000)throw Error('需要最多 2000 个节点的单画板')
  inspect(board)
  const controls=board.nodes.filter(n=>n.visible!==false&&['button','input'].includes(n.role))
  if(controls.some(n=>n.id.length>160||styleKeys.some(k=>typeof n[k]==='string'&&n[k].length>256)))
    throw Error('节点 ID 或样式值过长，请缩短后重试')
  const nodes=controls.filter(n=>[n.component,n.variant].every(v=>typeof v==='string'&&v.trim()&&v.length<=100)&&labels.has(n.state))
  if(!nodes.length)throw Error('没有有效控件，请核对组件、变体、角色和状态')
  if(nodes.some(n=>n.contentHeight!==undefined&&(!Number.isFinite(n.contentHeight)||n.contentHeight<0)))throw Error('内容高度无效')
  return {nodes,skipped:controls.length-nodes.length}
}
function refresh(){
  const select=$('component'),last=select.value,keys=new Set()
  select.replaceChildren()
  for(const source of sources.values())for(const n of source.nodes){
    const key=keyOf(n)
    if(keys.has(key))continue
    keys.add(key)
    select.add(new Option(JSON.parse(key).join(' / '),key))
  }
  if(keys.has(last))select.value=last
  for(const [i,[name]] of platforms.entries()){
    const data=sources.get(name)
    fields[i].textContent=data?data.count+' 份 · '+data.nodes.length+' 个实例 · 忽略 '+data.skipped+' 个控件':'未导入'
  }
  $('matrix').hidden=$('save').disabled=!keys.size
  render()
}
function analyze(key){
  const issues=[],coverage=[]
  const seen=new Set()
  const buckets=platforms.map(([platform])=>{
    const grouped=new Map()
    for(const n of sources.get(platform)?.nodes||[]){
      if(keyOf(n)!==key)continue
      if(!grouped.has(n.state))grouped.set(n.state,[])
      grouped.get(n.state).push(n)
      seen.add(n.state)
    }
    return grouped
  })
  for(const [i,[platform,min,unit]] of platforms.entries()){
    const loaded=sources.has(platform),states={}
    for(const [state,label] of labels){
      const nodes=buckets[i].get(state)||[]
      const pointer=state==='hover'&&i!==0
      const reason=sources.get(platform)?.exceptions.get(JSON.stringify([key,state]))
      const hint=reason?'不适用':!loaded?'未导入':nodes.length?nodes.length+' 个':pointer?'按设备复核':'未采集'
      states[state]={count:nodes.length,hint}
      if(reason){
        states[state].reason=reason
        continue
      }
      const prefix=platform+' · '+label
      if(loaded&&!nodes.length&&!pointer&&seen.has(state))
        issues.push([3,prefix+' · 其他平台已有记录，请补采或确认是否适用。'+actions[state]])
      const reference=new Map()
      for(const n of nodes){
        const tag=prefix+' · '+n.id
        if(n.contentWidth>n.width||n.contentHeight>n.height)
          issues.push([1,tag+' · 内容超出容器，检查换行、滚动与完整值。'])
        if(min&&Math.min(n.width,n.height)<min)
          issues.push([1,tag+' · 可见尺寸 '+n.width+' × '+n.height+'，复核实际命中区是否达到 '+min+' '+unit+'。'])
        for(const prop of styleKeys){
          if(n[prop]===undefined)continue
          if(!reference.has(prop))reference.set(prop,n)
          const first=reference.get(prop)
          if(!sameStyle(prop,first[prop],n[prop]))
            issues.push([2,tag+' · '+prop+' 为 '+n[prop]+'，对照 '+first.id+' 为 '+first[prop]+'。核对主题变量和局部覆盖。'])
        }
      }
    }
    coverage.push({platform,loaded,states})
  }
  for(const [state,label] of labels){
    if(!seen.has(state)&&coverage.some(c=>c.loaded&&!c.states[state].reason))issues.push([3,label+' · 所有已导入平台均无此状态，请核对适用范围。'+actions[state]])
  }
  return {identity:JSON.parse(key),coverage,issues:issues.sort((a,b)=>a[0]-b[0])}
}
function renderScope(key,coverage,focusPlatform,focusState){
  const select=$('missing')
  let excluded=0
  for(const {platform,states} of coverage){
    if(!Object.values(states).some(s=>s.count))continue
    for(const [state,label] of labels){
      const {count,reason}=states[state]
      if(count)continue
      const title=platform+' · '+label
      if(!reason){
        select.add(new Option(title,JSON.stringify([platform,state])))
        continue
      }
      excluded++
      const li=el('li',title+' · '+reason+' ')
      const undo=el('button','撤销')
      undo.className='undo'
      undo.setAttribute('aria-label','撤销 '+title)
      undo.onclick=()=>{
        sources.get(platform).exceptions.delete(JSON.stringify([key,state]))
        render()
        select.value=JSON.stringify([platform,state])
        select.focus()
      }
      li.append(undo)
      $('exceptions').append(li)
      if(platform===focusPlatform&&state===focusState)undo.focus()
    }
  }
  $('scope').hidden=!select.length
  if(!select.length&&!excluded)$('exceptions').append(el('li','当前组件没有可排除的缺失状态。'))
  return excluded
}
$('scope').onsubmit=event=>{
  event.preventDefault()
  const reason=$('reason').value.trim()
  if(!reason||!$('missing').value)return
  const [platform,state]=JSON.parse($('missing').value)
  sources.get(platform).exceptions.set(JSON.stringify([$('component').value,state]),reason)
  render(platform,state)
}
$('missing').onchange=()=>{$('reason').value=''}
function render(focusPlatform,focusState){
  $('exceptions').replaceChildren()
  $('missing').replaceChildren()
  $('reason').value=''
  $('cards').replaceChildren()
  $('issues').replaceChildren()
  report=null
  if(!$('component').value)return
  const {coverage,issues,identity}=analyze($('component').value)
  const excluded=renderScope($('component').value,coverage,focusPlatform,focusState)
  const skipped=Array.from(sources.values()).reduce((sum,data)=>sum+data.skipped,0)
  report={format:'moka-states-1',identity,coverage,issues,skipped,synthetic:[...sources.values()].some(v=>v.demo)}
  $('resultText').textContent=(report.synthetic?'含合成样例 · ':'')+identity.join(' / ')+' · '+issues.length+' 条复核建议 · 不适用 '+excluded+' 项 · 忽略 '+skipped+' 个控件'
  for(const item of coverage){
    const card=el('div','')
    card.className='tile'
    card.append(el('h3',item.platform))
    for(const [key,label] of labels){
      const row=el('div',''),value=el('strong',item.states[key].hint)
      row.className='line'
      if(!item.states[key].count&&!item.states[key].reason)value.className='warn'
      row.append(el('span',label),value)
      card.append(row)
    }
    $('cards').append(card)
  }
  for(const [rank,issue] of issues.slice(0,100))$('issues').append(el('li','顺序 '+rank+' · '+issue))
  if(!issues.length)$('issues').append(el('li','当前数据未触发建议，仍需核对未采集状态和真实操作。'))
  if(issues.length>100)$('issues').append(el('li','仅展示前 100 条，完整结果见下载文件。'))
}
async function load(input,name){
  const files=Array.from(input.files)
  input.value=''
  if(!files.length)return
  const controls=document.querySelectorAll('#files input,#reset,#demo,#save,#scope button,#component,.undo')
  controls.forEach(c=>c.disabled=true)
  try{
    if(files.length>24||files.reduce((n,f)=>n+f.size,0)>4000000)throw Error('每端最多 24 份，共 4 MB')
    const data={nodes:[],skipped:0,count:files.length}
    for(const [i,file] of files.entries()){
      const {nodes,skipped}=collect(JSON.parse(await file.text()))
      if(data.nodes.length+nodes.length>2000)throw Error('每端最多 2000 个有效控件')
      data.nodes.push(...nodes.map(n=>({...n,id:(i+1)+' / '+n.id})))
      data.skipped+=skipped
    }
    if([...sources.values()].some(source=>source.demo))sources.clear()
    sources.set(name,{...data,exceptions:new Map()})
    $('message').textContent=name+' 已导入。节点编号前缀为文件顺序。'
  }catch(error){
    $('message').textContent=name+' 未更新，保留原记录。'+(error instanceof SyntaxError?'JSON 格式错误':error.message)
  }finally{
    controls.forEach(c=>c.disabled=false)
    refresh()
  }
}
for(const [name] of platforms){
  const label=el('label',name),input=el('input',''),note=el('small','')
  label.className='tile'
  input.type='file'
  input.accept='.json'
  input.multiple=true
  input.setAttribute('aria-label',name)
  input.onchange=()=>load(input,name)
  label.append(input,note)
  fields.push(note)
  $('files').append(label)
}
$('component').onchange=()=>render()
$('reset').onclick=()=>{sources.clear();$('message').textContent='';refresh()}
$('demo').onclick=()=>{
  if(sources.size&&!confirm('用合成样例替换当前数据？'))return
  for(const [platform] of platforms){
    const nodes=[...labels.keys()].filter(state=>!(state==='hover'&&platform!=='Web')&&!(state==='error'&&platform==='H5'))
      .map((state,i)=>({id:'demo-'+i,component:'Button',role:'button',variant:'primary',state,width:144,
        height:platform==='Android'&&state==='default'?40:48,contentWidth:platform==='iOS'&&state==='loading'?160:144}))
    sources.set(platform,{exceptions:new Map(),nodes,skipped:0,count:1,demo:true})
  }
  $('message').textContent='已载入合成样例。导入实际数据前请清空。'
  refresh()
}
$('save').onclick=()=>{
  if(!report)return
  const a=el('a','')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}))
  a.download='moka-states.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
refresh()

// 每次写入只分配一个请求号，断网后查询原请求，不重复发送。
let saved=false,pending=false,unknown=false,sequence=0
function draw(note){
  $('resultTextDemo').textContent=(saved?'已收藏':'未收藏')+' · '+(unknown?'结果未知':pending?'提交中':'可操作')+' · 已发送 '+sequence+' 次'
  $('submit').textContent=saved?'撤销收藏':'加入自选'
  $('submit').disabled=pending
  $('offline').disabled=!pending||unknown
  $('lookup').disabled=!unknown
  $('success').disabled=$('fail').disabled=!pending||unknown
  $('late').disabled=sequence<2
  $('log').textContent=note
}
$('submit').onclick=()=>{
  if(pending)return
  pending=true
  sequence++
  draw('请求 '+sequence+' 已发送，等待模拟回执。')
}
$('offline').onclick=()=>{
  unknown=true
  draw('连接中断，保留最后确认的状态，请查询原请求。')
}
$('lookup').onclick=()=>{
  unknown=false
  draw('已恢复连接，继续等待请求 '+sequence+' 的结果。')
}
function receive(id,success){
  if(id!==sequence||!pending){draw('已忽略旧回执 '+id+'，当前状态不变。');return}
  if(success)saved=!saved
  pending=false
  draw(success?'已确认，可发起反向操作。':'提交失败，保留最后确认的状态，可重试。')
}
$('success').onclick=()=>receive(sequence,true)
$('fail').onclick=()=>receive(sequence,false)
$('late').onclick=()=>receive(sequence-1,true)
$('restart').onclick=()=>{
  saved=pending=unknown=false
  sequence=0
  draw('从加入自选开始。')
}
$('restart').click()

if(typeof inspect==='function'&&typeof sameStyle==='function'&&typeof styleKeys!=='undefined'){
  $('loading').hidden=true
  $('controls').disabled=false
}else $('loading').textContent='画板检查器未加载，请刷新后重试。'
