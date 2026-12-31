'use strict'
;(()=>{
  const canvas=$('seriesCanvas'),cursor=$('cursor'),feed=$('feed')
  const data=Array.from({length:60},(_,i)=>Math.round(2500+9*Math.sin(i*.47)+5*Math.cos(i*1.8)+i*.4))
  const mean=i=>i<4?null:data.slice(i-4,i+1).reduce((a,b)=>a+b,0)/5
  let size=12,end=18,selected=17,timer=null,start=0
  function render(){
    // 在当前窗口内移动十字线时保持时间轴不动。
    start=Math.max(0,Math.min(start,end-size))
    if(selected<start)start=selected
    if(selected>=start+size)start=selected-size+1
    const last=Math.min(end-1,start+size-1)
    cursor.max=end-1
    cursor.value=selected
    const time=i=>'10:'+String(i).padStart(2,'0')
    $('valueAt').textContent=time(selected)+'　收盘 '+data[selected]+'　MA5 '+(mean(selected)?.toFixed(2)??'不足 5 期')+'　已更新至 '+time(end-1)
    $('zoomIn').disabled=size===6
    $('zoomOut').disabled=size===48
    feed.disabled=end===60
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    const dpr=Math.min(2,window.devicePixelRatio||1)
    canvas.width=w*dpr
    canvas.height=h*dpr
    const ctx=canvas.getContext('2d')
    ctx.scale(dpr,dpr)
    const style=getComputedStyle(canvas),ink=style.color,accent=getComputedStyle(document.querySelector('#desk a')).color
    const x=i=>44+(w-72)*(i-start)/(last-start),y=v=>h-30-(v-2480)*(h-48)/60
    function line(points,color,dash=[],weight=1){
      ctx.beginPath()
      ctx.setLineDash(dash)
      ctx.strokeStyle=color
      ctx.lineWidth=weight
      for(const [a,b] of points)ctx.lineTo(a,b)
      ctx.stroke()
    }
    ctx.fillStyle=ink
    ctx.font='12px system-ui'
    for(const price of [2480,2500,2520,2540]){
      ctx.fillText(price,2,y(price)+4)
      ctx.globalAlpha=.2
      line([[44,y(price)],[w-20,y(price)]],ink)
      ctx.globalAlpha=1
    }
    ctx.fillText(time(start),40,h-5)
    ctx.fillText(time(last),w-48,h-5)
    const close=[],ma=[]
    for(let i=start;i<=last;i++){
      close.push([x(i),y(data[i])])
      if(i>=4)ma.push([x(i),y(mean(i))])
    }
    line(close,accent,[],2.5)
    line(ma,ink,[6,4],1.5)
    const a=x(selected),b=y(data[selected])
    line([[a,10],[a,h-28]],ink,[3,3])
    line([[44,b],[w-20,b]],ink,[3,3])
    ctx.beginPath()
    ctx.arc(a,b,4,0,Math.PI*2)
    ctx.fill()
  }
  function stop(){
    clearInterval(timer)
    timer=null
    feed.textContent=end===60?'回放结束':'开始回放'
  }
  function select(index){stop();selected=index;render()}
  canvas.onpointerdown=e=>{
    const fraction=(e.clientX-canvas.getBoundingClientRect().left-44)/(canvas.clientWidth-72)
    select(start+Math.round(Math.max(0,Math.min(1,fraction))*(Math.min(end,size)-1)))
  }
  cursor.oninput=()=>select(+cursor.value)
  $('zoomIn').onclick=()=>{size/=2;render()}
  $('zoomOut').onclick=()=>{size*=2;render()}
  $('latest').onclick=()=>select(end-1)
  $('resetFeed').onclick=()=>{end=18;size=12;select(17)}
  feed.onclick=()=>{
    if(timer!==null){stop();return}
    feed.textContent='暂停回放'
    timer=setInterval(()=>{
      end++
      selected=end-1
      if(end===60)stop()
      render()
    },1000)
  }
  window.addEventListener('hashchange',stop)
  document.addEventListener('visibilitychange',stop)
  new ResizeObserver(render).observe(canvas)
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['data-mode']})
  render()
})()
