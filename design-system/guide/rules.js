'use strict'
// 浏览器与命令行共用规则。只将本地预设路径作为链接。
const cases = [
  ['数据','金额跨位滚动','金额|余额|数字|数值|计数','lab4','从当前显示值平滑接续，固定单位位置。','不要把过渡帧作为可用余额。','连续更新再切换减弱动效，核对最终值。'],
  ['反馈','多条 Toast','toast|轻提示|通知堆叠','lab5','同一任务更新原消息，不同任务按影响排序。','旧定时器可能关闭新提示。','连发三条后撤销其中一条，检查其余消息。'],
  ['反馈','分区骨架加载','骨架|首屏|局部加载|加载态','lab15','预留最终内容的高度，优先揭示已就绪区域。','刷新时清空已有数据会丢失阅读位置。','让一个区块失败，只重试该区块。'],
  ['反馈','提交与回执','提交|回执|结果未知|支付|重试','lab16','区分受理、已完成和结果未知。','进度条走完不能代表到账。','模拟超时，检查查询原记录的入口。'],
  ['数据','盘口深度取价','盘口|深度图|取价','lab12','价格和数量保持列对齐，所选价格稳定高亮。','刷新不应替换已确认的输入。','切档后重新取价，检查数量与价格。'],
  ['数据','K 线游标','行情|图表|k线|蜡烛图','lab8','游标同时显示时间和数值。','不能只靠悬停提供详情。','缩放后检查选中时间和触屏替代操作。'],
  ['交易','滑点与报价','滑点|报价|兑换|dex|swap','lab14','标记报价时效和最少收到，过期后重新确认。','旧报价不能直接用于新订单。','改变滑点再刷新，核对确认内容。'],
  ['交易','止盈止损拖线','止盈|止损|触发价','lab13','区分触发价和最终成交结果。','触线时不能直接提示成交。','移动触发线，再核对数值输入。'],
  ['增长','奖励飞入余额','奖励|积分|到账动画','lab19','确认到账后再强调资产变化。','重复回调不要重复累加。','重播并检查余额只增加一次。'],
  ['增长','转盘减速','转盘|抽奖','lab18','根据已确定的结果计算停止位置。','客户端动画不能决定奖品。','换目标奖格并核对指针落点。'],
  ['品牌','文字逐字揭示','文字|文案加载|字效','lab17','标题允许短暂揭示，正文保持可读。','不要让关键提示等待特效结束。','切换文案，再检查静态终帧。'],
  ['品牌','品牌标志演绎','品牌|logo|标志','lab27','保留识别轮廓，明确停留帧。','不要让启动流程等待片头。','比较描边和折叠，检查小尺寸辨识度。'],
  ['品牌','按钮磁吸反馈','磁吸|悬停|按钮动效','lab22','仅移动视觉层，点击命中区保持稳定。','触屏没有悬停。','用触摸和键盘完成同一动作。'],
  ['页面','价格提醒与草稿恢复','价格提醒|表单联动|草稿恢复|失败重试','alert.html','切换币种后重新校验精度和触发方向。','不要静默截断用户输入。','刷新恢复草稿，再模拟失败和重试。'],
  ['页面','行情与资产分布','专业交易终端|资产分布|深度图|盈亏分析','index.html#desk','统一估值时间、单位和数据范围。','不要把百分比当作资产数量。','检查明细合计与图表占比。'],
  ['页面','跨端组件状态','组件状态|跨端一致性|弱网恢复|旧回执|防重复提交|撤销操作','states.html','先按相同组件和变体比较状态，再验证恢复行为。','未采集的状态不能直接判定失败。','双击收藏、断网、查询原请求，再检查撤销失败和旧回执。'],
  ['页面','排版压力测试','排版压力|多语言|长译文|长文案|文案扩展|阿拉伯语|德语|rtl|极小余额|超大金额|金额精度|负数金额','stress.html','用完整金额和扩展文案检查窄屏布局。','不要截掉符号或单位。','选择卡片宽度，批量比较固定单行与弹性换行。'],
  ['页面','登录与验证','登录|验证码|注册|忘记密码','../../examples/login/index.html','提示与输入列对齐，优先定位首错。','长译文不能覆盖下一个字段。','在窄屏输入错误值，确认修正路径可达。'],
  ['页面','资产钱包','钱包|资产|转账','../../examples/wallet/index.html','先显示资产归属，再安排金额与操作。','未知余额不能显示成零。','切换主题和窗口宽度，观察信息层级。'],
  ['反馈','金额输入与校验','金额输入|小数|精度|表单校验','../index.html#components','在输入框下说明整数与小数位数限制。','避免错误提示和焦点框重叠。','输入 0 或三位小数，验证后修正并重置。'],
  ['页面','报价异常恢复','报价|交易|金额|弹窗|表单|过期','../../skills/moka-interaction-design/references/quote.html','失效时保留输入，显示新旧价格。','回执迟到时不要重复提交。','模拟过期、刷新、再确认和查询。']
].map(([group,title,pattern,target,use,avoid,test])=>{
  const motion = target.startsWith('lab')
  const href = motion ? '../../motion-studio/index.html?demo='+target : target
  return {group,title,pattern:new RegExp(pattern,'i'),href,use,avoid,test,motion}
})

