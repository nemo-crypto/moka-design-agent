// 以绝对毫秒驱动每帧，预览、导出和复验共用同一绘制入口。
const clamp=x=>Math.min(1,Math.max(0,x)),tau=2*Math.PI
function easing(curve,p){
 const [x,y,a,b]=curve
 const at=(v,w,t)=>3*v*t*(1-t)**2+3*w*t*t*(1-t)+t**3
 if(p<=0||p>=1)return clamp(p)
 let lo=0,hi=1
 for(let i=0;i<16;i++){
  const t=(lo+hi)/2
  if(at(x,a,t)<p)lo=t;else hi=t
 }
 return at(y,b,(lo+hi)/2)
}
const images=new Map()
function artwork(src){
 if(!images.has(src)){
  if(images.size>=12)images.delete(images.keys().next().value)
  const img=new Image();img.src=src;images.set(src,img)
 }
 return images.get(src)
}
function prepareArtwork(spec){
 return spec.art ? artwork(spec.art).decode() : Promise.resolve()
}
function transformAt(keys,t){
 if(!keys?.length)return [0,0,1,1]
 const i=keys.findIndex(k=>k[0]>=t)
 if(i<=0)return keys[i===0?0:keys.length-1].slice(1)
 const a=keys[i-1],b=keys[i]
 return a.slice(1).map((v,j)=>v+(b[j+1]-v)*(t-a[0])/(b[0]-a[0]))
}
const glyphSegmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null
const glyphCache=new Map()
function glyphs(value){
 if(!glyphCache.has(value)){
  if(glyphCache.size>=128)glyphCache.delete(glyphCache.keys().next().value)
  glyphCache.set(value,glyphSegmenter?Array.from(glyphSegmenter.segment(value),v=>v.segment):Array.from(value))
 }
 return glyphCache.get(value)
}
const captionNames=new Map(TOKENS.scenes.map(([key,name])=>[key,name]))
const defaultCaption=scene=>captionNames.get(scene)
const seamlessScene=id=>/^fx-(pulse|words)-/.test(id)
function draw(canvas,s,ms){
 const {scene,variant:v,title,duration,delay,theme,device}=s
 const [w,h]=device
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const c=canvas.getContext('2d'),dark=theme==='dark'
 const bg=dark?'#101117':'#f7f8fc',fg=dark?'#fafaff':'#15152a',sub=dark?'#a3a6b9':'#555870'
 const accent=s.color,red=scene==='error'?'#fa655c':accent
 const t=s.reduced?1:clamp((ms-delay)/duration)
 const seamless=seamlessScene(scene)&&!s.art
 const [ambient,p,q,label]=seamless?[1,1,1,1]:(s.tracks||TOKENS.tracks).map(([,a,b])=>easing(s.curve?.length?s.curve:TOKENS.easing[s.ease],(t-a)/(b-a)))
 const z=s.thumbnail?Math.min(w/425,h/374):Math.min(w/440,h/540,1.8)
 const hidden=s.hidden||[]
 c.clearRect(0,0,w,h)
 if(!s.transparent&&!hidden.includes(0)){c.fillStyle=bg;c.fillRect(0,0,w,h)}
 c.save();c.translate(w/2,h/2);c.scale(z,z)
 function path(color,width){c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke()}
 function disk(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
 function box(x,y,w,h,r,col){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()}
 function text(str,x,y,size,col,max=390,align='center'){
  c.textAlign=align;c.font='600 '+size+'px "Helvetica Neue","PingFang SC",sans-serif';c.fillStyle=col;c.fillText(str,x,y,max)
 }
 function line(points,col,width=2){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));path(col,width)}
 c.translate(0,s.thumbnail?0:-36)
 if(v===1&&!hidden.includes(0)){
  const glow=c.createRadialGradient(0,0,4,0,0,190)
  glow.addColorStop(0,red+(dark?'35':'20'));glow.addColorStop(1,red+'00')
  c.globalAlpha=ambient;disk(0,0,190,glow)
 }
 c.globalAlpha=s.opacity+(1-s.opacity)*p
 c.save()
 const scale=s.scale+(1-s.scale)*p
 const [dx,dy,zoom,alpha]=transformAt(s.keys,t)
 c.globalAlpha*=alpha; c.translate(dx,dy);c.scale(scale*zoom,scale*zoom)
 const reward=scene==='reward'
 const [,start,finish]=(s.tracks||TOKENS.tracks)[2]
 const phase=clamp((t-start)/(finish-start))
 const panel=dark?'#252633':'#ffffff'
 if(hidden.includes(1)){
  // 只保留背景与标题。
 }else if(s.art){
  const img=artwork(s.art)
  if(img.naturalWidth)c.drawImage(img,-110,-110,220,220)
 }else if(scene.startsWith('fx-')){
  const progress=seamless?t%1:phase
  drawPreset(scene,{c,box,line,disk,text,accent,fg,sub,panel,bg,v,caption:title,still:s.reduced,
   control:s.control,progress,t:seamless?progress:clamp(easing(s.curve?.length?s.curve:TOKENS.easing[s.ease],phase))})
 }else if((reward||scene==='paid'||scene==='success')&&v===0){
  const width=254-184*q
  box(-width/2,-35,width,70,18,accent)
  if(q<.35)text(reward?'领取奖励':scene==='paid'?'到账确认':'确认',0,7,19,fg)
  else{c.setLineDash([68*clamp((q-.35)/.65),90]);line([[-16,0],[-5,11],[17,-12]],'#fff',5);c.setLineDash([])}
 }else if((reward||scene==='paid')&&v===2){
  box(-162,-115,324,130,20,panel)
  text('可用余额',0,-77,16,sub)
  text((1200+20*clamp((phase-.68)/.32)).toFixed(2),0,-24,37,fg)
  c.save();c.translate(-86*Math.sin(phase*Math.PI),110-126*phase)
  c.globalAlpha*=clamp((.86-phase)*6)
  box(-52,-22,104,44,22,accent);text('+20.00',0,6,18,'#fff');c.restore()
 }else if(reward){
  const ramp=(x,y,u,w,...colors)=>{
   const g=c.createLinearGradient(x,y,u,w)
   colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
  }
  const gold=ramp(-15,0,15,0,'#e69625','#fff4ae','#ffcd56','#f8971c')
  const lift=1-(1-clamp((phase-.16)*2.65))**3
  const burst=Math.sin(Math.PI*clamp(phase*1.45))
  const flight=clamp(phase*1.52)
  const shade=c.createRadialGradient(0,0,0,0,0,115)
  shade.addColorStop(0,dark?'#000c':'#45327a50');shade.addColorStop(1,'#33245200')
  c.save();c.translate(-10,129);c.scale(1.25,.18);disk(0,0,115,shade);c.restore()
  c.save()
  c.translate(0,12*Math.sin(Math.PI*clamp(phase*4)))
  box(-79,12,158,48,13,ramp(0,12,0,54,'#342160',accent))
  path('#cfbbff',3)
  const light=c.createRadialGradient(0,10,0,0,10,132)
  light.addColorStop(0,'#fff4b9');light.addColorStop(.35,'#ffb73570');light.addColorStop(1,'#ffab2600')
  c.save();c.globalAlpha*=lift;disk(0,10,132,light);c.restore()
  // 星章从盒体后方升起，在顶点轻微回落。
  c.save();c.translate(0,72-145*lift-18*burst);c.rotate(-.55*(1-lift)+.09*burst)
  c.scale(.35+.65*lift,.35+.65*lift)
  function star(y,fill){
   const pts=Array.from({length:10},(_,i)=>{
    const a=i*tau/10-Math.PI/2,r=i%2?33:56
    return [Math.cos(a)*r,y+Math.sin(a)*r]
   })
   c.beginPath()
   for(let i=0;i<10;i++){
    const [x,b]=pts[i],[u,v]=pts[(i+1)%10]
    if(!i)c.moveTo((x+u)/2,(b+v)/2)
    const [m,n]=pts[(i+2)%10]
    c.arcTo(u,v,m,n,7)
   }
   c.closePath();c.fillStyle=fill;c.fill()
  }
  c.shadowColor='#f5a5228a';c.shadowBlur=v?32:0;star(7,'#cc6614');c.shadowBlur=0
  star(0,ramp(-25,-50,24,43,'#fffef0','#ffed81','#ffbd21','#ff8909'));path('#ffdf78',2)
  c.save();c.scale(.7,.7);star(-1,ramp(0,-37,0,38,'#ffbe2b','#ffed94'));c.restore()
  c.restore()
  box(-80,39,160,88,12,ramp(-80,34,77,134,'#e6d5ff',accent,'#45269a'))
  box(-80,39,160,10,5,'#fff3')
  box(-15,39,30,88,2,gold)
  box(-80,39,160,88,12,'#ffffff00');path('#ffffff38',1)
  c.restore()
  // 盒盖沿左侧翻落，丝带与盖子保持在同一个坐标系。
  c.save();c.translate(-110*flight,26+30*flight-116*4*flight*(1-flight))
  c.rotate(-1.13*flight)
  c.scale(1-.17*flight,1-.17*flight)
  c.shadowColor='#15082d55';c.shadowBlur=12;c.shadowOffsetY=6
  box(-89,-17,178,37,8,ramp(0,-17,0,20,'#e3d3ff',accent,'#5835ae'))
  c.shadowColor='transparent';box(-15,-17,30,37,2,gold)
  for(const side of [-1,1]){
   c.save();c.scale(side,1);c.beginPath();c.moveTo(2,-20)
   c.bezierCurveTo(35,-82,84,-19,2,-20)
   path(ramp(0,-51,0,-17,'#fff2a6','#ffbf34','#dc7212'),10);c.restore()
  }
  box(-11,-33,22,17,6,gold);c.restore()
 }else if(['wallet','sign','confirm','withdraw','transfer'].includes(scene)){
  for(const side of [-1,1]){
   box(side*112-48,-43,96,86,15,panel);path(accent,2)
   text(side<0?'A':'B',side*112,7,22,fg)
  }
  if(scene==='sign'){
   line([[-44,10],[-18,-22],[-28,17],[24,-9],[42,9]].slice(0,1+Math.floor(4*q)),accent,4)
  }else if(scene==='confirm'){
   for(let i=0;i<3;i++)box(-42+30*i,-11,22,22,5,q>=(i+1)/3?accent:sub)
  }else{
   line([[-64,0],[64,0]],sub,2)
   disk(-55+110*(scene==='withdraw'?.65:1)*q,0,8,accent)
   if(scene==='wallet')disk(55-110*q,0,8,fg)
  }
 }else if(['order','cancel','fill','upload'].includes(scene)){
  box(-168,-71,336,142,18,panel)
  text({order:'委托',cancel:'撤单',fill:'成交',upload:'上传'}[scene],0,-20,21,fg)
  box(-135,8,270,8,4,sub+'40')
  const progress=scene==='cancel'?1-q:scene==='order'?q/3:q
  box(-135,8,270*progress,8,4,accent)
  text(scene==='order'?'已受理 · 等待撮合':Math.round(progress*100)+'%',0,48,15,sub)
 }else if(['offline','empty','retry'].includes(scene)){
  if(scene==='empty'){
   box(-72,-45,144,94,16,panel);path(sub,2)
   line([[-69,5],[-24,5],[-13,20],[13,20],[24,5],[69,5]],sub,3)
  }else{
   for(let i=1;i<=3;i++){c.beginPath();c.arc(0,43,30*i,-2.32,-.82);path(scene==='retry'&&q>i/4?accent:sub,7)}
   if(scene==='offline')line([[-66,-61],[-66+132*q,-61+122*q]],'#ec655e',6)
  }
 }else if(['delete','add','expand'].includes(scene)){
  const k=scene==='delete'?1-q:q
  for(let i=0;i<3;i++){
   c.save();if(i===1)c.globalAlpha*=k
   const y=-109+i*68+(i===2?(k-1)*68:0)
   box(-155,y,310,54+(i===1&&scene==='expand'?50*k:0),12,i===1?accent:panel)
   box(-130,y+21,125,9,4,i===1?'#ffffffaa':sub);c.restore()
   if(i===1&&scene==='expand')c.translate(0,50*k)
  }
 }else if(['success','paid','error','loading','logo'].includes(scene)){
  const grad=c.createLinearGradient(-58,-70,65,68)
  grad.addColorStop(0,'#fff');grad.addColorStop(.18,red);grad.addColorStop(.7,red);grad.addColorStop(1,'#17132b')
  c.shadowColor=red+'77';c.shadowBlur=v===1?24:0;disk(0,0,73,grad);c.shadowBlur=0
  disk(0,0,69,panel);disk(0,0,67,red+'24')
  c.beginPath();c.arc(0,0,63,-1.57+t*(scene==='loading'?tau:0),-1.57+(scene==='loading'?tau*(t+.67):tau*q));path(red,3)
  c.globalAlpha*=q
  if(scene==='error'){line([[-19,-19],[19,19]],fg,7);line([[-19,19],[19,-19]],fg,7)}
  else if(scene==='logo'||scene==='loading')text(({logo:'M',loading:'···'})[scene],0,15,46,fg)
  else{c.setLineDash([90*q,110]);line([[-26,0],[-8,18],[28,-19]],fg,8);c.setLineDash([])}
 }else if(['skeleton','progress','toast','dialog','popover','pull','drag','rank'].includes(scene)){
  if(scene==='skeleton'){
   box(-155,-80,310,160,20,panel);c.clip()
   for(let i=0;i<3;i++)box(-130,-50+i*40,235-38*i,19,9,sub+'44')
   const x=-240+480*t,g=c.createLinearGradient(x-66,0,x+66,0)
   g.addColorStop(0,'#ffffff00');g.addColorStop(.5,'#ffffff45');g.addColorStop(1,'#ffffff00');box(-160,-80,320,160,0,g)
  }else if(scene==='progress'){
   box(-135,0,270,10,5,sub+'55');box(-135,0,270*q,10,5,accent);text(Math.round(q*100)+'%',0,-20,24,fg)
  }else if(scene==='toast'){
   const labels=['已保存修改','已复制链接','同步需要稍候']
   for(let i=0;i<3;i++){
    const enter=1-(1-clamp((t-.21*i)/.38))**3
    c.save();c.globalAlpha*=enter;c.translate(0,(i-1)*72-24*(1-enter))
    box(-147,-30,294,60,16,panel)
    disk(-117,0,12,accent)
    text(['✓','↗','i'][i],-117,5,15,'#171821')
    text(labels[i],0,6,17,fg);text('×',122,6,18,sub)
    c.restore()
   }
  }else if(scene==='drag'||scene==='rank'){
   for(let i=2;i>=0;i--){
    const y=-78+i*78+(i===0?2:-1)*78*p
    box(-137,y-30,274,60,12,i?panel:accent)
    text(['A     128','B     216','C     192'][i],0,y+6,18,i?fg:'#fff')
   }
  }else if(scene==='pull'){
   c.translate(0,100*Math.sin(Math.PI*t))
   c.beginPath();c.arc(0,-87,17,t*12,t*12+5);path(accent,4)
   for(let i=0;i<3;i++)box(-126,-49+i*44,252,33,9,panel)
  }else{
   c.translate(0,(1-p)*-80)
   if(scene==='dialog'){
    box(-134,-82,268,164,18,panel);text('保存修改？',0,-16,21,fg);box(-105,20,210,40,10,accent);text('确认',0,47,16,'white')
   }else{
    box(-110,-30,220,60,16,panel)
    if(scene==='popover'){c.save();c.translate(0,30);c.rotate(.785);box(-8,-8,16,16,1,panel);c.restore()}
    text('查看详情',0,7,18,fg)
   }
  }
 }else if(scene==='cube'){
  const pts=Array.from({length:8},(_,i)=>{
   const x=(i&1?1:-1)*73,y=(i&2?1:-1)*73,z=(i&4?1:-1)*73,a=t*tau+.65
   const X=x*Math.cos(a)-z*Math.sin(a),Z=x*Math.sin(a)+z*Math.cos(a),Y=y*.9-Z*.436,D=y*.436+Z*.9,k=480/(480+D)
   return [X*k,Y*k,D]
  })
  const faces=[[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]]
  const depth=f=>f.reduce((a,i)=>a+pts[i][2],0)
  faces.sort((a,b)=>depth(b)-depth(a)).forEach((f,i)=>{
   line([...f,f[0]].map(k=>pts[k]),red);c.fillStyle=red+['12','20','30','50','80','bb'][i];c.fill()
  })
 }else if(scene==='switch'){
  box(-72,-40,144,80,40,sub);c.save();c.globalAlpha*=p;box(-72,-40,144,80,40,accent);c.restore();disk(-32+64*p,0,33,'white')
 }else if(scene==='button'){
  const k=1-.085*Math.sin(t*Math.PI)
  c.scale(k,k);box(-105,-32,210,64,17,accent);text('确认',0,7,20,'white')
 }else if(scene==='focus'){
  box(-153,-32,306,64,14,panel);path(accent,1+2*p);text('Email',-103,-24*p+5,17-4*p,fg)
  if(q>.1)line([[-126,0],[-126,18]],accent)
 }else if(scene==='number'){
  box(-184,-73,368,146,22,panel)
  text('USD',0,-36,13,sub)
  const from='2,500.00',to='3,220.86'
  c.save();c.beginPath();c.rect(-164,-19,328,55);c.clip()
  for(let i=0;i<to.length;i++){
   const x=(i-3.5)*31
   if(from[i]===to[i]){text(to[i],x,24,44,fg);continue}
   const phase=clamp((p-0.025*(7-i))/.825)
   const start=Number(from[i]),steps=(Number(to[i])-start+10)%10
   const offset=steps*phase
   for(let j=Math.floor(offset);j<=Math.ceil(offset);j++){
    text(String((start+j)%10),x,24+(j-offset)*55,44,fg)
   }
  }
  c.restore()
 }else if(scene==='chart'){
  box(-172,-90,344,180,20,panel)
  const points=Array.from({length:101},(_,i)=>[-145+2.9*i,50-i+Math.sin(i/6)*17])
  line(points.slice(0,1+Math.round(q*100)),accent,4)
 }else{
  c.save();box(-158,-109,316,218,20,panel);c.clip()
  for(let i=0;i<5;i++)box(-129,-75+i*42,220-i%2*65,13,6,sub+'45')
  const x=scene==='page'?315*(1-p):scene==='swipe'?-96*p:0
  const y=scene==='sheet'?220-145*p:scene==='scroll'?210-270*p:58
  if(scene==='swipe')box(55,-51,105,65,9,'#e44756')
  box(-158+x,-109+y,316,218,18,accent);text('02',x,y-59,22,'white');c.restore()
 }
 c.restore()
 if(!s.thumbnail&&!hidden.includes(2)&&title&&(!scene.startsWith('fx-words-')||s.art)){
  c.globalAlpha=label
  c.font='600 26px "Helvetica Neue","PingFang SC",sans-serif'
  const lines=['']
  if(c.measureText(title).width<=386)lines[0]=title
  else for(const char of glyphs(title)){
   if(c.measureText(lines.at(-1)+char).width>386)lines.push('')
   lines[lines.length-1]+=char
  }
  lines.forEach((line,i)=>text(line,0,199+(1-label)*14+32*i,26,fg))
 }
 c.restore()
}

