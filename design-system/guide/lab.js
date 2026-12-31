'use strict'
const sectors=[
  ['合约交易','wave','逐仓 · ETH 永续','−128.40 USDC','未实现盈亏 · 非结算值','查看仓位','区分标记价、成交价与未实现盈亏。负号与标签同时保留，危险动作独立确认。'],
  ['DEX 兑换','grove','预期收到','0.0400 ETH','报价已过期 · 暂停兑换','重新报价','并列核对费用和最少收到。报价变化后重新确认，不复用过期授权。'],
  ['DeFi 借贷','ink','模拟健康因子','1.42 → 1.18','操作后下降 · 风险增加','核对风险','比较操作前后风险，数据缺失时停用依赖该数据的确认按钮。'],
  ['钱包授权','wave','授权上限','80 USDC','仅限示例站点','核对授权','优先显示站点、网络、额度、授权对象。签名和交易完成分别反馈。'],
  ['跨链转账','grove','跨链记录 M-018','目标链待确认','源链已确认 · 请勿重复发送','查询原记录','明确源链和目标链状态，保留原记录查询路径。'],
  ['金融交易','grove','可用余额','12,840.50 USDC','报价已过期','刷新报价','先核对单位与报价时效。旧价不可提交，刷新后再确认。'],
  ['电商零售','ink','订单合计','¥ 369.00','已含运费 ¥ 12.00','核对订单','费用与合计就近展示，避免用户在末步才发现额外支出。'],
  ['企业后台','wave','待审核','18 条','3 条即将超时','先看临期','减少装饰干扰，把异常和处理入口放在同一阅读路径。'],
  ['内容阅读','ink','阅读进度','第 6 章','上次读到 42%','继续阅读','降低辅助信息权重，让章节标题和恢复位置可连续阅读。'],
  ['出行服务','grove','前往中央站','08:45','站台调整至 6 号','查看路线','突出时间与站台变化，避免关键改动只靠颜色传达。'],
  ['会员增长','wave','月度奖励','800 积分','还差 1 次签到','去签到','权益和达标条件同时可见，达标前不展示已领取状态。']
]
function choices(id,rows,render){
  const host=$(id)
  for(const row of rows){
    const button=element('button',row[0])
    button.onclick=()=>{
      for(const b of host.children)b.setAttribute('aria-pressed',String(button===b))
      render(row)
    }
    host.append(button)
  }
  host.firstChild.click()
}
// 每一对使用相同素材和数值，仅改变组织方式。
function detail(name,bad){
  const group=element('div','')
  group.className='industry'
  const labels={
    '合约交易':['标记价 2,460','开仓价 2,500'],
    'DEX 兑换':['支付 100 USDC','最少 0.0398 ETH'],
    'DeFi 借贷':['当前 1.42','预计 1.18'],
    '钱包授权':['app.example','以太坊','合约 …A82C'],
    '跨链转账':['源链 ✓','中继 ✓','目标链 …'],
    '金融交易':['09:00','12:00','15:00'],
    '电商零售':['商品 ¥ 357','运费 ¥ 12'],
    '企业后台':['临期 3','常规 15'],
    '内容阅读':['上次阅读','12 分钟前'],
    '出行服务':['东门','大桥','中央站'],
    '会员增长':['已签到 6 天','目标 7 天']
  }[name]
  if(name==='金融交易'){
    const path=document.createElementNS('http://www.w3.org/2000/svg','svg')
    path.setAttribute('viewBox','0 0 300 44')
    path.setAttribute('aria-label','模拟历史走势，先跌后升')
    path.setAttribute('role','img')
    const curve=document.createElementNS(path.namespaceURI,'polyline')
    curve.setAttribute('points','0,14 25,18 50,12 75,30 100,36 125,21 150,28 175,10 200,20 225,15 250,26 275,13 300,4')
    curve.setAttribute('stroke','currentColor')
    curve.setAttribute('stroke-width','2.5')
    curve.setAttribute('fill','none')
    path.append(curve)
    group.append(path)
  }
  if(name==='企业后台'||name==='内容阅读'){
    const gauge=element('progress','')
    gauge.max=100
    gauge.value=name==='企业后台'?100*3/18:42
    gauge.setAttribute('aria-label',name==='企业后台'?'临期占比':'阅读进度')
    group.append(gauge)
  }
  if(name==='会员增长'){
    const days=element('div','')
    days.className='days'
    for(let i=1;i<=7;i++)days.append(element('i',String(i)))
    group.append(days)
  }
  const strip=element('div','')
  strip.className=bad?'crowded':['出行服务','跨链转账'].includes(name)?'stations':['电商零售','钱包授权','DEX 兑换','合约交易','DeFi 借贷'].includes(name)?'prices':'bar'
  for(const label of labels)strip.append(element('div',label))
  group.append(strip)
  return group
}
choices('sectors',sectors,([name,style,title,value,context,action,reason])=>{
  $('comparison').replaceChildren()
  for(const bad of [true,false]){
    const group=element('div','')
    const panel=element('article','')
    panel.className=bad?'noisy':'clear'
    panel.append(element('small',title),element('strong',value),detail(name,bad),element('p',context),element('span',action))
    group.append(element('h2',bad?'反例 · 主次混杂':'改进 · 先读再操作'),panel)
    $('comparison').append(group)
  }
  $('rationale').textContent=name+' · '+reason
  // 仅在样例区域应用项目已有风格变量。
  $('comparison').dataset.style=style
})
$('rateStyle').onclick=()=>{
  $('aesthetic').checked=true
  summary()
}

