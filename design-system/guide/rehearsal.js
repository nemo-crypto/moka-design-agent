'use strict'
;(()=>{
  let frame=null
  const seek=$('seek'),quiet=$('quiet'),play=$('playMotion')
  const preference=matchMedia('(prefers-reduced-motion: reduce)')
  quiet.checked=preference.matches
  const config=()=>({
    durationMs:Number($('lengthMs').value),entryEnd:Number($('entryEnd').value)/100,
    badgeStart:Number($('badgeStart').value)/100,curve:['easeOutCubic','linear','smoothstep'][$('curve').selectedIndex],
    reduced:quiet.checked
  })
  function draw(){
    const {durationMs,entryEnd,badgeStart,curve,reduced}=config()
    const t=reduced?1:seek.value/1000
    function progress(start,end){
      const x=Math.min(1,Math.max(0,(t-start)/(end-start)))
      return curve==='linear'?x:curve==='smoothstep'?x*x*(3-2*x):1-(1-x)**3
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
    ['钱包签名','核对请求站点和授权范围','等待模拟签名','已签名，尚未广播','用户拒绝签名，本次操作已取消。','返回核对']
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
      if(path[0]==='钱包签名')step=1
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
