'use strict'
function designAdvice(text){
  const presets=[
    [/登录|验证码|kyc|注册/i,'极简','单列，错误紧跟对应字段','输入框、验证步骤、重试','验证成功后切换步骤','#simulate'],
    [/交易|盘口|图表|k线|行情/i,'科技金融','桌面主次分栏，手机行情优先','价格游标、深度图、委托进度','只更新变化数值，保持游标时间','#desk'],
    [/钱包|授权|签名|兑换|充值|提币|转账/i,'瑞士网格','收付摘要和风险同屏','网络标记、金额、回执','明确区分签名、广播与到账','#simulate'],
    [/品牌|增长|奖励/i,'精致典雅','主视觉与权益分层','奖励卡、领取状态','结果确认后再展示奖励','#sequence'],
    [/toast|提示|通知|动效|动画/i,'极简','同类通知合并','状态图标、消息、撤销','分轨入场，支持减弱动态','#sequence']
  ]
  const preset=presets.find(([pattern])=>pattern.test(text))
  const panel=element('article','')
  if(!preset){panel.append(element('p','请补充用户任务和目标设备，再选择视觉方向。'));return panel}
  const [,style,layout,controls,motion,href]=preset
  const still=/不要.*(?:动画|动效)|不加动效|无动画|静态稿/.test(text)
  panel.append(element('strong','场景建议 · '+style),element('p',layout+'　/　'+controls),
    element('p',still?'直接呈现静态终态':motion))
  const link=element('a','查看对应演练 ↗')
  link.href=still&&href==='#sequence'?'#style':href
  panel.append(link)
  return panel
}
function createCollection(){
  const key='moka.guide.cases.v1'
  let group='全部',saved=[],recent=[],tags={},memory=false
  const valid=list=>Array.isArray(list)?[...new Set(list.filter(h=>cases.some(c=>c.href===h)))]:[]
  try{
    const data=JSON.parse(localStorage.getItem(key)||'{}')
    saved=valid(data.saved)
    recent=valid(data.recent)
    for(const {href} of cases)if(typeof data.tags?.[href]==='string')tags[href]=data.tags[href].slice(0,60)
  }catch{memory=true}
  function store(){
    try{localStorage.setItem(key,JSON.stringify({saved,recent,tags}))}catch{memory=true}
    if(memory)$('caseInfo').textContent='仅在本页保留，关闭前请导出收藏。'
  }
  function show(next=group){
    group=next
    const term=$('findCase').value.trim().toLowerCase()
    const scope=$('collectionScope').selectedIndex
    const rows=cases.filter(c=>(group==='全部'||c.group===group)&&
      (!scope||(scope===1?saved:recent).includes(c.href))&&
      [c.title,c.group,c.use,tags[c.href]||''].join(' ').toLowerCase().includes(term))
    if(scope===2)rows.sort((a,b)=>recent.indexOf(a.href)-recent.indexOf(b.href))
    $('caseInfo').textContent=rows.length+' 个匹配 · 收藏 '+saved.length+' 个'+(memory?' · 仅本页保留':' · 记录保存在本机')
    $('package').disabled=!saved.length
    $('cards').replaceChildren()
    for(const c of rows){
      const item=card(c),pin=element('button',saved.includes(c.href)?'已收藏':'收藏')
      pin.setAttribute('aria-pressed',String(saved.includes(c.href)))
      pin.onclick=()=>{
        if(saved.includes(c.href))saved=saved.filter(h=>h!==c.href)
        else saved.push(c.href)
        store()
        const index=rows.indexOf(c)
        show()
        const buttons=$('cards').querySelectorAll('button')
        ;(buttons[Math.min(index,buttons.length-1)]||$('findCase')).focus()
      }
      const tag=element('input','')
      tag.placeholder='自定义标签'
      tag.maxLength=60
      tag.setAttribute('aria-label',c.title+' 标签')
      tag.value=tags[c.href]||''
      tag.oninput=()=>{tags[c.href]=tag.value;store()}
      item.querySelector('a').addEventListener('click',()=>{
        recent=[c.href,...recent.filter(h=>h!==c.href)]
        store()
      })
      item.append(tag,pin)
      $('cards').append(item)
    }
  }
  $('findCase').oninput=$('collectionScope').onchange=()=>show()
  $('forgetRecent').onclick=()=>{recent=[];store();show()}
  $('package').onclick=()=>{
    const data={project:$('projectTitle').value.trim()||'未命名项目',base:'design-system/guide/',
      resources:cases.filter(c=>saved.includes(c.href)).map(({title,group,href,use,test})=>({title,group,href,use,test,tags:tags[href]||''}))}
    const a=element('a','')
    a.download='moka-project.json'
    a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
  return show
}