const poses=[
  ['Duo 外屏',466,678,'single','紧凑宽度，检查键盘出现后输入和提交是否可达。'],
  ['外屏横向',678,466,'wide','低高度，检查横屏和桌面支撑时的操作空间。'],
  ['Duo 内屏',890,626,'wide','连续内屏，可增加详情列，不预设实体中缝。'],
  ['内屏竖向',626,890,'single','旋转后保持已选对象、输入和操作阶段。'],
  ['窄外屏',320,760,'single','压缩到单列，保留单位、提示与主操作。'],
  ['双屏书本',740,800,'book','中间 20 个逻辑单位为模拟遮挡，两侧各 360。'],
  ['桌面半折',800,740,'table','演示上下各 360，中间 20 为自定义避让带，并非所有半折都有遮挡。'],
  ['分屏窗口',420,626,'single','按当前窗口重排，检查返回路径和滚动位置。']
]
let current,phase=0,scale=1
const viewport=$('window')
function resizePose(){
  const [,w,h]=current
  scale=Math.min(1,$('stage').clientWidth/w)
  viewport.style.transform='scale('+scale+')'
  $('stage').style.height=h*scale+'px'
}
function showPose(row){
  current=row
  const [,w,h,layout,note]=row
  viewport.style.width=w+'px'
  viewport.style.height=h+'px'
  viewport.className=layout
  const split=layout==='book'||layout==='table'
  $('fault').disabled=!split
  if(!split)$('fault').checked=false
  viewport.classList.toggle('fault',$('fault').checked)
  $('geometry').textContent=w+' × '+h+' · 模拟窗口'
  $('poseNote').textContent=note
  resizePose()
}
choices('poses',poses,showPose)
new ResizeObserver(resizePose).observe($('stage'))
$('fault').onchange=()=>showPose(current)
function refresh(){
  const m=/^(\d{1,3})(?:\.(\d{1,2}))?$/.exec($('draft').value.trim())
  const cents=m?Number(m[1])*100+Number((m[2]||'').padEnd(2,'0')):0
  $('estimate').textContent=cents?'0.'+String(cents*400).padStart(8,'0')+' ETH':'—'
  $('draft').readOnly=phase>0
  $('advance').disabled=!cents||phase===3
  $('step').textContent=['预计收到','请确认数量','请求 M-018','请求 M-018'][phase]
  $('notice').textContent=cents?['可切换窗口试排','切换姿态不提交','结果未知，仅查询原单','模拟到账已确认'][phase]:'请输入正数，最多三位整数和两位小数。'
  $('advance').textContent=['核对报价','模拟提交','查询原记录','已完成'][phase]
}
$('draft').oninput=refresh
$('advance').onclick=()=>{if(phase<3)phase++;refresh()}
$('again').onclick=()=>{phase=0;$('draft').value='25';refresh()}
refresh()
function measurePose(){
  const [,width,height,layout]=current
  const base=viewport.getBoundingClientRect()
  function bounds(el){
    const b=el.getBoundingClientRect()
    return {x:Math.round((b.x-base.x)/scale),y:Math.round((b.y-base.y)/scale),width:Math.round(b.width/scale),height:Math.round(b.height/scale)}
  }
  const nodes=['draft','estimate','notice','advance','again'].map(id=>{
    const el=$(id)
    return {id,role:el.matches('button,input')?el.localName:'text',...bounds(el)}
  })
  return {width,height,nodes,hinge:['book','table'].includes(layout)?bounds($('gap')):null}
}
function sample(bad){
  return {width:740,height:800,hinge:{x:360,y:0,width:20,height:800},nodes:[
    {id:'金额',role:'text',x:bad?292:44,y:120,width:188,height:48},
    {id:'提交',role:'button',x:bad?620:420,y:410,width:184,height:bad?30:48}
  ]}
}
let data,revision=0
function report(next){
  data=next
  $('findings').replaceChildren()
  try{
    const items=inspect(data,$('minimum').valueAsNumber)
    $('findingCount').textContent=items.length?'待核实 '+items.length+' 项':'已检查规则未发现异常，仍需核对实机与内容'
    for(const f of items.slice(0,100)){
      const row=element('article','')
      row.append(element('strong',f.id+' · '+f.issue),element('p',f.fix))
      $('findings').append(row)
    }
    if(items.length>100)$('findings').append(element('p','仅列出前 100 项，请分画板检查。'))
  }catch(error){$('findingCount').textContent='未完成检查 · '+error.message}
  $('sampleFile').disabled=!data
}
function load(next){
  revision++
  $('source').value=''
  report(next)
}
$('inspectPose').onclick=()=>load(measurePose())
$('bad').onclick=()=>load(sample(true))
$('good').onclick=()=>load(sample(false))
$('minimum').oninput=()=>report(data)
$('source').onchange=async()=>{
  const file=$('source').files[0],request=++revision
  if(!file)return
  try{
    if(file.size>2000000)throw Error('文件超过 2 MB，请按画板拆分。')
    const raw=await file.text()
    if(request===revision)report(JSON.parse(raw))
  }catch(error){
    if(request!==revision)return
    report(null)
    $('findingCount').textContent=error instanceof SyntaxError?'无法解析 JSON，请核对文件。':error.message
  }
}
$('sampleFile').onclick=()=>{
  const a=element('a','')
  a.download='moka-layout.json'
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
load(sample(true))
