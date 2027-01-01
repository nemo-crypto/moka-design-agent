'use strict'
const get=id=>document.getElementById(id)
const stages={
  ready:'核对报价',signing:'等待签名',signed:'已签名 · 尚未广播',invalid:'请求已失效',
  pending:'已广播 · 等待确认',unknown:'回执未知',confirmed:'链上已确认 · 等待入账',
  failed:'链上执行失败',done:'已核对到账'
}
const quotes=[['2,500','2,475'],['2,480','2,455.20']]
let stage,account,network,version,request,sends,events,previous
const operations=new Map()
function bind(id,label,allowed,run,group){
  const button=group?document.createElement('button'):get(id)
  if(group){
    button.id=id
    button.textContent=label
    get(group).append(button)
  }
  operations.set(id,{button,allowed})
  button.onclick=()=>{
    if(button.disabled||!allowed.includes(stage))return
    const before=stage
    const note=run()
    events.push({action:id,before,stage,account,network,version,request,sends,note})
    render(note)
    if(button.disabled)get('stage').focus()
  }
}
function render(note){
  const [expected,min]=quotes[(version-1)%quotes.length]
  get('stage').textContent=stages[stage]
  get('context').textContent='账户 '+account+' · 模拟网络 '+network+' · 报价 Q'+version
  get('quote').textContent=(stage==='invalid'?'已失效 · ':'')+'1 ETH → '+expected+' USDC'
  get('terms').textContent=stage==='invalid'?'原报价不可用，请重新核对账户和网络。':'最低收到 '+min+' USDC · 预计网络费 0.001 ETH · 接收账户 '+account+
    (previous?' · 上次报价 '+previous+' USDC':'')
  get('note').textContent=note
  get('counts').textContent='签名请求 '+request+' 次 · 广播 '+sends+' 次 · 事件 '+events.length+' 条'
  for(const {button,allowed} of operations.values())button.disabled=!allowed.includes(stage)
  get('late').disabled=stage!=='signing'||request<2
  for(const id of ['sign','send','fresh','query','credit']){
    get(id).classList.toggle('primary',!get(id).disabled)
  }
  get('save').disabled=!events.length
  if(!events.length)return
  const entry=document.createElement('li')
  entry.textContent='Q'+version+' · '+stages[stage]+' · '+note
  const history=get('history')
  history.append(entry)
  history.scrollTop=history.scrollHeight
}
function reset(){
  account='A'
  network='01'
  version=1
  request=sends=0
  events=[]
  previous=''
  stage='ready'
  get('history').replaceChildren()
  render('先核对账户、网络、最低收到和网络费，再请求签名。')
}
get('stage').tabIndex=-1
bind('sign',null,['ready'],()=>{
  request++
  stage='signing'
  return '请求 S'+request+' 等待模拟钱包响应。可模拟同意、拒绝或切换账户。'
})
function receiveSignature(id){
  if(id!==request)return '已忽略旧签名 S'+id+'，仍在等待 S'+request+'。'
  stage='signed'
  return '签名 S'+request+' 已返回。核对当前报价后才可广播。'
}
bind('approve','同意签名',['signing'],()=>receiveSignature(request),'wallet')
bind('late','注入旧签名',['signing'],()=>receiveSignature(request-1),'wallet')
function invalidate(message){
  stage='invalid'
  return message+'，尚未广播。请重新报价并核对。'
}
bind('reject','拒绝签名',['signing'],()=>invalidate('用户已拒绝签名'),'wallet')
const beforeSend=['signing','signed']
bind('account','切换账户',beforeSend,()=>{
  account=account==='A'?'B':'A'
  return invalidate('账户已切换，旧报价与签名失效')
},'wallet')
bind('network','切换网络',beforeSend,()=>{
  network=network==='01'?'02':'01'
  return invalidate('网络已切换，旧报价与签名失效')
},'wallet')
bind('expire','报价过期',beforeSend,()=>invalidate('报价过期'),'wallet')
bind('fresh',null,['invalid','failed'],()=>{
  previous=quotes[(version-1)%quotes.length][0]
  version++
  stage='ready'
  return '已获取新报价，请对比价格变化并重新签名。'
})
bind('send',null,['signed'],()=>{
  sends++
  stage='pending'
  return '模拟交易 T'+sends+' 已广播，尚未确认。'
})
bind('timeout','回执超时',['pending'],()=>{
  stage='unknown'
  return 'T'+sends+' 结果未知，请查询原记录，勿重复提交。'
},'receipt')
bind('query',null,['unknown'],()=>{
  stage='pending'
  return '原记录 T'+sends+' 仍待确认，没有再次广播。'
})
const awaiting=['pending','unknown']
bind('confirm','链上确认',awaiting,()=>{
  stage='confirmed'
  return 'T'+sends+' 已确认，请核对接收账户余额。'
},'receipt')
bind('fail','链上失败',awaiting,()=>{
  stage='failed'
  return 'T'+sends+' 已明确失败，网络费可能已扣除。重新操作前请核对。'
},'receipt')
bind('credit','余额同步',['confirmed'],()=>{
  stage='done'
  return 'T'+sends+' 已核对，账户 '+account+' 收到 '+quotes[(version-1)%quotes.length][0]+' USDC。'
},'receipt')
get('save').onclick=()=>{
  const data={format:'moka-swap-1',synthetic:true,quotes,events}
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  link.download='moka-swap-demo.json'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
get('reset').onclick=()=>{
  if(events.length&&!confirm('清空模拟记录？此操作仅重置演练。'))return
  reset()
  get('sign').focus()
}
reset()
