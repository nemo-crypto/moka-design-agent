(() => {
  const $ = id => document.getElementById(id)
  const {parse,format,roller,notifications,move,reduced} = window.MokaFeedback
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  $('theme').onclick = () => {
    const light = document.documentElement.dataset.theme !== 'light'
    document.documentElement.dataset.theme = light ? 'light' : 'dark'
    $('theme').textContent = light ? '深色' : '浅色'
  }

  const amount = roller($('amount'))
  const initial = [11980,12232,12112,12406,12482,12312,12598,12490,12680,12520,12840.86]
    .map(n => BigInt(Math.round(n*100)))
  let history = initial.slice(), hidden = false, stream
  const hint = $('hint').textContent
  function paint() {
    const current = history.at(-1)
    const delta = current-history.at(-2)
    amount.set(hidden ? null : current)
    $('change').textContent = hidden ? '余额已隐藏' : '较上次 '+(delta>0n?'+':'')+format(delta)
    $('change').parentElement.classList.toggle('down',!hidden && delta<0n)
    $('chart').style.visibility = hidden ? 'hidden' : ''
    if (hidden) return
    const values = history.map(Number)
    const min = Math.min(...values)
    const span = Math.max(...values)-min
    const path = 'M'+values.map((v,i) => [480*i/(values.length-1),span ? 84-76*(v-min)/span : 46]).join(' L')
    $('trend').setAttribute('d',path)
    $('area').setAttribute('d',path+' L480 92 H0 Z')
    const chart = $('chart')
    chart.getAnimations().forEach(a=>a.cancel())
    if (!reduced()) chart.animate([{opacity:.45,transform:'translateX(6px)'},{opacity:1,transform:'none'}],{duration:300})
  }
  function stop() {
    clearInterval(stream)
    stream = null
    $('stream').textContent = '连续更新'
  }
  function commit(value) {
    const invalid = value == null || value > 99999999999999n || value < -99999999999999n
    $('value').setAttribute('aria-invalid',String(invalid))
    $('hint').textContent = invalid ? '请输入有效金额，整数最多 12 位，小数最多 2 位。' : hint
    if (invalid) { stop(); return }
    history = [...history.slice(-11),value]
    $('value').value = ''
    paint()
  }
  $('setAmount').onsubmit = e => {
    e.preventDefault()
    stop()
    commit(parse($('value').value))
  }
  $('value').oninput = () => {
    stop()
    $('value').removeAttribute('aria-invalid')
    $('hint').textContent = hint
  }
  $('changes').onclick = e => {
    if (e.target.dataset.delta) {
      stop()
      commit(history.at(-1)+BigInt(e.target.dataset.delta))
    }
  }
  $('stream').onclick = () => {
    if (stream) return stop()
    const steps = [23212n,-11233n,8942n,15231n,-6777n,11929n,-12345n,10348n]
    $('stream').textContent = '停止更新'
    function next() {
      commit(history.at(-1)+steps.shift())
      if (!steps.length) stop()
    }
    stream = setInterval(next,reduced()?1100:350)
    next()
  }
  $('hide').onclick = () => {
    stop()
    hidden = !hidden
    $('hide').textContent = hidden ? '显示金额' : '隐藏金额'
    $('hide').setAttribute('aria-pressed',String(hidden))
    $('value').value = ''
    paint()
  }
  $('reset').onclick = () => {
    stop()
    history = initial.slice(0,-1)
    commit(initial.at(-1))
  }

  const stack = $('stack')
  stack.tabIndex = -1
  const notices = notifications(stack,(visible,waiting) => {
    $('count').textContent = visible+' 条显示 · '+waiting+' 条排队'
    document.querySelector('.empty').hidden = !!visible
  }, message => { $('announcements').textContent = message })
  const messages = {success:'修改已保存',info:'有新的版本可用',warning:'网络连接不稳定',error:'同步失败，请检查网络'}
  $('types').onclick = e => {
    const kind = e.target.dataset.kind
    if (kind) notices.push(kind,kind,messages[kind])
  }
  let batch = 0
  $('burst').onclick = () => {
    batch++
    const labels = ['已创建草稿','正在上传附件','附件上传完成','已同步至云端','分享链接已复制']
    labels.forEach((text,i) => notices.push(batch+'-'+i,i===1?'info':'success',text))
  }
  $('repeat').onclick = () => {
    for (let i=0;i<3;i++) notices.push('copy','success','已复制链接')
  }
  $('undo').onclick = () => {
    $('notice-state').textContent = '已删除一条模拟记录。'
    notices.push('delete','warning','记录已删除',() => {
      $('notice-state').textContent = '记录已恢复。'
      notices.push('restore','success','已撤销删除')
    })
  }
  $('clear').onclick = notices.clear

  const rows = ['BTC','ETH','USDC'].map(name => {
    const el = document.createElement('li')
    el.innerHTML = '<b>'+name+'</b><span><i></i></span><strong></strong>'
    return el
  })
  let layout = 0, descending = true
  function rank() {
    const shares = [[52,31,17],[18,46,36],[34,16,50]][layout]
    rows.forEach((el,i) => {
      el.querySelector('strong').textContent = shares[i]+'%'
      el.querySelector('i').style.width = shares[i]+'%'
    })
    const order = [0,1,2].sort((a,b) => (shares[b]-shares[a])*(descending?1:-1))
    move($('rank'),() => order.forEach(i => $('rank').append(rows[i])))
    $('sort').textContent = descending ? '改为升序' : '改为降序'
  }
  $('sort').onclick = () => { descending = !descending; rank() }
  $('shuffle').onclick = () => { layout = (layout+1)%3; rank() }
  $('restore').onclick = () => { layout = 0; descending = true; rank() }

  let timer
  function task(state,title,detail,progress) {
    clearInterval(timer)
    timer = null
    $('task').dataset.state = state
    $('result').textContent = title
    $('description').textContent = detail
    $('sync').textContent = state==='running'?'取消同步':state==='error'?'重试':'开始同步'
    $('fail').disabled = state==='running'
    advance(progress)
  }
  function advance(percent) {
    $('ring').style.strokeDashoffset = 100-percent
    document.querySelector('progress').value = percent
  }
  function run(fail) {
    if (timer) return task('idle','已取消','可以重新开始',0)
    task('running','同步中','正在处理模拟数据',0)
    let percent = 0
    timer = setInterval(() => {
      percent += 5
      if (fail && percent===60) task('error','同步失败','连接中断，请重试',percent)
      else if (percent===100) task('success','同步完成','所有记录已更新',100)
      else advance(percent)
    },100)
  }
  $('sync').onclick = () => run(false)
  $('fail').onclick = () => run(true)
  $('cancel').onclick = () => task('idle','准备同步','试试中途取消或失败后重试',0)
  function preferences() {
    document.documentElement.classList.toggle('reduced',$('reduce').checked)
    if (reduced()) {
      amount.finish()
      stop()
      document.getAnimations().forEach(a=>a.cancel())
    }
    notices.refresh()
  }
  media.onchange = () => { $('reduce').checked = media.matches; preferences() }
  $('reduce').onchange = preferences
  document.addEventListener('visibilitychange',preferences)
  media.onchange()
  paint()
  rank()
})()

