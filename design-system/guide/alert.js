'use strict'
const $=id=>document.getElementById(id)
const prices=new Map([['ETH','2515.00'],['BTC','68200.00'],['SOL','152.125']])
const key='moka-alert-demo-1'
const form=$('alertForm')
let busy=false,touched=false,done=false
const fields=['asset','direction','amount']
function save(clear=false){
  try{
    if(clear)sessionStorage.removeItem(key)
    else sessionStorage.setItem(key,JSON.stringify(fields.map(id=>$(id).value)))
    $('storage').textContent=clear?'草稿已清除':'已保存到当前标签页'
  }catch{$('storage').textContent='浏览器存储不可用，请勿刷新页面。'}
}
function update(){
  const asset=$('asset').value,price=prices.get(asset),digits=price.split('.')[1].length
  const raw=$('amount').value.trim(),up=$('direction').value==='up'
  $('price').textContent='当前模拟价 '+price+' USDC / '+asset
  $('format').textContent='最多 12 位整数、'+digits+' 位小数，使用小数点。'
  let error=''
  if(!raw)error='请填写目标价。'
  else if(!/^\d{1,12}(\.\d+)?$/.test(raw))error='请填写正数，整数不超过 12 位。'
  else if((raw.split('.')[1]||'').length>digits)error='小数不能超过 '+digits+' 位，请核对原值。'
  else if(Number(raw)<=0)error='目标价需要大于零。'
  else if(up?Number(raw)<=Number(price):Number(raw)>=Number(price))
    error='目标价应'+(up?'高于':'低于')+'当前模拟价 '+price+'。'
  $('amount').setAttribute('aria-invalid',String(touched&&!!error))
  $('error').textContent=touched?error:''
  $('summaryLine').textContent=error?'等待有效的触发条件':asset+(up?' 上涨至 ':' 下跌至 ')+raw+' USDC 时提醒一次'
  $('submit').disabled=busy||done
  $('submit').textContent=busy?'正在提交…':done?'已创建模拟提醒':'创建模拟提醒'
  check(error)
  return error
}
function check(error){
  const amount=$('amount')
  const tests=[
    ['目标价与触发方向',!error,error],
    ['输入说明关联',Array.from(form.querySelectorAll('input,select')).every(n=>n.labels.length)&&
      ['format','error'].every(id=>amount.getAttribute('aria-describedby')?.split(/\s+/).includes(id)),'为每个字段绑定标签并关联提示。'],
    ['控件高度',Array.from(form.querySelectorAll('button,select,#amount')).every(n=>n.getBoundingClientRect().height>=44),'检查控件是否被压缩到 44 px 以下。'],
    ['横向布局',document.documentElement.scrollWidth<=innerWidth&&form.scrollWidth<=form.clientWidth,'检查长金额与窄屏换行。'],
    ['提交保护',busy||done?$('submit').disabled:null,'请求中和已完成时锁定提交。']
  ]
  const measured=tests.filter(t=>t[1]!==null)
  const count=measured.filter(t=>t[1]).length
  $('score').textContent=count+' / '+measured.length+' 项 · '+Math.round(100*count/measured.length)+' 分 · 未触发 '+(tests.length-measured.length)+' 项'
  $('checks').replaceChildren(...tests.map(([name,ok,fix])=>{
    const li=document.createElement('li')
    li.textContent=name+' · '+(ok===null?'未触发':ok?'符合':fix)
    return li
  }))
}
form.oninput=event=>{
  if(busy||!fields.includes(event.target.id))return
  touched=true
  done=false
  $('feedback').textContent=''
  save()
  update()
}
form.onreset=event=>{
  if(busy){event.preventDefault();return}
  touched=done=false
  $('feedback').textContent=''
  save(true)
  queueMicrotask(update)
}
form.onsubmit=event=>{
  event.preventDefault()
  if(busy||done)return
  touched=true
  if(update()){$('amount').focus();return}
  busy=true
  const failed=$('fail').checked
  $('fail').checked=false
  const controls=[...fields,'fail','clear']
  for(const id of controls)$(id).disabled=true
  $('feedback').textContent='模拟请求处理中…'
  update()
  setTimeout(()=>{
    busy=false
    done=!failed
    for(const id of controls)$(id).disabled=false
    $('feedback').textContent=failed?'模拟请求失败，已保留输入，请重试。':'模拟提醒已创建。修改条件可创建新提醒。'
    if(done)save(true)
    update()
  },600)
}
try{
  const draft=JSON.parse(sessionStorage.getItem(key))
  if(Array.isArray(draft)&&prices.has(draft[0])&&['up','down'].includes(draft[1])&&typeof draft[2]==='string'&&draft[2].length<=24){
    fields.forEach((id,i)=>$(id).value=draft[i])
    touched=true
    $('storage').textContent='已恢复当前标签页草稿'
  }
}catch{$('storage').textContent='未能读取草稿。'}
$('again').onclick=update
window.addEventListener('resize',update)
update()
