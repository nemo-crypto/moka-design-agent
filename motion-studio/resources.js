function resourceIndex(gallery){
 const rows=gallery.map(([id,title,group])=>({id,title,group,kind:'可编辑动效',tech:'Canvas'}))
 const labs=[
  ['金额滚动','通知与撤销','排名重排','同步与失败重试','金额过渡对比','Toast 通知堆叠','Loading 光轨','文字弹跳与扫光','K 线游标与缩放','刮奖揭晓','立体金币抛落','粒子奖励','盘口深度与取价','止盈止损拖线','滑点与报价刷新','骨架屏渐进加载','提交按钮状态','文字解码与翻牌','幸运转盘减速','奖励飞入余额','流光边框','液态进度','磁吸按钮','全息会员卡','全屏粒子星云','指针彗星拖尾','滚动视差山景','品牌标志演绎'],
  ['首屏光晕与产品轮播','拖动改版对比','订阅周期与报价','分步注册与推荐','加购飞入与免运费','新手任务引导','邀请解锁与领取','看板跨列拖放','产品热点导览','优惠券翻面','签到里程碑']
 ]
 const labTags=[
  '交易与资产','结果与异常','图表与数据','加载与等待',
  '交易与资产','结果与异常','加载与等待','视觉特效',
  '图表与数据','增长与转化','视觉特效','视觉特效',
  '交易与资产','交易与资产','交易与资产','加载与等待',
  '表单与操作','视觉特效','增长与转化','增长与转化',
  '视觉特效','加载与等待','表单与操作','品牌与展示','视觉特效','视觉特效','导航与转场','品牌与展示'
 ]
 const samples=labs.flatMap((titles,i)=>titles.map((title,part)=>({
  title,part,tag:i?'增长与转化':labTags[part],kind:i?'Web 增长':'交互实验',group:i?'增长场景':'交互反馈',tech:'JS',
  page:i?'growth':'interactions',id:(i?'growth':'lab')+part
 })))
 const projects=window.MokaGrowthSources.map(([id,group,tech,title,license])=>{
  const lib=window.MokaLive?.names[exampleIds[id]]
  const engine=lib?(lib==='Radix UI'?'底层组件 · ':'原库 · ')+lib:'原生示例'
  return {id,group,tech,title,license,engine,kind:'开源案例'}
 })
 // 资源只有一条记录，可同时适用于多个场景。先交错排列，筛选后沿用相同顺序。
 const studies=MokaStudies.rows
 const entries=[]
 for(let i=0;i<Math.max(rows.length,projects.length,samples.length,studies.length);i++){
  for(const source of [rows,projects,samples,studies])if(source[i])entries.push(source[i])
 }
 const scenarios=[
  ['加载与等待','加载节奏|炫彩加载|文案加载|文件传输',/Loading|加载|骨架|进度条|等待|同步|上传|下载|重试|处理中/],
  ['结果与异常','状态反馈|异常恢复|通知叠放|转化与反馈',/成功|失败|到账|撤销|通知|异常|确认|Toast|反馈/],
  ['导航与转场','导航切换|转场与手势|引导与导航|滚动与转场',/引导|导览|导航|跳转|过渡|切换|滚动进入/],
  ['表单与操作','表单交互|表单与选择|基础交互|拖拽与手势|列表编辑|Web 面板',/注册|输入|选择|提交|拖动|拖拽|重排|拖放|排序|选择器|搜索/],
  ['登录与安全','安全验证',/登录|注册|验证|安全|密码|认证|通行密钥/],
  ['交易与资产','交易所提币|DEX 限价单|DeFi 赎回|多签钱包|NFT 藏品|DAO 治理|Launchpad|DApp 授权|区块浏览器|盘口与撮合|跨链桥|流动性 LP|质押 Staking|理财 Earn|法币 P2P|跟单交易|交易机器人|RWA 资产|合约交易|行情与图表|链上交易|资产管理|交易所 CEX|DEX 兑换|DeFi 协议|Web3 钱包|链上交互|交易反馈|资产反馈',/盘口|止盈|K 线|余额|账户总额|支付|充值|提现|转账|订单|报价|钱包|到账|金额/],
  ['增长与转化','互动抽奖|空投任务|营销增长|增长庆祝|成就徽章|营销卡片|日程与留存|增长指标',/转盘|刮奖|金币|邀请|签到|加购|订阅|会员|优惠|奖励|庆祝|购物车|留存|转化|注册/],
  ['图表与数据','AI 助手|区块浏览器|盘口与撮合|行情与图表|数据看板|数据可视化|地图轨迹|地图与空间|节点编排|增长指标|金额与计数',/K 线|盘口|金额|排名|排行|数字|计数|看板|图表|走势/],
  ['品牌与展示','品牌与活动|官网展示|作品展廊|轮播与展示|文字编排|文字与数字|媒体与演示|媒体波形',/品牌|轮播|产品展示|首屏|改版|画廊|演示/],
  ['视觉特效','基础动效|CSS 动效|矢量与插画|三维与粒子|几何光轨',/扫光|文字解码|光晕|粒子|变形|弹簧|轨道|波形|旋转/],
  ['悬停与指针','悬停卡片|悬停控件|光标轨迹|悬停字效|互动背景|指针与触控',/悬停|磁吸|指针|鼠标/],
  ['开发与调试','开发与调试',/调试|性能检测|自动化测试/]
 ].map(([name,groups,pattern])=>({name,groups:groups.split('|'),pattern}))
 const scene=$('scenario'),usage=$('collection'),mode=$('modeFilter'),search=$('findScene')
 const params=new URLSearchParams(location.search)
 const legacy={journey:'轮播、空间与滚动',visual:'视觉实验',hover:'悬停与指针',bits:'交互研究',new:'本次新增',projects:'开源案例',lab:'交互实验',growth:'Web 增长'}
 const shelf=params.get('shelf')||document.documentElement.dataset.shelf
 let scope=Object.hasOwn(legacy,shelf)?legacy[shelf]:''
 for(const row of entries){
  row.tags=scenarios.filter(s=>s.name===row.tag||s.groups.includes(row.group)||s.pattern.test(row.title)).map(s=>s.name)
  row.editable=row.kind==='可编辑动效'
  row.flow=web3Pattern.test(row.id)
  row.keywords=[row.journey!==undefined?["画廊 carousel","立体 3D","滚动 scroll"][row.journey]:"",row.tags.includes('悬停与指针')?'hover 鼠标 悬停':'',row.source?'React Bits ReactBits '+row.category+' '+row.slug.replaceAll('-',' '):'',row.title,row.group,row.id,row.kind,row.tech,row.license,row.engine,...row.tags].filter(Boolean).join(' ').toLowerCase()
 }
 for(const {name} of scenarios)scene.add(new Option(name,name))
 if(shelf==='editable')mode.value='edit'
 if(shelf==='web3')mode.value='flow'
 const selected=()=>Array.from(scene.selectedOptions,o=>o.value)
 function inScope(row){
  if(scope==='轮播、空间与滚动')return row.journey!==undefined
  if(scope==='视觉实验')return row.page==='interactions'&&row.part>=20&&row.part<=27
  if(scope==='悬停与指针')return row.tags.includes(scope)
  if(scope==='本次新增')return seamlessScene(row.id)||row.flow
  return !scope||row.kind===scope
 }
 function usable(row){
  if(mode.value==='edit')return row.editable
  if(mode.value==='interact')return !row.editable||row.flow
  if(mode.value==='flow')return row.flow
  return true
 }
 let candidates=[]
 function syncGroups(preferred=usage.value){
  const tags=selected()
  candidates=entries.filter(r=>inScope(r)&&usable(r)&&(!tags.length||tags.some(t=>r.tags.includes(t))))
  const counts=new Map()
  for(const row of candidates)counts.set(row.group,(counts.get(row.group)||0)+1)
  const choices=[...counts.keys()].sort((a,b)=>a.localeCompare(b,'zh-CN'))
  usage.replaceChildren(new Option('全部用途',''),...choices.map(x=>new Option(x+' · '+counts.get(x),x)))
  usage.value=choices.includes(preferred)?preferred:''
  usage.disabled=choices.length<2&&!usage.value
 }
 function chips(){
  const area=$('conditions')
  area.replaceChildren()
  function chip(text,remove){
   const n=el('button',text+' ×')
   n.setAttribute('aria-label','移除筛选 '+text)
   n.onclick=()=>{
    remove()
    ;(area.firstChild||search).focus({preventScroll:true})
   }
   area.append(n)
  }
  if(scope)chip(scope,()=>{scope='';refresh()})
  for(const tag of selected())chip(tag,()=>{
   for(const o of scene.options)if(o.value===tag)o.selected=false
   scene.dispatchEvent(new Event('change'))
  })
  if(usage.value)chip(usage.value,()=>{usage.value='';refresh()})
  if(mode.value)chip(mode.selectedOptions[0].label,()=>{mode.value='';refresh()})
 }
 function refresh(){
  syncGroups()
  chips()
  changePage(0)
 }
 function clear(){
  scope='';search.value='';scene.selectedIndex=-1;usage.value='';mode.value=''
  refresh()
 }
 scene.onchange=mode.onchange=refresh
 usage.onchange=()=>{chips();changePage(0)}
 $('clearLibrary').onclick=clear
 syncGroups(params.get('group'))
 chips()
 function filter(){
  const terms=search.value.trim().toLowerCase().split(/\s+/).filter(Boolean)
  return candidates.filter(r=>(!usage.value||r.group===usage.value)&&terms.every(t=>r.keywords.includes(t)))
 }
 function sceneFrame(row){
   const query='?part='+row.part+(s.theme==='light'?'&light':'')+(reducedPreview()?'&reduce':'')
   const frame=el('iframe');frame.title=row.title;frame.loading='lazy'
   if(row.id==='lab24')frame.allowFullscreen=true
   if(window.MokaPages)frame.srcdoc=window.MokaPages[row.page].replace('<body>','<body><script>window.MokaSection="'+query+'"<\/script>')
   else frame.src=row.page+'.html'+query
   frame.onload=()=>syncSceneTheme(frame)
   return frame
 }
 function mountDemo(demo,row){
  if(row.source)MokaStudies.mount(demo,row,reducedPreview())
  else mountExample(demo,row.id,reducedPreview())
 }
 function open(row){
  stopPreview()
  dialog(row.title,row.source?row.group+' · 本地独立实现':row.page?'本地模拟 · 关闭后返回原位置':row.id+'  /  '+row.tech+'  ·  '+row.engine)
  const modal=document.querySelector('dialog')
  modal.classList.add('experience')
  modal.addEventListener('close',()=>{modal.classList.remove('experience');$('body').replaceChildren()},{once:true})
  const demo=el('div');$('body').append(demo)
  function run(){
   demo.replaceChildren()
   if(!row.page){mountDemo(demo,row);return}
   demo.append(sceneFrame(row))
  }
  run()
  const bar=el('div');bar.className='row'
  const again=el('button','重置示例');again.onclick=run;bar.append(again)
  if(!row.page){
   const a=el('a',row.source?'灵感参考 ↗':'源项目 ↗');a.href=row.source||'https://github.com/'+row.id;a.target='_blank';a.rel='noopener noreferrer';bar.append(a)
  }
  $('body').append(bar)
 }
 function card(row){
  const f=el('article'),demo=el('div'),button=el('button','演示')
  button.className='present';button.setAttribute('aria-label','演示 · '+row.title)
  f.className='example';f.dataset.demo=row.id;button.onclick=()=>open(row)
  if(row.page){
   f.classList.add('live-scene')
   const frame=sceneFrame(row)
   demo.append(frame)
   if(demo.showPopover){
    const exit=el('button','收起预览')
    exit.onclick=()=>demo.hidePopover()
    demo.append(exit)
    button.onclick=()=>{
     demo.popover='auto'
     demo.showPopover()
     exit.focus()
    }
    demo.addEventListener('toggle',e=>{
     if(e.newState==='closed'){
      demo.removeAttribute('popover')
      button.focus({preventScroll:true})
     }
    })
   }
  }else mountDemo(demo,row)
  const foot=el('div')
  const label=el('small',row.source?row.group:row.page?row.kind:row.id)
  label.title=row.id
  if(row.engine)label.prepend(el('span',row.engine))
  foot.append(label,button)
  f.append(demo,el('h3',row.title),foot)
  $('stage').append(f)
 }
 const route=new URLSearchParams(location.search).get('demo')
 const requested=[...projects,...samples,...studies].find(p=>p.id===route)
 if(requested)queueMicrotask(()=>{view='library';clear();search.value=route;changePage(0);open(requested)})
 return {filter,clear,card}
}
