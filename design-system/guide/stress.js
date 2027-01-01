'use strict'
const get=id=>document.getElementById(id)
const languages={
 zh:['中文','预计到账金额','确认转账'],
 en:['English','Estimated amount received','Confirm transfer'],
 de:['Deutsch','Voraussichtlicher Gutschriftbetrag','Überweisung bestätigen'],
 ar:['العربية','المبلغ المتوقع استلامه','تأكيد التحويل']
}
const amounts=[
 ['超大金额','123456789012345678901234567890.12345678 USDC'],
 ['极小余额','0.000000000000000001 ETH'],
 ['负数','−0.00000001 BTC'],
 ['零值','0.00 USDC'],
 ['缺失','—']
]
const growth=[0,30,50,100],sizes=[100,200]
const variants=['bad','good']
const fields=['标题','金额','操作']
const fixes=['允许标题多行并检查与金额间距','保留完整符号和单位，提供完整值查看或换行','让操作区随文字撑高，核对末行与点击范围']
for(const [key,[name]] of Object.entries(languages))get('lang').add(new Option(name,key))
amounts.forEach(([name],i)=>get('value').add(new Option(name,i)))
for(const rate of growth)get('growth').add(new Option('+'+rate+'%',rate))
for(const size of sizes)get('size').add(new Option(size+'%',size))
function expand(text,rate){
  if(!rate)return text
  const parts=typeof Intl.Segmenter==='function'
    ?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(text),s=>s.segment)
    :Array.from(text)
  return text+parts.slice(0,Math.ceil(parts.length*rate/100)).join('')
}
function fill(box,{lang,rate,index,size,width}){
  box.lang=lang
  box.dir=lang==='ar'?'rtl':'ltr'
  box.style.width=width+'px'
  box.style.fontSize=size+'%'
  const [,label,action]=languages[lang]
  const values=[expand(label,rate),amounts[index][1],expand(action,rate)]
  box.replaceChildren(...['div','bdi','span'].map((tag,i)=>{
    const node=document.createElement(tag)
    node.textContent=values[i]
    if(i===1)node.dir='ltr'
    return node
  }))
}
function measure(box){
  return Array.from(box.children).flatMap((node,i)=>{
    const excess=node.scrollWidth-node.clientWidth
    return excess>0?[{field:fields[i],excess,fix:fixes[i]}]:[]
  })
}
function preview(){
  for(const variant of variants){
    const box=document.querySelector('#examples .'+variant)
    fill(box,{lang:get('lang').value,rate:+get('growth').value,index:+get('value').value,
      size:+get('size').value,width:+get('width').value})
    const output=box.nextElementSibling
    const issues=measure(box)
    output.classList.toggle('warning',issues.length>0)
    output.textContent=Math.round(box.getBoundingClientRect().width)+' px · '+(issues.length?
      issues.map(i=>i.field+'超出 '+i.excess+' px，'+i.fix).join('。'):'未发现横向裁切')
  }
}
let report=null
function reset(){
  report=null
  get('save').disabled=get('details').hidden=true
  get('results').replaceChildren()
  get('summary').textContent=''
}
function batch(){
  reset()
  const width=+get('width').value
  const probe=get('probe'),rows=[]
  for(const lang of Object.keys(languages))for(const rate of growth)
    for(const [index,[name]] of amounts.entries())for(const size of sizes){
      const row={lang,rate,amount:name,size,width}
      for(const variant of variants){
        const box=document.createElement('div')
        box.className='demo '+variant
        fill(box,{lang,rate,index,size,width})
        probe.append(box)
      }
      rows.push(row)
    }
  // 集中读取布局，避免各个样例交替读写触发布局重算。
  const counts={bad:0,good:0}
  rows.forEach((row,i)=>variants.forEach((variant,j)=>{
    row[variant]=measure(probe.children[i*2+j])
    if(row[variant].length)counts[variant]++
  }))
  probe.replaceChildren()
  for(const row of rows){
    if(!row.bad.length&&!row.good.length)continue
    const li=document.createElement('li')
    const labels=variants.map((v,i)=>(i?'修正版':'问题版')+' '+(row[v].map(x=>x.field+' +'+x.excess+' px').join('、')||'无溢出'))
    li.textContent=[row.lang,'增长 '+row.rate+'%',row.amount,'字号 '+row.size+'%',...labels].join(' · ')
    get('results').append(li)
  }
  report={format:'moka-stress-1',width,counts,rows}
  get('summary').textContent=width+' px · '+rows.length+' 组 · 问题版溢出 '+counts.bad+' 组 · 修正版溢出 '+counts.good+' 组'
  get('details').hidden=!counts.bad&&!counts.good
  get('save').disabled=false
}
get('save').onclick=()=>{
  if(!report)return
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}))
  a.download='moka-stress-'+report.width+'.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
get('run').onclick=batch
for(const select of document.querySelectorAll('select'))select.onchange=()=>{
  if(select.id==='width')reset()
  preview()
}
window.addEventListener('resize',preview)
document.fonts.ready.then(()=>{preview();get('run').disabled=false})
preview()
