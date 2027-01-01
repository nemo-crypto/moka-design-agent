'use strict'
const sectors=[
  ['合约交易','wave','逐仓 · ETH 永续','−128.40 USDC','未实现盈亏 · 非结算值','查看仓位','区分标记价、成交价与未实现盈亏。负号与标签同时保留，危险动作独立确认。'],
  ['DEX 兑换','grove','预期收到','0.0400 ETH','报价已过期 · 暂停兑换','重新报价','并列核对费用和最少收到。报价变化后重新确认，不复用过期授权。'],
  ['DeFi 借贷','ink','模拟健康因子','1.42 → 1.18','操作后下降 · 风险增加','核对风险','比较操作前后风险，数据缺失时停用依赖该数据的确认按钮。'],
  ['钱包授权','wave','授权上限','80 USDC','仅限示例站点','核对授权','优先显示站点、网络、额度、授权对象。签名和交易完成分别反馈。'],
  ['跨链转账','grove','跨链记录 M-018','目标链待确认','源链已确认 · 请勿重复发送','查询原记录','明确源链和目标链状态，保留原记录查询路径。'],
  ['现货委托','ink','限价买入 · BTC','已成交 0.03 BTC','剩余 0.02 BTC 仍在挂单','核对剩余委托','区分成交量、委托总量和挂单余量，撤单只作用于剩余部分。'],
  ['提币确认','wave','预计到账','98 USDC','网络为 Arbitrum · 请核对收款端','核对网络','并列展示扣款和费用，到账金额与网络名称紧邻确认入口。'],
  ['质押赎回','grove','本次可领取','0 ETH','2 ETH 解锁中 · 预计还需 3 天','查看解锁进度','区分已申请和可领取数量，等待期间保留进度查询入口。'],
  ['钱包签名','ink','登录请求','app.example','签名仅用于登录 · 未发起转账','查看签名内容','优先展示请求来源与用途，再核对账户和网络，签名内容可展开。'],
  ['金融交易','grove','可用余额','12,840.50 USDC','报价已过期','刷新报价','先核对单位与报价时效。旧价不可提交，刷新后再确认。'],
  ['电商零售','ink','订单合计','¥ 369.00','已含运费 ¥ 12.00','核对订单','费用与合计就近展示，避免用户在末步才发现额外支出。'],
  ['企业后台','wave','待审核','18 条','3 条即将超时','先看临期','减少装饰干扰，把异常和处理入口放在同一阅读路径。'],
  ['内容阅读','ink','阅读进度','第 6 章','上次读到 42%','继续阅读','降低辅助信息权重，让章节标题和恢复位置可连续阅读。'],
  ['出行服务','grove','前往中央站','08:45','站台调整至 6 号','查看路线','突出时间与站台变化，避免关键改动只靠颜色传达。'],
  ['AI 助手','grove','待核对的回答','引用 3 处','1 个来源不可访问 · 结论待核实','查看引用','把无法核实的来源与具体结论放在一起，保留原始引用入口。'],
  ['SaaS 权限','ink','本次权限变更','新增 2 位管理员','影响 12 个项目 · 尚未生效','核对权限','把成员、角色和影响范围放在保存前，允许返回修正。'],
  ['基金净值','grove','单位净值','1.0246 元','截至 6 月 18 日 · 非实时价格','查看净值记录','净值与估值日期相邻，日涨跌使用符号和文字，明确历史数据。'],
  ['Web3 多签','wave','提案 M-028','已签 2 / 3','尚缺 1 份签名 · 未执行','查看提案','签名进度与链上执行分开，执行前展示网络和接收对象。'],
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
    '现货委托':['委托 0.05 BTC','成交 60%'],
    '提币确认':['扣款 100 USDC','手续费 2 USDC'],
    '质押赎回':['已申请 2 ETH','解锁中'],
    '钱包签名':['账户 …72A1','以太坊'],
    '金融交易':['09:00','12:00','15:00'],
    '电商零售':['商品 ¥ 357','运费 ¥ 12'],
    '企业后台':['临期 3','常规 15'],
    '内容阅读':['上次阅读','12 分钟前'],
    '出行服务':['东门','大桥','中央站'],
    'AI 助手':['2 个可访问','1 个待核实'],
    'SaaS 权限':['设计组 1 人','研发组 1 人'],
    '基金净值':['日上涨 +0.12%','人民币'],
    'Web3 多签':['以太坊','接收方 …E221'],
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
const pitfalls={
  '合约交易':'标记价与开仓价同样突出，亏损方向和未结算状态难以扫读。',
  'DEX 兑换':'预计到账和最少收到挤在一起，过期提示落在操作之后。',
  'DeFi 借贷':'当前值与预计值争抢注意力，风险变化被操作按钮抢先呈现。',
  '钱包授权':'站点、网络与合约被拆成装饰标签，额度与授权对象难以对应。',
  '跨链转账':'源链成功比目标链待确认更醒目，容易误判为整笔完成。',
  '现货委托':'成交进度与剩余挂单分离，容易把部分成交当成全部完成。',
  '提币确认':'扣款、费用与到账金额同样醒目，网络核对提示落在操作之后。',
  '质押赎回':'申请数量比可领取数量更抢眼，解锁时间需要回头寻找。',
  '钱包签名':'账户和网络标签挤占来源信息，签名用途出现在操作之后。',
  '金融交易':'趋势图和余额同样醒目，报价过期信息排在操作之后。',
  '电商零售':'运费与商品金额使用同等强调，难以快速确认总价是否含运费。',
  '企业后台':'所有数量都加边框，临期任务淹没在常规记录中。',
  '内容阅读':'章节、阅读进度和时长争抢视线，恢复位置不突出。',
  '出行服务':'时间与站台缺少主次，站台变更被放到操作之后。',
  'AI 助手':'引用数量突出，来源不可访问的提示被挤到操作之后，容易误信结论。',
  'SaaS 权限':'角色、人数与影响项目分散，保存前难以判断授权范围。',
  '基金净值':'涨跌与净值同等强调，估值日期远离数值，容易误认为是实时价格。',
  'Web3 多签':'签名进度遮住执行状态，容易把部分签名误读成转账完成。',
  '会员增长':'积分与签到条件分离，用户可能把预期奖励理解为已到账。'
}
let selectedReference
choices('sectors',sectors,([name,style,title,value,context,action,reason])=>{
  $('comparison').replaceChildren()
  for(const bad of [true,false]){
    const group=element('div','')
    const panel=element('article','')
    panel.className=bad?'noisy':'clear'
    panel.append(element('small',title),element('strong',value),detail(name,bad),element('p',context),element('span',action))
    group.append(element('h2',bad?'反例 · 主次混杂':'改进 · 先读再操作'),panel)
    group.append(element('p',bad?pitfalls[name]:reason))
    $('comparison').append(group)
  }
  selectedReference={name,reason}
  $('rationale').textContent=name+' · 对照任务 · 先找到「'+title+'」，再判断何时可以「'+action+'」。'
  // 仅在样例区域应用项目已有风格变量。
  $('comparison').dataset.style=style
})
const visualAxes=[
  ['首读层级','主操作掩盖关键信息','主任务可见，仍有同权干扰','第一眼能定位对象、状态和主操作'],
  ['分组对齐','标签和数值关系不清','局部分组或基线不齐','相关信息相邻，跨行对齐清楚'],
  ['装饰干扰','装饰遮挡内容或误导点击','重点可辨，仍有冗余修饰','装饰服务于内容，状态易辨认'],
  ['品牌一致性','与品牌规范或语义色冲突','少量控件偏离既有规范','主题、字体和控件沿用同一规范']
]
const axisInputs=visualAxes.map(([name,...levels],index)=>{
  const row=element('fieldset','')
  row.append(element('legend',name))
  levels.forEach((label,i)=>{
    const choice=element('label','')
    const radio=element('input','')
    radio.type='radio'
    radio.name='visual-axis-'+index
    radio.value=String(i)
    choice.append(radio,element('span',i+' · '+label))
    row.append(choice)
  })
  $('visualAxes').append(row)
  return row
})
function visualSnapshot(){
  return axisInputs.map((row,i)=>{
    const selected=row.querySelector(':checked')
    return {name:visualAxes[i][0],level:selected?Number(selected.value):null}
  })
}
function showVisualScore(){
  const values=axisInputs.map(row=>row.querySelector(':checked')?.value)
  const pending=values.filter(value=>value===undefined).length
  const total=values.reduce((sum,value)=>sum+Number(value??0),0)
  $('visualResult').textContent=pending?'还需观察 '+pending+' 项':'参考均分 '+(total/values.length).toFixed(2)+' / 2　·　'+(values.includes('0')?'优先复核零分项':'请记录实际依据')
}
function clearAxes(){
  for(const radio of $('visualAxes').querySelectorAll(':checked'))radio.checked=false
  showVisualScore()
}
$('visualAxes').onchange=showVisualScore
$('resetAxes').onclick=clearAxes
showVisualScore()
$('rateStyle').onclick=()=>{
  const {name,reason}=selectedReference
  const context=$('caseContext')
  if(context.dataset.sector!==name)clearAxes()
  context.dataset.sector=name
  context.hidden=false
  context.textContent='合成对照 · '+name+'　'+pitfalls[name]+' '+reason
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
  $('pageAdvice').replaceChildren()
  try{
    const items=inspect(data,$('minimum').valueAsNumber)
    pageReview.render(data,$('pageAdvice'))
    $('findingCount').textContent=items.length?'待核实 '+items.length+' 项':'基础画板检查未发现异常，仍需核对视觉建议与实机'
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
function componentSample(bad){
  const button={role:'button',component:'Button',variant:'primary-md',state:'default',
    origin:bad?'custom':'library',x:24,width:272,height:48,fontSize:16,radius:12,color:'#fff',background:'#184c38'}
  return {width:320,height:300,nodes:[
    {...button,id:'confirm',implementation:bad?'LocalConfirm':'SharedButton',y:24},
    {...button,id:'continue',implementation:bad?'LocalContinue':'SharedButton',y:96,radius:bad?6:12,background:bad?'#a8b8ac':'#184c38'},
    {id:'hint',role:'text',x:24,y:164,width:272,height:bad?20:44,contentHeight:44,fontSize:14,color:'#333',background:'#fff'}
  ]}
}
$('reuseBad').onclick=()=>load(componentSample(true))
$('reuseGood').onclick=()=>load(componentSample(false))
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
