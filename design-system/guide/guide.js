'use strict'
const $=id=>document.getElementById(id)
function element(tag,text){
  const el=document.createElement(tag)
  el.textContent=text
  return el
}
function switchView(){
  const joint=location.hash==='#joint'
  const current=joint?'compare':['library','review','style','fold','lint','platform','compare','desk','handoff','sequence','simulate','builder'].includes(location.hash.slice(1))?location.hash.slice(1):'route'
  for(const page of document.querySelectorAll('main>section'))page.hidden=page.id!==current
  for(const a of document.querySelectorAll('nav a')){
    if(a.hash==='#'+current)a.setAttribute('aria-current','page')
    else a.removeAttribute('aria-current')
  }
  if(joint){
    $('joint').open=true
    $('joint').scrollIntoView()
  }else window.scrollTo(0,0)
}
window.addEventListener('hashchange',switchView)
switchView()
$('theme').onclick=()=>{
  const root=document.documentElement
  const dark=root.dataset.mode==='dark'
  root.dataset.mode=dark?'light':'dark'
  $('theme').textContent=dark?'深色模式':'浅色模式'
}
function card(c){
  const box=element('article','')
  box.append(element('small',c.group),element('h3',c.title),element('p',c.use))
  for(const [label,note] of [['避免',c.avoid],['复测',c.test]]){
    const line=element('p','')
    line.append(element('b',label),note)
    box.append(line)
  }
  const link=element('a',c.motion?'体验动效 ↗':'查看页面 ↗')
  link.href=c.href
  link.target='_blank'
  link.rel='noopener'
  box.append(link)
  return box
}
function recommend(){
  const input=$('brief').value.trim()
  if(!input){$('answer').replaceChildren();$('brief').focus();return}
  const result=route(input)
  const {positive:text}=classifyBrief(input)
  const intro=element('div','')
  if(!result.skill){
    $('answer').replaceChildren(element('p',result.reason))
    return
  }
  intro.append(element('h2',result.mode+'  /  $'+result.skill),element('span',result.reason))
  if(result.unknown.length)intro.append(element('p','未收录的技能，已忽略 '+result.unknown.join('、')))
  const included=new Set([result.skill,...result.explicit])
  const optional=result.supporting.filter(name=>!included.has(name))
  if(optional.length)intro.append(element('p','可选协作 · '+optional.join(' → ')))
  const plan=[result.skill,...result.supporting]
  const progress=element('output','')
  progress.setAttribute('aria-live','polite')
  const verified=new Set()
  function update(){
    progress.textContent='人工自检 '+verified.size+' / '+included.size+' · 仅当前推荐有效'
  }
  update()
  for(const name of plan){
    const details=element('details','')
    details.open=name===result.skill
    details.append(element('summary',details.open?'本次交付要求':'协作 · '+name))
    skillGuide[name].forEach((value,i)=>{
      const line=element('p','')
      line.append(element('strong',['输入','产物','验收'][i]+'　'),value)
      details.append(line)
    })
    const label=element('label',''),check=element('input','')
    check.type='checkbox'
    if(optional.includes(name)){
      const choice=element('label',''),toggle=element('input','')
      toggle.type='checkbox'
      check.disabled=true
      toggle.onchange=()=>{
        check.disabled=!toggle.checked
        if(toggle.checked)included.add(name)
        else{
          included.delete(name)
          check.checked=false
          verified.delete(name)
        }
        update()
      }
      choice.append(toggle,'纳入本次范围 · '+name)
      details.append(choice)
    }
    check.onchange=()=>{
      if(check.checked)verified.add(name)
      else verified.delete(name)
      update()
    }
    label.append(check,'已按 '+name+' 的验收要求复核产物')
    details.append(label)
    intro.append(details)
  }
  intro.append(progress)
  intro.style.overflowWrap='anywhere'
  const grid=element('div','')
  grid.className='grid'
  grid.append(...result.examples.map(card))
  if(!result.examples.length)grid.append(element('p','没有直接匹配的案例，可从案例库按分类浏览。'))
  $('answer').replaceChildren(intro,designAdvice(text,result.suppressMotion),grid)
  if(/联合验收|验收矩阵/.test(text)||(/web3|dex|defi|钱包|兑换|提币|合约|质押|现货|跨链|借贷/i.test(text)&&/验收|异常|复验|走查/.test(text))){
    const link=element('a','打开 Web3 联合验收 ↗')
    link.href='#joint'
    intro.append(element('br',''),link)
  }
  for(const [pattern,id,label] of [[/画布|原型|灵感库|组件变体|代码导出/,'builder','打开原型画布'],[/贝塞尔|弹簧|关键帧/,'sequence','编辑缓动曲线'],[/验收报告|修改前后评分|a\/b对比/i,'compare','打开 A/B 验收'],[/平板|多窗口|超宽屏|手势|触觉|ios|android|安卓|鼠标|键盘导航/i,'platform','查看多端适配'],[/折叠|双屏|半折|铰链|iphone *(duo|dou)|foldable/i,'fold','试排折叠屏'],[/风格|审美|模板感/,'style','比较行业样例'],[/自动检查|静态检查|跨缝|越界/,'lint','检查画板']]){
    if(pattern.test(text)){
      const a=element('a',label+' ↗')
      a.href='#'+id
      intro.append(element('br',''),a)
    }
  }
}
$('search').onsubmit=e=>{e.preventDefault();recommend()}
$('brief').oninput=()=>$('answer').replaceChildren()
for(const text of ['只改余额滚动动画','兑换报价过期后重试','优化多条 Toast 堆叠动效']){
  const b=element('button',text)
  b.onclick=()=>{$('brief').value=text;recommend()}
  $('samples').append(b)
}
const showCases=createCollection()
for(const group of ['全部',...new Set(cases.map(c=>c.group))]){
  const count=cases.filter(c=>c.group===group||group==='全部').length
  const b=element('button',group+' '+count)
  b.onclick=()=>{
    for(const option of $('filters').children)option.setAttribute('aria-pressed',String(option===b))
    showCases(group)
  }
  $('filters').append(b)
}
$('filters').firstChild.click()

