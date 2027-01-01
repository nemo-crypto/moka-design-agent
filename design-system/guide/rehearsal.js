'use strict'
;(()=>{
  let frame=null
  const seek=$('seek'),quiet=$('quiet'),play=$('playMotion')
  const preference=matchMedia('(prefers-reduced-motion: reduce)')
  quiet.checked=preference.matches
  const params=[
    ['x1',0,1,.25],['y1',0,1.5,.1],['x2',0,1,.25],['y2',0,1.5,1],
    ['衰减',4,12,6],['角频率',6,24,12]
  ].map(([label,min,max,value],i)=>{
    const line=element('label',label+' '),input=element('input',''),num=element('output','')
    input.type='range'
    Object.assign(input,{min,max,value,step:i<4?.01:.5,id:'control'+i})
    line.append(num,input)
    $('curveInputs').append(line)
    input.oninput=()=>{stop();draw()}
    return {input,line,num}
  })
  const values=()=>params.map(p=>+p.input.value)
  function ease(x,curve,args){
    if(x===0||x===1)return x
    if(curve==='cubicBezier'){
      const [x1,y1,x2,y2]=args
      const cubic=(t,a,b)=>3*t*(1-t)**2*a+3*t*t*(1-t)*b+t**3
      let lo=0,hi=1
      for(let i=0;i<18;i++){
        const mid=(lo+hi)/2
        if(cubic(mid,x1,x2)<x)lo=mid
        else hi=mid
      }
      return cubic((lo+hi)/2,y1,y2)
    }
    if(curve==='spring'){
      const [d,w]=args
      const step=t=>1-Math.exp(-d*t)*(Math.cos(w*t)+d/w*Math.sin(w*t))
      return step(x)/step(1)
    }
    return curve==='linear'?x:curve==='smoothstep'?x*x*(3-2*x):1-(1-x)**3
  }
  let lastGraph=''
  function graph(c){
    const key=JSON.stringify(c)
    if(key===lastGraph)return
    lastGraph=key
    params.forEach(({line,num,input},i)=>{
      line.hidden=c.curve!==(i<4?'cubicBezier':'spring')
      num.textContent=input.value
    })
    const points=Array.from({length:161},(_,i)=>i*2+','+(145-80*ease(i/160,c.curve,c.parameters)))
    $('curvePath').setAttribute('points',points.join(' '))
    $('keyMarks').replaceChildren()
    for(const [label,v] of [['入场完成',c.entryEnd],['图标开始',c.badgeStart],['图标完成',c.badgeStart+.2]]){
      const button=element('button',label+' '+Math.round(v*c.durationMs)+' ms')
      button.disabled=c.reduced
      button.onclick=()=>{seek.value=Math.round(v*1000);stop();draw()}
      $('keyMarks').append(button)
    }
  }
  const config=()=>({
    durationMs:Number($('lengthMs').value),entryEnd:Number($('entryEnd').value)/100,
    badgeStart:Number($('badgeStart').value)/100,curve:['easeOutCubic','linear','smoothstep','cubicBezier','spring'][$('curve').selectedIndex],
    parameters:$('curve').selectedIndex===3?values().slice(0,4):$('curve').selectedIndex===4?values().slice(4):[],
    reduced:quiet.checked
  })
  function draw(){
    const settings=config()
    graph(settings)
    const {durationMs,entryEnd,badgeStart,curve,reduced}=settings
    const t=reduced?1:seek.value/1000
    function progress(start,end){
      const x=Math.min(1,Math.max(0,(t-start)/(end-start)))
      return ease(x,curve,settings.parameters)
    }
    const entry=progress(0,entryEnd),badge=progress(badgeStart,badgeStart+.2)
    $('toastLayer').style.opacity=entry
    $('toastLayer').style.transform='translateY('+24*(1-entry)+'px)'
    $('markLayer').style.transform='scale('+badge+')'
    $('subLayer').style.opacity=progress(entryEnd,1)
    $('clock').textContent=Math.round(t*durationMs)+' / '+durationMs+' ms'
    $('entryLabel').textContent=Math.round(entryEnd*durationMs)+' ms'
    $('badgeLabel').textContent=Math.round(badgeStart*durationMs)+' ms'
    seek.disabled=play.disabled=reduced
  }
  function stop(){
    cancelAnimationFrame(frame)
    frame=null
    play.textContent=+seek.value>0&&+seek.value<1000?'继续':'重播'
  }
  play.onclick=()=>{
    if(frame!==null){stop();return}
    const start=performance.now(),offset=+seek.value===1000?0:+seek.value
    play.textContent='暂停'
    function tick(now){
      seek.value=offset+(now-start)*1000/config().durationMs
      draw()
      if(+seek.value===1000)stop()
      else frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
  }
  for(const id of ['seek','lengthMs','entryEnd','badgeStart','quiet','curve']){
    $(id).oninput=()=>{if(quiet.checked)seek.value=1000;stop();draw()}
  }
  preference.onchange=e=>{quiet.checked=e.matches;quiet.oninput()}
  window.addEventListener('hashchange',stop)
  document.addEventListener('visibilitychange',stop)
  $('saveMotion').onclick=()=>{
    const a=element('a','')
    a.download='moka-toast.json'
    const data={...config(),badgeDuration:.2,entryOffsetY:24,subtitleStart:config().entryEnd}
    a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
  draw()

  const paths=[
    ['登录','核对登录设备','演示验证码验证','会话已建立','验证码已过期，申请新验证码。','重新获取'],
    ['KYC','检查模拟资料','已提交，等待审核','模拟审核通过','审核进度暂不可用，保留申请编号。','查询申请'],
    ['充值','核对币种与网络','模拟充值已广播，等待确认','模拟余额已更新','网络确认延迟，请勿再次转入。','查询原记录'],
    ['提币','核对目标网络与手续费','模拟申请已受理','模拟转账已确认','回执超时，申请可能已受理。','查询原记录'],
    ['交易','核对限价与数量','已成交 2 / 5 ETH','模拟全部成交','连接中断，剩余订单状态未知。','核对原委托'],
    ['钱包签名','核对请求站点和授权范围','等待模拟签名','已签名，尚未广播','用户拒绝签名，本次操作已取消。','返回核对',1],
    ['DEX 兑换','核对模拟报价、最少收到和网络费','等待签名，尚未广播','模拟兑换到账','报价到期，原确认已失效。','重新报价',1],
    ['跨链转账','核对两端网络与目标资产','源链已确认，等待目标链入账','目标链模拟到账','中继延迟，保留原记录，不重复发送。','查询跨链进度'],
    ['DeFi 还款','核对债务资产、还款额和剩余债务','模拟还款已广播，等待账本同步','债务余额已同步','账本更新超时，先查原回执，避免重复还款。','查询还款记录']
  ]
  let path,step,interrupted
  function resetChecks(){
    for(const input of $('accessChecks').querySelectorAll('input'))input.checked=false
    count()
  }
  function count(){
    $('accessCount').textContent='已人工核对 '+$('accessChecks').querySelectorAll('input:checked').length+' / 4'
  }
  for(const title of ['键盘可达，操作后焦点可见','读屏能听到状态与恢复入口','不依赖颜色区分成功和中断','200% 字号下内容与操作完整']){
    const label=element('label',''),box=element('input','')
    box.type='checkbox'
    box.onchange=count
    label.append(box,title)
    $('accessChecks').append(label)
  }
  function render(){
    $('phase').textContent=path[0]+' · '+step+' / 3'
    $('stepTitle').textContent=interrupted?'流程中断':['核对','处理中','演练结果'][step-1]
    $('stepBody').textContent=path[interrupted?4:step]
    $('forward').textContent=interrupted?path[5]:['模拟下一步','模拟收到结果','再练一次'][step-1]
    $('interrupt').disabled=step!==2||interrupted
    $('scenario').style.borderColor=interrupted?'var(--error)':'var(--line)'
  }
  function reset(){step=1;interrupted=false;resetChecks();render()}
  choices('journeys',paths,row=>{path=row;reset()})
  $('restart').onclick=reset
  $('forward').onclick=()=>{
    if(step===3){reset();return}
    if(interrupted){
      step=path[6]??2
      interrupted=false
    }else step++
    render()
  }
  $('interrupt').onclick=()=>{interrupted=true;render();$('forward').focus()}
  $('visionControls').onchange=()=>{
    const filter=['none','grayscale(1)','url(#redWeak)','url(#greenWeak)'][$('vision').selectedIndex]
    $('scenario').style.filter=$('blurPreview').checked?(filter==='none'?'':filter+' ')+'blur(1.4px)':filter
    $('scenario').style.fontSize=$('largeText').value
    resetChecks()
  }
})()
