// 独立实现的交互研究。slug 仅用于关联参考页面和检索。
const MokaStudies=(()=>{
 const sets=[
  ['text-animations','标题与字效','品牌与展示',[
   ['neon-text','霓虹招牌'],['tech-text','虚线描字'],['masked-heading','渐变遮罩标题'],['split-flap-text','机械翻字牌'],
   ['stroke-text','轮廓填色'],['echo-text','回声字影'],['text-pressure','指针字重'],['fuzzy-text','扫描干扰'],
   ['decrypted-text','字符解码'],['true-focus','焦点框选'],['circular-text','环形字标'],['falling-text','散落字母']
  ]],
  ['backgrounds','动态背景','视觉特效',[
   ['aurora','极光帷幕'],['topography','等高线地形'],['dot-field','波动点阵'],['magnet-lines','磁力线阵'],
   ['radar','雷达扫描'],['hyperspeed','高速光隧道'],['gradient-blinds','棱镜百叶窗'],['letter-glitch','终端字符雨'],
   ['grid-scan','透视扫描网格'],['silk','丝绸光面'],['beams','斜射光束'],['plasma-wave','等离子波']
  ]],
  ['animations','指针与触控','视觉特效',[
   ['elastic-mesh','弹性网面'],['ripple-distortion','水面折射'],['pixel-swap','像素换景'],['glare-hover','掠光卡面'],
   ['target-cursor','磁吸准星'],['pixel-trail','方格拖尾'],['ribbons','彩带笔触'],['crosshair','坐标十字线']
  ]],
  ['components','交互组件','导航与转场',[
   ['dock','放大工具坞'],['accordion-gallery','折叠画廊'],['folder','展开文件夹'],['card-swap','卡片轮换'],
   ['tilted-card','透视倾斜卡片'],['option-wheel','滚轮选择'],['stepper','分步导航'],['pill-nav','滑动选项条']
  ]],
  ['micro','操作微反馈','表单与操作',[
   ['hold-button','长按确认'],['slide-commit','滑动确认'],['spring-check','弹簧勾选'],['bell-toggle','消息订阅'],
   ['peek-rating','悬停评分'],['key-reveal','密钥遮显'],['context-meter','上下文用量'],['swipe-row','侧滑归档'],
   ['voice-pill','语音波形'],['flip-card','双面信息卡']
  ]]
 ]
 const groups=sets.map(([category,group,tag,list])=>list.map(([slug,title])=>({
  id:'study/'+slug,slug,title,category,group,tag,kind:'交互研究',engine:'Moka 原创实现',tech:'JS',
  source:'https://reactbits.dev/'+category+'/'+slug
 })))
 const rows=Array.from({length:Math.max(...groups.map(g=>g.length))},(_,i)=>groups.map(g=>g[i]).filter(Boolean)).flat()
 // 使用同一套输入、焦点与取消逻辑，绘制时按每个案例的空间或进度模型分派。
 const journeys=[
  ['轮播画廊','carousel 横向轮播|flex-carousel 展开式轮播|circular-carousel 旋转卡盘|depth-carousel 纵深画廊|morph-slider 形变切片|circular-gallery 弧形胶片|stack 堆叠抽卡|flying-posters 飞行海报'],
  ['空间交互','cubes 方块起伏|model-viewer 棱晶检视器|dome-gallery 半球展墙|infinite-spiral 螺旋长廊|orbit-images 环绕图集|crystalized-ball 水晶切面|infinite-menu 球面菜单|drift-wall 漂移展墙'],
  ['滚动叙事','scroll-stack 逐层叠放|scroll-expand 视窗扩展|scroll-float 逐字上浮|scroll-reveal 段落显影|scroll-velocity 滚动变速|gradual-blur 渐进景深|animated-content 分段入场|fade-content 场景淡入']
 ]
 const journeyRows=journeys.flatMap(([group,list],family)=>list.split('|').map(item=>{
  const [slug,title]=item.split(' ')
  const category=['scroll-float','scroll-reveal','scroll-velocity'].includes(slug)?'text-animations':
   ['cubes','orbit-images','crystalized-ball','scroll-expand','gradual-blur','animated-content','fade-content'].includes(slug)?'animations':'components'
  return {slug,title,group,category,journey:family,id:'study/'+slug,kind:'交互研究',tech:'Canvas',
   tag:['品牌与展示','视觉特效','导航与转场'][family],engine:'Moka 原创实现',source:'https://reactbits.dev/'+category+'/'+slug}
 }))
 function journey({row,stage,foot,add,button,range,still}){
  const canvas=add(stage,'canvas'),c=canvas.getContext('2d'),scroll=row.journey===2
  canvas.width=720;canvas.height=360;canvas.tabIndex=0
  canvas.style.cursor='grab'
  canvas.setAttribute('aria-label',row.title+'，左右拖动或按方向键，聚焦后可滚轮调整')
  const step=scroll?.125:1/8
  let value=scroll?.45:0,anchor=null,frame=0
  const wrap=v=>scroll?limit(v):v===1?1:((v%1)+1)%1
  const back=button(foot,'‹',()=>go(value-step)),slider=range(foot,scroll?'阅读进度':'旋转或翻页',0,n=>{stop();render(n/1000)})
  slider.max=1000;slider.step=1
  const next=button(foot,'›',()=>go(value+step))
  back.setAttribute('aria-label','上一步');next.setAttribute('aria-label','下一步')
  for(const b of [back,next])b.style.cssText='font-size:21px;width:36px;padding:0'
  const read=add(foot,'output')
  read.style.cssText='white-space:nowrap;flex:0 0 40px;text-align:center;font-variant-numeric:tabular-nums'
  slider.style.flex='1 1 0'
  function render(n,v=0){
   value=wrap(n)
   slider.value=Math.round(value*1000)
   read.textContent=scroll?Math.round(value*100)+'%':row.journey===1?Math.round(value*360)+'°':(Math.round(value*8)%8+1)+'/8'
   slider.setAttribute('aria-valuetext',read.textContent)
   back.disabled=scroll&&value===0;next.disabled=scroll&&value===1
   c.setTransform(2,0,0,2,0,0);c.fillStyle='#10131c';c.fillRect(0,0,360,180)
   c.save();drawJourney(c,row.slug,value,still?0:v);c.restore()
  }
  function stop(){cancelAnimationFrame(frame);frame=0}
  function go(target){
   stop()
   const from=value,start=performance.now()
   if(still)return render(target)
   function tick(now){
    if(!canvas.isConnected)return
    const t=limit((now-start)/390)
    render(from+(target-from)*(1-(1-t)**3),(target-from)*(1-t))
    if(t<1)frame=requestAnimationFrame(tick)
   }
   frame=requestAnimationFrame(tick)
  }
  canvas.onkeydown=e=>{
   const n=({ArrowRight:step,ArrowDown:step,ArrowUp:-step,ArrowLeft:-step,Home:-value,End:(scroll?1:.875)-value})[e.key]
   if(n!==undefined){e.preventDefault();go(value+n)}
  }
  canvas.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   stop();canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId)
   anchor={x:e.clientX,value,id:e.pointerId};canvas.style.cursor='grabbing'
  }
  canvas.onpointermove=e=>{
   if(anchor?.id!==e.pointerId)return
   const n=anchor.value+(anchor.x-e.clientX)/canvas.clientWidth*(scroll?1:.55)
   render(n,limit(n-value,-.2,.2))
  }
  function release(e){
   if(anchor?.id!==e.pointerId)return
   const saved=anchor;anchor=null;canvas.style.cursor='grab'
   if(e.type!=='pointerup')render(saved.value)
   else if(row.journey===0)go(Math.round(value*8)/8)
   else render(value)
  }
  canvas.onpointercancel=canvas.onlostpointercapture=canvas.onpointerup=release
  canvas.addEventListener('wheel',e=>{
   if(!canvas.matches(':focus')||e.ctrlKey||e.metaKey)return
   const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
   if(!d||(!scroll&&!e.deltaX&&!e.shiftKey))return
   const delta=limit(d*(e.deltaMode?16:1)/700,-.22,.22)
   if(wrap(value+delta)===value)return
   e.preventDefault();stop();render(value+delta,delta)
   if(row.slug==='scroll-velocity'&&!still)go(value+delta*.14)
  },{passive:false})
  render(value)
 }
 function drawJourney(c,id,p,speed){
  const palette=['#86d9ff','#ff9973','#c1a6ff','#acf2ad','#ffcf79','#f596c1','#6ee2d4','#a2aeff']
  const mod=n=>((n%8)+8)%8,angle=p*turn,u=p*8
  function text(s,x,y,size,color='#f6f8ff'){
   c.font='750 '+size+'px system-ui';c.fillStyle=color;c.fillText(s,x,y)
  }
  function panel(x,y,w,h,col,r=6){
   c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()
  }
  function poster(n,x,y,w,h,rotate=0){
   if(w<1||h<1)return
   n=mod(n);c.save();c.translate(x,y);c.rotate(rotate);c.scale(w/100,h/128)
   panel(-50,-64,100,128,palette[n],7);c.clip()
   c.fillStyle='#fff9da';c.beginPath();c.arc(-19+n*5,-12,15+n%3*3,0,turn);c.fill()
   for(let k=0;k<3;k++){
    c.fillStyle=['#12234145','#13244288','#182038'][k];c.beginPath();c.moveTo(-50,70)
    for(let j=-50;j<=50;j++)c.lineTo(j,10+k*17+15*sin(j*.05+n+k))
    c.lineTo(50,70);c.fill()
   }
   text('NO. 0'+(n+1),-41,-46,9,'#152037');text(['TIDE','DUNE','DUSK','MOSS','DAWN','ROSE','MIST','BLUE'][n],-42,55,13)
   c.restore()
  }
  const seq=n=>Array.from({length:n},(_,i)=>i)
  const around=seq(8).map(i=>({i,d:mod(i-u+4)-4})).sort((a,b)=>Math.abs(b.d)-Math.abs(a.d))
  if(id==='morph-slider'){
   const n=Math.floor(u),k=u-n
   poster(n,180,90,172,158)
   for(let i=0;i<16;i++){
    const h=160*limit(1.6*k-.6*i/15)
    c.save();c.beginPath();c.rect(94+i*10.75,10,11,h);c.clip();poster(n+1,180,90,172,158);c.restore()
   }
   return
  }
  if(id==='scroll-stack'||id.startsWith('scroll-')||['gradual-blur','animated-content','fade-content'].includes(id)){
   if(id==='scroll-stack'){
    seq(4).forEach(i=>{
     const y=10+i*15+180*limit(i-p*3)
     panel(58,y,244,106,palette[i]);text('0'+(i+1)+'    '+['Explore','Collect','Arrange','Publish'][i],73,y+27,17,'#171f38')
     panel(73,y+43,148,6,'#13244166');panel(73,y+58,104,6,'#13244144')
    })
   }else if(id==='scroll-expand'){
    c.save();panel(145-145*p,55-55*p,70+290*p,70+110*p,'#94b9fc',32*(1-p));c.clip();poster(2,180,90,360,220);c.restore()
   }else if(id==='scroll-float'){
    Array.from('MOTION').forEach((ch,i)=>{const k=limit(p*2-i*.2);c.globalAlpha=.15+.85*k;text(ch,36+i*49,154-52*k,47,palette[i])})
   }else if(id==='scroll-reveal'){
    const words='Take time to see the spaces between each frame'.split(' ')
    words.forEach((w,i)=>text(w,29+i%3*105,55+Math.floor(i/3)*36,20,p*words.length>=i?'#a6f3d4':'#39445a'))
   }else if(id==='scroll-velocity'){
    c.transform(1,0,limit(speed*3,-.4,.4),1,0,0)
    for(let j=0;j<3;j++)for(let i=-4;i<=4;i++)text('MOTION',i*208+(j%2?-1:1)*p*435,46+j*55,43,palette[j])
   }else if(id==='gradual-blur'){
    seq(5).forEach(i=>{c.filter='blur('+Math.abs(i-4*p)*1.6+'px)';poster(i,44+i*68,89,61,101)})
   }else if(id==='animated-content'){
    seq(4).forEach(i=>{const k=limit(p*2.5-i*.5);c.globalAlpha=.14+k*.86;poster(i,60+i*80,136-k*47,72,98,(1-k)*.24)})
   }else{
    poster(0,180,90,120,150);c.globalAlpha=p;poster(5,180,90,120,150)
   }
   c.globalAlpha=1;c.filter='none';panel(0,177,360*p,3,'#a6f1d2',0);return
  }
  if(id==='cubes'||id==='model-viewer'||id==='crystalized-ball'){
   const faces=[]
   function vertex(x,y,z,yaw,pitch){
    const a=x*cos(yaw)-z*sin(yaw),b=x*sin(yaw)+z*cos(yaw)
    return [a,y*cos(pitch)-b*sin(pitch),y*sin(pitch)+b*cos(pitch)]
   }
   function face(v,col){
    faces.push({z:v.reduce((s,q)=>s+q[2],0)/v.length,v,col})
   }
   if(id==='cubes'){
    for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){
     const h=sin(angle+i*.9+j*.7)*14
     const v=seq(8).map(k=>vertex(30*i+(k&1?13:-13),h+(k&2?13:-13),30*j+(k&4?13:-13),.45+angle,.72))
     ;[[0,1,3,2],[4,5,7,6],[0,2,6,4],[1,3,7,5],[0,1,5,4],[2,3,7,6]].forEach((q,k)=>face(q.map(l=>v[l]),'hsl('+(175+h*2)+' 65% '+(33+k*8)+'%)'))
    }
   }else{
    const ball=id==='crystalized-ball',count=ball?12:5,bands=ball?7:3
    function point(i,j){
     const a=turn*(i+j*.32)/count,b=PI*j/bands,r=sin(b)*(ball?69:56)
     return vertex(r*cos(a),cos(b)*(ball?69:77),r*sin(a),angle,.27+.3*sin(angle))
    }
    for(let i=0;i<count;i++)for(let j=0;j<bands;j++){
     const a=point(i,j),b=point(i+1,j),d=point(i,j+1),e=point(i+1,j+1)
     const hue=ball?202+48*cos(i+angle):164+24*j
     face([a,b,d],'hsl('+hue+' 70% '+(48+25*sin(i+angle+j))+'%)')
     face([b,d,e],'hsl('+hue+' 75% '+(66+20*cos(i-angle-j))+'%)')
    }
   }
   faces.sort((a,b)=>a.z-b.z).forEach(({v,col})=>{
    c.beginPath();v.forEach(([x,y,z])=>{const f=360/(420-z);c.lineTo(180+x*f,90+y*f)})
    c.closePath();c.fillStyle=col;c.fill();c.strokeStyle='#ffffff38';c.stroke()
   });return
  }
  if(['dome-gallery','infinite-menu','orbit-images','infinite-spiral','drift-wall'].includes(id)){
   const points=[]
   if(id==='drift-wall'){
    for(let i=-1;i<=6;i++)for(let j=0;j<3;j++)poster(i+j*4,((i+2)*70+(j%2?1:-1)*p*70+560)%560-112,23+j*67,61,60,-.1)
    return
   }
   const spiral=id==='infinite-spiral',menu=id==='infinite-menu',orbit=id==='orbit-images'
   if(orbit)text('STUDIO',137,96,20)
   for(let i=0;i<(spiral?24:orbit?8:40);i++){
    const a=turn*(i/8-p),lat=(Math.floor(i/8)-2)*.52
    let x=138*sin(a)*cos(lat),y=82*sin(lat),z=100*cos(a)*cos(lat)
    if(spiral){x=96*sin(a);y=(i-11.5)*12+18*sin(angle);z=90*cos(a)}
    if(orbit){x=135*sin(a);y=58*cos(a);z=45*cos(a)}
    if(!spiral&&!orbit&&z<0)continue
    points.push({x,y,z,i})
   }
   points.sort((a,b)=>a.z-b.z).forEach(({x,y,z,i})=>{
    const f=320/(360-z),w=orbit?48:spiral?50:35
    if(menu){panel(180+x*f-15*f,90+y*f-15*f,30*f,30*f,palette[i%8],9);text(String(i+1),180+x*f-7*f,90+y*f+5*f,13*f,'#19223c')}
    else poster(i,180+x*f,90+y*f,w*f,w*f*1.14)
   });return
  }
  around.forEach(({i,d})=>{
   const k=Math.abs(d),a=d*PI/4
   switch(id){
    case 'carousel':poster(i,180+d*114,90,104,135);break
    case 'flex-carousel':poster(i,180+d*65+limit(d,-1,1)*43,90,55+86*limit(1-k),128);break
    case 'circular-carousel':poster(i,180+124*sin(a),135-78*cos(a),69,92,a);break
    case 'depth-carousel':{const f=1/(1+k*.48);poster(i,180+150*d*f,90,106*f,146*f,-.05*d);break}
    case 'circular-gallery':poster(i,180+d*95,71+17*d*d,84,103,d*.32);break
    case 'stack':if(d>-.99)poster(i,180+9*d+Math.min(0,d)*180,86+6*d,102,127,d*.1);break
    case 'flying-posters':poster(i,180+d*107,90+42*sin(d*1.8),94,116,.32*sin(d*2));break
   }
  })
 }

 const hoverSets=[
  ['悬停卡片','品牌与展示','components','spotlight-card 聚光卡片|holo-card 镭射通行证|reflective-card 镜面反光|border-glow 边缘追光|pixel-card 像素显影|chroma-grid 彩色网格|bounce-cards 弹跳相册|magic-bento 聚光拼贴'],
  ['悬停控件','表单与操作','components','specular-button 高光按钮|magnet 磁吸按钮|star-border 星轨描边|electric-border 电弧边框|warm-tooltip 悬浮提示|flowing-menu 流动菜单|glass-icons 玻璃图标|gooey-nav 融合导航'],
  ['光标轨迹','视觉特效','animations','glow-cursor 萤光笔尖|swarm-cursor 群星追随|cursor-grid 网格索引|ghost-cursor 幽灵残影|image-trail 海报拖尾|splash-cursor 水彩飞溅|blob-cursor 黏性光团|click-spark 触点火花'],
  ['悬停字效','品牌与展示','text-animations','variable-proximity 邻近变体|shiny-text 文字流光|warp-text 波浪扭字|depth-text 立体字层|blur-text 局部清晰|particle-text 粒子字形|gradient-text 渐变流动|glitch-text 色差故障'],
  ['互动背景','视觉特效','backgrounds','dot-grid 排斥点阵|ripple-grid 涟漪网格|antigravity 逆重力|floating-lines 漂浮线束|light-rays 舞台光束|grid-distortion 扭曲棋盘|threads 交织丝线|orb 流彩光球']
 ]
 const hoverGroups=hoverSets.map(([group,tag,cat,items],family)=>items.split('|').map((item,index)=>{
  const [slug,title]=item.split(' ')
  const category=({magnet:'animations','star-border':'animations','electric-border':'animations','warm-tooltip':'micro'})[slug]||cat
  return {slug,title,group,tag,category,family,index,hover:true,id:'study/'+slug,kind:'交互研究',engine:'Moka 原创实现',tech:'JS',source:'https://reactbits.dev/'+category+'/'+slug}
 }))
 const hoverRows=Array.from({length:8},(_,i)=>hoverGroups.map(g=>g[i])).flat()
 const hoverCSS=`
 section{--x:62%;--y:35%;--dx:0px;--dy:0px;--a:130deg;--c:#91efcf;--spot:radial-gradient(circle at var(--x) var(--y),#e2fff9b0,transparent 42%);background:#11141f}
 section button{position:relative;isolation:isolate;font-weight:650;letter-spacing:.02em;overflow:hidden;color:white;border-color:#ffffff35;background:#222737}
 section button:hover{color:white}
 section button:active{scale:.96}
 .pass{width:68%;height:74%;display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;border-radius:14px;padding:5%;font-size:clamp(16px,6cqw,32px)}
 .pass small{font:600 clamp(9px,3.5cqw,14px) monospace;letter-spacing:.13em}
 .pass:before,.cta:before{content:'';position:absolute;inset:0;z-index:-1;background:var(--spot)}
 .holo-card .pass{background:repeating-linear-gradient(var(--a),#ffffff12 0 1px,transparent 1px 4px),linear-gradient(var(--a),#694092,#59d3d9,#efa4e0,#527acf);color:#13152b}
 .reflective-card .pass{background:linear-gradient(115deg,#242a38 25%,#909fb3 46%,#e4f0ff 49%,#3e4c62 55%,#11131e 80%) var(--x) center/240% 100%}
 .border-glow .pass,.star-border .cta,.electric-border .cta{background:linear-gradient(#181e2b,#181e2b) padding-box,conic-gradient(from var(--a),#33394e 75%,var(--c),white,#33394e) border-box;border:2px solid transparent}
 .border-glow .pass{box-shadow:var(--dx) var(--dy) 22px -7px #83ffec77}
 .border-glow .pass:before,.star-border .cta:before,.electric-border .cta:before,.magnet .cta:before{display:none}
 .pixel-card .pass:before{background:repeating-conic-gradient(#8dedcb 0 25%,#7d8eeb 0 50%,#182538 0 75%,#405786 0) 0 0/16px 16px;mask-image:radial-gradient(circle at var(--x) var(--y),black,transparent 65%)}
 .tile{display:grid;place-items:center;width:24%;height:56%;padding:0;font-size:clamp(14px,5cqw,30px);background:linear-gradient(145deg,var(--t),#1c2135);filter:saturate(.2)}
 .tile.hot{filter:none;transform:translateY(-6px);border-color:white}
 .bounce-cards .tile{margin:0 -4%;transform:rotate(var(--r));filter:none;box-shadow:0 5px 16px #0006}
 .bounce-cards .tile.hot{transform:translateY(-12px) scale(1.12);z-index:2}
 .magic-bento .tile:first-child{width:35%;height:72%}
 .magic-bento .tile.hot{background:var(--spot),#424880}
 .cta{padding:12px 24px;border-radius:30px}
 .specular-button .cta{background:linear-gradient(180deg,#8397fe,#4d56ba);box-shadow:inset 0 2px 2px #ffffff80,0 6px 18px #333ea366}
 .magnet .cta{transform:translate(var(--dx),var(--dy));background:var(--c);color:#102133}
 .electric-border .cta{border-radius:8px;box-shadow:0 0 12px #66dcff77}
 .warm-tooltip aside{position:absolute;bottom:calc(50% + 26px);background:#ffe1aa;color:#47281b;padding:5px 12px;border-radius:7px;opacity:0;transform:translateY(6px)}
 .warm-tooltip:is(:hover,:focus-within,.active) aside{opacity:1;transform:none}
 .flowing-menu{flex-direction:column;gap:2px}
 .flowing-menu .tile{width:80%;height:24%;min-height:27px;font-size:12px;border:0;border-radius:0}
 .flowing-menu .hot{transform:none;background:var(--c);color:#151724}
 .glass-icons .tile{height:40%;width:20%;box-shadow:inset 0 1px 2px #fff6;filter:none}
 .glass-icons .hot{transform:translateY(-10px) rotate(9deg)}
 .gooey-nav .tile{height:40px;font-size:13px;background:#262d39;border-radius:22px;border:0}
 .gooey-nav .hot{transform:none;background:var(--c);color:#121922}
 .gooey-nav i{position:absolute;background:var(--c);width:25%;height:40px;border-radius:24px;z-index:-1}
 .still *{transition:none!important}
 @media(prefers-reduced-motion:no-preference){aside,.tile{transition:all .22s}}
 `
 function hoverStudy({row,stage,foot,add,button,still}){
  add(stage.getRootNode(),'style',hoverCSS)
  const {slug:id,family,index}=row
  stage.className=id
  let x=.62,y=.35,phase=0,frame=0,trail=[],selected=0,pressed=false
  const items=[]
  let canvas,ctx,word='MOKA',mask=[]
  const multi=(family===0&&index>=5)||(family===1&&index>=5)
  const names=({'flowing-menu':['Studio','Gallery','Contact'],'gooey-nav':['概览','收藏','最近'],'glass-icons':['✉','✎','♫']})[id]||['01','02','03']
  const indicator=id==='gooey-nav'?add(stage,'i'):null
  if(family<2){
   if(id==='warm-tooltip')add(stage,'aside','保存到收藏夹')
   for(let i=0;i<(multi?3:1);i++){
    const b=button(stage,multi?names[i]:family?'Explore  ↗':'Moka',()=>{
     selected=i;pressed=!pressed
     items.forEach((el,j)=>el.setAttribute('aria-pressed',multi?i===j:pressed))
     if(!multi)b.firstChild.textContent=pressed?'Saved  ✓':family?'Explore  ↗':'Moka'
     move(multi?(i+.5)/3:pressed?.8:.22,id==='flowing-menu'?(i+.5)/3:.45)
    })
    b.className=multi?'tile':family?'cta':'pass'
    if(!multi&&!family)add(b,'small','STUDIO   /   0'+(index+1))
    b.style.setProperty('--t',['#2dcfa2','#9c84ff','#ff9368'][i])
    b.style.setProperty('--r',(i-1)*12+'deg')
    b.onfocus=()=>move((i+.5)/items.length,id==='flowing-menu'?(i+.5)/3:.4)
    items.push(b)
   }
  }else{
   canvas=add(stage,'canvas');canvas.width=720;canvas.height=360;canvas.tabIndex=0
   canvas.setAttribute('aria-label',row.title+'，方向键移动，空格触发')
   ctx=canvas.getContext('2d')
   canvas.onfocus=()=>move(.35,.65)
   if(family===3){
    const field=add(foot,'input');field.type='text';field.value=word;field.maxLength=9;field.setAttribute('aria-label','演示文字')
    field.oninput=()=>{word=field.value.trim()||'MOKA';mask=[];paint()}
   }
  }
  function paint(){
   if(canvas){
    ctx.setTransform(2,0,0,2,0,0);ctx.fillStyle='#101320';ctx.fillRect(0,0,360,180)
    ctx.save();hoverDraw(ctx,id,x*360,y*180,phase,trail,word,mask);ctx.restore();return
   }
   const u=id==='flowing-menu'?y:x,k=limit(Math.floor(u*3),0,2)
   stage.style.setProperty('--x',x*100+'%');stage.style.setProperty('--y',y*100+'%')
   stage.style.setProperty('--dx',(x-.5)*52+'px');stage.style.setProperty('--dy',(y-.5)*34+'px')
   stage.style.setProperty('--a',Math.atan2(y-.5,x-.5)+PI/2+phase+'rad')
   if(indicator)indicator.style.transform='translateX('+(k-1)*102+'%)'
   if(multi)items.forEach((b,i)=>{
    b.classList.toggle('hot',i===k)
    if(id==='flowing-menu')b.textContent=i===k?'↗   '+names[i]+'   /   '+names[i]+'   ↗':names[i]
   })
   if(id==='electric-border')items[0].style.borderRadius=8+5*sin(phase*10+x*5)+'px'
  }
  function stop(){cancelAnimationFrame(frame);frame=0}
  function move(a,b){
   x=limit(a);y=limit(b);phase+=.13
   trail.push([x*360,y*180]);if(trail.length>18)trail.shift()
   paint()
  }
  function reset(){
   stop();trail=[];phase=0;stage.classList.remove('active')
   x=multi?(selected+.5)/3:.62;y=id==='flowing-menu'?x:.35;paint()
  }
  function preview(){
   stop();stage.classList.add('active')
   if(still){move((x+.33)%1,(y+.33)%1);return}
   const start=performance.now()
   function step(now){
    if(!stage.isConnected||document.hidden)return stop()
    const t=(now-start)/2100
    move(.5+.39*sin(t*turn),.5-.32*cos(t*turn))
    if(t<1)frame=requestAnimationFrame(step);else reset()
   }
   frame=requestAnimationFrame(step)
  }
  function point(e){
   stop();stage.classList.add('active')
   const r=stage.getBoundingClientRect()
   move((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
  }
  stage.onpointermove=point
  stage.onpointerdown=e=>{
   point(e)
   if(id!=='click-spark'||still)return
   const start=performance.now()
   function burst(now){
    if(!stage.isConnected||document.hidden)return stop()
    phase=(now-start)/320;paint()
    if(phase<1.95)frame=requestAnimationFrame(burst)
   }
   frame=requestAnimationFrame(burst)
  }
  stage.onpointerleave=stage.onpointercancel=reset
  stage.onfocusout=e=>{if(!stage.contains(e.relatedTarget))reset()}
  stage.onkeydown=e=>{
   if(e.key==='Escape'){reset();return}
   const d=({ArrowLeft:[-.14,0],ArrowRight:[.14,0],ArrowUp:[0,-.14],ArrowDown:[0,.14]})[e.key]
   if(d){e.preventDefault();stop();move(x+d[0],y+d[1])}
   if(canvas&&[' ','Enter'].includes(e.key)){e.preventDefault();preview()}
  }
  button(foot,still?'下一帧':'模拟悬停',preview)
  button(foot,'复位',reset)
  reset()
 }
 function hoverDraw(c,id,x,y,t,trail,word,mask){
  const color=(i=0,a=1)=>'hsla('+(158+x*.24+i)+',90%,73%,'+a+')'
  const disk=(a,b,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(a,b,r,0,turn);c.fill()}
  const each=(n,fn)=>{for(let i=0;i<n;i++)fn(i)}
  const line=(n,fn,col,w=1)=>{c.beginPath();each(n,i=>c.lineTo(...fn(i)));c.strokeStyle=col;c.lineWidth=w;c.stroke()}
  const halo=(a,b,r,col)=>{const g=c.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');disk(a,b,r,g)}
  const letters=Array.from(word),step=Math.min(66,310/letters.length)
  c.font='900 78px system-ui';c.textAlign='center';c.textBaseline='middle'
  const text=(col,a=180,b=90)=>{c.fillStyle=col;c.fillText(word,a,b,312)}
  const tail=trail.length>3?trail:Array.from({length:14},(_,i)=>[x+(i-13)*11,y+40*sin((13-i)*.29)])
  switch(id){
   case 'glow-cursor':
    c.globalCompositeOperation='lighter';tail.forEach(([a,b],i)=>halo(a,b,20+i*2,color(i*6,.18)));disk(x,y,5,'white');break
   case 'swarm-cursor':
    each(90,i=>{const r=13+rand(i)*78,u=t+i*2.4;disk(x+r*cos(u),y+.62*r*sin(u),1+rand(i+4)*2,color(r,.8))});break
   case 'cursor-grid':
    each(200,i=>{const a=i%20*18,b=Math.floor(i/20)*18;c.fillStyle=color(0,.85-Math.min(.77,Math.hypot(x-a,y-b)/100));c.fillRect(a,b,16,16)})
    c.strokeStyle='white';c.strokeRect(Math.floor(x/18)*18,Math.floor(y/18)*18,16,16);break
   case 'ghost-cursor':
    tail.forEach(([a,b],i)=>{c.fillStyle=color(70,i/tail.length);c.beginPath();c.moveTo(a,b);c.lineTo(a+7,b+23);c.lineTo(a+11,b+13);c.lineTo(a+22,b+10);c.fill()});break
   case 'image-trail':
    tail.forEach(([a,b],i)=>{if((tail.length-i)%3!==1)return
     c.save();c.translate(a,b);c.rotate(sin(i+t)*.32);c.fillStyle=color(i*14);c.fillRect(-29,-36,58,72)
     disk(6,-9,14,'#fff7d6');c.fillStyle='#15213f';c.beginPath();c.moveTo(-29,21);c.lineTo(12,-5);c.lineTo(29,8);c.lineTo(29,36);c.lineTo(-29,36);c.fill();c.restore()});break
   case 'splash-cursor':
    tail.forEach(([a,b],i)=>each(7,j=>disk(a+35*sin(i*j+t),b+25*cos(j*7+i),2+rand(i+j)*9,color(i*10,.36))));break
   case 'blob-cursor':
    c.filter='blur(5px)';tail.forEach(([a,b],i)=>disk(a,b,6+i*1.75,color(i*4,.85)));break
   case 'click-spark':
    each(18,i=>line(2,j=>{const r=12+(t%2)*25+rand(i)*24+j*15;return [x+r*cos(i*turn/18),y+r*sin(i*turn/18)]},color(i*12),3));break
   case 'variable-proximity':case 'warp-text':case 'blur-text':
    letters.forEach((l,i)=>{
     const a=180+(i-(letters.length-1)/2)*step,k=Math.exp(-(((a-x)/67)**2))
     c.save();c.translate(a,90+(id==='warp-text'?(y-90)*k:0))
     if(id==='warp-text')c.rotate((a-x)*k*.014)
     if(id==='blur-text')c.filter='blur('+(1-k)*4+'px)'
     c.font=(id==='variable-proximity'?Math.round(2+7*k)*100:800)+' '+step*1.12+'px system-ui'
     c.fillStyle=color(65*k);c.fillText(l,0,0,step);c.restore()
    });break
   case 'depth-text':
    for(let i=18;i>=0;i--)text(i?color(i*4,.56):'white',180+(x-180)*i/100,90+(y-90)*i/75);break
   case 'gradient-text':case 'shiny-text':{
    const g=c.createLinearGradient(x-145,y-42,x+145,y+42)
    const colors=id==='shiny-text'?['#596685','#a4b7d1','#fff','#a4b7d1','#596685']:[color(),color(48),color(120),color(198),color(245)]
    colors.forEach((s,i)=>g.addColorStop(i/4,s));text(g);break
   }
   case 'glitch-text':
    text('#ff5d95',180+(x-180)/17);text('#77ffee',180-(x-180)/17);text('#eff5ff')
    each(7,i=>{const a=rand(i)*140+18;c.save();c.beginPath();c.rect(0,a,360,4);c.clip();text(color(i*10),180+sin(t+i)*18);c.restore()});break
   case 'particle-text':
    if(!mask.length){
     c.clearRect(0,0,360,180);text('white')
     const data=c.getImageData(0,0,720,360).data
     for(let b=0;b<180;b+=3)for(let a=0;a<360;a+=3)if(data[(b*720+a)*8+3]>100)mask.push([a,b])
     c.fillStyle='#101320';c.fillRect(0,0,360,180)
    }
    mask.forEach(([a,b])=>{const k=Math.max(0,1-Math.hypot(a-x,b-y)/62);disk(a+(a-x)*k*1.6,b+(b-y)*k*1.6,1.2,color(k*90))});break
   case 'dot-grid':case 'antigravity':case 'grid-distortion':
    each(648,i=>{
     const a=id==='antigravity'?360*rand(i):i%36*10+5,b=id==='antigravity'?180*rand(i+678):Math.floor(i/36)*10+5
     const k=Math.exp(-Math.hypot(a-x,b-y)/44)
     if(id==='grid-distortion'){c.fillStyle=color(100*k,.2+k);c.fillRect(a+(b-y)*k*2,b-(a-x)*k*2,7,7)}
     else if(id==='dot-grid')disk(a+2*k*(a-x),b+2*k*(b-y),1+3*k,color(k*90))
     else disk(a,b-k*96,rand(i+27)*2+.3,color(k*144,.65))
    });break
   case 'ripple-grid':case 'floating-lines':case 'threads':
    each(28,i=>line(91,j=>{
     const a=j*4,b=i*7,d=Math.hypot(a-x,b-y)
     if(id==='ripple-grid')return [a,b+16*sin(d*.16-t)*Math.exp(-d/90)]
     if(id==='floating-lines')return [a,b+35*cos(a*.015+i*.07+t)+(y-90)*Math.exp(-Math.abs(a-x)/72)]
     return [a,90+(i-14)*4*cos(a*.02)+52*sin((a-x)*.018+i*.08+y*.015)]
    },color(i*3,.68)));break
   case 'light-rays':
    each(38,i=>{c.fillStyle=color(i,.065);c.beginPath();c.moveTo(x,-10);c.lineTo(i*12-60,180);c.lineTo(i*12+rand(i)*y,180);c.fill()});halo(x,0,96,'white');break
   case 'orb':
    halo(180,90,89,color(54,.55))
    each(26,i=>line(101,j=>{const a=turn*j/100,r=57+10*sin(a*3+i*.12+x*.03)+8*cos(a*5+t+i*.15+y*.02);return [180+r*cos(a),90+r*sin(a)]},color(i*4,.52)));break
  }
 }

 const css=`
 :host{display:block!important;width:100%;min-width:0;container-type:inline-size}
 *{box-sizing:border-box;min-width:0}
 main{width:100%;font:13px/1.4 system-ui;color:#f7f8ff;background:#10121b;border-radius:10px;overflow:hidden;--ink:#affecc}
 section{height:clamp(128px,49cqw,330px);display:flex;align-items:center;justify-content:center;gap:5px;position:relative;isolation:isolate;overflow:hidden;background:radial-gradient(ellipse at 50% 110%,#273444,transparent 80%)}
 canvas{width:100%;height:100%;display:block;touch-action:pan-y;cursor:crosshair;box-shadow:none!important}
 footer{display:flex;align-items:center;justify-content:center;gap:7px;padding:8px;background:var(--demo-control,#1d212c);color:var(--demo-text,#eef2fc)}
 button,input{font:inherit;cursor:pointer;color:inherit;background:transparent;border:1px solid #8997ab55;border-radius:8px;white-space:nowrap;padding:6px 9px;min-height:34px}
 button:hover,button:focus-visible,button[aria-pressed=true]{color:var(--ink);border-color:var(--ink);background:#253443}
 :focus-visible{outline:2px solid #84bbff;outline-offset:-2px}
 input{width:100%;accent-color:var(--ink)}
 input[type=text]{cursor:text;max-width:155px}
 input[type=range]{padding:0;max-width:155px}
 output{font-size:12px;overflow-wrap:anywhere}
 .panel{display:grid;place-items:center;padding:9px;background:linear-gradient(140deg,#86f1cc,#7c9efa);color:#121727;border-radius:12px;font-weight:700}
 .deck{position:absolute;width:50%;height:60%;font-size:clamp(16px,4cqw,28px)}
 .track{width:76%;display:grid;gap:10px;text-align:center}
 .meter{height:6px;background:#414958;border-radius:5px;overflow:hidden}
 .meter i{display:block;background:var(--ink);height:100%;transform-origin:left}
 @media(prefers-reduced-motion:no-preference){main:not(.still) section :is(button,.panel,i){transition:transform .28s,width .3s,background .24s,opacity .2s,border-radius .25s}}
 @container(max-width:290px){button{padding-inline:6px}footer{gap:4px}}
 `
 const {sin,cos,PI}=Math,turn=2*PI
 const limit=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
 const rand=n=>Math.abs(sin(n*784.37+91)*819.13)%1
 function mount(host,row,reduced){
  const root=host.shadowRoot||host.attachShadow({mode:'open'})
  root.replaceChildren()
  function add(parent,tag,text='',cls=''){
   const n=document.createElement(tag);n.className=cls;n.textContent=text;parent.append(n);return n
  }
  add(root,'style',css)
  const main=add(root,'main'),stage=add(main,'section'),foot=add(main,'footer')
  const still=reduced||matchMedia('(prefers-reduced-motion: reduce)').matches
  main.classList.toggle('still',still)
  const button=(p,label,fn)=>{const n=add(p,'button',label);n.type='button';n.onclick=fn;return n}
  const range=(p,name,value,fn)=>{const n=add(p,'input');n.type='range';n.value=value;n.setAttribute('aria-label',name);n.oninput=()=>fn(+n.value);return n}
  if(row.journey!==undefined)return journey({row,stage,foot,add,button,range,still})
  if(row.hover)return hoverStudy({row,stage,foot,add,button,still})
  const id=row.slug
  if(['micro','components'].includes(row.category))return widgets({id,stage,foot,add,button,range,still})
  const canvas=add(stage,'canvas')
  canvas.width=720;canvas.height=360;canvas.setAttribute('aria-label',row.title)
  const c=canvas.getContext('2d')
  let phase=.37,hue=168,x=188,y=70,word='MOKA',frame=0,trail=[],last=0,manual=false
  function paint(){
   c.setTransform(2,0,0,2,0,0);c.fillStyle='#10121b';c.fillRect(0,0,360,180)
   c.save()
   draw({id,c,x,y,hue,word,trail,t:phase*turn,p:phase})
   c.restore()
  }
  function tick(time){
   if(!main.isConnected||document.hidden){stop();return}
   if(time-last>=32){phase=(phase+Math.min(time-last,65)/4600)%1;last=time;paint()}
   frame=requestAnimationFrame(tick)
  }
  function start(){if(!frame&&!still){last=performance.now();frame=requestAnimationFrame(tick);play.textContent='暂停'}}
  function stop(){cancelAnimationFrame(frame);frame=0;play.textContent=still?'下一帧':'播放'}
  const play=button(foot,still?'下一帧':'播放',()=>{
   if(still){phase=(phase+.15)%1;paint();return}
   manual=!frame
   if(frame)stop();else start()
  })
  if(row.category==='text-animations'){
   const input=add(foot,'input');input.type='text';input.maxLength=12;input.value=word;input.setAttribute('aria-label','演示文字')
   input.oninput=()=>{word=input.value.trim()||'MOKA';paint()}
  }else range(foot,'色相',47,v=>{hue=v*3.6;paint()})
  button(foot,'换色',()=>{hue=(hue+73)%360;paint()})
  function point(e){
   const r=canvas.getBoundingClientRect()
   x=limit((e.clientX-r.left)/r.width)*360;y=limit((e.clientY-r.top)/r.height)*180
   trail.push([x,y]);if(trail.length>26)trail.shift()
   paint()
  }
  canvas.onpointermove=canvas.onpointerdown=point
  canvas.onpointerenter=e=>{if(e.pointerType==='mouse')start()}
  canvas.onpointerleave=()=>{if(!manual)stop()}
  paint()
 }
 function draw({id,c,x,y,hue,word,trail,t,p}){
  const ink=(offset=0,a=1,l=69)=>'hsla('+(hue+offset)+',88%,'+l+'%,'+a+')'
  const rect=(a,b,w,h,color)=>{c.fillStyle=color;c.fillRect(a,b,w,h)}
  const line=(pts,col,w=1)=>{
   c.strokeStyle=col;c.lineWidth=w;c.beginPath()
   pts.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.stroke()
  }
  const circle=(a,b,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(a,b,r,0,turn);c.fill()}
  const each=(n,f)=>{for(let i=0;i<n;i++)f(i)}
  const path=(n,f)=>Array.from({length:n},(_,i)=>f(i))
  const label=(str,a,b,size,col='#fff',max=320)=>{
   c.font='800 '+size+'px system-ui';c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(str,a,b,max)
  }
  const gradient=c.createLinearGradient(0,0,360,120)
  each(7,i=>gradient.addColorStop(i/6,ink(i*37+60*sin(t))))
  const letters=Array.from(word),step=Math.min(61,304/letters.length),size=step*1.15
  const pos=i=>180+(i-(letters.length-1)/2)*step
  const glyphs=f=>letters.forEach((ch,i)=>f(ch,i,pos(i)))
  switch(id){
   case 'neon-text':
    c.shadowColor=ink(0);c.shadowBlur=36+18*sin(t*3)
    label(word,180,91,76,ink(0));c.shadowBlur=9;label(word,180,91,76,p<.06?'#466070':'#ecffff');break
   case 'tech-text':case 'stroke-text':
    c.font='900 78px system-ui';c.textAlign='center';c.textBaseline='middle';c.lineWidth=2;c.strokeStyle=gradient
    if(id==='tech-text'){c.setLineDash([8,4]);c.lineDashOffset=-p*120}
    else{c.save();c.beginPath();c.rect(0,0,360*(.5-.5*cos(t)),180);c.clip();c.fillStyle=gradient;c.fillText(word,180,91,310);c.restore()}
    c.strokeText(word,180,91,310);break
   case 'masked-heading':label(word,180,90,82,gradient);break
   case 'split-flap-text':
    glyphs((ch,i,a)=>{
     rect(a-step*.46,55,step*.92,70,'#282d39')
     const q=limit(p*2-i/letters.length)
     c.save();c.translate(a,90);c.scale(1,Math.max(.08,Math.abs(cos(q*PI))))
     label(q<.5?String.fromCharCode(65+(i+Math.floor(t*4))%26):ch,0,0,49,'white',step*.8);c.restore()
     rect(a-step*.46,89,step*.92,2,'#0a0d13')
    });break
   case 'echo-text':for(let i=6;i>=0;i--)label(word,180+i*5*sin(t),75+i*6,63,i?ink(i*14,.28):'#fff');break
   case 'text-pressure':glyphs((ch,i,a)=>{const k=Math.exp(-Math.abs(a-x-36*sin(t))/68);label(ch,a,90,32+56*k,ink(k*65),step*.97)});break
   case 'fuzzy-text':
    label(word,180,90,72,'#e6ecff')
    each(42,i=>{const b=Math.floor(rand(i)*160)+10;c.drawImage(c.canvas,0,b*2,720,5,13*sin(i*17+t*3),b,360,2.5)});break
   case 'decrypted-text':glyphs((ch,i,a)=>label(i/letters.length<=p?ch:'%#4XZ8'[Math.floor(rand(i+Math.floor(p*24))*6)],a,90,size*.85,i/letters.length<=p?'white':ink(),step));break
   case 'true-focus':{
    const k=Math.floor(p*letters.length)
    glyphs((ch,i,a)=>label(ch,a,90,size*.9,i===k?'white':'#48546b',step))
    c.strokeStyle=ink();c.lineWidth=2;c.strokeRect(pos(k)-step*.52,52,step*1.04,76);break
   }
   case 'circular-text':{
    const ring=Array.from((word+'  ·  ').repeat(3))
    ring.forEach((ch,i)=>{c.save();c.translate(180,90);c.rotate(turn*i/ring.length+t);label(ch,0,-69,16,ink(i*4),380/ring.length);c.restore()});break
   }
   case 'falling-text':glyphs((ch,i,a)=>{const f=(p+i*.075)%1;c.save();c.translate(a,36+92*f*f);c.rotate(f*f*sin(i+2)*1.3);label(ch,0,0,size*.8,ink(i*22),step);c.restore()});break
   case 'aurora':case 'silk':case 'plasma-wave':case 'topography':{
    const silk=id==='silk',terrain=id==='topography',wave=id==='plasma-wave'
    each(terrain?23:52,i=>line(path(92,j=>{
     const a=j*4,d=Math.hypot(a-x,i*8-y)
     if(terrain)return [a,i*8+13*sin(d/29-t)+6*cos(a/33+t)]
     if(wave)return [a,88+(19+i*.58)*sin(a*.028+t+i*.06)*cos(a*.01+i*.05-t)]
     if(silk)return [a,18+i*3+42*sin(i*.09+a/85+t)*cos(a/56+t)]
     return [a,40+i*1.75+30*sin(a/80+t)+14*cos(a/33-i*.023-t)]
    }),ink(i*(wave?3:1.9),terrain?.63:.06+.34*sin(PI*i/52)),terrain?1:3))
    break
   }
   case 'dot-field':case 'magnet-lines':case 'pixel-trail':case 'elastic-mesh':
    each(15,j=>{const pts=[]
     each(29,i=>{
      const a=i*13,b=j*13,dx=x-a,dy=y-b,d=Math.hypot(dx,dy),q=Math.atan2(dy,dx)+.3*sin(t)
      if(id==='dot-field')circle(a,b,2.6+2.1*sin(d/18-t),ink(i*3,.8))
      if(id==='magnet-lines')line([[a-5*cos(q),b-5*sin(q)],[a+5*cos(q),b+5*sin(q)]],ink(j*5),1.6)
      if(id==='pixel-trail'){
       const distance=trail.length?Math.min(...trail.map(([u,v])=>Math.hypot(a-u,b-v))):Math.abs(b-90-43*sin(a/45+t))
       rect(a,b,11,11,ink(i*3,.06+.91*Math.exp(-distance/18)))
      }
      if(id==='elastic-mesh')pts.push([a+dx*.56*Math.exp(-d/80),b+dy*.66*Math.exp(-d/80)+4*sin(a/42+t)])
     })
     if(pts.length)line(pts,ink(j*6,.8),1.5)
    });break
   case 'radar':
    c.translate(180,90);c.strokeStyle=ink(0,.36)
    each(4,i=>{c.beginPath();c.arc(0,0,19*(i+1),0,turn);c.stroke()})
    each(80,i=>line([[0,0],[76*cos(t-i*.012),76*sin(t-i*.012)]],ink(0,.8-i/100),1.3))
    each(7,i=>circle(63*cos(i*13),41*sin(i*27),2.3,ink(0)));break
   case 'hyperspeed':
    each(180,i=>{const a=i*12.87,r=240*((rand(i)+p)%1)**3;line([[x+r*cos(a),y+r*sin(a)],[x+r*1.25*cos(a),y+r*1.25*sin(a)]],ink(i%85,.76),1.5)});break
   case 'gradient-blinds':case 'beams':
    rect(0,0,360,180,id==='beams'?'#10131f':gradient)
    c.translate(180,90);c.rotate(id==='beams'?-.46:.09*sin(t))
    each(28,i=>{const a=i*20-280+18*cos(t);const g=c.createLinearGradient(a,0,a+20,0)
     g.addColorStop(0,id==='beams'?ink(i*4,.05+.72*rand(i)):'#13152ad9');g.addColorStop(1,'transparent');rect(a,-210,20,420,g)
    });break
   case 'letter-glitch':each(23,i=>each(12,j=>label('01<>/XYZ'[(i*7+j+Math.floor(t*3))%8],i*16+5,j*16,13,ink(i*3,((12+j-i%7+12-p*12)%12)/12))));break
   case 'grid-scan':
    each(21,i=>line([[180,23],[i*40-220,180]],ink(45,.48)))
    each(15,i=>{const b=23+170*((i+p)/15)**2;line([[0,b],[360,b]],ink(0,.5))})
    rect(0,23+157*p,360,2,ink());break
   case 'ripple-distortion':
    each(37,i=>line(path(46,j=>{const d=Math.hypot(i*10-x,j*4-y);return [i*10+12*sin(d/10-t*2)*Math.exp(-d/100),j*4]}),ink(i*3),4));break
   case 'pixel-swap':
    rect(0,0,360,180,ink(15));label('01',180,90,92,'#151622')
    c.beginPath();each(200,i=>{if(rand(i)<p)c.rect((i%20)*18,Math.floor(i/20)*18,18,18)})
    c.clip();rect(0,0,360,180,ink(126));label('02',180,90,92,'#151622');break
   case 'glare-hover':
    c.beginPath();c.roundRect(65,27,230,126,14);c.clip()
    rect(65,27,230,126,gradient);label('M / 26',180,92,38,'#17162a')
    c.translate(x+102*sin(t),90);c.rotate(.3);rect(-19,-140,38,280,'#ffffff66');break
   case 'target-cursor':case 'crosshair':
    if(id==='crosshair'){line([[x,0],[x,180]],ink());line([[0,y],[360,y]],ink());label(Math.round(x)+' : '+Math.round(y),180,150,14)}
    else each(5,i=>{const a=46+67*i,b=90+32*sin(t+i);circle(a,b,14,ink(i*13,.6));if(Math.hypot(x-a,y-b)<42){x=a;y=b}})
    c.strokeStyle=ink();c.strokeRect(x-18,y-18,36,36);circle(x,y,3,'white');break
   case 'ribbons':
    each(8,i=>line(trail.length>2?trail.map(([a,b],j)=>[a,b+i*2*sin(j*.2+t)]):path(91,j=>[4*j,90+46*sin(j*.08+i*.14+t)]),ink(i*13,.84),2));break
  }
 }
 function widgets({id,stage,foot,add,button,range,still}){
  const output=add(foot,'output')
  const say=s=>output.textContent=s
  const animate=(el,frames,duration=440)=>{if(!still)el.animate(frames,{duration,easing:'ease-out'})}
  function drag(el,update,end){
   el.style.touchAction='pan-y'
   el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);update(e)}
   el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId))update(e)}
   el.onlostpointercapture=end
  }
  if(['dock','accordion-gallery','pill-nav','peek-rating','stepper'].includes(id)){
   const labels=({dock:['◩','✦','◉','✎','☰'],'accordion-gallery':['海','山','云','林'],'pill-nav':['概览','动态','收藏'],'peek-rating':Array(5).fill('★'),stepper:['1','2','3']})[id]
   let current=0
   const items=labels.map((label,i)=>{
    const b=button(stage,label,()=>{current=i;show(i)})
    b.setAttribute('aria-label',id==='peek-rating'?(i+1)+' 星':label)
    b.onpointerenter=()=>{if(id!=='stepper'&&id!=='pill-nav')show(i)}
    b.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();current=(i+(e.key==='ArrowLeft'?-1:1)+labels.length)%labels.length;show(current);items[current].focus()}}
    return b
   })
   const indicator=id==='pill-nav'?add(stage,'i'):null
   function show(k){
    items.forEach((b,i)=>{
     const active=k===i
     b.setAttribute('aria-pressed',i===current)
     if(id==='dock')b.style.transform='translateY('+(-13/(1+Math.abs(k-i)))+'px) scale('+(active?1.32:1)+')'
     if(id==='accordion-gallery')b.style.cssText='background:linear-gradient('+ (130+i*26)+'deg,hsl('+(166+38*i)+' 48% 55%),#1a203d);height:74%;width:'+(active?49:11)+'%;color:white'
     if(id==='peek-rating'){b.style.color=i<=k?'#ffd071':'#687489';b.style.transform=i<=k?'translateY(-5px)':'none'}
     if(id==='stepper'){b.style.borderRadius='50%';b.textContent=i<k?'✓':labels[i]}
    })
    if(indicator)indicator.style.cssText='position:absolute;top:calc(50% + 21px);height:3px;width:36px;background:var(--ink);transform:translateX('+((k-1)*51)+'px)'
    say(({dock:['图片','特效','镜头','编辑','菜单'][k],stepper:['选择文件','核对信息','完成'][k],'peek-rating':(k+1)+' 星','pill-nav':labels[k],'accordion-gallery':labels[k]})[id])
   }
   stage.onpointerleave=()=>show(current)
   button(foot,id==='stepper'?'下一步':'切换',()=>{current=(current+1)%items.length;show(current)})
   show(0);return
  }
  if(id==='option-wheel'){
   let k=2
   const list=add(stage,'div','','track')
   const slots=[-1,0,1].map(n=>button(list,'',()=>move(n)))
   function move(n){
    k=(k+n+12)%12
    slots.forEach((b,i)=>{b.textContent=((k+i+11)%12+1)+' 月';b.style.opacity=i===1?1:.45})
    animate(list,[{transform:'translateY('+n*14+'px)'},{transform:'none'}],210)
    say('已选 '+slots[1].textContent)
   }
   list.style.gap='2px'
   list.onkeydown=e=>{if(/^Arrow(Down|Up)$/.test(e.key)){e.preventDefault();move(e.key==='ArrowDown'?1:-1)}}
   let last=0
   list.onwheel=e=>{if(!list.matches(':focus-within'))return;e.preventDefault();if(Date.now()-last>140){last=Date.now();move(Math.sign(e.deltaY))}}
   button(foot,'下一月',()=>move(1));move(0);return
  }
  if(['folder','card-swap','tilted-card','flip-card'].includes(id)){
   let k=0
   const cards=Array.from({length:['folder','card-swap'].includes(id)?3:1},(_,i)=>{
    const b=button(stage,['Moka','Ocean','Dawn'][i],change);b.className='panel deck'
    b.style.background='linear-gradient(135deg,'+['#91ebcc','#8ebeff','#ffb096'][i]+',#d6ceff)'
    return b
   })
   function render(){
    cards.forEach((b,i)=>{
     const n=(i+k)%3
     if(id==='card-swap'){b.style.zIndex=3-n;b.style.transform='translate('+n*9+'%,'+n*13+'%) rotate('+n*4+'deg)'}
     if(id==='folder'){
      b.style.borderRadius='5px 18px 9px 9px';b.style.width='36%'
      b.style.transform=k?'translateX('+(i-1)*70+'%) rotate('+(i-1)*15+'deg)':'translateY('+i*5+'%)'
     }
     if(id==='flip-card'){b.textContent=k?'No. 024':'Moka Pass';animate(b,[{transform:'perspective(500px) rotateY(90deg)'},{transform:'none'}])}
     if(id==='tilted-card')b.style.transform=k?'perspective(450px) rotateY(30deg) rotateX(-16deg)':'none'
    })
   }
   function change(){k=(k+1)%(id==='card-swap'?3:2);render()}
   if(id==='tilted-card'&&!still){
    stage.onpointermove=e=>{const r=stage.getBoundingClientRect();cards[0].style.transform='perspective(450px) rotateY('+((e.clientX-r.left)/r.width-.5)*60+'deg) rotateX('+(.5-(e.clientY-r.top)/r.height)*50+'deg)'}
    stage.onpointerleave=render
   }
   button(foot,({folder:'展开 / 收起','card-swap':'换一张','tilted-card':'倾斜 / 复位','flip-card':'翻面'})[id],change);render();return
  }
  const box=add(stage,'div','','track')
  if(id==='hold-button'||id==='context-meter'){
   const fill=add(add(box,'div','','meter'),'i')
   const progress=n=>{fill.style.transform='scaleX('+n+')';say(Math.round(n*100)+'%')}
   if(id==='context-meter'){
    const update=n=>{progress(n/100);fill.style.background=n>=85?'#ffad7a':'var(--ink)';label.textContent=n*10+' / 1000 tokens'}
    const label=add(box,'strong');range(foot,'上下文用量',48,update);update(48);return
   }
   let start=0,frame=0
   const b=button(box,'按住 1 秒',()=>{})
   function cancel(){cancelAnimationFrame(frame);start=0;progress(0);b.textContent='按住 1 秒'}
   function tick(){
    if(!b.isConnected)return
    const n=limit((performance.now()-start)/1000)
    progress(n)
    if(n<1)frame=requestAnimationFrame(tick)
    else{start=0;b.textContent='已确认'}
   }
   function begin(){if(!start){start=performance.now();tick()}}
   b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);begin()}
   b.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)begin()}}
   b.onkeyup=b.onlostpointercapture=b.onblur=()=>{if(start)cancel()}
   button(foot,'重置',cancel);cancel();return
  }
  if(['slide-commit','swipe-row'].includes(id)){
   const swipe=id==='swipe-row'
   const b=button(box,swipe?'← 左滑归档':'向右滑动 →',()=>{})
   box.style.overflow='hidden';box.style.background='#234a44';b.style.background='#242c39'
   let x,n=0
   function update(v){n=v;b.style.transform='translateX('+v*(swipe?-90:90)+'%)';say(v===1?(swipe?'已归档':'已确认'):'等待操作')}
   drag(b,e=>{x??=e.clientX;update(limit((e.clientX-x)*(swipe?-1:1)/box.clientWidth*1.35))},e=>{x=null;update(e.type==='pointercancel'?0:+(n>.8))})
   b.onpointercancel=()=>update(0)
   b.onkeydown=e=>{if(['Enter',' '].includes(e.key))update(1)}
   button(foot,'完成',()=>update(1));button(foot,'撤销',()=>update(0));update(0);return
  }
  let active=false
  const b=button(box,'',toggle)
  const bars=id==='voice-pill'?Array.from({length:21},()=>add(b,'i')):[]
  function render(){
   b.setAttribute('aria-pressed',active)
   if(id==='voice-pill'){
    bars.forEach((bar,i)=>{
     bar.style.cssText='display:inline-block;width:2px;margin:1px;height:28px;background:var(--ink);transform:scaleY('+(active?.3+rand(i)*.7:.14)+')'
     bar.getAnimations().forEach(a=>a.cancel())
     if(active&&!still)bar.animate([{transform:'scaleY(.12)'},{transform:'scaleY(1)'}],{duration:240+rand(i)*340,direction:'alternate',iterations:Infinity})
    })
    b.setAttribute('aria-label','模拟语音');say(active?'模拟播放':'已停止');return
   }
   b.textContent=({'key-reveal':['•••• ••••','DEMO 1234'],'bell-toggle':['♧  订阅提醒','🔔  已订阅'],'spring-check':['□  选择','✓  已选']})[id][+active]
   if(active)animate(b,id==='bell-toggle'?[0,12,-12,7,-7,0].map(a=>({transform:'rotate('+a+'deg)'})):[.86,1.1,.97,1].map(a=>({transform:'scale('+a+')'})))
  }
  function toggle(){active=!active;render()}
  button(foot,id==='voice-pill'?'播放 / 停止':id==='key-reveal'?'显示 / 隐藏':'切换',toggle);render()
 }
 return {rows:[...journeyRows,...hoverRows,...rows],mount}
})()