// 专项实验统一管理播放时钟。资源库的每个 iframe 只挂载选中的实验。
;(() => {
 const query = new URLSearchParams(window.MokaSection || location.search)
 const selected = window.parent !== window ? query.get('part') : null
 const tau = 2*Math.PI
 const clamp = x => Math.min(1, Math.max(0,x))
 const ease = x => 1-(1-clamp(x))**3
 const random = n => { const x=Math.sin(77.1*n+4.1)*6241; return x-Math.floor(x) }
 const {reduced} = window.MokaFeedback
 const segmenter = typeof Intl.Segmenter==='function' ? new Intl.Segmenter() : null
 document.querySelectorAll('.panels>section').forEach((section,index)=>{
  if(section.hasAttribute("data-visual") || !section.dataset.lab || (selected!==null && index!==Number(selected)))return
  const kind=section.dataset.lab, canvas=section.querySelector('canvas'), c=canvas.getContext('2d')
  const slider=section.querySelector('input[type=range]'), output=section.querySelector('output')
  const actions=[...section.querySelectorAll('button')], status=section.querySelector('p')
  let colors, frame, visible=false, paused=false, mode=0, elapsed=0, previous=0, duration=1200
  let n=+slider.value
  c.scale(2,2)
  function palette(){
   const css=getComputedStyle(section)
   colors=['text','muted','accent','green','blue','yellow','red','control','well','card'].map(k=>css.getPropertyValue('--'+k).trim())
  }
  function text(str,x,y,size,ink=colors[0],max=334){
   c.fillStyle=ink;c.font='600 '+size+'px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y,max)
  }
  function rect(x,y,w,h,ink,r=0){
   c.fillStyle=ink;c.beginPath()
   if(r && c.roundRect)c.roundRect(x,y,w,h,r)
   else c.rect(x,y,w,h)
   c.fill()
  }
  function oval(x,y,w,h,ink){
   c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=ink;c.fill()
  }
  function say(str){if(status.textContent!==str)status.textContent=str}
  const cash=x=>(x/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
  let from=969950, target=1000025, current=from
  function money(t){
   current=Math.round(from+(target-from)*ease(t))
   const ink=target<from?colors[6]:colors[3]
   text('连续计数',180,26,13,colors[1]);text(cash(current),180,63,33)
   rect(23,102,314,1,colors[7])
   text('逐位翻动',180,124,13,colors[1])
   const a=cash(from), b=cash(target), len=Math.max(a.length,b.length)
   c.save();c.beginPath();c.rect(0,143,360,41);c.clip()
   for(let i=0;i<len;i++){
    const x=180+(i-(len-1)/2)*20, old=a.padStart(len)[i], next=b.padStart(len)[i]
    const d=(target>=from?1:-1)*41
    const shift=ease((t-i*.24/len)/.76)
    if(old===next)text(next,x,164,30)
    else {text(old,x,164-d*shift,30);text(next,x,164+d*(1-shift),30,ink)}
   }
   c.restore()
   say('目标 '+cash(target)+' USD · 可快速切换')
  }
  let messages=[3,2,1], serial=3, spread=false, before=new Map()
  function noticePose(i){
   return [spread?15+i*46:52+i*n,spread?1:1-i*.065]
  }
  function notices(t){
   for(let i=messages.length-1;i>=0;i--){
    const id=messages[i], [y,s]=noticePose(i), [y0,s0]=before.get(id)||[y-32,.88]
    const u=ease(t), scale=s0+(s-s0)*u
    c.save();c.translate(180,y0+(y-y0)*u);c.scale(scale,scale)
    c.globalAlpha=before.has(id)?1:u
    rect(-145,0,290,42,colors[7],11)
    rect(-133,11,4,20,colors[3+id%4],2)
    text(['订单已提交','充值到账','网络已恢复','等待确认'][id%4],-40,21,16)
    text('#'+id,105,21,13,colors[1])
    c.restore()
   }
   if(!messages.length)text('暂无通知',180,102,18,colors[1])
   say(messages.length+' 条通知 · 最多保留最近 4 条')
   actions[2].disabled=!messages.length
  }
  function loading(){
   const phase=reduced()?1:elapsed*n/100/1700*tau
   for(let i=0;i<24;i++){
    const a=i*tau/24, ink=colors[2+i%4]
    if(mode===0){
     const sign=i%2?1:-1
     oval(180+Math.cos(a+phase*sign)*(53+sign*15),100+Math.sin(a+phase*sign)*(53+sign*15),2+i/7,2+i/7,ink)
    }else if(mode===1){
     const h=8+76*(1+Math.sin(a*2-phase))/2
     rect(40+11.7*i,103-h/2,7,h,ink,4)
    }else{
     const r=15+62*i/24
     oval(180+r*Math.cos(a+phase),101+r*Math.sin(a+phase),2+i/6,2+i/6,ink)
    }
   }
   say(reduced()?'减少动效 · 静态预览':paused?'已暂停':'循环播放 · 离开可视区域自动暂停')
  }
  const copy=section.querySelector('.lab-copy')
  let glyphs=[]
  function splitCopy(){
   const str=copy.value.trim()||'正在同步资产'
   glyphs=segmenter?Array.from(segmenter.segment(str),x=>x.segment):Array.from(str)
  }
  function letters(t){
   const width=Math.min(37,310/glyphs.length)
   glyphs.forEach((ch,i)=>{
    const u=clamp((elapsed-i*n)/460)
    if(mode===2&&elapsed<i*n&&t<1)return
    const wave=t>=1?0:Math.sin(Math.PI*u)
    const x=180+(i-(glyphs.length-1)/2)*width
    c.globalAlpha=mode===1?.54+.46*wave:1
    text(ch,x,102-(mode===0?wave*21:0),width*.94,mode===1&&wave>.4?colors[2]:colors[0],width)
   })
   c.globalAlpha=1
   rect(55,163,250*t,3,colors[2],2)
   say(glyphs.length+' 个字符 · 点击效果重播')
  }
  // 以绝对索引生成行情，缩放时保留所选蜡烛。
  let last=60, cursor=last
  const price=i=>Math.round(64100+54*Math.sin(i*.47)+21*Math.cos(i*1.8)+i)
  function candles(t){
   cursor=Math.max(last-n+1,Math.min(cursor,last))
   const series=Array.from({length:n+1},(_,i)=>price(last-n+i))
   const min=Math.min(...series)-10, max=Math.max(...series)+10
   const w=320/n, y=v=>174-(v-min)*134/(max-min)
   for(let j=0;j<4;j++)rect(20,49+j*40,320,1,colors[7])
   for(let j=0;j<n;j++){
    const i=last-n+1+j,x=20+(j+.5)*w,a=price(i-1),b=price(i)
    const ink=b>=a?colors[3]:colors[6], close=a+(b-a)*(i===last?ease(t):1)
    rect(x-1,y(Math.max(a,b)+9),2,(Math.abs(a-b)+18)*.58,ink)
    rect(x-w*.32,y(Math.max(a,close)),w*.64,Math.max(2,Math.abs(a-close)*.58),ink,1)
    if(i===cursor){rect(x,38,1,139,colors[1]);rect(20,y(b),320,1,colors[1])}
   }
   text('BTC / USDT     '+price(cursor),180,21,16)
   text('K '+cursor+'   ·   开 '+price(cursor-1)+'   收 '+price(cursor),180,190,14,colors[1])
   say('横向拖动查看 · 当前 '+cursor+' / '+last)
   actions[0].disabled=cursor===last-n+1;actions[1].disabled=cursor===last
  }
  const erased=new Set()
  let revealed=false
  function scratch(t){
   text('积分奖励',180,70,18,colors[1]);text('+ 88',180,119,44,colors[2])
   if(!revealed){
    for(let i=0;i<720;i++)if(!erased.has(i))rect(30+i%36*8.34,21+Math.floor(i/36)*8.3,8.6,8.6,random(i)>.5?'#66618b':'#69668f')
    if(!erased.size)text('按住刮开',180,105,24,'#ffffff')
   }else{
    for(let i=0;i<18;i++)oval(30+random(i)*300,20+random(i+30)*160*t,3,3,colors[2+i%4])
   }
   say(revealed?'已揭晓 · 88 模拟积分':'已刮开 '+Math.floor(erased.size/7.2)+'% · 达到 55% 自动揭晓')
   actions[0].disabled=revealed
  }
  function coins(t){
   const metal=c.createLinearGradient(-14,-12,13,12)
   ;['#b66d09','#ffe694','#fff7cd','#efb432','#ad5707'].forEach((ink,i)=>metal.addColorStop(i/4,ink))
   for(let i=0;i<n;i++){
    const u=clamp((t-random(i+1)*.19)/.81),dx=(random(i+61)-.5)*285
    let x=180+dx*u,y=175-(80+random(i+4)*76)*4*u*(1-u)-random(i+9)*30*u
    if(mode===1){x=180+dx;y=-20+(160+random(i+90)*37)*u*u}
    if(mode===2){x=180+dx*(1-u);y=20+random(i+51)*151*(1-u)+82*u}
    const face=Math.max(.08,Math.abs(Math.cos(tau*u*(1+i%3))))
    c.save();c.translate(x,y);c.rotate(dx/240*(1-u));c.scale(.78+random(i+11)*.44,.78+random(i+11)*.44)
    for(let j=3;j>0;j--)oval(j,1,14*face,14,'#aa6109')
    c.scale(face,1);oval(0,0,14,14,metal);oval(0,0,10.8,10.8,'#cb840b');oval(0,0,9.5,9.5,metal)
    text('M',0,0,12,'#94520b');c.restore()
   }
   if(t===1)text('+'+n,180,mode===2?157:62,26,colors[0])
   say('模拟奖励 · '+n+' 枚金币')
  }
  function sparks(t){
   for(let i=0;i<n;i++){
    const angle=random(i+4)*tau, radius=mode===2?145*((t+i%3/3)%1):(38+random(i+3)*135)*ease(t)
    const x=180+radius*Math.cos(angle), y=100+radius*.65*Math.sin(angle)+(mode===0?98*t*t-65*t:0)
    c.save();c.translate(x,y);c.rotate(angle+4*t)
    c.globalAlpha=.2+.8*(1-t*t)
    rect(-2,-4,mode===2?2:4,mode===1?17:7,colors[2+i%5],2);c.restore()
   }
   text('+'+Math.round(500*ease(t)),180,102,32)
   say('模拟积分 · 点击切换粒子轨迹')
  }
  // 盘口两侧共享一条报价快照，取价时保留选中的价位。
  let quote=64980, picked=quote, snapshot=1
  function book(t){
   const h=146/n
   for(let i=0;i<n;i++)for(const side of [0,1]){
    const price=quote+(side?i:-1-i), ink=colors[side?6:3]
    const x=side?184:10, y=32+h*i, key=side*23+i
    const depth=v=>26+130*random(key+v*71)
    const width=depth(snapshot-1)+(depth(snapshot)-depth(snapshot-1))*ease(t)
    c.globalAlpha=price===picked?.38:.14
    rect(side?x:x+166-width,y,width,h-2,ink,4)
    c.globalAlpha=1
    if(price===picked)rect(side?x:x+163,y,3,h-2,ink)
    text(String(price),x+83,y+h*.48,Math.min(17,h*.7),ink)
   }
   text('买盘',93,16,13,colors[1]);text('卖盘',267,16,13,colors[1])
   text('限价  '+picked+' USDT',180,193,15)
   say('点击档位取价 · 已选 '+picked)
  }
  let upper=6, lower=6, upside=true, triggered=false
  function bracket(t){
   const dir=upside?-1:1
   const targetY=104+dir*n*5.5
   for(const y of [49,104,159])rect(12,y,336,1,colors[7])
   const wave=i=>104+6*Math.sin(i*.35)*Math.sin(i*Math.PI/64)
   c.strokeStyle=colors[1];c.lineWidth=2;c.beginPath()
   for(let i=0;i<=64;i++){
    const u=clamp((i-40)/24),y=wave(i)+(triggered?u*u*(targetY-104)*ease(t):0)
    c.lineTo(12+i*4,y)
   }
   c.stroke()
   for(const [pct,ink] of [[upper,colors[3]],[-lower,colors[6]]]){
    const y=104-pct*5.5
    rect(12,y-1,336,2,ink)
    const tagY=pct>0?Math.min(77,y):Math.max(131,y)
    rect(269,tagY-12,79,24,ink,7)
    text((pct>0?'止盈 ':'止损 ')+(100+pct),308,tagY,13,colors[8])
    if((pct>0)===upside)oval(180,y,6,6,ink)
   }
   text('基准 100',309,104,13,colors[1])
   say(triggered?(t<1?'价格接近触发线':'条件已触发 · 尚未成交'):'上下拖线 · '+(upside?'止盈 +':'止损 −')+n+'%')
  }
  let expired=false,changed=false
  function swap(t){
   const min=3200*(1-n/10000),actual=changed?3168:3200
   const ink=expired?colors[1]:actual<min?colors[6]:colors[3]
   text('1 ETH  →  USDC',180,29,16,colors[1])
   text(expired?'已过期':actual.toFixed(2),180,81,36,ink)
   rect(30,122,300,8,colors[7],4)
   rect(30,122,300*(actual-3120)/80*ease(t),8,ink,4)
   rect(29+300*(min-3120)/80,116,2,20,colors[0])
   text('最低接收 '+min.toFixed(2)+' USDC',180,165,17)
   say(expired?'当前报价不可用 · 请刷新':(n/100).toFixed(2)+'% · '+(actual<min?'低于最低接收量':'满足接收条件'))
   actions[0].disabled=actions[1].disabled=expired
  }
  function shimmer(t){
   const labels=['可用余额','累计收益','待确认']
   const nums=['2,840.92','+76.20','32.00']
   const glow=c.createLinearGradient(550*t-130,0,550*t,0)
   glow.addColorStop(0,colors[7]);glow.addColorStop(.5,colors[1]);glow.addColorStop(1,colors[7])
   for(let i=0;i<3;i++){
    const y=14+62*i,failed=mode===2&&i===2
    const reveal=ease((t-(mode===1?.76:.18+i*.29))/.23)
    rect(13,y,334,55,colors[9],11)
    c.globalAlpha=(1-reveal)*.62
    rect(28,y+17,22,22,glow,6)
    rect(61,y+21,86,13,glow,5);rect(221,y+21,103,13,glow,5)
    c.globalAlpha=reveal
    oval(39,y+27,10,10,colors[failed?6:3+i])
    text(labels[i],101,y+27,15);text(failed?'请求失败':nums[i],273,y+27,17,failed?colors[6]:colors[0])
    c.globalAlpha=1
   }
   say(t<1?'正在加载示例数据':mode===2?'第三行失败 · 重新选择加载方式重试':'已加载 3 行')
  }
  let sending=false, cancelled=false
  function submit(t){
   const pending=sending&&t<1,fail=mode===1
   const width=pending?232-174*ease(t*4):232
   const ink=!sending||pending?colors[2]:colors[fail?6:3]
   rect(180-width/2,75,width,58,ink,29)
   if(pending){
    c.beginPath();c.arc(180,104,14,2*t*tau,2*t*tau+4.7)
    c.strokeStyle=colors[8];c.lineWidth=3;c.stroke()
   }else text(!sending?(cancelled?'已取消':'确认提交'):fail?'提交失败':'已确认',180,104,18,colors[8])
   actions[0].disabled=actions[1].disabled=slider.disabled=pending
   actions[2].disabled=!pending
   say(pending?'等待回执 · 已锁定重复提交':!sending?(cancelled?'已停止本次演示':'选择模拟回执'):fail?'模拟失败 · 可以重试':'已收到成功回执')
  }
  function decode(t){
   const chars='01#M+@&X9',w=Math.min(37,315/glyphs.length)
   glyphs.forEach((glyph,i)=>{
    const u=clamp((t-.54*i/glyphs.length)/.46)
    const noise=chars[Math.floor(random(i+Math.floor(t*29)*73)*chars.length)]
    const x=180+(i-(glyphs.length-1)/2)*w
    c.save();c.translate(x,103)
    if(mode===1)c.scale(1,Math.abs(Math.cos(Math.PI*u)))
    if(mode===2){
     c.translate((180-x)*(1-ease(u)),(random(i)-.5)*136*(1-u))
     c.globalAlpha=u
    }
    const changing=mode===0?u<1:mode===1&&u<.5
    text(changing?noise:glyph,0,0,w*.92,colors[changing?2:0],w)
    c.restore()
   })
   say(glyphs.length+' 个字符 · 可编辑上方文字')
  }
  const prizes=[10,50,15,80,25,100,20,30]
  let slot=1, landed=false, spinning=false, spinStart=0, angle=0
  function wheel(t){
   const step=tau/prizes.length
   if(spinning){
    const stop=n*tau-slot*step
    angle=spinStart+(stop-spinStart)*(1-(1-t)**4)
    if(t===1){angle=-slot*step;spinning=false;landed=true}
   }
   for(let i=0;i<prizes.length;i++){
    const a=angle+i*step-Math.PI/2
    c.beginPath();c.moveTo(180,106);c.arc(180,106,86,a-step/2,a+step/2)
    c.fillStyle=colors[i===slot?5:i%2?4:7];c.fill()
    text(String(prizes[i]),180+62*Math.cos(a),106+62*Math.sin(a),15,colors[i===slot||i%2?8:0])
   }
   oval(180,106,23,23,colors[9]);text('★',180,106,20,colors[5])
   c.beginPath();c.moveTo(169,8);c.lineTo(191,8);c.lineTo(180,32);c.fillStyle=colors[0];c.fill()
   slider.disabled=actions[0].disabled=actions[1].disabled=spinning
   say(spinning?'转盘减速中':!landed?'预设奖格 '+prizes[slot]+' 积分':'指针落点 '+prizes[slot]+' 积分')
  }
  let reward=0, credited=false
  function collect(t){
   let arrived=0
   rect(56,15,248,48,colors[7],18)
   if(reward){
    for(let i=0;i<reward;i++){
     const u=clamp((t-.44*i/reward)/.56)
     if(u===1){arrived++;continue}
     const x=180+(random(i+5)-.5)*220*(1-u)+Math.sin(Math.PI*u)*28
     const y=177-137*u-38*Math.sin(Math.PI*u)
     oval(x,y,7,7,'#c37b19');oval(x,y-2,6,6,'#ffdc76')
    }
    if(t===1)credited=true
   }
   text('积分余额  '+(1200+arrived),180,39,20)
   text(reward?(credited?'已入账 +'+reward:'+'+reward):'待领取 +'+n,180,108,20,colors[2])
   say(credited?'奖励已计入 · 重置后再次体验':reward?'飞入中 · '+arrived+' / '+reward:'每枚金币对应 1 积分')
   slider.disabled=actions[0].disabled=actions[1].disabled=!!reward
  }
  const paint={book,bracket,swap,shimmer,submit,decode,wheel,collect,money,notices,loading,letters,candles,scratch,gold:coins,sparks}[kind]
  function tick(now){
   if(!visible||document.hidden)return
   if(previous)elapsed+=Math.max(0,now-previous)
   previous=now
   if(reduced())elapsed=duration
   c.clearRect(0,0,360,208)
   paint(clamp(elapsed/duration))
   if(!paused&&!reduced()&&(kind==='loading'||elapsed<duration))frame=requestAnimationFrame(tick)
  }
  function resume(){
   cancelAnimationFrame(frame);previous=0
   if(visible&&!document.hidden)frame=requestAnimationFrame(tick)
  }
  function play(){
   elapsed=0
   duration=({book:390,bracket:780,swap:370,shimmer:n,submit:n,decode:n,wheel:1450+n*230,collect:990,money:n,notices:310,letters:glyphs.length*n+460,candles:240,scratch:490,gold:1500,sparks:1250})[kind]||1200
   resume()
  }
  function update(){
   n=+slider.value;output.textContent=n+' '+slider.dataset.unit
   slider.setAttribute('aria-valuetext',output.textContent)
   if(kind==='bracket'){
    if(upside)upper=n
    else lower=n
    triggered=false
   }
   if(kind==='book'&&(picked<quote-n||picked>=quote+n))picked=quote
   if(kind==='money')from=current
   if(kind==='loading'||kind==='notices')resume()
   else play()
  }
  function mark(){
   if(['loading','letters','gold','sparks','decode','shimmer'].includes(kind))actions.forEach((btn,i)=>btn.setAttribute('aria-pressed',i===mode))
  }
  actions.forEach((btn,i)=>btn.onclick=()=>{
   if(kind==='collect'&&reward&&i!==2)return
   if(kind==='wheel'&&spinning&&i!==2)return
   mode=i;mark()
   if(kind==='book'){
    if(i===2)snapshot++
    else {picked=quote+i-1;resume();return}
   }
   if(kind==='bracket'){
    if(i<2){upside=i===0;slider.value=upside?upper:lower;update();return}
    triggered=true
   }
   if(kind==='swap'){
    if(i===0)changed=!changed
    if(i===1)expired=true
    if(i===2)expired=changed=false
   }
   if(kind==='submit'){
    sending=i!==2;cancelled=!sending
    actions[0].disabled=actions[1].disabled=slider.disabled=sending
    actions[2].disabled=!sending
   }
   if(kind==='wheel'){
    landed=false
    if(i===0){spinStart=angle;spinning=true}
    if(i===1){slot=(slot+1)%prizes.length;angle=0}
    if(i===2){slot=1;spinning=false;angle=0}
   }
   if(kind==='collect'){reward=i===2?0:n*(i+1);credited=false}
   if(kind==='money'){
    from=current;target=i===2?0:target+(i===0?132123:-132123)
   }
   if(kind==='notices'){
    before=new Map(messages.map((id,j)=>[id,noticePose(j)]))
    if(i===0)messages=[++serial,...messages].slice(0,4)
    if(i===1){spread=!spread;btn.textContent=spread?'堆叠':'展开'}
    if(i===2)messages.shift()
   }
   if(kind==='candles')cursor=i===2?++last:cursor+(i===0?-1:1)
   if(kind==='scratch'){erased.clear();revealed=i===0}
   play()
  })
  if(kind==='loading'){
   const toggle=document.createElement('button')
   toggle.className='quiet';toggle.textContent='暂停'
   toggle.onclick=()=>{paused=!paused;toggle.textContent=paused?'继续':'暂停';resume()}
   section.querySelector('h2').append(toggle)
  }
  if(copy){splitCopy();copy.oninput=()=>{splitCopy();play()}}
  if(kind==='book'||kind==='bracket'){
   function drag(e){
    const r=canvas.getBoundingClientRect(),y=(e.clientY-r.top)*208/r.height
    if(kind==='book'){
     if(y<32||y>=178)return
     const row=Math.floor((y-32)*n/146)
     picked=e.clientX-r.left<r.width/2?quote-1-row:quote+row
     resume()
    }else{
     slider.value=Math.max(1,Math.min(15,Math.round((upside?104-y:y-104)/5.5)))
     update()
    }
   }
   canvas.onpointerdown=e=>{
    if(kind==='bracket'){
     canvas.setPointerCapture(e.pointerId)
     const r=canvas.getBoundingClientRect()
     upside=e.clientY-r.top<r.height/2
    }
    drag(e)
   }
   canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))drag(e)}
  }
  if(kind==='scratch'||kind==='candles'){
   let start
   function track(e){
    const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*360/r.width,y=(e.clientY-r.top)*208/r.height
    if(kind==='candles')cursor=last-n+1+Math.floor((x-20)*n/320)
    else if(!revealed){
     // 到两次采样之间线段的距离，快速拖动也能留下连续的笔画。
     const dx=start?start.x-x:0,dy=start?start.y-y:0,len=dx*dx+dy*dy
     for(let i=0;i<720;i++){
      const px=34+i%36*8.34-x,py=25+Math.floor(i/36)*8.3-y
      const u=len?clamp((px*dx+py*dy)/len):0
      if((px-u*dx)**2+(py-u*dy)**2<n*n)erased.add(i)
     }
     start={x,y}
     if(erased.size>=396){revealed=true;play();return}
    }
    resume()
   }
   canvas.onpointerdown=e=>{start=null;canvas.setPointerCapture(e.pointerId);track(e)}
   canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))track(e)}
  }
  slider.oninput=update
  palette();mark();update()
  new MutationObserver(()=>{palette();resume()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class']})
  document.addEventListener('visibilitychange',resume)
  if('IntersectionObserver' in window){
   new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume()}).observe(canvas)
  }else{visible=true;resume()}
 })
})()

