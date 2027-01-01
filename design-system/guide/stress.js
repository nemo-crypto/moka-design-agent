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
    const issues=[]
    const x=node.scrollWidth-node.clientWidth
    const y=node.scrollHeight-node.clientHeight
    if(x>0)issues.push({field:fields[i],axis:'x',excess:x,fix:fixes[i]})
    if(y>0)issues.push({field:fields[i],axis:'y',excess:y,fix:'移除固定高度，检查放大后末行和底部留白'})
    return issues
  })
}
function describe(issue){
  return issue.field+(issue.axis==='x'?'横向':'纵向')+'超出 '+issue.excess+' px'
}
function replay(row){
  get('lang').value=row.lang
  get('growth').value=row.rate
  get('size').value=row.size
  get('value').value=amounts.findIndex(([name])=>name===row.amount)
  get('replay').hidden=false
  preview()
  get('replay').focus()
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
      issues.map(i=>describe(i)+'，'+i.fix).join('。'):'未发现横向或纵向溢出')
  }
  if(!get('replay').hidden){
    const actual=Math.round(document.querySelector('#examples .bad').getBoundingClientRect().width)
    get('replay').textContent='已还原测试条件 · 批量宽度 '+get('width').value+' px · 当前预览 '+actual+' px'
  }
}
let report=null
function reset(){
  report=null
  get('save').disabled=get('details').hidden=true
  get('results').replaceChildren()
  get('summary').textContent=''
}
function labelsForRow(row){
  return [languages[row.lang][0],'增长 '+row.rate+'%',row.amount,'字号 '+row.size+'%'].join(' · ')
}
function batch(){
  get('replay').hidden=true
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
    const labels=variants.map((v,i)=>(i?'修正版':'问题版')+' '+(row[v].map(describe).join('、')||'无溢出'))
    li.textContent=[labelsForRow(row),...labels].join(' · ')
    const button=document.createElement('button')
    button.textContent='复现'
    button.setAttribute('aria-label','复现 '+labelsForRow(row))
    button.onclick=()=>replay(row)
    li.append(' ',button)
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
  get('replay').hidden=true
  if(select.id==='width')reset()
  preview()
}
window.addEventListener('resize',preview)
document.fonts.ready.then(()=>{preview();get('run').disabled=false})
preview()
