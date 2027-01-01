'use strict'
// 统计播放回调间隔，不采集像素、用户标题、链接或设备标识。
function frameMetrics(samples,hz){
 const budget=1000/hz
 const sorted=[...samples].sort((a,b)=>a-b)
 const elapsed=samples.reduce((sum,n)=>sum+n,0)
 const long=samples.filter(n=>n>=budget*1.5).length
 const missed=samples.reduce((sum,n)=>sum+Math.max(0,Math.round(n/budget)-1),0)
 const p95=sorted[Math.ceil(samples.length*.95)-1]
 const enough=samples.length>=30&&elapsed>=3000
 const pass=enough&&p95<budget*1.5&&missed/(missed+samples.length)<=.05&&sorted.at(-1)<100
 const round=n=>Number.isFinite(n)?Number(n.toFixed(2)):null
 return {targetHz:hz,budgetMs:round(budget),intervals:samples.length,durationMs:round(elapsed),
  callbackFps:round(1000*samples.length/elapsed),p95Ms:round(p95),maxMs:round(sorted.at(-1)),
  longFrames:long,estimatedMissed:missed,verdict:!enough?'样本不足':pass?'达到参考目标':'建议复核'}
}

function playbackReview(){
 const button=$('measure')
 let run=null,latest=null,hz=60
 function finish(reason){
  if(!run)return
  latest={...run.info,...frameMetrics(run.samples,run.hz)}
  if(reason){latest.verdict='已中断';latest.reason=reason}
  run=null
  button.textContent=reason?'测量中断':'流畅度'
 }
 function sample(now){
  if(!run)return false
  const [width,height]=run.info.viewport
  if(width!==innerWidth||height!==innerHeight||devicePixelRatio!==run.info.pixelRatio){
   finish('视口或像素比已改变，请重新测量。')
   show()
   return true
  }
  if(document.hidden||reducedPreview()||Number($('speed').value)!==run.info.speed){
   finish('页面不可见、减弱动态或倍速发生变化，请重新测量。')
   stop()
   return true
  }
  if(now<run.ready)return false
  if(run.last!==null&&now>run.last)run.samples.push(now-run.last)
  run.last=now
  run.start??=now
  if(now-run.start<3000)return false
  finish()
  show()
  return true
 }
 function begin(){
  document.querySelector('dialog').close()
  if(reducedPreview()||document.hidden||view==='library')return
  play(true)
  if(!playing)return
  run={hz,ready:performance.now()+300,last:null,start:null,samples:[],
   info:{format:'moka-frame-1',time:new Date().toISOString(),view,speed:Number($('speed').value),
    viewport:[innerWidth,innerHeight],pixelRatio:devicePixelRatio,
    scenes:cards.filter((_,i)=>!paused.has(i)).map(({spec})=>({
     scene:spec.scene,variant:spec.variant,duration:spec.duration,delay:spec.delay,device:[...spec.device]
    }))}}
  button.textContent='停止测量'
 }
 function show(){
  dialog('动效流畅度','当前视图预热 300 ms，循环采样 3 秒，结束后暂停。请选择设备能支持的目标刷新率。')
  const body=$('body')
  if(latest){
   const r=latest
   body.append(el('h3','上次测量 · '+r.verdict+' · '+r.targetHz+' Hz'))
   const context=el('p',r.viewport.join(' × ')+' · '+r.speed+'× · '+r.scenes.map(s=>s.scene+' / '+s.variant).join('、'))
   context.style.overflowWrap='anywhere'
   body.append(context)
   if(r.reason)body.append(el('p',r.reason))
   body.append(el('p','回调 '+(r.callbackFps??'—')+' FPS · '+r.intervals+' 个间隔 · '+r.durationMs+' ms'),
    el('p','P95 '+(r.p95Ms??'—')+' ms · 最长 '+(r.maxMs??'—')+' ms'),
    el('p','长帧 '+r.longFrames+' · 估计错过 '+r.estimatedMissed+' 次刷新'))
   if(r.verdict==='建议复核')body.append(el('p','请核对设备刷新率和节能设置，单独播放各方案，排查绘制、布局与长任务。'))
   action('下载测量 JSON',()=>download(new Blob([JSON.stringify(r,null,2)],{type:'application/json'}),'moka-frames.json'))
  }
  if(reducedPreview())body.append(el('p','当前已启用减弱动态，未启动测量。请核对静态终态。'))
  else{
   const row=el('div')
   row.className='row'
   row.style.flexWrap='wrap'
   for(const rate of [30,60,90,120]){
    const choice=el('button',rate+' Hz')
    choice.setAttribute('aria-pressed',String(hz===rate))
    choice.onclick=()=>{
     hz=rate
     for(const item of row.children)item.setAttribute('aria-pressed',String(item===choice))
    }
    row.append(choice)
   }
   body.append(row)
   action('开始测量',begin)
  }
  body.append(el('small','参考条件为至少 30 个间隔，P95 低于 1.5 帧，预计漏帧率不超过 5%，最长间隔低于 100 ms。回调节奏仅供诊断，不能证明屏幕实际呈现帧率。'))
 }
 button.onclick=()=>{if(run)finish('手动停止测量。');show()}
 return {sample,active:()=>!!run,cancel:()=>finish('播放中断或场景发生变化，请重新测量。')}
}