// 组合预设使用绝对进度和固定序列，支持回拖、逐帧及离线导出。
function drawPreset(scene,ctx) {
 const {c,box,line,disk,text,accent,fg,sub,panel,bg,t,v}=ctx
 const [,family,shape,action]=scene.split('-')
 const k=Number(shape),a=Number(action)
 const colors=[accent,'#43cfb1','#ffa856','#ff7296','#58acff']
 const color=i=>colors[(i+k)%5]
 const {sin,cos,abs,pow,PI}=Math
 const ease=x=>1-(1-clamp(x))**3
 const wave=sin(PI*t),spin=t*tau
 const point=(r,angle)=>[r*cos(angle),r*sin(angle)]
 const each=(n,fn)=>{for(let i=0;i<n;i++)fn(i,i/n)}
 function place(x,y,r,sx,sy,fn){
  c.save();c.translate(x,y);c.rotate(r);c.scale(sx,sy);fn();c.restore()
 }
 function arc(r,start,end,col,width){
  c.beginPath();c.arc(0,0,r,start,end);c.lineWidth=width;c.strokeStyle=col;c.lineCap='round';c.stroke()
 }
 function polygon(n,r,col,inner=1){
  c.beginPath()
  each(n*2,(j,u)=>c.lineTo(...point(r*(j%2?inner:1),u*tau-PI/2)))
  c.closePath();c.fillStyle=col;c.fill()
 }
 const grow=(i,n)=>ease((t-i/n*.55)/.45)
 if(family==='pulse'){
  const n=[32,52,72][v],palette=[accent,'#36d9bc','#65c5ff','#e982fa','#ffbd61']
  function sparkle(x,y,angle,strength,index){
   const size=.22+.78*strength,ink=palette[index%5]
   place(x,y,angle,size,size,()=>{
    c.globalAlpha*=.38+.62*strength
    if(k===0){disk(0,0,9,ink+'38');disk(0,0,4,ink)}
    if(k===1){disk(0,0,8,ink);disk(-2,-2,3,'#ffffffa0')}
    if(k===2)polygon(4,10,ink,.86)
    if(k===3)box(-3,-11,6,22,3,ink)
    if(k===4)polygon(4,12,ink,.32)
   })
  }
  if(a===3){
   each(81,i=>{
    const x=i%9-4,y=Math.floor(i/9)-4,r=Math.hypot(x,y)
    const h=.5+.5*cos(spin-r*1.6)
    sparkle(x*29,y*29,spin+r,h,Math.floor(r))
   })
  }else each(n,(i,u)=>{
   const h=u*tau,b=h+spin,side=i%2?1:-1
   let x,y,r=b,p=.6+.4*cos(h)
   switch(a){
    case 0:[x,y]=point(105+11*sin(3*b),b);p=(1-u)**2;break
    case 1:x=292*(u-.5);y=side*66*sin(1.5*h+spin);p=.55+.45*side*cos(1.5*h+spin);r=h+spin;break
    case 2:x=144*sin(b);y=75*sin(2*b);r=Math.atan2(-cos(b),cos(2*b));p=.55+.45*cos(2*h);break
    case 4:[x,y]=point(14+125*u,h*3+spin);r=h*3+spin;p=.6+.4*sin(5*h-spin);break
    case 5:x=310*(u-.5);y=side*38+29*sin(2*h-spin)+15*sin(3*h+spin);p=.6+.4*cos(h+spin);break
    case 6:r=h+spin*side;[x,y]=point(65+side*14+7*cos(8*r),r);x+=side*63;p=.8;break
    case 7:[x,y]=point(88+32*sin(6*h+spin)+12*cos(spin),h);p=.58+.42*cos(6*h+spin);break
   }
   sparkle(x,y,r,p,Math.floor(u*5))
  })
  return
 }
 if(family==='words'){
  const {caption,still}=ctx
  const custom=caption&&caption!==defaultCaption(scene)
  const message=custom?caption:defaultCaption(scene).split(' · ')[0]
  const letters=glyphs(message),n=letters.length,step=Math.min(49,314/Math.min(n,12))
  const rows=Math.ceil(n/12),amplitude=still?0:[9,15,22][v]
  each(n,(i,u)=>{
   const row=Math.floor(i/12),length=Math.min(12,n-row*12)
   const phase=spin-u*tau,w=.5+.5*cos(phase),peak=w**4
   let x=(i%12-(length-1)/2)*step,y=(row-(rows-1)/2)*70,scale=1,alpha=1
   if(!still){
    if(a===0)y-=peak*amplitude*1.8
    if(a===1){y+=amplitude*sin(phase);scale=1+.16*cos(phase)}
    if(a===2)alpha=.16+.84*clamp((.5+.5*cos(spin))*n-i)
    if(a===3)alpha=.44+.56*peak
    if(a===4)scale=.45+.55*w
    if(a===6)x*=.84+.16*cos(spin)
   }
   place(x,y,0,1,scale,()=>{
    c.globalAlpha*=alpha
    text(letters[i],0,step*.3,step*.83,a===3&&peak>.55?accent:fg)
   })
  })
  const bottom=48+(rows-1)*35
  if(a===2&&!still){
   const pos=(.5+.5*cos(spin))*n,row=Math.min(rows-1,Math.floor(pos/12))
   box((pos-row*12-Math.min(12,n-row*12)/2)*step,(row-(rows-1)/2)*70-19,3,38,1,accent)
  }
  if(a===5)each(3,i=>disk((i-1)*24,bottom-amplitude*Math.max(0,sin(spin-i*1.3)),6,color(i)))
  if(a===7){box(-104,bottom,208,5,3,sub+'45');box(-27-77*cos(spin),bottom,54,5,3,accent)}
  return
 }
  const section={payout:'WITHDRAW',limit:'LIMIT ORDER',redeem:'REDEMPTION',multisig:'MULTISIG',nft:'COLLECT',dao:'GOVERNANCE',launch:'LAUNCHPAD',dapp:'PERMISSIONS',explore:'EXPLORER',copilot:'ASSISTANT',depth:'ORDER BOOK',promoextra:'CAMPAIGN',bridge:'BRIDGE',pool:'LIQUIDITY',stake:'STAKING',earn:'EARN',p2p:'P2P',copy:'COPY',grid:'GRID BOT',rwa:'RWA',drop:'AIRDROP',futures:'FUTURES',quotes:'MARKETS',assets:'ASSETS',chain:'ONCHAIN',auth:'SECURITY',rewards:'REWARDS',cex:'EXCHANGE',dex:'DEX',defi:'DeFi',wallet:'WALLET'}[family]
 if(section){
  const green='#34d3a0',rose=bg==='#101117'?'#ff8196':'#be294b',gold=bg==='#101117'?'#ffc364':'#994700'
  const teal=bg==='#101117'?green:'#087458'
  const f=ctx.progress,b=f*tau,bounce=sin(f*PI),soft=sub+'29'
  const progress=(x,y,width,n,ink=accent)=>{
   box(x,y,width,9,5,soft);box(x,y,width*clamp(n),9,5,ink)
  }
  const label=(msg,ink=fg)=>text(msg,0,103,16,ink,315)
  const coin=(x,y,name,ink,r=31)=>{
   disk(x,y,r+5,ink+'30');disk(x,y,r,ink)
   text(name,x,y+5,15,'#121729',r*1.75)
  }
  function route(left,right,info,{reverse=false,split=false,wait=false}={}){
   const offset=reverse?cos(PI*f):1
   for(const sign of split?[-1,1]:[0]){
    const xy=u=>[176*u-88,-4+sign*39*sin(u*PI)]
    line(Array.from({length:25},(_,i)=>xy(i/24)),soft,5)
    const d=split&&sign===1?f*f:f
    disk(...xy(d),7,accent)
    if(split)text(sign===1?'30%':'70%',0,sign*59,13,sub)
   }
   coin(-114*offset,-4-46*(reverse?bounce:0),left,'#9e94ff')
   coin(114*offset,-4+46*(reverse?bounce:0),right,green)
   label(info,wait?gold:fg)
  }
  function stamp(state,info,kind){
   const ink=kind==='error'?rose:kind==='ok'?teal:gold
   place(0,-26,0,1,1,()=>{
    disk(0,0,51,ink+'20')
    if(kind==='wait'){
     arc(48,b,b+4.6,ink,5)
     each(3,i=>disk(i*17-17,5*sin(b-i),4,ink))
    }else{
     arc(48,-PI/2,tau*t-PI/2,ink,5)
     if(kind==='ok')line([[-21,0],[-5,16],[24,-18]],ink,7)
     else {line([[-15,-15],[15,15]],ink,6);line([[-15,15],[15,-15]],ink,6)}
    }
   })
   text(state,0,60,22,fg);label(info,ink)
  }
  function meter(title,value,ratio,info,ink=teal){
   text(title,0,-50,17,sub);text(value,0,10,39,fg,294)
   progress(-144,44,288,ratio*t,ink);label(info,ink)
  }
  function pair(title,left,right,info,ink=teal){
   text(title,0,-51,17,sub)
   text(left,-88,10,23,fg,125);text('→',0,10,24,accent)
   text(right,88,10,23,ink,125)
   progress(-146,43,292,t,ink);label(info)
  }
  function blocks(n,info){
   each(6,i=>{
    const lit=i<n
    const h=lit?grow(i,6):.2
    box(-138+i*47,-30-12*h,39,55+12*h,8,lit?accent:soft)
    text(String(i+1),-119+i*47,4,16,lit?'#fff':sub)
   })
   label(info,gold)
  }
  box(-182,-138,364,276,23,panel)
  text(section,-103,-101,15,sub);text('模拟',131,-101,13,sub)
  line([[-155,-84],[155,-84]],soft,1)
  const value=ctx.control
  const count=(n)=>Math.round(n*t)
  const level=(n)=>value??count(n)
  const segments=(n,active,ink)=>{
   const size=290/n
   each(n,i=>box(-145+i*size,34,size-5,13,4,i<active?ink:soft))
  }
  function trend(points,ink){
   const last=Math.max(1,Math.round((points.length-1)*t))
   line(points.slice(0,last+1),ink,3)
   disk(...points[last],5,ink)
  }
  // 业务流程只传入演示参数，独立画板使用相同的默认值。
  function journey(names,active,info,ink=teal){
   const x=i=>-117+i*234/(names.length-1)
   line([[-117,-14],[117,-14]],soft,5)
   const head=x(Math.max(0,active-1)+Math.min(active,1)*t)
   line([[-117,-14],[head,-14]],ink,4)
   each(names.length,i=>{
    const done=i<active||(i===active&&t>=.98)
    disk(x(i),-14,19,done?ink:panel)
    disk(x(i),-14,done?6:10,done?panel:soft)
    text(names[i],x(i),39,14,done?fg:sub,68)
   })
   disk(head,-14,6,ink)
   label(info,ink)
  }
  function tiles(names,active,ink=teal){
   each(names.length,i=>{
    const x=(i-(names.length-1)/2)*58,lit=i<active
    const y=lit?-14*grow(i,names.length):0
    box(x-25,y-35,50,70,10,lit?ink+'2a':soft)
    text(names[i],x,y+6,16,lit?ink:sub,46)
    if(lit)disk(x,y+22,3,ink)
   })
  }
  function records(rows,active,info){
   rows.forEach(([name,amount],i)=>{
    const y=-51+i*49+9*(1-grow(i,rows.length)),selected=i===active
    box(-143,y-24,286,37,9,selected?accent+'36':soft)
    text(name,-74,y,16,fg,122);text(amount,69,y,16,selected?fg:sub,130)
   })
   label(info)
  }
  if(family==='payout'){
   const n=value??100,net=(n-1)+' USDC'
   if(k===0)meter('提币 · USDC',n+' USDC',n/500,'手续费 1 USDC',accent)
   else if(k===1||k===2){
    const ink=k===1?teal:rose
    for(const side of [-1,1]){
     const x=side*96
     box(x-52,-49,104,81,14,ink+'20')
     text(side<0?'发送':'接收',x,-19,14,sub)
     text(side<0&&k===2?'Base':'Arbitrum',x,10,19,ink)
    }
    line([[-44,-9],[-44+(k===1?88:32)*t,-9]],ink,3)
    if(k===1)disk(-44+88*t,-9,5,ink)
    else for(const d of [-1,1])line([[-7,-9-7*d],[7,-9+7*d]],ink,3)
    label(k===1?'核对收款网络':'网络不同 · 已拦截',ink)
   }else if(k===3)records([['收款地址','…A82C'],['手续费','1 USDC'],['预计收到',net]],2,'Arbitrum · 提交前复核')
   else if(k===4)journey(['提交','广播','确认','入账'],1,net+' · TX-81')
   else if(k===5)stamp('等待入账','TX-81 · 请勿重复提交','wait')
   else if(k===6)stamp('已到账',net+' · TX-81','ok')
   else stamp('已取消','未广播 · 未扣款','error')
  }else if(family==='limit'){
   const n=value??4
   if(k===0)meter('限价卖出 · ETH',n+' ETH',n/20,'限价 2,000 USDC',accent)
   else if(k===1)pair('模拟成交预览',n+' ETH',n*2000+' USDC','全量按限价成交 · 未计费用')
   else if(k===2){
    line([[-140,-36],[140,-36]],gold,2)
    text('限价 2,000',76,-48,15,gold)
    const pts=Array.from({length:48},(_,i)=>{const u=i*t/47;return [-140+280*u,52-58*u+12*sin(u*15)]})
    line(pts,accent,4);disk(...pts[47],6,accent);label('等待触价 · 0 / '+n+' ETH')
   }else if(k===7)stamp('已过期','未成交 · 0 ETH','error')
   else{
    const filled=k===6?1:.4,ink=k===4?gold:teal
    text(['部分成交','撤单待核实','已撤销余量','全部成交'][k-3],0,-57,18,ink)
    each(10,i=>box(-144+29*i,19-48*grow(i,10),24,50,5,i<filled*10?ink:soft))
    text('成交 '+(filled*n).toFixed(1)+' / '+n+' ETH',0,63,18,fg)
    label(k===5?'已撤 '+(.6*n).toFixed(1)+' ETH':k===4?'等待最终状态':'成交额 '+n*(k===6?2000:800)+' USDC',ink)
   }
  }else if(family==='redeem'){
   const n=value??40,amount=n*2+' USDC'
   if(k===0)meter('申请赎回',n+' 份',n/100,'模拟份额 · 1 份 = 2 USDC',accent)
   else if(k===1)pair('试算到账',n+' 份',amount,'待提交 · 尚未锁定')
   else if(k===2||k===3){
    each(4,i=>{
     const x=(i-1.5)*74-(k===3?74*t:0),active=i===2
     if(x< -147)return
     const y=active?-9*bounce:0
     box(x-31,y-42,62,68,10,active?accent:soft)
     text('#'+(16+i),x,y-2,16,active?'#fff':sub)
    })
    label('#18 · '+n+' 份'+(k===2?' · 排队中':' · 顺延到下一批'),gold)
   }else if(k===4)meter('可领取',amount,1,'批次结算完成')
   else if(k===5)stamp('领取待确认','#18 · '+amount,'wait')
   else if(k===6)stamp('已领取',amount+' · 剩余 0','ok')
   else stamp('已释放',n+' 份 · 申请已撤回','ok')
  }else if(family==='multisig'){
   const n=value??800,amount=n+' USDC'
   if(k===0)meter('多签钱包支出',amount,n/5000,'签名门槛 2 / 3',accent)
   else if(k===1)records([['提案','#42'],['收款方','…B12D'],['转账',amount]],2,'待签名 · 0 / 2')
   else if(k<=4){
    const ready=k===4
    each(3,i=>{
     const x=(i-1)*104,y=-15+16*(1-grow(i,3))
     const ink=i===0||ready&&i===1?teal:k===3&&i===1?rose:sub
     disk(x,y,35,ink+'24')
     place(x,y,0,1,1,()=>arc(34,-PI/2,tau*grow(i,3)-PI/2,ink,3))
     text(ready?['签名 1','签名 2','备用'][i]:['A',k===3?'拒绝':'B','C'][i],x,y+5,15,ink)
    })
    text(ready?'2 / 2 · 尚未执行':'1 / 2 · 等待联署',0,53,18,fg);label(amount)
   }else if(k===5)stamp('余额不足','未广播 · '+amount,'error')
   else if(k===6)journey(['签名','复核','广播','执行'],2,amount+' · 等待回执')
   else stamp('执行成功','#42 · '+amount,'ok')
  }else if(family==='nft'){
   const serial=value??7,code='#'+String(serial).padStart(3,'0')
   if(k<2||k===4){
    const sides=3+serial%6,ink=colors[serial%5]
    for(const side of k===0?[-1,1]:[]){
     place(side*(103+14*t),0,side*.16,.65,.65,()=>{
      box(-59,-78,118,156,16,soft)
      polygon(4,37,sub,.6)
     })
    }
    place(k===1?-78:0,0,(1-t)*.26,.78+t*.22,.78+t*.22,()=>{
     box(-62,-77,124,154,14,ink+'30')
     each(6,i=>place(0,-6,serial*.1+i*.18+f*.6,1,1,()=>polygon(sides,56-i*8,i%2?panel:ink,.7)))
     disk(0,-6,5,gold)
     text(code,0,65,14,fg)
    })
    if(k===1){
     text('棱镜系列',69,-30,19,fg)
     text(sides+' 个顶点',69,2,15,sub)
     text('色组 0'+(serial%5+1),69,31,15,ink)
    }
    if(k===4)each(10,(i,u)=>disk(...point(78+20*f,u*tau),3*bounce,color(i)))
    label(['滑动切换作品','属性已揭晓','','','已收入收藏夹'][k])
   }else if(k===2)pair('铸造预览',code,'1 件','未签名 · 演示作品')
   else if(k===3)stamp('等待铸造',code+' · 请保留请求号','wait')
   else if(k===5)meter('挂牌 '+code,'0.20 ETH',.5,'确认后展示在市场',accent)
   else if(k===6)records([['报价 A','0.15 ETH'],['报价 B','0.17 ETH'],['报价 C','0.19 ETH']],count(2),code+' · 待接受')
   else stamp('下架已确认',code+' · 所有权未变','ok')
  }else if(family==='dao'){
   const votes=value??120
   if(k===0)meter('提案 42 · 快照票权',votes+' 票',votes/300,'选择投票权重',accent)
   else if(k===1)route('本人','代理',votes+' 票 · 尚未委托')
   else if(k===2)records([['提案','42'],['用途','公共预算'],['规则','简单多数']],count(2),'阅读提案 · 尚未表决')
   else if(k===3){tiles(['赞成','反对'],count(2),accent);label('选择立场 · '+votes+' 票')}
   else if(k===4||k===5)stamp(k===4?'已投赞成':'已投反对',votes+' 票 · 等待截止','ok')
   else if(k===6){
    const yes=480+Math.max(0,votes),no=500+Math.max(0,-votes)
    text('赞成 '+yes,-78,-26,18,teal);text('反对 '+no,78,-26,18,rose)
    const split=yes/(yes+no)*274
    box(-138,0,split*t,24,7,teal);box(138-(274-split)*t,0,(274-split)*t,24,7,rose)
    label(yes>no?'提案通过 · 尚未执行':'未通过 · 不进入执行队列',yes>no?teal:rose)
   }else journey(['投票','通过','延时','执行'],2,'等待执行窗口',gold)
  }else if(family==='launch'){
   const total=value??400,share=total/4
   if(k===0)meter('申购额度',total+' USDC',total/1000,'模拟上限 1,000 USDC')
   else if(k===1)journey(['预告','开放','结算','解锁'],1,'发行时间线',accent)
   else if(k===2)stamp('核查准入','资格待确认 · 未锁定','wait')
   else if(k===3)pair('申购已锁定',total+' USDC','待分配','尚未产生获配结果',gold)
   else if(k===4)meter('示例获配 · 25%',share+' 份',.25,'剩余 '+(total-share)+' USDC 待退回')
   else if(k===5)stamp('余款已退回','+'+(total-share)+' USDC','ok')
   else if(k===6){
    for(const i of [0,1]){
     const x=i?76:-76
     box(x-67,-48,134,99,13,i?soft:teal+'30')
     text(i?'第二期':'首期',x,-18,16,sub);text(String(share/2),x,20,23,fg,118)
     progress(x-52,34,104,i?0:t)
    }
    label('首期可领取 · 第二期锁定')
   }else stamp('首期已领取','+'+share/2+' 份 · 第二期待解锁','ok')
  }else if(family==='dapp'){
   const cap=value??60
   if(k===0)meter('允许支出',cap+' USDC',cap/500,'仅限示例站点',accent)
   else if(k===1)records([['域名','demo.invalid'],['网络','Ethereum'],['请求','读取地址']],count(2),'核对连接请求')
   else if(k===2)records([['公开地址','允许'],['支出代币','单独申请'],['签署交易','单独确认']],1,'权限清单 · 仅连接')
   else if(k===3)pair('申请许可','0',String(cap),'USDC · 待确认',gold)
   else if(k===4||k===5){
    const gap=k===5?46*t:0
    for(const sign of [-1,1]){
     line([[sign*100,-27],[sign*gap,-27]],k===5?sub:teal,4)
     coin(sign*107,-27,sign===1?'站点':'账户',sign===1?'#9e94ff':green,24)
    }
    if(k===5)text('×',0,-18,29,rose)
    text(cap+' USDC',0,51,26,fg)
    label(k===5?'已断开 · 代币授权仍有效':'已连接 · 授权生效',k===5?gold:teal)
   }else if(k===6)stamp('撤销待确认','当前额度 '+cap+' USDC','wait')
   else stamp('额度已清零','0 USDC · 撤销已确认','ok')
  }else if(family==='explore'){
   const height=180024-(value??4)
   if(k===0){
    each(5,i=>{
     if(height+i-2>180024)return
     const x=(i-2)*60+24*(1-t)
     box(x-25,i===2?-37:-26,50,i===2?74:52,9,i===2?accent:soft)
     text(String(height+i-2).slice(-3),x,6,16,fg)
    })
    label('Block #'+height+' · 模拟区块')
   }else if(k===1)records([['高度',String(height)],['交易数','3'],['时间','12:04:36']],0,'区块摘要')
   else if(k===2)records([['TX · 01','0.8 ETH'],['TX · 02','12 USDC'],['TX · 03','3 MOKA']],0,'区块 #'+height)
   else if(k===3)journey(['地址 A','合约','地址 B'],2,'TX · 01  调用路径')
   else if(k===4)records([['Log 0','Deposit'],['Log 1','Transfer'],['Log 2','Transfer']],count(2),'TX · 01  事件顺序')
   else if(k===5){
    for(const sign of [-1,1]){
     line([[0,0],[110,sign*48]],soft,5)
     disk(110*t,sign*48*t,5,teal)
     coin(114,sign*48,sign===1?'0.3':'0.5',green,23)
    }
    line([[-102,0],[0,0]],accent,4);coin(-107,0,'0.8','#9e94ff')
    label('ETH · 地址流向')
   }else if(k===6)meter('索引同步中',String(height-10+count(9)),.94,'目标高度 '+height,gold)
   else stamp('快照已固定','Block #'+height,'ok')
  }else if(family==='copilot'){
   const days=value??7
   if(k===0)meter('观察范围',days+' 天',days/30,'仅使用本地示例',accent)
   else if(k===1){
    each(3,i=>{box(-126,i*46-68,252,36,8,soft);box(-110,i*46-54,90+i*30,7,3,sub)})
    box(-135,128*f-66,270,3,1,teal);label('正在读取 '+days+' 天快照')
   }else if(k===2||k===5){
    const lines=['过去 '+days+' 天的模拟账户','共记录 3 笔资产变动。','点击引用查看来源 [1]']
    let remaining=Math.round((k===5?.58:1)*t*lines.join('').length)
    c.save()
    lines.forEach((str,i)=>{
     const part=str.slice(0,Math.max(0,remaining)),y=-39+i*45
     if(part)text(part,-124,y,19,fg,251,'left')
     if(remaining>=0&&remaining<str.length)box(-121+Math.min(251,c.measureText(part).width),y-18,3,20,1,k===5?gold:accent)
     remaining-=str.length
    })
    c.restore();label(k===5?'输出已停止 · 保留片段':'演示回答 · 本地快照',k===5?gold:sub)
   }else if(k===3)records([['来源 [1]','模拟快照'],['区间',days+' 天'],['记录','3 笔']],0,'引用定位')
   else if(k===4){
    let x=-138
    for(const [name,n,ink] of [['ETH',50,accent],['USDC',30,teal],['其他',20,gold]]){
     const w=n*2.76
     box(x,0,(w-3)*t,22,6,ink);text(name,x+w/2,-17,14,fg);text(n+'%',x+w/2,50,14,sub);x+=w
    }
    label('示例组合 · '+days+' 天')
   }else if(k===6)route('A','B','切换前清除旧引用')
   else stamp('数据源不可用','输出已暂停','error')
  }else if(family==='depth'){
   const levels=value??4
   if(k===0){
    for(const sign of [-1,1])each(levels,i=>{
     const h=126/levels,y=-63+i*h,ink=sign<0?teal:rose
     const w=50+33*sin(i+b)+i*10
     box(sign<0?-5-w:5,y,w,h-2,3,ink+'40')
     text(String(sign<0?64979-i:64980+i),sign*75,y+h*.68,Math.min(17,h*.72),ink)
    })
    label('买盘    /    卖盘 · 各 '+levels+' 档')
   }else if(k===1){
    box(-137,-65,274,46,10,soft);box(-137,16,274,46,10,accent+'30')
    text('卖一',-87,-36,16,rose);text('限价',-87,46,16,fg)
    text('64,980',56,-36+82*t,21,fg);label('取价填单 · USDT')
   }else if(k===2)pair('买入 1 BTC','64,980','64,980','单价 → 委托金额 · USDT')
   else if(k===3)journey(['提交','入队','成交'],1,'委托已受理 · 未成交',accent)
   else if(k===4||k===7){
    let x=-137
    for(const [i,n] of [.2,.4,.4].entries()){
     const w=274*n,done=k===7||i<2
     box(x,-20,w-3,33,6,soft)
     if(done)box(x,-20,(w-3)*grow(i,3),33,6,i===0?accent:teal)
     text(done?String(n):'剩余',x+w/2,42,15,fg);x+=w
    }
    label(k===4?'部分成交 · 0.6 / 1 BTC':'3 笔成交 · 1 BTC')
   }else if(k===5)stamp('尾单已撤销','成交 0.6 · 撤销 0.4 BTC','ok')
   else stamp('等待核对原委托','状态未知 · 不重复下单','wait')
  }else if(family==='promoextra'){
   const slots=value??8
   if(k<2){
    const step=tau/slots,angle=k===1?-tau*3*pow(1-f,3):.12*sin(b)
    place(0,0,angle,1,1,()=>{
     each(slots,i=>{
      const a=step*i-PI/2
      c.beginPath();c.moveTo(0,0);c.arc(0,0,70,a-step/2,a+step/2);c.closePath()
      c.fillStyle=i===0?gold:i%2?accent+'aa':soft;c.fill()
      const [x,y]=point(50,a)
      text(i===0?'30':'✦',x,y+5,14,i===0?'#362407':fg)
     })
     disk(0,0,16,panel);disk(0,0,8,gold)
    })
    line([[-7,-77],[0,-67],[7,-77]],fg,4)
    label(k===0?slots+' 格 · 模拟奖池':'指针停在 30 积分')
   }else if(k===2){
    const pick=Math.floor(24*(1-pow(1-f,3)))%8
    ;[0,1,2,5,8,7,6,3].forEach((pos,i)=>{
     const x=(pos%3-1)*63,y=(Math.floor(pos/3)-1)*49
     box(x-29,y-21,58,42,8,pick===i?gold:soft)
     text(i===0?'30':'✦',x,y+5,15,pick===i?'#382613':fg)
    })
    text('GO',0,5,16,fg);label('九宫格 · 模拟抽奖')
   }else if(k===3){
    each(22,(i,u)=>disk(...point(40+65*f,u*tau+.3*b),2+3*bounce,color(i)))
    text('+30',0,10,35,fg);label('积分奖励 · 尚未入账')
   }else if(k===4)route('奖励','积分','正在派发 · 等待回执')
   else if(k===5)pair('奖励已入账','120','150','+30 积分')
   else if(k===6)stamp('核查派发记录','不重复扣除次数','wait')
   else meter('本轮剩余','0 次',0,'本轮已结束',gold)
  }else if(family==='bridge'){
   const amount=value??200,net=amount-1
   if(k===0)pair('Ethereum → Base',String(amount),String(net),'USDC · 费用 1')
   else if(k===1)route('ETH','Base','接收 '+net+' USDC · 尚未提交')
   else if(k===2||k===4||k===6){
    journey(['提交','源链','中继','目标链'],k===2?1:k===4?3:2,
     k===2?'已入块 · 等待中继':k===4?'目标链处理中':'延迟 · 请查询原编号',k===6?gold:accent)
   }else if(k===3){
    for(const sign of [-1,1]){
     const pos=u=>[210*u-105,sign*42*sin(PI*u)]
     line(Array.from({length:33},(_,i)=>pos(i/32)),soft,4)
     each(4,i=>disk(...pos((f+i/4)%1),4+i,sign>0?teal:accent))
    }
    coin(-120,0,'ETH','#aba3ff');coin(120,0,'Base','#62aeff')
    label('中继消息传输 · 等待回执')
   }else if(k===5)stamp('目标链已到账','+'+net+' USDC · Base','ok')
   else route('ETH','Base','已退回源链',{reverse:true})
  }else if(family==='pool'){
   const half=value??200,span=half/5
   if(k===0||k===3||k===4){
    const x=k===4?span+21:k===3?-span*.55:0
    box(-span,-60,span*2,122,8,accent+'25')
    each(29,i=>{
     const u=i*10-140,h=(18+79*Math.exp(-u*u/5300)+9*sin(i*4))*grow(i,29)
     box(u-4,57-h,8,h,3,abs(u)<=span?accent:soft)
    })
    line([[x,-62],[x,61]],k===4?rose:teal,3)
    disk(x,-63,5,k===4?rose:teal)
    label(k===0?(3200-half)+' – '+(3200+half)+' USDC':k===3?'当前价在做市范围内':'高于上限 '+(3200+half),k===4?rose:fg)
   }else if(k===1||k===6){
    const dx=49+52*(k===1?1-t:t)
    coin(-dx,-10,'ETH','#9e94ff',35);coin(dx,-10,'USDC',green,35)
    label(k===1?'投入 0.1 ETH + 320 USDC':'移除 100% · 预览')
   }else if(k===2)stamp('等待授权','检查双币额度','wait')
   else if(k===5)meter('未收取费用',(2.4*t).toFixed(2),.8,'USDC · 不移除仓位')
   else stamp('资产已取回','ETH + USDC · 仓位关闭','ok')
  }else if(family==='stake'){
   const amount=value??120
   if(k===0)meter('委托 '+amount+' MOKA',String(500-amount),amount/500,'剩余可用 · MOKA',accent)
   else if(k===1)route('账户','N·01',amount+' MOKA · 待委托')
   else if(k===2){tiles(['选定','委托','激活'],3);label('节点 N·01 · 已委托 '+amount)}
   else if(k===3){
    each(5,i=>{const y=45-i*16-42*(1-grow(i,5));box(-48,y-18,96,14,7,gold)})
    label('可领取 1.25 MOKA')
   }else if(k===4)pair('追加奖励',String(amount),(amount+1.25).toFixed(2),'复投预览 · MOKA')
   else if(k===5)pair('解除委托',String(amount),'0','确认后进入冷却期',gold)
   else if(k===6){arc(61,-PI/2,tau*.75*t-PI/2,gold,9);text('18 h',0,9,24,fg);label('冷却中 · 暂不可取回',gold)}
   else stamp('委托已解除','+'+amount+' MOKA · 已取回','ok')
  }else if(family==='earn'){
   const days=value??30,interest=(days*.1).toFixed(2)
   if(k===0||k===4){
    each(18,i=>{
     const h=(14+days/90*(i*4))*grow(i,18)
     box(-143+i*16,59-h,11,h,3,k===0?accent:teal)
    })
    text(days+' 天 · '+interest+' USDC',0,-52,19,fg);label(k===0?'单利试算 · 示例年率 3.65%':'模拟利息 · 未计费用')
   }else if(k===1){tiles(['灵活','定期'],1,accent);label('随时转出   /   '+days+' 天到期')}
   else if(k===2)pair('定期申购','1,000',days+' 天','本金 1,000 USDC · 待确认')
   else if(k===3)journey(['申请','登记','计息'],1,'登记完成 · '+days+' 天')
   else if(k===5)route('到期','选择','可转出或继续持有')
   else if(k===6)stamp('本期已结算','+'+(1000+days*.1).toFixed(2)+' USDC','ok')
   else {box(-57,-33,114,60,30,soft);disk(-27,-3,24+2*bounce,sub);label('自动续期 · 未开启')}
  }else if(family==='p2p'){
   const amount=value??100
   if(k===0)pair('模拟单价 7.00',amount+' USDT',String(amount*7),'订单预览 · 虚拟计价单位')
   else if(k===1)meter('商家限额 10 – 500',amount+' USDT',amount/500,'符合示例限额')
   else if(k===2){tiles(['下单','托管','付款','放行'],2);label(amount+' USDT · 已托管')}
   else if(k===3)meter('等待付款','14:'+String(59-count(15)),.95,'待付 '+amount*7+' 单位',gold)
   else if(k===4)stamp('买方已标记','尚未核实到账','wait')
   else if(k===5)pair('核对流水',String(amount*7),'待核对','未核对前保持托管',gold)
   else if(k===6)stamp('托管已放行','+'+amount+' USDT · 已完成','ok')
   else stamp('申诉处理中','托管保持锁定','wait')
  }else if(family==='copy'){
   const limit=value??80
   if(k===4){
    const x=-124+118*t-10*sin(PI*t)
    line([[-134,0],[130,0]],soft,4)
    box(20,-43,5,86,2,rose)
    coin(x,0,'信号',gold,23)
    text('上限 '+limit,83,-17,16,fg)
    text('未开仓',83,25,15,rose)
    label('信号 '+(limit+20)+' USDT · 超额 20',rose)
   }else if(k===0){
    const signal=100,max=Math.max(limit,signal)
    for(const [i,n] of [limit,signal].entries()){
     const y=i*65-53
     text((i?'信号 ':'上限 ')+n+' USDT',0,y,17,fg)
     progress(-133,y+12,266,t*n/max,i&&signal>limit?rose:accent)
    }
    label(signal>limit?'信号超限 · 跳过':'未超上限',signal>limit?rose:teal)
   }else if(k===1){
    for(const sign of [-1,1])trend(Array.from({length:45},(_,i)=>[-132+i*6,26-i+sign*(19+14*sin(i*.43))+9*cos(i*.75)]),sign>0?accent:teal)
    label('模拟历史走势 · 两条策略')
   }else if(k===2)meter('单笔跟随上限',String(limit),limit/500,'USDT · 超限跳过')
   else if(k===3)route('信号','仓位','已同步 '+Math.floor(limit*.8)+' USDT')
   else if(k===5){for(const x of [-22,22])box(x-10,-40,20,80*t,5,gold);label('暂停新信号 · 原仓位保留')}
   else if(k===6)pair('解除跟随','跟随','独立','需选择仓位处理方式',gold)
   else stamp('跟随已解除','原仓位保留 · 独立管理','ok')
  }else if(family==='grid'){
   const n=value??6
   if([0,1,2,3,5].includes(k)){
    const path=Array.from({length:51},(_,i)=>[-116+i*4.6,32-i*(k===5?2:1.05)+15*sin(i*.37)])
    const priceY=path[Math.max(1,Math.round(50*t))][1]
    each(n+1,i=>{
     const y=60-108*i/n
     line([[-120,y],[120,y]],i===0||i===n?accent:soft,2)
     const ink=i<n/2?teal:rose
     if(k===2)box(-59*grow(i,n+1),y-2,118*grow(i,n+1),4,2,ink)
     if(k===3){
      const lit=abs(priceY-y)<54/n
      if(lit)line([[-120,y],[120,y]],ink,3)
      disk(i<n/2?-127:127,y,lit?6:3,ink)
     }
    })
    if(k===0||k===1)text(k===0?n+' 格':'间隔 '+(60/n).toFixed(2),0,-59,16,fg)
    if(k!==1&&k!==2)trend(path,k===5?rose:gold)
    if(k===1)disk(-120+240*t,60,6,teal)
    label(['网格预览 · 100 – 160','价格区间 · 100 – 160','买卖委托分布','模拟价格穿越','','超出上限 · 暂停挂单'][k],k===5?rose:fg)
   }else if(k===4)meter('模拟撮合',count(8)+' 笔',.8,'记录已更新')
   else if(k===6)stamp('网格已暂停','已有挂单待处理','wait')
   else pair('终止预览','运行中','停止','确认后撤销剩余挂单',gold)
  }else if(family==='rwa'){
   const shares=value??20
   if(k===0||k===4){
    each(100,i=>box(-100+i%10*20,-64+Math.floor(i/10)*13,16,10,2,i<count(shares)?(k===0?accent:teal):soft))
    label(k===0?shares+' 份 · 计价 '+shares*10:'已登记 '+shares+' 份')
   }else if(k===1){tiles(['资产','期限','风险'],count(3),accent);label('示例资料 · 请逐项核对')}
   else if(k===2)stamp('资格审核中','不可提交认购','wait')
   else if(k===3)pair('资格已通过',shares+' 份',String(shares*10),'认购预览 · 单价 10')
   else if(k===5)journey(['登记','核算','分配'],2,'本期分配已记录')
   else if(k===6)journey(['预约','开放','结算'],0,'已预约 · 等待开放',gold)
   else stamp('赎回结算完成',shares+' 份 · 已注销','ok')
  }else if(family==='drop'){
   const done=value??3
   if(k===0){tiles(['01','02','03','04','05'],done);label(done*20+' / 100 分 · '+(done===5?'可复核':'任务未完成'))}
   else if(k===1)stamp('快照复核中','任务达标 · 等待资格确认','wait')
   else if(k===2)stamp('暂无资格','请检查任务和快照条件','error')
   else if(k===3){
    each(12,(i,u)=>disk(...point(70+12*sin(b+u*tau),u*tau),3+2*bounce,color(i)))
    text('80',0,9,38,fg);label('MOKA · 已分配未领取')
   }else if(k===4)pair('领取复核','80 MOKA','账户','等待确认 · 未发送')
   else if(k===5)route('TX','区块','已广播 · 尚未到账',{wait:true})
   else if(k===6)stamp('空投已到账','+80 MOKA · 已领取','ok')
   else stamp('查询原请求','结果未知 · 请勿重复提交','wait')
  }else if(family==='futures'){
   if(k<3){
    const side=k===0?(f<.5?1:-1):k===1?1:-1
    each(2,i=>{
     const x=i*146-73,on=side===(i?-1:1),ink=i?rose:teal
     box(x-70,-68,140,40,10,on?ink:soft)
     text(i?'开空':'开多',x,-42,17,on?bg:sub)
    })
    trend(Array.from({length:33},(_,i)=>[i*9-144,28+side*(32-i*2+12*sin(i*.5))]),side>0?teal:rose)
    label(['选择方向','多仓 · 尚未提交','空仓 · 尚未提交'][k])
   }else if(k===3){
    const leverage=value??(1+count(9))
    text('名义价值 1,000 USDT',0,-50,16,sub)
    text(leverage+'×',0,7,42,fg)
    segments(20,leverage,leverage>10?gold:accent)
    label('初始保证金 ≈ '+(1000/leverage).toFixed(2)+' USDT')
   }else if(k===4){
    box(-140,-44,280,86,24,soft)
    box(-135+140*t,-39,130,76,19,accent)
    text('全仓',-70,7,21,fg);text('逐仓',70,7,21,fg);label('逐仓模式预览')
   }else if(k===5){
    const pnl=-34+76*t
    meter('未实现盈亏',(pnl>=0?'+':'')+pnl.toFixed(2),.67,'USDT · 标记价格更新',pnl<0?rose:teal)
   }else if(k===6){
    place(0,42,0,1,1,()=>{
     arc(99,PI,tau,soft,14);arc(99,PI,PI+.86*PI*t,rose,14)
     const angle=PI+PI*.86*t
     disk(...point(99,angle),10,fg);text(count(86)+'%',0,1,35,fg)
    })
    label('仓位风险 · 偏高',rose)
   }else if(k===7||k===8){
    line([[-140,28],[140,28]],rose,2)
    text('止损线',-110,53,14,rose)
    trend(Array.from({length:31},(_,i)=>[-135+9*i,-45+i*(k===7?1.4:3.6)+10*sin(i*.65)]),k===7?teal:gold)
    label(k===7?'待触发':'已触发 · 等待成交',gold)
   }else if(k===9)meter('剩余仓位',(1-.4*t).toFixed(2)+' BTC',.6,'减仓 40% · 预览')
   else if(k===10)stamp('已平仓','已实现盈亏 +42 USDT','ok')
   else {text('ADL',0,-36,26,fg);segments(5,count(4),gold);label('自动减仓指示 · 4 / 5',gold)}
  }else if(family==='quotes'){
   const pt=i=>[-144+6*i,20-i*1.2+18*sin(i*.39)+9*cos(i*.9)]
   if(k===0||k===2||k===6){
    const i=level(48),[x,y]=pt(i)
    for(const y of [-55,0,55])line([[-144,y],[144,y]],soft,1)
    const stride=k===2&&f>.45?4:1
    line(Array.from({length:48/stride+1},(_,j)=>pt(j*stride)),teal,3)
    if(k===0){
     line([[x,-70],[x,64]],sub,1);line([[-144,y],[144,y]],sub,1);disk(x,y,6,fg)
     label('10:'+String(i).padStart(2,'0')+' · '+(65000-y).toFixed(2)+' USDT')
    }else if(k===2){box(-118+t*120,54,116,8,4,accent);label('1 分钟   /   4 分钟')}
    else{line([[-144,-28],[144,-28]],gold,2);disk(x,y,7,gold);label('提醒价 65,028 USDT',gold)}
   }else if(k===1||k===3){
    each(16,i=>{
     const x=-135+18*i,y=pt(i*3)[1],ink=i%3?teal:rose,h=(13+(i*13)%32)*(i===15?t:1)
     if(k===1){line([[x,y-h*.7],[x,y+h*.7]],ink,2);box(x-6,y-h/2,12,h,2,ink)}
     else{const height=(20+(i*41)%112)*t;box(x-6,65-height,12,height,3,ink)}
    })
    label(k===1?'BTC · 实时蜡烛':'成交量 · 15 min')
   }else if(k===4){
    each(24,i=>{const h=(i*4+12)*t;for(const sign of [-1,1])box(sign*(i*6+5)-3,56-h,6,h,1,sign===1?rose:teal)})
    label('买盘      /      卖盘')
   }else if(k===5)pair('买一 / 卖一','64,980','64,982','价差 '+(4-2*t).toFixed(2)+' USDT',rose)
   else if(k===7){
    each(3,i=>{const y=-45+48*(i===0?t:i===1?1-t:2);box(-137,y-23,274,36,8,i===1?accent+'40':soft);text(['ETH','BTC','SOL'][i],-80,y,17,fg);text(['+3.2%','+'+(2+2*t).toFixed(1)+'%','+1.6%'][i],80,y,16,teal)})
    label('24H · 涨幅榜')
   }else if(k===8){place(0,-5,spin/5,.6+.4*t,.6+.4*t,()=>polygon(5,65,gold,.48));label('BTC / USDT · 自选')}
   else if(k===9){
    each(6,i=>{const x=i%3*98-98,y=Math.floor(i/3)*68-34,ink=i%3===1?rose:teal;box(x-46,y-32,92,62,7,ink+'30');text(['BTC','ETH','SOL','ARB','OP','UNI'][i],x,y-4,15,fg);text((i%3===1?'-':'+')+((1+i*.6)*t).toFixed(1)+'%',x,y+16,14,ink)})
    label('24H · 涨跌分布')
   }else if(k===10)stamp('行情已暂停','离线 · 显示上次价格','error')
   else stamp('同步行情','正在更新价格快照','wait')
  }else if(family==='assets'){
   if(k===0)meter('总资产估值',(11800+550*t).toFixed(2),.8,'USDT · 今日 +550')
   else if(k===1){text('资产余额',0,-48,17,sub);each(6,i=>disk(-75+i*30,7,7+3*sin(b-i),fg));label('隐私模式已开启')}
   else if(k===2){
    let angle=-PI/2
    for(const [n,ink] of [[.55,teal],[.3,accent],[.15,gold]]){arc(62,angle,angle+n*tau*t,ink,21);angle+=n*tau}
    text('55%',0,8,24,fg);label('USDT 55% · BTC 30% · ETH 15%')
   }else if(k===3||k===4){
    const amount=k===3?level(250):count(100)
    pair(k===3?'现货 → 合约':'合约 → 现货',String((k===3?1000:250)-amount),String((k===3?250:1000)+amount),'划转 '+amount+' USDT')
   }else if(k===5)meter('可用 / 请求','80 / 120',.667,'可用余额不足',rose)
   else if(k===6)route('USDT','ETH','充值网络 · Ethereum')
   else if(k===7)stamp('等待充值','Ethereum · 未到账','wait')
   else if(k===8)pair('充值入账','1,000','1,150','+150 USDT')
   else if(k===9)pair('提现 / 到账','100','99','手续费 1 USDT')
   else if(k===10)stamp('等待审核','100 USDT · 已冻结','wait')
   else stamp('申请已退回','等待解冻 100 USDT','error')
  }else if(family==='chain'){
   if(k===0)stamp('等待签署','尚未发送','wait')
   else if(k===1)stamp('签名已就绪','等待广播','ok')
   else if(k===2)route('TX','RPC','节点已接收 · 待打包',{wait:true})
   else if(k===3){text('1 / 12',0,4,38,fg);segments(12,1,gold);label('已打包 · 等待后续区块',gold)}
   else if(k===4){const n=level(8);text(n+' / 12',0,4,38,fg);segments(12,n,accent);label(n===12?'确认数已达标':'区块确认中')}
   else if(k===5)stamp('交易已确认','12 / 12 · 回执可查','ok')
   else if(k===6){each(5,i=>{box(-135+55*i,-45+8*sin(b+i),48,75,7,soft);text('TX',-111+55*i,0,14,gold)});label('网络拥堵 · 排队中',gold)}
   else if(k===7)stamp('节点响应超时','结果未知 · 查询原交易','wait')
   else if(k===8)stamp('执行回退','转账未完成','error')
   else if(k===9)pair('费用预览','10 Gwei','12 Gwei','替换交易 · 尚未提交',gold)
   else if(k===10)route('旧 TX','新 TX','已发送替换请求',{wait:true})
   else {line([[-115,0],[115,0]],soft,4);each(3,i=>coin(-115+i*115,0,['RPC','区块','回执'][i],t>=i/3?green:'#a4acbf'));label('交易追踪')}
  }else if(family==='auth'){
   if(k===0)route('邮箱','密钥','选择验证方式')
   else if(k===1)stamp('正在发送','m***@example.com','wait')
   else if(k===2||k===3){
    const n=k===2?level(6):6,offset=k===3?6*sin(4*b)*(1-f):0
    each(6,i=>{const x=-120+48*i+offset;box(x-21,-33,42,57,10,k===3?rose+'32':soft);if(i<n)text('207618'[i],x,3,23,fg)})
    label(k===2?'验证码示意 · '+n+' / 6':'验证码有误 · 请重试',k===2?fg:rose)
   }else if(k===4)meter('重新发送',String(30-count(10))+' s',.67,'冷却中',gold)
   else if(k===5)stamp('发送失败','可重新发送','error')
   else if(k===6){text('1 / 3',0,0,37,fg);segments(3,1,teal);label('邮箱已验证')}
   else if(k===7)stamp('验证器校验','2 / 3 · 等待验证','wait')
   else if(k===8)stamp('身份已验证','3 / 3 · 已完成','ok')
   else if(k===9){each(4,i=>arc(18+i*14,-PI+b*.2,PI*t,accent,4));label('通行密钥 · 等待确认')}
   else if(k===10)stamp('新设备登录','请核对登录设备', 'wait')
   else meter('会话剩余时间','00:'+String(59-count(29)),.5,'需要重新验证',gold)
  }else if(family==='rewards'){
   if(k===0){const n=level(75);meter('任务进度',n+'%',n/100,n===100?'已达标 · 尚未领取':'完成任务解锁奖励')}
   else if(k===1)stamp('奖励已解锁','待领取 · 50 积分','ok')
   else if(k===2){
    box(-79,-3,158,63,10,accent);box(-83,-34-t*41,166,30,7,gold)
    box(-9,-3,18,63,4,gold);text('+50',0,-10-14*t,22,fg)
    each(10,(i,u)=>disk(...point(90+36*t,u*tau),3,color(i)))
    label('宝箱揭晓 · 待领取')
   }else if(k===3)meter('积分余额',String(1200+count(50)),1,'+50 · 已到账')
   else if(k===4||k===5){
    each(7,i=>{const x=i*42-126,active=i<(k===4?4:5);disk(x,0,i===4?16+4*bounce:16,active?green:soft);text(String(i+1),x,5,14,active?'#101117':fg)})
    label(k===4?'第 5 天 · 待签到':'已连续签到 5 天')
   }else if(k===6){
    for(const y of [-46,46]){
     line([[-95,0],[95,y]],soft,4)
     disk(-95+190*t,y*t,5,accent)
     coin(95,y,'好友','#9e94ff',26)
    }
    coin(-95,0,'我',green)
    label('邀请关系 · 预览')
   }else if(k===7)route('我','+1','好友已加入')
   else if(k===8)meter('会员经验',String(820+count(170))+' / 1000',.99,'距离升级还差 '+(180-count(170))+' XP')
   else if(k===9){place(0,0,spin/6,.65+.35*t,.65+.35*t,()=>polygon(6,73,gold));text('VIP 2',0,9,26,'#39270a');label('会员等级已提升')}
   else if(k===10){place(0,0,0,abs(cos(PI*f)),1,()=>{box(-132,-54,264,108,14,gold);disk(-132,0,11,panel);disk(132,0,11,panel);text(f<.5?'手续费抵扣':'5 USDT',0,9,26,'#39270a')});label('优惠券 · 待领取')}
   else stamp('奖励查询中','领取结果待核实','wait')
  }else if(family==='cex'){
   if(k<2){
    c.save();c.beginPath();c.rect(-154,-78,308,158);c.clip()
    each(k===0?5:6,i=>{
     const up=k===0?i>=2:i%2===1,ink=up?teal:rose
     const y=i*30-54-(k===1?30*(1-t):0)
     if(k===0){
      const width=80+40*sin(b+i*1.7)+i*19
      box(150-width,y-17,width,24,3,ink+'2c')
     }else if(i===0)box(-150,y-17,300,24,3,accent+'42')
     text((64982.2-i*.5).toFixed(2),-91,y,16,ink)
     text((.18+i*.07).toFixed(3),33,y,15,fg)
     text(k===0?'BTC':'10:0'+(6-i),116,y,14,sub)
    })
    c.restore()
    label(k===0?'BTC / USDT · 深度更新':'最新成交 · 逐笔',fg)
   }else if(k===2){meter('限价买入 · BTC','64,920.00',0,'已挂单 · 尚未成交',gold);disk(-134+268*f,48,6,gold)}
   else if(k===3)meter('已成交 / 委托','0.42 / 1 BTC',.42,'部分成交 · 剩余 0.58 BTC')
   else if(k===4)stamp('正在撤单','等待撮合引擎响应','wait')
   else if(k===5)stamp('撤单已确认','剩余委托已撤销','ok')
   else if(k===6){
    each(2,i=>{const y=i*110-53;line([[-138,y],[138,y]],i?rose:teal,2);text(i?'止损':'止盈',-119,y-6,14,fg)})
    line(Array.from({length:37},(_,i)=>[-135+7.5*i,21*sin(.45*i+b)+18*cos(.29*i)]),accent,4)
    label('止盈止损 · 尚未触发')
   }else if(k===7)meter('仓位风险','86%',.86,'风险较高 · 检查仓位',rose)
   else if(k===8)pair('追加保证金预览','200','250','+50 USDT · 待确认')
   else if(k===9)meter('距离资金费结算','00:00:0'+(9-Math.floor(f*4)),1-f*.45,'费率示例 +0.01%',gold)
   else if(k===10)stamp('提现审核中','可在记录中查看进度','wait')
   else stamp('充值已入账','+150 USDT','ok')
  }else if(family==='dex'){
   if(k===0)pair('兑换预览','1 ETH','3,200 USDC','参考报价 · 未提交')
   else if(k===1)route('ETH','USDC','切换支付与接收币种',{reverse:true})
   else if(k===2){route('ETH','DAI','两跳路由 · 经过 USDC');coin(0,-4,'USDC','#73b4ff',24)}
   else if(k===3)route('ETH','USDC','拆分路由 · 两个池',{split:true})
   else if(k===4)meter('滑点容差','0.50%',.5,'最少接收 3,184 USDC')
   else if(k===5)meter('价格冲击','−4.82%',.91,'价格偏离较大 · 复核报价',rose)
   else if(k===6)stamp('报价已过期','请刷新报价','error')
   else if(k===7)stamp('等待代币授权','授权上限 100 USDC','wait')
   else if(k===8)stamp('兑换已广播','等待区块确认','wait')
   else if(k===9)stamp('兑换已确认','收到 3,200 USDC','ok')
   else if(k===10)stamp('交易已回退','请检查失败原因','error')
   else route('L1','L2','跨链处理中 · 目标链待确认',{wait:true})
  }else if(family==='defi'){
   if(k===0)pair('存入预览 · USDC','1,000','1,500','存入 500 · 待签名')
   else if(k===1)pair('借款预览 · 健康因子','2.14','1.68','借款后安全余量降低',gold)
   else if(k===2)stamp('还款已确认','已偿还 120 USDC','ok')
   else if(k===3)stamp('等待赎回','资金尚未到账','wait')
   else if(k===4){
    place(0,29,0,1,1,()=>{
     arc(89,PI,tau,soft,13);arc(89,PI,PI+PI*.71*t,green,13)
     text('1.82',0,4,34,fg)
    })
    label('健康因子 · 模拟仓位')
   }else if(k===5)meter('抵押借款比','78%',.78,'接近清算阈值 80%',rose)
   else if(k===6||k===7){
    const x=58*(k===6?1-t:t)
    coin(-32-x,0,'ETH','#9a97ff');coin(32+x,0,'USDC',green)
    label(k===6?'添加流动性 · 预览':'移除流动性 · 预览')
   }else if(k===8){
    each(19,i=>{const h=22+97*sin(i/18*PI)**2*grow(i,19);box(-149+i*16,59-h,11,h,4,i>=5&&i<=13?accent:soft)})
    line([[0,-68],[0,63]],fg,2);label('价格区间 3,000 – 3,400')
   }else if(k===9)meter('已质押','240 MOKA',.63,'仍在锁定期',gold)
   else if(k===10)meter('距离解锁','02:16:0'+(8-Math.floor(f*4)),.78,'解锁后可申请赎回',gold)
   else stamp('收益已领取','+8.42 MOKA','ok')
  }else{
   if(k===0){
    each(3,i=>{const r=22+54*((f+i/3)%1);arc(r,0,tau,accent+'83',2)})
    coin(0,0,'W',accent,24);label('正在发现可用钱包')
   }else if(k===1)route('APP','ETH','等待用户同意连接',{wait:true})
   else if(k===2)pair('切换账户','0x8b…29','0x6a…41','重新检查会话')
   else if(k===3)route('ETH','BASE','切换网络 · 等待钱包确认',{wait:true})
   else if(k===4){
    box(-74,-70,148,148,8,'#fff')
    // 固定装饰图案，不编码地址、会话或真实连接请求。
    each(225,i=>{
     const x=i%15,y=Math.floor(i/15)
     if((x<6&&y<6)||(x>8&&y<6)||(x<6&&y>8))return
     if(sin(i*i*3.17+i*11)>0)box(-67+x*9,-63+y*9,8,8,1,'#202539')
    })
    for(const [x,y] of [[-67,-63],[23,-63],[-67,27]]){
     box(x,y,45,45,4,'#202539');box(x+6,y+6,33,33,2,'#fff');box(x+12,y+12,21,21,1,'#202539')
    }
    box(-78,-67+137*t,156,4,2,green);label('扫码连接 · 仅示意',sub)
   }else if(k===5)stamp('地址已复制','0x8b31…4929','ok')
   else if(k===6)stamp('等待签名','请在钱包中查看请求','wait')
   else if(k===7)stamp('已拒绝签名','未提交交易','error')
   else if(k===8)meter('预计 Gas 费用','0.0012 ETH',.44,'模拟估算 · 以钱包为准')
   else if(k===9)stamp('交易已广播','等待上链 · 查看交易记录','wait')
   else if(k===10)blocks(4,'区块确认 4 / 6 · 处理中')
   else stamp('链上执行失败','查看交易详情','error')
  }
  return
 }
 // Web 预设按主体 k 和动作 a 组合。使用固定采样，保证暂停、倒放和导出一致。
 if(family.startsWith('web')){
  const ink='#131629'
  const tone=['#33c89e','#fbac53','#719cff','#ea7499',accent][k]
  const soft=tone+'35'

  const lift=sin(PI*t)
  const card=(w,h)=>box(-w/2,-h/2,w,h,20,panel)
  const crop=(x,y,w,h,fn)=>{
   c.save();c.beginPath();c.rect(x,y,w,h);c.clip();fn();c.restore()
  }
  if(family==='webprice'){
   const [name,unit,amount,dec]=[
    ['总资产','$',1284086,2],['应付金额','¥',63950,2],['积分余额','★',32750,0],
    ['本年已省','$',246080,2],['独立访客','↗',183209,0]
   ][k]
   card(358,196)
   text(name,0,-55,16,sub)
   const fmt=n=>(n/10**dec).toLocaleString('en-US',{minimumFractionDigits:dec,maximumFractionDigits:dec})
   const word=fmt(Math.round(amount*(a===2?t:1))),gap=Math.min(35,272/word.length)
   const offset=-(word.length-1)*gap/2+15
   text(unit,offset-gap,21,29,tone)
   crop(-168,-32,a===5?336*t:336,80,()=>{
    each(word.length,(i,u)=>{
     const d=grow(i,word.length),x=offset+i*gap,ch=word[i]
     if(!/\d/.test(ch)){text(ch,x,22,33,sub);return}
     const roll=a===0||a===6
     const shift=roll?(1-d)*(a===6?-1:1):0
     const sy=a===1?Math.cos((1-d)*PI/2):a===3?.4+.6*d:1
     const y=a===2?-10*lift:a===4?lift*sin(spin-u*tau)*27:0
     place(x,y+7,0,a===3?sy:1,sy,()=>{
      if(roll)text((+ch+1)%10,0,15+68*(shift-Math.sign(shift)),37,sub)
      text(ch,0,15+68*shift,37,a===7&&abs(u-t)<.18?tone:fg)
     })
    })
   })
   box(-108,63,216,5,3,soft);box(-108,63,216*t,5,3,tone)
  }else if(family==='webtoast'){
   const notes=['支付成功','低库存提醒','下载完成','新设备登录','团队邀请']
   const order=a===4&&t>.5?[1,0,2]:[0,1,2]
   each(3,j=>{
    const i=order[j],d=grow(i,3),n=(i+k)%5
    let x=0,y=(i-1)*77,z=1
    if(a===0)y-=75*(1-d)
    if(a===1)x=175*(1-d)
    if(a===2)y+=70*(1-d)
    if(a===3||a===6){const f=a===3?t:1-t;y*=f;z=1-(2-i)*.065*(1-f)}
    if(a===4&&i<2){y+=(1-i*2)*77*t;x=(1-i*2)*26*lift}
    if(a===5){y-=77*t;if(!i)x=-184*t}
    if(a===7)z=.55+.45*d+.14*sin(PI*d)
    place(x,y,0,z,z,()=>{
     c.globalAlpha*=a===5&&!i?1-t:a<3||a===7?d:1
     box(-151,-32,302,64,14,bg);box(-150,-31,300,62,14,panel)
     disk(-118,0,16,color(i));text(['✓','!','↓','i','+'][n],-118,6,18,ink)
     text(notes[n],-33,6,17,fg);text('×',121,6,18,sub)
     box(-92,19,195*(1-t*.85),3,2,color(i))
    })
   })
  }else if(family==='webnav'){
   const tabs=[['首页','项目','团队','设置'],['推荐','新品','热卖','收藏'],['全部','待付','在途','完成'],['日','周','月','年'],['体验','月付','季付','年付']][k]
   card(372,100)
   const l=3*t,x=-132+88*l
   if(a===0||a===7)box(x-41+(a===7?28*lift*sin(14*t):0),-27,82,54,22,soft)
   if(a===1)box(x-32,23,64,5,3,tone)
   if(a===2)disk(x,26-9*abs(sin(PI*l)),5,tone)
   if(a===4){const w=74+30*abs(sin(PI*l));c.beginPath();c.roundRect(x-w/2,-23,w,46,12);c.strokeStyle=tone;c.lineWidth=3;c.stroke()}
   each(4,i=>{
    const cx=-132+88*i,focus=clamp(1-abs(i-l))
    if(a===3)box(cx-38,-21,76*focus,42,12,soft)
    if(a===5)box(cx-38,-23*focus,76,46*focus,8,soft)
    if(a===6)disk(cx,24,5*focus,tone)
    text(tabs[i],cx,7-(a===6?14*focus:0),20,focus>.48?fg:sub)
   })
  }else if(family==='webform'){
   const [label,value]=[['电子邮箱','moka@example.com'],['手机号码','+86 130 0000 0000'],['邀请码','MK-2026'],['登录密码','••••••••••'],['用户昵称','Moka Studio']][k]
   const col=a===3?'#f87080':a===2?'#35cfa1':tone
   place(a===3?sin(spin*5)*13*lift:0,0,0,1,1,()=>{
    if(a===4){const r=12*lift;box(-165-r,-35-r,330+2*r,70+2*r,15,soft)}
    box(-166,-36,332,72,14,col);box(-164,-34,328,68,12,panel)
    const f=a===0?t:1
    text(label,-101,6-63*f,18-3*f,sub)
    const n=Math.round(value.length*(a===1?t:a===6?abs(2*t-1):1))
    c.save();c.globalAlpha*=f;c.fillStyle=fg;c.font='19px sans-serif';c.textAlign='left'
    c.fillText(value.slice(0,n)+(a===1?'│':''),-143,7);c.restore()
    if(a===2)text('✓',130,8,26*t,col)
    if(a===3)text('请检查输入内容',-98,66,15,col)
    if(a===5)box(-146,32,292*t,5,2,col)
    if(a===7)place(130,0,spin,1,1,()=>arc(13,0,4.7,col,4))
   })
  }else if(family==='webmap'){
   const route=[
    [[-145,92],[-97,92],[-97,-18],[5,-18],[5,-92],[145,-92]],
    [[-150,66],[-99,-8],[-48,-51],[0,-65],[65,-51],[150,43]],
    [[-142,96],[-101,14],[-58,41],[7,-73],[74,-13],[148,-97]],
    [[-147,72],[-110,13],[-37,13],[15,-44],[90,-44],[139,-92]],
    [[-130,-88],[-75,-26],[-90,40],[-5,90],[82,52],[140,5]]
   ][k]
   card(362,260)
   each(9,i=>line([[-152+i*38,-109],[-152+i*38,109]],sub+'22',1))
   each(6,i=>line([[-160,-100+i*40],[160,-100+i*40]],sub+'22',1))
   line(route,sub+'77',4)
   const at=f=>{const n=clamp(f)*5,i=Math.min(4,Math.floor(n));return route[i].map((v,j)=>v+(route[i+1][j]-v)*(n-i))}
   if(a===4){c.save();c.setLineDash([14,10]);c.lineDashOffset=-t*96;line(route,tone,5);c.restore()}
   else if(a===7)line(Array.from({length:32},(_,i)=>at(t-.22+i*.22/31)),tone,7)
   else if(a===0)line([...route.slice(0,1+Math.floor(t*5)),at(t)],tone,5)
   else line(route,tone,3)
   route.forEach(([x,y],i)=>disk(x,y,a===1?4+8*grow(i,6):5,a===1&&i/5>t?sub:fg))
   if(a===2||a===6)place(...(a===2?at(t):route[0]),0,1,1,()=>arc(8+27*(t*2%1),0,tau,tone,3))
   if(a===5){const [x,y]=route[5];disk(x,y-24-(1-t)*38,14,tone);line([[x,y],[x,y-24-(1-t)*38]],tone,5)}
   else if(a===3){disk(...at(1-t/2),12,fg);disk(...at(t/2),10,tone)}
   else disk(...at(t),9,tone)
  }else if(family==='webflow'){
   const layouts=[
    [[-146,0],[-40,0],[107,-95],[107,0],[107,95]],
    [[-126,-100],[-126,0],[-126,100],[0,0],[140,0]],
    [[-150,0],[-36,-84],[-36,84],[50,-84],[150,0]],
    Array.from({length:5},(_,i)=>point(110,i*tau/5-PI/2)),
    [[-144,-70],[-72,60],[0,-70],[72,60],[144,-70]]
   ]
   const edges=[[[0,1],[1,2],[1,3],[1,4]],[[0,3],[1,3],[2,3],[3,4]],
    [[0,1],[0,2],[1,3],[3,4],[2,4]],[[0,1],[1,2],[2,3],[3,4],[4,0]],[[0,1],[1,2],[2,3],[3,4]]][k]
   const nodes=layouts[k].map(([x,y],i)=>[x*(a===7?.25+.75*t:a===6?1+.2*(1-t):1),
    y*(a===6?1.25-.25*t:a===7?t:1)+(a===6?lift*16*sin(i):0)])
   edges.forEach(([from,to],i)=>{
    const [x,y]=nodes[from],[dx,dy]=nodes[to]
    const pos=q=>[x+(dx-x)*q,y+(dy-y)*q]
    const progress=grow(i,edges.length)
    c.save()
    if(a===5){c.setLineDash([9,9]);c.lineDashOffset=-90*t}
    line([pos(0),pos(1)],sub+'6a',3)
    if(a===0||a===4)line([pos(0),pos(a===0?progress:clamp(t*edges.length-i))],tone,a===0?3:7)
    if(a===2||a===3)disk(...pos(a===2?t:1-t),9,color(i))
    c.restore()
   })
   nodes.forEach(([x,y],i)=>{
    const z=a===1?grow(i,5):1
    place(x,y,0,z,z,()=>{
     box(-26,-22,52,44,12,panel)
     box(-23,-19,46,38,10,i<=t*4?tone:soft)
     text(String(i+1),0,6,17,i<=t*4?ink:fg)
    })
   })
  }else if(family==='websound'){
   card(358,180)
   text(['VOICE','PODCAST','REC','VIDEO','EDIT'][k],-99,-55,14,sub)
   const pos=a===7?1-t:t
   text('00:0'+Math.round(9*pos),123,-55,15,tone)
   each(45,(i,u)=>{
    const x=(i-22)*7,d=abs(u-.5)*2,q=a===5?u+t:u
    const signal=[sin(q*18)*cos(q*32),sin(q*9)+.4*cos(q*50),sin(q*30)*sin(q*6),cos(q*17)+.3*sin(q*73),sin(q*9)*cos(q*7)][k]
    const h=(6+31*abs(signal))*(a===1?grow(i,45):a===4?.7+.3*sin(2*spin+i):1)
    const on=a===2?d<t*.7:a===3?d>1-t:a===6?d<t:u<pos
    box(x-2.3,8-h,4.6,2*h,2,on?tone:sub+'70')
   })
   if(a===2)each(2,i=>box((i?1:-1)*t*110,-42,3,103,1,fg))
   else disk(-153+306*pos,70,5,tone)
  }else if(family==='webdate'){
   card(354,270)
   const target=[16,11,26,21,9][k]
   text(['签到记录','预约时段','活动安排','学习计划','发货日历'][k],-91,-96,16,fg)
   text('12 / '+String(target).padStart(2,'0'),99,-96,16,tone)
   crop(-165,-79,330,205,()=>{
    each(28,i=>{
     const row=Math.floor(i/7),col=i%7,day=i+1
     const d=a===1?grow(row,4):a===6?t:1
     const x=(col-3)*46*d,y=(row-1.5)*46*d+21
     const selected=a===0?day<=target*t:a===5?col>4&&i/28<=t:a===7?day===1+Math.round((target-1)*t):day===target
     const paint=(pos,num)=>{
      if(selected)disk(pos,y,19,tone)
      if(a===2&&selected)place(pos,y,0,1,1,()=>arc(22,-PI/2,spin-PI/2,fg,2))
      if(a===3)disk(pos,y,18*clamp(1-abs(i-27*t)/4),soft)
      text(String(num),pos,y+6,16,selected?ink:fg)
     }
     c.save();c.globalAlpha*=d
     if(a===4){paint(x-335*t,day+2);paint(x+335*(1-t),day)}
     else paint(x,day)
     c.restore()
    })
   })
  }else if(family==='webtile'){
   function landscape(){
    const sky=c.createLinearGradient(0,-117,0,117)
    sky.addColorStop(0,['#161258','#783080','#182466','#261243','#326881'][k])
    sky.addColorStop(1,['#68ffc9','#ffbd71','#ff8e9c','#f6a47b','#b9ffed'][k])
    box(-180,-120,360,240,0,sky)
    disk(61,-41,k===1?40:24,'#fff1bb')
    if(k!==1)each(29,i=>disk((i*97)%350-175,(i*29)%93-110,1+i%2,'#fff9'))
    if(k===0||k===3||k===4)each(3,j=>{
     c.beginPath();c.moveTo(-180,120)
     each(121,i=>c.lineTo(i*3-180,25+j*37+(k===0?43*abs(sin(i*.08+j))*2-62:24*sin(i*.048+j*3))))
     c.lineTo(180,120);c.fillStyle=['#514578','#332d58','#191b39'][j];c.fill()
    })
    if(k===1){
     box(-180,7,360,120,0,'#3c4b89')
     each(15,i=>box(43+sin(i*2)*18-i,10+7*i,32+i*2,3,1,'#ffcb89'))
    }
    if(k===2)each(16,i=>{
     const y=30-73*abs(sin(i*17))
     box(-180+i*23,y,22,180,1,'#181835')
     each(5,j=>box(-175+i*23,y+8+14*j,11,4,0,j%2?tone:'#ffdd9d'))
    })
    if(k===4)each(19,i=>place(i*20-180,71+19*cos(i),0,.5,1,()=>polygon(3,51,'#10473f')))
   }
   box(-180,-120,360,240,17,panel);c.clip()
   c.beginPath()
   if(a===0)each(10,i=>c.rect(-180+i*36,-120,36*t,240))
   if(a===1)c.arc(0,0,218*t,0,tau)
   if(a===2)each(54,i=>{
    const z=grow((i*17)%54,54)*20
    c.rect(i%9*40-160-z,Math.floor(i/9)*40-100-z,2*z,2*z)
   })
   if(a===3)c.rect(-180*t,-120,360*t,240)
   if(a===4){const x=-340+520*t;c.moveTo(-180,-120);c.lineTo(x+160,-120);c.lineTo(x,120);c.lineTo(-180,120)}
   if(a<5)c.clip()
   if(a===5)c.translate(360*(1-t),0)
   if(a===6)c.scale(1.5-.5*t,1.5-.5*t)
   if(a===7)c.scale(t,1)
   landscape()
  }else if(family==='webmetric'){
   const values=[.97,.82,.63,.47,.32]
   function progress(i){
    const d=[0,i/5,(4-i)/5,abs(i-2)/2,1-abs(i-2)/2][a]
    if(a<5)return a===0?t:clamp(t*1.8-d*.8)
    if(a===5)return grow(i,5)*(1+.13*lift*sin(spin*2+i))
    if(a===6)return t*(1+.3*lift*cos(spin+i))
    return .78+.22*clamp(1-abs(4*t-i))
   }
   if(k===3){
    each(4,j=>line(Array.from({length:6},(_,i)=>point((j+1)*33,i*tau/5-PI/2)),sub+'60'))
    const pts=values.map((n,i)=>point(132*n*progress(i),i*tau/5-PI/2))
    line([...pts,pts[0]],tone,4);c.fillStyle=soft;c.fill()
    pts.forEach(p=>disk(...p,6,tone))
   }else{
    each(5,i=>{
     const f=progress(i),n=values[i]*f,col=color(i)
     if(k===0)box(-156*n,i*47-114,312*n,40,7,col)
     if(k===1)place(0,0,-PI/2+i*tau/5,1,1,()=>arc(98,0,1.17*f,col,43))
     if(k===2)arc(115,PI+i*PI/5,PI+i*PI/5+.59*f,col,22)
     if(k===4)arc(49+20*i,-PI/2,tau*n-PI/2,col,12)
    })
    if(k===2){line([[0,0],point(91,PI+.84*PI*progress(2))],fg,6);disk(0,0,11,tone)}
    if(k===1||k===2||k===4)text(Math.round(progress(2)*84)+'%',0,k===2?59:8,24,fg)
   }
  }
  return
 }
 const count=[20,32,48][v]
 if(family==='burst'){
  each(count,(i,u)=>{
   const angle=i*2.39996,side=i%2?1:-1
   const z=clamp((t-u*.19)/.81),f=ease(z),radius=60+83*((i*17)%29)/29
   const [dx,dy]=point(radius,angle)
   let x,y
   switch(a){
    case 0:x=dx*f;y=dy*f+32*z*z;break
    case 1:x=side*(173-(115+dx*.62)*f);y=97-(165+dy*.55)*f+85*z*z;break
    case 2:[x,y]=point(radius*f,angle+4*z);break
    case 3:x=dx+18*sin(angle+spin);y=-158+(240+dy*.58)*z;break
    case 4:x=dx+12*cos(angle+spin);y=144-(230+dy*.62)*z;break
    case 5:[x,y]=point((119+i%3*14)*f,u*tau);break
    case 6:[x,y]=point(167-(100+i%5*10)*f,angle-spin);break
    case 7:x=-165+(233+dx*.64)*z;y=dy*.75+44-80*z;line([[x-28,y+10],[x,y]],color(i)+'65',3);break
   }
   const size=(.65+i%5*.17)*(.25+.75*f)
   place(x,y,k===2?0:angle+spin,size,size,()=>{
    if(k===0)box(-4,-10,8,20,2,color(i))
    if(k===1)polygon(4,13,color(i),.3)
    if(k===2){disk(0,0,12,'#e89822');disk(0,-1,10,'#ffdb69');text('$',0,4,13,'#965100')}
    if(k===3){c.beginPath();c.moveTo(0,10);c.bezierCurveTo(-24,-5,-7,-17,0,-6);c.bezierCurveTo(7,-17,24,-5,0,10);c.fillStyle=i%2?'#ff6393':'#ff995a';c.fill()}
    if(k===4){disk(0,0,14,color(i)+'64');arc(14,0,tau,color(i),1.5);disk(-4,-5,3,'#ffffffbe')}
   })
  })
 }else if(family==='type'){
  const word=['MOKA','即刻开售','VIP 08','50% OFF','欢迎加入'][k]
  const step=Math.min(72,335/word.length)
  each(word.length,(i,u)=>{
   const j=i-(word.length-1)/2,d=clamp((t-u*.48)/.52),f=ease(d)
   const phase=sin(d*PI),side=i%2?1:-1
   let x=j*step,y=0,r=0,sx=1,sy=1
   switch(a){
    case 0:y=92*(1-f);break
    case 1:y=side*(85*(1-f)-phase*23);break
    case 2:x*=ease(t);sy=sx=ease(t);break
    case 3:y=wave*52*sin(spin-u*tau);break
    case 4:x*=1.2-.2*ease(t);break
    case 5:sy=abs(cos(PI*(1-d)*1.5));y=-25*phase;break
    case 6:r=side*(1-f)*PI;y=-54*(1-f);break
    case 7:sy=sx=1+phase*.34;break
   }
   place(x,y,r,sx,sy,()=>{
    c.globalAlpha*=a===7?.38+.62*f:f
    text(word[i],0,step*.34,step*.96,(a===7?phase>.25:i===word.length-1)?accent:fg)
   })
  })
 }else if(family==='plot'){
  const data=[.35,.58,.42,.79,.51,.71,.94,.69,.87]
  const series=[]
  box(-178,-126,356,252,24,panel)
  each(4,i=>line([[-150,90-i*57],[150,90-i*57]],sub+'38',1))
  each(9,i=>{
   const n=data[i],delay=[i/8,1-i/8,abs(i-4)/4,1-abs(i-4)/4,i%2,0,0,1-n][a]
   const f=clamp((t-delay*.5)*2)
   const h=a===5?(.68+.32*cos(spin-i*.78))*ease(t):a===6?ease(t)+.22*wave*sin(12*t+i):ease(f)
   const x=-136+i*34,y=90-175*n*h
   series.push([x,y])
   if(k===0)box(x-11,y,22,Math.max(1,90-y),6,i===6?color(1):accent)
   if(k===2)each(6,j=>box(x-13,67-j*30,26,24,5,j<Math.round(n*h*6)?(i%2?accent:color(2)):sub+'22'))
   if(k===3){const col=i%3?'#37c99f':'#ff7284';line([[x,y-21*h],[x,y+25*h]],col);box(x-8,y-12*h,16,30*h,2,col)}
   if(k===4)disk(x,y,4+n*h*13,color(i))
  })
  if(k===1){line(series,accent,5);series.forEach(([x,y])=>disk(x,y,6,fg))}
 }else if(family==='loader'){
  each(9,(i,u)=>{
   const j=i-4,w=spin-u*tau,h=sin(w),radius=76+24*h
   let x=j*36,y=0,r=0
   switch(a){
    case 0:y=-58*Math.max(0,h);break
    case 1:[x,y]=point(85,w);r=w;break
    case 2:y=(i%2?1:-1)*56*h;break
    case 3:x*=.72+.28*cos(spin);break
    case 4:y=64*h;r=.6*cos(w);break
    case 5:x=(i%3-1)*56;y=(Math.floor(i/3)-1)*56;break
    case 6:x=105*sin(w*2);y=100*cos(w);r=w;break
    case 7:x=radius*cos(w);y=radius*sin(w)*cos(spin);r=w;break
   }
   const scale=.72+.29*h
   place(x,y,r,scale,scale,()=>{
    const col=i%3?accent:color(1)
    if(k===0)disk(0,0,17,col)
    if(k===1)box(-7,-42,14,84,7,col)
    if(k===2)polygon(4,22,col)
    if(k===3)box(-14,-23,28,46,14,col)
    if(k===4)box(-14,-14,28,28,4,col)
   })
  })
 }else if(family==='surface'){
  const names=[
   ['支付成功','等待付款','已发货','待收货'],
   ['Alex','Nemo','Luna','Chris'],
   ['Assets','Projects','Design','Reports'],
   ['收到邀请','新的评论','系统更新','活动提醒'],
   ['Prototype','Research','Testing','Release']
  ][k]
  each(4,i=>{
   const d=ease((t-i*.12)/.64),j=i-1.5,side=i%2?1:-1
   let x=0,y=j*65,sx=1,sy=1,r=0
   switch(a){
    case 0:x=98*(1-d);break
    case 1:y+=84*(1-d);break
    case 2:x=side*110*(1-d);break
    case 3:sx=sy=.3+.7*d;break
    case 4:sy=d;y*=d;break
    case 5:y+=i===0? -60*(1-d):-65*(1-ease(t));break
    case 6:y+=side*65*(1-ease(t));r=side*wave*.1;break
    case 7:sx=sy=.85+.22*Math.exp(-((i-3*t)**2)*3);break
   }
   place(x,y,r,sx,sy,()=>{
    c.globalAlpha*=a===5&&i!==0?1:d
    box(-153,-27,306,54,12,panel)
    const col=color(i)
    if(k===2){box(-133,-10,19,12,3,col);box(-133,-6,31,18,3,col)}
    else if(k===1){disk(-118,0,16,col);text(names[i][0],-118,5,14,'#172030')}
    else if(k===3)disk(-119,0,6,col)
    else box(-132,-12,24,24,6,col)
    text(names[i],-49,6,16,fg)
    if(k===0)text('$'+[128,56,379,82][i],98,6,16,col)
    if(k===4){box(12,-4,115,8,4,sub+'40');box(12,-4,(105-i*20)*d,8,4,col)}
    if(k===1)text(i?'Editor':'Owner',98,6,14,sub)
    if(k===2)text((15+i*9)+' MB',98,6,14,sub)
    if(k===3)text('09:0'+i,98,6,14,sub)
   })
  })
 }else if(family==='badge'){
  const f=ease(t)
  if(a===2||a===6)each(a===2?16:9,(i,u)=>{
   const angle=u*tau+spin*.12
   if(a===2)line([point(88,angle),point(96+50*wave,angle)],color(i),5)
   else place(...point(91+48*wave,angle),angle,1,1,()=>polygon(4,6+10*wave,color(i),.27))
  })
  if(a===3)each(3,i=>arc(82+((t+i/3)%1)*72,0,tau,accent+'77',3))
  if(a===5)arc(106,-PI/2,t*tau-PI/2,accent,9)
  const size=a===0?1+.6*(1-f)+.14*wave*sin(t*17):.6+.4*f
  place(0,a===7?-90*(1-f)+25*wave*sin(11*t):0,a===1?spin:0,
   a===4?abs(cos(spin*1.5)):size,size,()=>{
   polygon([8,6,5,5,10][k],91,accent,k===3?.55:1)
   disk(0,0,k===3?39:59,bg)
   if(k===0){box(-31,-26,62,54,9,accent);box(-26,-11,52,34,5,bg);text('7',0,15,27,fg)}
   if(k===1)line([[-28,0],[-7,23],[32,-20]],accent,11)
   if(k===2){line([[-27,-3],[0,-24],[27,-3]],accent,9);line([[-27,25],[0,4],[27,25]],accent,9)}
   if(k===3)polygon(5,29,accent,.48)
   if(k===4){arc(24,-PI,-.45,accent,8);box(-31,-1,62,39,8,accent);disk(0,15,6,bg)}
  })
 }else if(family==='orbit'){
  each(5,(i,u)=>{
   const r=49+i*19,col=color(i)
   const limit=a<2?t:a===2?clamp((t-u*.58)*2):a===7?.36:1
   const pts=[]
   for(let j=0;j<=96;j++){
    const theta=tau*(j/96*limit*(a===1?-1:1)+(a===7?t:0))
    const radius=k===3?r*(.68+.32*cos(theta*5)):k===4?r*(.24+.76*j/96):r
    let [x,y]=point(radius,theta)
    if(k===0)y*=.42
    if(k===1){
     const edge=theta/tau*6,b=Math.floor(edge),weight=edge-b
     const start=point(r,b*tau/6),end=point(r,(b+1)*tau/6)
     x=start[0]*(1-weight)+end[0]*weight;y=start[1]*(1-weight)+end[1]*weight
    }
    if(k===2){
     x=(a===1?-1:1)*(j/96*limit-.5)*264
     y=sin(theta*2+u*tau)*68+i*6-12
    }
    pts.push([x,y])
   }
   const zoom=a===3?.82+.24*sin(spin+i*.5):a===5?.82:1
   const tilt=k===2?0:i*.53
   const rotation=tilt+(a===6?spin*(1-u):0)
   const shift=a===5?(i-2)*25*wave:0
   place(shift,0,rotation,zoom,a===4?cos(spin+u)*zoom:zoom,()=>{
    line(pts,col,2+v)
    const index=a===7||a<=2?96:Math.round(96*t)
    disk(...pts[index],5+v,col)
   })
  })
 }else if(family==='promo'){
  const f=ease(t)
  function card(i){
   const ink='#151526',tint=i?color(i):accent
   const gradient=c.createLinearGradient(-140,-88,150,88)
   gradient.addColorStop(0,tint);gradient.addColorStop(1,['#ffbc80','#c8b7ff','#6fe8ce','#ffacc4','#a8eaff'][k])
   box(-145,-86,290,172,18,gradient)
   c.save();c.clip()
   if(k===0){
    disk(-145,0,13,bg);disk(145,0,13,bg)
    each(12,j=>box(56,-78+j*14,2,7,1,ink+'66'))
    each(14,j=>box(72+j*4,-42,1+j%3,84,0,ink))
   }
   if(k===1)each(9,j=>arc(49+j*8,-1.15,1.15,ink+'60',2))
   if(k===2)each(3,j=>{disk(49+j*28,0,20,bg);disk(49+j*28,0,17,color(j))})
   if(k===3){box(36,-20,76,57,6,ink);box(31,-30,86,16,5,ink);box(68,-30,12,68,0,'#ffbb92')}
   if(k===4)each(3,j=>box(38+j*25,18-j*22,15,24+j*22,4,ink))
   text(['COUPON','MEMBER','REFERRAL','WELCOME','ANNUAL'][k],-63,-41,15,ink)
   text(['¥ 30','VIP','+100','GIFT','−20%'][k],-61,16,43,ink,132)
   text('M O K A',-65,58,13,ink)
   if(a===4)place(-220+440*t,0,.34,1,1,()=>box(-24,-180,48,360,0,'#ffffff66'))
   c.restore()
  }
  if(a===3)for(let i=2;i>=1;i--)place((i===2?-1:1)*19*f,-34*f,(i===2?-1:1)*.22*f,1,1,()=>card(i))
  if(a===7){
   each(2,i=>{
    c.save();c.beginPath();c.rect(-150+i*150,-180,150,360);c.clip()
    c.translate(0,(i?1:-1)*90*(1-f));card(0);c.restore()
   })
  }else{
   const y=[-20*wave,0,105*(1-f),28*f,0,-96*(1-f)+26*wave*sin(14*t),0][a]
   const size=a===6?.45+.55*f:1
   place(0,y,a===0?.14*sin(spin):0,a===1?abs(cos(PI*t)):size,size,()=>card(0))
  }
 }
}