const aesthetic = ['视觉与品牌','比较灰阶主次、对齐节奏、装饰用途与品牌一致性。记录具体偏差和可复查的前后变化。']
const dimensions = [
  ['主任务与层级','首屏能看出当前对象、主操作和关键限制吗？'],
  ['数据与内容','长译文、未知值、精度和单位是否准确？'],
  ['操作与恢复','重复提交、失败、晚到回执能否安全处理？'],
  ['适配与主题','所需宽度、主题、键盘和放大模式是否可用？'],
  ['可访问性','焦点、读屏、颜色以外的提示是否清晰？'],
  ['动效与性能','动画打断、减弱动态效果和静态终态是否可用？']
]

function assess(rows,includeStyle=false) {
  if(rows.length!==dimensions.length+Number(includeStyle))throw Error('评审维度不完整')
  let total=0, rated=0, pending=0, blockers=0
  for(const {state,note} of rows){
    if(state==='block')blockers++
    if(!note.trim()||!['0','1','2','na','block'].includes(state)){pending++;continue}
    if(state==='na')continue
    rated++
    if(state!=='block')total+=Number(state)
  }
  const score=pending||blockers||!rated?null:Math.round(total*100/(rated*2))
  return {score,pending,blockers,rated}
}

// 先识别交付目标，再根据业务词推荐案例。无匹配时不推测具体产物。
function classifyBrief(input){
  const clauses=input.toLowerCase().split(/[，,。；;！!\n]|但是|而是|改为|只需|(?=只改|仅调|只调)|(?:^|\s)but\s/i)
  const negative=/不要|不使用|不用|不想要|无需|不做|不加|不需要|别做|跳过|排除|避免使用|\b(?:without|skip|no)\s/i
  const positive=clauses.map(part=>part.split(negative)[0]).join(' ')
  const text=positive.replace(/\$moka-[\w-]+/g,'').replace(/\s+/g,'')
  const suppress=/静态稿|无动画|无动效/.test(text)||clauses.some(part=>negative.test(part)&&/动画|动效|animation|motion/.test(part.slice(part.search(negative))))
  const excluded=new Set(clauses.flatMap(part=>negative.test(part)
    ?part.slice(part.search(negative)).match(/\$moka-[\w-]+/g)||[]:[]))
  return {positive,text,suppress,excluded}
}
function route(input){
  const {positive,text,suppress,excluded}=classifyBrief(input)
  // 避免将“修复验证码”中的跨词字符当成复验请求。
  const intent=text.replaceAll('修复验证','验证')
  const audit=/验收|评审|走查|复验|回归|还原度|对比(?:两张|两版)?截图|截图对比|a\/b对比|找不同|检查/.test(intent.replace(/验收条件|验收标准/g,""))
  const full=/从零|跨页面|整套|全流程|完整产品|多页/.test(text)
  const motion=!suppress&&/lottie|rive动画|动画|动效|滚动效果|弹跳|转场|磁吸|翻牌|堆叠/.test(text)
  const fold=/折叠|半折|双屏|铰链|iphone(?:duo|dou)|foldable/.test(text)
  const localeStress=/排版压力|文案扩展|长文案换行|阿拉伯语排版|德语长文案|多语言压力|长译文溢出/.test(text)
  const amountStress=/超大金额|极小余额|负数金额/.test(text)
  const quick=!audit&&!full&&/只改|仅改|仅修改|仅调|只调|微调|局部/.test(text)
  const rules=[
    [audit&&/历史报告|复验|修复后|audit\.json/.test(intent),'design-retest','沿用历史问题和基准，核实修复结果'],
    [audit&&/https?:\/\/(?!([^/]+\.)?figma\.com\b)|页面url|线上页面/.test(text),'ui-audit','按实际页面采集证据并对照基准'],
    [audit&&/截图|双图|基准图|找不同/.test(text),'visual-regression','对齐图片条件后检查差异'],
    [full&&!audit,'design','按跨阶段任务拆分主路径与恢复分支'],
    [quick&&!motion&&/字号|行高|字重|小数位|金额精度/.test(text),'typography','按指定平台检查排版与精度'],
    [quick&&!motion&&/配色|颜色|色值/.test(text),'color-system','保留平台组件，复核当前主题配色'],
    [/验收报告|修改前后评分|a\/b对比/.test(text),'design-review','对齐前后范围，复核差异与证据，导出验收记录'],
    [!audit&&/超宽屏|多窗口|平板|大屏适配/.test(text),'responsive-design','验证多窗口切换、阅读宽度与断点重排'],
    [!audit&&/ios|android|安卓|触觉/.test(text)&&!fold,'mobile-design','比较原生系统行为和中断恢复'],
    [!audit&&/手势|鼠标|键盘导航/.test(text),'interaction-design','验证替代操作、取消与焦点恢复'],
    [/设计稿自动检查|设计稿静态检查|图层越界|跨缝检查|figma.*(?:巡检|图层命名)/.test(text),'design-lint','检查可见节点的布局、遮挡和命名，保留需人工核实的项目'],
    [audit&&/发布|交付清单|出稿质量/.test(text),'design-quality','核对交付范围、证据和阻断项'],
    [audit&&/动效|动画/.test(text),'motion-review','检查时间轴与实际反馈'],
    [fold&&audit,'design-review','按折叠前后状态、遮挡与输入连续性复核，模拟结果单列'],
    [/无障碍|读屏|屏幕阅读器|wcag|voiceover|talkback|a11y/.test(text),'accessibility','检查语义、焦点顺序和替代操作'],
    [/性能预算|首屏性能|掉帧|绘制耗时|加载性能|布局偏移/.test(text),'design-performance','记录设备、基线和实际测量结果'],
    [audit&&!localeStress&&!amountStress,'design-review','围绕核心任务评审设计'],
    [/用户访谈|可用性测试|用户研究|研究计划|用户调研/.test(text),'ux-research','明确研究问题、样本和证据限制'],
    [/竞品|竞对|竞争分析/.test(text),'competitor-analysis','在相同任务与设备下比较关键差异'],
    [/需求分析|产品分析|需求拆解|验收条件|验收标准|需求边界|prd/.test(text),'product-analysis','明确用户目标、边界与验收条件'],
    [/信息架构|导航结构|栏目层级|站点地图/.test(text),'information-architecture','梳理内容层级、入口和返回路径'],
    [/用户流程|流程图|用户路径|操作路径|任务流/.test(text),'user-flow','列出决策点、失败分支和恢复路径'],
    [/线框|低保真|wireframe/.test(text),'wireframe','先确认内容顺序和主要操作位置'],
    [/设计系统同步|同步设计系统|设计与代码同步|组件库同步|设计系统差异/.test(text),'design-system-sync','对照双端版本并标明冲突'],
    [/设计版本|版本管理|版本回滚|设计变更记录/.test(text),'design-version','保留基线、变更原因与回退点'],
    [/figma.*(?:组件库|变体|样式库|共享库)|发布figma库/.test(text),'figma-library','核对组件变体、属性和发布范围'],
    [/token治理|废弃变量|主题继承|设计令牌|设计变量|designtokens?|主题变量|语义变量/.test(text),'design-tokens','梳理基础值、语义别名和主题映射'],
    [/素材管理|资产归档|资源命名|切图导出|设计资产管理/.test(text),'asset-management','整理命名、格式、版权与来源'],
    [!motion&&/开发交接|交付标注|设计交付|交接文档/.test(text),'design-handoff','交付组件映射、状态和验收说明'],
    [/figma/.test(text)&&/转代码|实现代码|还原成|生成代码/.test(text),'figma-to-code','从设计节点映射到现有组件'],
    [/figma/.test(text)&&/出稿|画板|生成设计/.test(text),'figma-design','按指定目标生成设计画板'],
    [fold&&!motion,'responsive-design','按窗口与姿态重排，核对折叠前后的输入、焦点与请求'],
    [motion&&/交接|交付|zip|交付包/.test(text),'motion-handoff','列明时序、文件、触发条件和降级方案'],
    [motion&&/视频|mp4|webm|分镜/.test(text),'motion-video','核对分镜、帧率及导出尺寸'],
    [motion&&/三维|3d|立方体|空间旋转/.test(text),'motion-3d','安排镜头、透视和空间层次'],
    [motion&&/矢量|svg|lottie|路径描边/.test(text),'motion-vector','核对路径、视口和矢量格式兼容性'],
    [motion&&/滚动驱动|滚动视差|滚动叙事|视差|随滚动|滚动吸附/.test(text),'motion-scroll','绑定滚动进度并支持反向与减弱动态效果'],
    [motion&&/金额|余额|数字|排行|图表/.test(text),'motion-data','核对数据变化、精度和终帧'],
    [motion&&/toast|加载|提交|回执|成功|失败/.test(text),'motion-feedback','让反馈与实际状态同步'],
    [motion&&/奖励|抽奖|转盘/.test(text),'motion-marketing','按确认结果展示奖励'],
    [motion&&/品牌|logo/.test(text),'motion-brand','保留品牌轮廓和静态终态'],
    [motion&&/磁吸|悬停|按钮/.test(text),'motion-interaction','补齐指针、触屏和键盘操作'],
    [motion&&/转场/.test(text),'motion-transition','核对进入、退出和中断'],
    [motion,'motion-design','确定触发、时序和减弱动态效果'],
    [/图标|icon设计|icon规范/.test(text),'icon-design','校准图标网格、笔画与小尺寸可读性'],
    [/组件状态|组件设计|组件变体|组件规范|组件封装|设计组件|设计.*组件/.test(text),'component-design','列明变体、属性和交互状态'],
    [!motion&&localeStress,'localization-design','按语言、长度与字号分开测试'],
    [!motion&&amountStress,'typography','保留金额符号与精度，核对窄屏换行'],
    [/文案|错误提示语|微文案|空状态提示语/.test(text)&&!/多语言|国际化|长译文/.test(text),'content-design','按当前状态说明原因与下一步操作'],
    [/字号|行高|字重|小数位|金额精度/.test(text),'typography','检查排版、对齐与精度'],
    [/配色|颜色|色值/.test(text),'color-system','复用主题变量并检查对比度'],
    [/多语言|长译文|国际化|rtl/.test(text),'localization-design','按语言方向和内容边界复核'],
    [/价格提醒|草稿恢复|弱网恢复|撤销操作|弹窗|验证码|toast|重试|提交|表单|过期|回执|授权/.test(text),'interaction-design','对照入口、状态与恢复动作'],
    [/跨端一致性|适配|断点|响应式/.test(text),'responsive-design','检查断点与内容重排'],
    [/品牌|风格|模板感|审美/.test(text),'design-style','按品牌约束选择视觉方向'],
    [/资产分布|深度图|盈亏分析|专业交易终端|页面|界面|静态稿/.test(text),'visual-design','安排主任务与视觉层级']
  ]
  const known=new Set(rules.map(([,name])=>'moka-'+name))
  const requested=[...new Set((positive.match(/\$moka-[\w-]+/g)||[]).map(name=>name.slice(1)))]
  const allowed=name=>!excluded.has('$'+name)&&(!suppress||!name.startsWith('moka-motion-'))
  const explicit=requested.filter(name=>known.has(name)&&allowed(name))
  const unknown=requested.filter(name=>!known.has(name))
  const fallback=allowed('moka-design')?[true,'design','先明确产物与验收条件，再选择专项']:
    [false,null,'没有符合范围的技能，请调整需求或排除项。']
  const [,skill,reason]=rules.find(([match,name])=>match&&allowed('moka-'+name))||fallback
  const mode=audit?'Audit':full?'Full':quick?'Quick':'Standard'
  const matches=cases.filter(c=>c.pattern.test(text)&&(!c.motion||(!suppress&&!audit&&(motion||mode!=='Quick'))))
  matches.sort((a,b)=>Number(b.motion===motion)-Number(a.motion===motion))
  const primary=explicit[0]||(skill&&'moka-'+skill)
  const next={
    design:full?['product-analysis','user-flow','interaction-design','design-quality']:[],
    'figma-to-code':['design-tokens','component-design','visual-regression'],
    'motion-handoff':['motion-review'],
    'design-system-sync':['design-version','component-design'],
    'user-flow':['wireframe','interaction-design']
  }
  const suggestions=!primary||mode==='Quick'||audit?[]:(next[primary.slice(5)]||[])
  const supporting=[...new Set([...explicit.slice(1),...suggestions.map(name=>'moka-'+name)])]
    .filter(name=>name!==primary&&allowed(name))
  return {mode,skill:primary,reason:explicit.length?'按点名顺序推荐，请确认当前环境已安装。':reason,
    supporting,explicit,unknown,suppressMotion:suppress,examples:matches.slice(0,3)}

}

if(typeof module!=='undefined'){
  module.exports={route,cases,assess,dimensions}
  if(require.main===module){
    const {examples,...result}=route(process.argv.slice(2).join(' '))
    console.log(JSON.stringify({...result,examples:examples.map(({title,href})=>({title,file:require('path').resolve(__dirname,href)}))},null,2))
  }
}