const states={'':'未评','2':'满足','1':'部分满足','0':'未满足',na:'不适用',block:'阻断'}
const fields=[...dimensions,aesthetic].map(([name,question])=>{
  const row=element('div','')
  const top=element('div','')
  top.className='bar'
  const select=element('select','')
  select.setAttribute('aria-label',name)
  for(const key of ['','2','1','0','na','block'])select.add(new Option(states[key],key))
  const note=element('textarea','')
  note.setAttribute('aria-label',name+'的证据或理由')
  note.placeholder='观察结果、证据位置或不适用理由'
  top.append(element('strong',name),select)
  row.append(top,element('small',question),note)
  $('fields').append(row)
  return ()=>({name,state:select.value,note:note.value.trim(),result:states[select.value]})
})
function summary(){
  const includeStyle=$('aesthetic').checked
  $('fields').lastElementChild.hidden=!includeStyle
  $('visualRubric').hidden=!includeStyle
  const rows=fields.slice(0,dimensions.length+Number(includeStyle)).map(read=>read())
  const result=assess(rows,includeStyle)
  const {score,pending,blockers}=result
  $('score').textContent=blockers?'阻断 '+blockers+' 项 · 待补 '+pending+' 项':
    pending?'待评或缺证据 '+pending+' 项':score===null?'无适用项，无法评分':score+' / 100 分'
  return {includeStyle,subject:$('subject').value.trim(),rows,...result}
}
$('aesthetic').onchange=summary
$('fields').oninput=summary
summary()
$('download').onclick=()=>{
  const data=summary()
  if(data.includeStyle)data.visual=visualSnapshot()
  if(!data.subject){$('subject').required=true;$('subject').reportValidity();$('subject').focus();return}
  const link=document.createElement('a')
  link.download='moka-review.json'
  link.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