// 视觉实验只在卡片可见时推进时钟。指针、滚轮和键盘共用同一组参数。
;(() => {
 const part = new URLSearchParams(window.MokaSection || location.search).get('part')
 const tau = 2*Math.PI
 const clamp = x => Math.max(0,Math.min(1,x))
 const ease = x => 1-(1-clamp(x))**3
 const seed = i => { const r=Math.sin(i*43.71+4)*9273; return r-Math.floor(r) }
 const {reduced} = window.MokaFeedback
 document.querySelectorAll('.panels>section').forEach((section,index)=>{
  if(!section.hasAttribute('data-visual') || (window.parent!==window && part!==null && index!==+part))return
  const kind=section.dataset.lab
  const stage=section.querySelector('.viz-stage'), canvas=stage.querySelector('canvas')
  const c=canvas.getContext('2d'), slider=section.querySelector('input'), output=section.querySelector('output')
  const buttons=[...section.querySelectorAll('.lab-actions button')], pause=section.querySelector('.viz-pause')
  const note=section.querySelector('p')
  let n=+slider.value, mode=0, visible=false, paused=false, frame=0, last=0, time=0, phase=0
  let x=0,y=0,tx=0,ty=0,flip=0,back=false,clicked=false,auto=true
  let w=360,h=208,light=false
  const trails=[]
  const colors=['#bdfa88','#66e5dc','#a596ff','#ffb573','#fc8cc9']
  const ink=()=>light?'#1d2634':'#f5f7ff'
  function say(message){if(note.textContent!==message)note.textContent=message}
  function box(left,top,width,height,r,color){
   c.fillStyle=color;c.beginPath()
   if(c.roundRect)c.roundRect(left,top,width,height,r)
   else c.rect(left,top,width,height)
   c.fill()
  }
  function dot(px,py,r,color){
   c.fillStyle=color;c.beginPath();c.arc(px,py,r,0,tau);c.fill()
  }
  function label(str,px,py,size,color,align='center'){
   c.font='650 '+size+'px system-ui,sans-serif';c.textAlign=align;c.textBaseline='middle'
   c.fillStyle=color;c.fillText(str,px,py)
  }
  function glow(px,py,r,hex){
   const grad=c.createRadialGradient(px,py,0,px,py,r)
   grad.addColorStop(0,hex+'52');grad.addColorStop(1,hex+'00')
   dot(px,py,r,grad)
  }
  function edge(){
   c.save();c.translate(180,104)
   const a=phase*tau
   const grad=c.createConicGradient?c.createConicGradient(a,0,0):c.createLinearGradient(-130*Math.cos(a),-50,130*Math.cos(a),50)
   if(mode===2)[...colors,colors[0]].forEach((col,i)=>grad.addColorStop(i/5,col))
   else for(let i=0;i<=mode;i++){
    const pos=v=>(i+v)/(mode+1)
    grad.addColorStop(pos(0),'#444760');grad.addColorStop(pos(.55),'#444760')
    grad.addColorStop(pos(.89),colors[i+1]);grad.addColorStop(pos(.96),'#ffffff');grad.addColorStop(pos(1),'#444760')
   }
   c.shadowBlur=22;c.shadowColor=colors[mode]+'58'
   box(-128,-56,256,112,24,grad);c.shadowBlur=0
   box(-125,-53,250,106,21,'#171927')
   label('MOKA  /  PRO',0,-14,20,'#fafaff')
   label('✦   探索会员权益   ↗',0,18,13,colors[mode])
   c.restore()
   say('沿圆角边缘循环 · '+['单束','双束','彩虹'][mode])
  }
  function tide(){
   const top=179-n*1.5
   c.save();c.beginPath();c.arc(180,104,75,0,tau);c.clip()
   dot(180,104,75,'#1b2443')
   for(let j=0;j<2;j++){
    const grad=c.createLinearGradient(0,top,0,190)
    grad.addColorStop(0,j?'#69ffce':'#9292ff');grad.addColorStop(1,j?'#176fa9':'#584cbd')
    c.beginPath();c.moveTo(102,185)
    for(let i=0;i<=156;i+=2)c.lineTo(102+i,top+Math.sin(i*.065+phase*tau*(j?1:-1))*Math.min(7,n,100-n))
    c.lineTo(258,185);c.fillStyle=grad;c.fill()
   }
   for(let i=0;i<14;i++)dot(112+seed(i)*136,181-((seed(i+8)+phase*.45)%1)*1.48*n,n?1.5+seed(i+5)*2:0,'#ffffff60')
   c.shadowBlur=8;c.shadowColor='#101125';label(n+'%',180,104,33,'white')
   c.restore()
   c.beginPath();c.arc(180,104,81,-Math.PI/2,tau*n/100-Math.PI/2)
   c.strokeStyle=light?'#185e7f':colors[1];c.lineWidth=3;c.stroke()
   say(n===100?'已完成':n===0?'等待开始':'液位跟随完成比例')
  }
  function magnet(){
   const dx=x*70*n/100,dy=y*47*n/100
   glow(180+dx,104+dy,98,'#8174ff')
   c.save();c.translate(180+dx,104+dy)
   const scale=clicked?1-.12*Math.sin(Math.PI*clamp(time/280)):1
   c.scale(scale,scale)
   box(-79,-28,158,56,28,'#c3f78a')
   label(clicked?'已触发  ✓':'立即体验  ↗',x*8,y*5,17,'#182712')
   c.restore()
   say(clicked?'点击反馈已触发':'移动指针或触摸 · 松开回弹')
  }
  function pass(){
   c.save();c.translate(180,104)
   c.rotate(x*n*.004)
   const sx=Math.max(.014,Math.abs(Math.cos(Math.PI*flip)))
   c.transform(sx*Math.cos(x*n*.017),y*n*.003*sx,-x*n*.004,Math.cos(y*n*.017),0,0)
   const grad=c.createLinearGradient(-115,-75,110,82)
   ;['#19183e','#45388d','#12607a','#14182e'].forEach((color,i)=>grad.addColorStop(i/3,color))
   box(-121,-72,242,144,16,grad);c.clip()
   for(let i=0;i<26;i++){
    c.beginPath();c.ellipse(85-x*11,25-y*15,18+i*3,27+i*2.6,i*.04,0,tau)
    c.strokeStyle='#87fff247';c.stroke()
   }
   glow(x*140,y*100,105,'#ffb6ee')
   const sheen=c.createLinearGradient(x*180-55,-68,x*180+60,-4)
   ;['#ffffff00','#b8fff54a','#ffcff633','#ffffff00'].forEach((color,i)=>sheen.addColorStop(i/3,color))
   box(-122,-73,244,146,0,sheen)
   label('MOKA   /   MEMBER',-99,-48,11,'#d7ffef','left')
   label(flip>.5?'ACCESS   01':'PLATINUM',-99,1,23,'white','left')
   label(flip>.5?'模拟会员权益':'••••    ••••    0824',-99,46,14,'#f1efff','left')
   c.restore()
   say((back?'背面':'正面')+' · 移动指针改变反光角度')
  }
  const points=kind==='sky'?Array.from({length:420},(_,i)=>[seed(i)*tau,Math.sqrt(seed(i+98)),seed(i+402)]):[]
  function sky(){
   const cx=w*(.5+x*.32),cy=h*(.5+y*.32),size=Math.hypot(w,h)*.52
   box(0,0,w,h,0,'#090c21')
   glow(cx,cy,size*.68,'#6952fc')
   c.save();c.globalCompositeOperation='lighter'
   for(let i=0;i<n;i++){
    const [a,r,z]=points[i]
    const u=(r+phase*.13*(mode?1:-1)+10)%1
    const theta=a+phase*(.5+z)+3*u
    const px=cx+Math.cos(theta)*u*size,py=cy+Math.sin(theta)*u*size*.67
    c.globalAlpha=.35+.65*z
    dot(px,py,.5+z*1.6,colors[i%3])
   }
   c.restore()
   glow(cx,cy,36,'#bdfcff');dot(cx,cy,4,'white')
   say('移动引力中心 · '+(mode?'向外扩散':'向心聚集'))
  }
  function orbitpen(){
   const u=clamp(time/2400)
   if(auto){
    x=.84*Math.sin(u*tau);y=.72*Math.sin(u*tau*2)
   }
   if(reduced()&&auto){
    trails.length=0
    for(let i=0;i<n;i++)trails.push([.84*Math.sin(i*tau/n),.72*Math.sin(i*tau*2/n)])
   }else{
    trails.push([x,y])
    if(trails.length>n)trails.splice(0,trails.length-n)
   }
   for(const side of mode?[-1,1]:[1]){
    trails.forEach(([px,py],i)=>{
     const q=(i+1)/trails.length
     c.globalAlpha=.18+.82*q
     dot(180+side*px*180,104+py*104+(mode?side*9:0),q*6+.4,side<0?'#a18aff':light?'#12756f':'#6afbe7')
    })
   }
   c.globalAlpha=1
   say('划过画布绘制轨迹 · 支持触摸')
  }
  function layers(){
   const p=x
   const grad=c.createLinearGradient(0,0,0,208)
   grad.addColorStop(0,'#32285d');grad.addColorStop(.64,'#ef9897');grad.addColorStop(1,'#ffc689')
   box(0,0,360,208,0,grad)
   for(let i=0;i<46;i++)dot(seed(i)*360,seed(i+35)*74,.8,'#fff6de90')
   const sx=265-107*p
   glow(sx,67+31*p,78,'#ffdd82');dot(sx,67+31*p,28,'#ffe1a6')
   ;['#87557c','#583966','#332756','#181b37'].forEach((ink,i)=>{
    c.beginPath();c.moveTo(0,208)
    for(let j=0;j<=360;j+=2){
     const u=j+p*(30+46*i)+i*88
     c.lineTo(j,104+i*23+21*Math.sin(.022*u)+7*Math.sin(.047*u)+4*Math.cos(.18*u))
    }
    c.lineTo(360,208);c.fillStyle=ink;c.fill()
   })
   label('M O K A    /    A L P I N E',20,25,11,'#fff9ed','left')
   say('滚轮或横向拖动 · 景深 '+n+'%')
  }
  function identity(){
   const u=clamp(time/n)
   for(let i=0;i<3;i++){
    const q=ease((u-i*.13)/.72)
    c.save();c.translate(144+i*35,89)
    if(mode===0){c.translate((i-1)*100*(1-q),-60*(1-q));c.rotate((1-q)*.8)}
    if(mode===2)c.scale(Math.max(.01,q),1)
    c.beginPath()
    const shape=i===2?[[-13,32],[-3,5],[9,-22],[27,32]]:[[-24,32],[0,-32],[23,-32],[-1,32]]
    shape.forEach(([a,b])=>c.lineTo(a,b));c.closePath()
    const tone=light?'#7040B8':'#BE9DFF'
    c.globalAlpha=q;c.fillStyle=tone
    if(mode===1){
     c.setLineDash([210]);c.lineDashOffset=210*(1-q);c.strokeStyle=tone;c.lineWidth=2;c.stroke()
     c.globalAlpha=clamp((q-.8)*5)
    }
    c.fill();c.restore()
   }
   c.globalAlpha=ease((u-.6)/.4)
   label('M O K A    M O T I O N',180,151,14,ink());c.globalAlpha=1
   say('切换方案重播 · '+n+' ms')
  }
  const draw={edge,tide,magnet,pass,sky,orbitpen,layers,identity}[kind]
  function tick(now){
   frame=0
   if(!visible||document.hidden)return
   const still=reduced(), dt=last?Math.min(64,now-last):16
   last=now
   if(!paused)time+=dt
   if(still)time=Math.max(3000,n)
   if(!paused&&!still)phase+=dt*(kind==='edge'?n/240000:kind==='sky'?1/3800:1/3200)
   const lerp=still?1:1-Math.exp(-dt/82)
   if(kind!=='orbitpen'||!auto){
    x+=(tx-x)*lerp;y+=(ty-y)*lerp
   }
   flip+=((back?1:0)-flip)*lerp
   c.clearRect(0,0,w,h);draw()
   const moving=kind==='orbitpen'&&auto?time<2400:
    Math.abs(tx-x)+Math.abs(ty-y)+Math.abs((back?1:0)-flip)>.001
   if(!still&&(moving||(!paused&&pause)||(kind==='magnet'&&clicked&&time<280)||(kind==='identity'&&time<n)))frame=requestAnimationFrame(tick)
   else last=0
  }
  function request(){
   if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(tick)
  }
  function resize(){
   const expanded=stage.classList.contains('expanded')
   w=expanded?Math.max(1,stage.clientWidth):360;h=expanded?Math.max(1,stage.clientHeight):208
   const ratio=expanded?Math.min(2,devicePixelRatio,1900/Math.max(w,h)):2
   canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
   c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);request()
  }
  function update(){
   n=+slider.value;output.textContent=n+' '+slider.dataset.unit
   slider.setAttribute('aria-valuetext',output.textContent)
   if(kind==='layers')tx=n/100
   if(kind==='identity')time=0
   request()
  }
  function set(value){slider.value=value;update()}
  function theme(){light=document.documentElement.dataset.theme==='light';request()}
  if(kind==='sky'){
   const exit=document.createElement('button')
   exit.className='viz-exit';exit.textContent='退出放大';exit.hidden=true;stage.append(exit)
   function expand(on){
    stage.classList.toggle('expanded',on);exit.hidden=!on;resize()
    if(on)exit.focus({preventScroll:true})
    else buttons[2].focus({preventScroll:true})
   }
   buttons[2].onclick=async()=>{
    expand(true)
    try{await stage.requestFullscreen?.()}catch{ /* 保留窗口内放大 */ }
   }
   exit.onclick=()=>document.fullscreenElement===stage?document.exitFullscreen():expand(false)
   stage.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.fullscreenElement)expand(false)})
   document.addEventListener('fullscreenchange',()=>expand(document.fullscreenElement===stage))
   new ResizeObserver(resize).observe(stage)
  }
  if(pause)pause.onclick=()=>{
   paused=!paused;pause.textContent=paused?'继续':'暂停';last=0;request()
  }
  function choose(i){
   if(kind==='tide')set([0,62,100][i])
   else if(kind==='layers')set(i*50)
   else if(kind==='magnet'){
    clicked=i===2;time=0
    if(!clicked){set(i?95:30);tx=i?.8:-.8;ty=-.4}
   }else if(kind==='pass'){
    if(i===2)back=!back
    else{tx=i?1:-1;ty=i?-.55:.55}
   }else if(kind==='orbitpen'&&i===2){
    auto=true;time=0;trails.length=0
   }else{mode=i;time=0}
   if(['sky','edge','orbitpen','identity'].includes(kind))buttons.forEach((button,j)=>{
    if(j<2||kind==='identity'||kind==='edge')button.setAttribute('aria-pressed',j===mode?'true':'false')
   })
   request()
  }
  buttons.forEach((button,i)=>{if(!button.onclick)button.onclick=()=>choose(i)})
  if(['magnet','pass','orbitpen','sky','layers','tide'].includes(kind)){
   function track(e){
    const r=canvas.getBoundingClientRect()
    const px=clamp((e.clientX-r.left)/r.width),py=clamp((e.clientY-r.top)/r.height)
    if(kind==='layers'){set(Math.round(px*100));return}
    if(kind==='tide'){set(Math.round((179-py*208)/1.5));return}
    auto=false;tx=px*2-1;ty=py*2-1
    if(kind==='orbitpen'){x=tx;y=ty}
    request()
   }
   canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);track(e)}
   canvas.onpointermove=e=>{
    if(canvas.hasPointerCapture(e.pointerId)||(e.pointerType==='mouse'&&!['layers','tide'].includes(kind)))track(e)
   }
   canvas.onpointerleave=canvas.onlostpointercapture=()=>{
    if(kind==='magnet'||kind==='pass'){tx=ty=0;request()}
   }
   if(kind==='magnet')canvas.onclick=()=>choose(2)
   if(kind==='layers')canvas.addEventListener('wheel',e=>{
    if(e.ctrlKey||!e.deltaY||n===100&&e.deltaY>0||n===0&&e.deltaY<0)return
    e.preventDefault()
    set(n+Math.sign(e.deltaY)*Math.max(1,Math.min(12,Math.round(Math.abs(e.deltaY)/5))))
   },{passive:false})
  }
  slider.oninput=update
  theme();resize();update()
  if(['edge','sky','identity','orbitpen'].includes(kind))choose(0)
  new MutationObserver(theme).observe(document.documentElement,{attributes:true,attributeFilter:['class','data-theme']})
  function visibility(){
   if(!visible||document.hidden){cancelAnimationFrame(frame);frame=last=0}
   else request()
  }
  document.addEventListener('visibilitychange',visibility)
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;visibility()}).observe(canvas)
  else{visible=true;visibility()}
 })
})()
