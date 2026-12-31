'use strict'
;(()=>{
  const ideas=[
    ['金融','极简','概览','可用余额','12,840.50 USDC','查看明细'],
    ['金融','科技','确认','限价买入','2 ETH × 2,500','核对委托'],
    ['钱包','科技','确认','网络与授权','80 USDC','核对额度'],
    ['钱包','极简','结果','模拟记录','等待确认','查询进度'],
    ['电商','杂志','概览','周末精选','春日系列','查看系列'],
    ['电商','极简','确认','订单合计','¥ 369.00','查看配送'],
    ['出行','杂志','概览','中央车站','08:45 · 6 号站台','查看行程'],
    ['企业','科技','概览','待审核','18 项','查看临期'],
    ['会员','杂志','结果','本月奖励','800 积分','查看权益']
  ]
  const W=390,H=640
  let serial=0
  const nextId=()=> 'item-'+(++serial)
  function layer(role,text,y,size=1){
    return {id:nextId(),role,text,x:24,y,width:342,height:56,radius:14,size,density:1,state:0,action:'none'}
  }
  function makePage(idea){
    const page={id:nextId(),name:idea?idea[3]:'空白画板',theme:idea?.[1]==='科技'?1:0,nodes:[]}
    if(!idea)return page
    const editorial=idea[1]==='杂志'
    page.nodes=[layer('text',idea[0]+'   /   '+idea[2],32,0),layer('text',idea[3],editorial?160:112),layer('text',idea[4],editorial?216:168,2),layer('button',idea[5],344)]
    if(editorial)page.nodes[3].radius=0
    if(page.theme)page.nodes[3].state=1
    return page
  }
  const first=makePage(ideas[0]),second=makePage(ideas[3])
  first.nodes[3].action='page:'+second.id
  second.nodes[3].action='back'
  second.nodes[3].text='返回概览'
  let pages=[first,second],index=0,selected=3,stack=[]
  const page=()=>pages[index],node=()=>page().nodes[selected]
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
  const msg=text=>{$('editorMsg').textContent=text}
  function remember(){
    stack.push(JSON.stringify({pages,index,selected}))
    if(stack.length>40)stack.shift()
    $('undoEdit').disabled=false
  }
  $('undoEdit').onclick=()=>{
    if(!stack.length)return
    ;({pages,index,selected}=JSON.parse(stack.pop()))
    refresh()
  }
  function options(el,rows,value){
    el.replaceChildren(...rows.map(([k,v])=>new Option(v,k)))
    el.value=value
  }
  const palette=dark=>dark?['#111526','#f1f4ff','#a8f2be','#10291e']:['#f4f5fb','#201c35','#5941ce','#ffffff']
  function styles(n,p){
    const [bg,ink,accent,on]=palette(p.theme)
    const button=n.role==='button',disabled=n.state===2
    return {position:'absolute',boxSizing:'border-box',left:n.x+'px',top:n.y+'px',width:n.width+'px',height:n.height+'px',
      display:'flex',alignItems:'center',justifyContent:button?'center':'flex-start',textAlign:button?'center':'left',
      padding:n.density?'8px 16px':'2px 4px',border:'none',borderRadius:n.radius+'px',fontFamily:'system-ui,sans-serif',
      fontWeight:n.size===2?750:600,fontSize:[14,18,30][n.size]+'px',lineHeight:1.2,overflow:'hidden',overflowWrap:'anywhere',
      backgroundColor:button?(n.state===1?accent:ink):bg,color:button?(n.state===1?on:bg):(n.state===1?accent:ink),opacity:disabled?.45:1,minHeight:'0',maxWidth:'none'}
  }
  function paint(root,p,mode){
    root.replaceChildren()
    root.style.backgroundColor=palette(p.theme)[0]
    p.nodes.forEach((n,i)=>{
      const live=mode==='demo'&&n.role==='button'
      const el=element(live?'button':'div',n.text)
      Object.assign(el.style,styles(n,p))
      if(live){el.disabled=n.state===2;el.onclick=()=>navigate(n.action)}
      if(mode==='edit')editable(el,i,n)
      root.append(el)
    })
  }
  function snap(v){return $('magnet').checked?Math.round(v/8)*8:Math.round(v)}
  function editable(el,i,n){
    el.tabIndex=0
    el.setAttribute('role','button')
    el.setAttribute('aria-pressed',String(i===selected))
    el.onfocus=()=>{selected=i;sync()}
    el.onkeydown=e=>{
      const dir={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
      if(!dir)return
      e.preventDefault()
      remember()
      n.x=clamp(n.x+dir[0]*(e.shiftKey?8:1),0,W-n.width)
      n.y=clamp(n.y+dir[1]*(e.shiftKey?8:1),0,H-n.height)
      Object.assign(el.style,styles(n,page()))
      sync()
    }
    el.onpointerdown=e=>{
      if(e.button!==0||!e.isPrimary)return
      el.focus({preventScroll:true})
      el.setPointerCapture(e.pointerId)
      const x=n.x,y=n.y,ratio=W/$('boardCanvas').getBoundingClientRect().width
      let moved=false
      el.onpointermove=m=>{
        if(m.pointerId!==e.pointerId)return
        const dx=m.clientX-e.clientX,dy=m.clientY-e.clientY
        if(!moved&&Math.hypot(dx,dy)<3)return
        if(!moved)remember()
        moved=true
        n.x=clamp(snap(x+dx*ratio),0,W-n.width)
        n.y=clamp(snap(y+dy*ratio),0,H-n.height)
        el.style.left=n.x+'px'
        el.style.top=n.y+'px'
        $('prop-x').value=n.x
        $('prop-y').value=n.y
      }
      el.onpointercancel=()=>{n.x=x;n.y=y;el.onpointermove=null;refresh()}
      el.onlostpointercapture=()=>{el.onpointermove=null;sync()}
    }
  }
  const measures={x:'X',y:'Y',width:'宽',height:'高',radius:'圆角'}
  for(const [key,title] of Object.entries(measures)){
    const label=element('label',title),input=document.createElement('input')
    input.type='number'
    input.id='prop-'+key
    input.min=['width','height'].includes(key)?1:0
    input.onchange=()=>{
      const n=node()
      if(input.value===''){sync();return}
      remember()
      n[key]=clamp(Math.round(input.valueAsNumber),+input.min,Number(input.max))
      refresh()
    }
    label.append(input)
    $('measures').append(label)
  }
  function sync(){
    const n=node()
    $('props').disabled=!n
    $('undoEdit').disabled=!stack.length
    $('removeLayer').disabled=!n
    $('raiseLayer').disabled=!n||selected===page().nodes.length-1
    $('lowerLayer').disabled=!n||selected===0
    $('layerList').replaceChildren()
    page().nodes.forEach((item,i)=>{
      const button=element('button',item.text||item.id)
      button.setAttribute('aria-pressed',String(i===selected))
      button.onclick=()=>{$('boardCanvas').children[i].focus()}
      $('layerList').prepend(button)
      $('boardCanvas').children[i].setAttribute('aria-pressed',String(i===selected))
    })
    $('caption').value=n?.text||''
    for(const [id,k] of [['scaleType','size'],['densityType','density'],['controlState','state']])$(id).selectedIndex=n?.[k]??0
    for(const k of Object.keys(measures)){
      const input=$('prop-'+k)
      input.value=n?.[k]??''
      if(n)input.max=({x:W-n.width,y:H-n.height,width:W-n.x,height:H-n.y,radius:320})[k]
    }
    options($('transition'),actions(page()),n?.action||'none')
    $('transition').disabled=n?.role!=='button'
    const clipped=Array.from($('boardCanvas').children).filter(el=>el.scrollHeight>el.clientHeight||el.scrollWidth>el.clientWidth)
    msg(clipped.length?'有 '+clipped.length+' 个图层内容溢出，请调整尺寸。':'当前 '+page().nodes.length+' 个图层')
    $('sourcePreview').textContent=output()
  }
  function actions(p){
    return [['none','无动作'],['back','返回'],...pages.filter(other=>other.id!==p.id).flatMap(other=>
      [['page:'+other.id,'跳转 · '+other.name],['popup:'+other.id,'弹窗 · '+other.name]])]
  }
  function refresh(){
    options($('sheet'),pages.map((p,i)=>[i,(i+1)+' · '+p.name]),index)
    $('sheetName').value=page().name
    $('surface').selectedIndex=page().theme
    paint($('boardCanvas'),page(),'edit')
    sync()
  }
  $('sheet').onchange=()=>{index=+$('sheet').value;selected=page().nodes.length-1;refresh()}
  $('sheetName').onchange=()=>{remember();page().name=$('sheetName').value.trim()||'未命名';refresh()}
  $('caption').onchange=()=>{remember();node().text=$('caption').value;refresh()}
  $('surface').onchange=()=>{remember();page().theme=$('surface').selectedIndex;refresh()}
  for(const [id,k] of [['scaleType','size'],['densityType','density'],['controlState','state'],['transition','action']]){
    $(id).onchange=()=>{remember();node()[k]=k==='action'?$(id).value:$(id).selectedIndex;refresh()}
  }
  function addPage(idea){
    if(pages.length>=24)return msg('最多 24 页')
    remember()
    pages.push(makePage(idea))
    index=pages.length-1
    selected=page().nodes.length-1
    $('ideas').open=false
    refresh()
  }
  $('blankSheet').onclick=()=>addPage()
  for(const role of ['text','button']){
    $(role==='text'?'newText':'newButton').onclick=()=>{
      if(page().nodes.length>=60)return msg('每页最多 60 个图层')
      remember()
      const free=Array.from({length:9},(_,i)=>32+i*64).find(y=>page().nodes.every(n=>y+56<=n.y||y>=n.y+n.height))
      page().nodes.push(layer(role,role==='text'?'新文字':'新按钮',free??272))
      selected=page().nodes.length-1
      refresh()
    }
  }
  for(const id of ['raiseLayer','lowerLayer','removeLayer'])$(id).onclick=()=>{
    remember()
    const list=page().nodes,[n]=list.splice(selected,1)
    if(id==='raiseLayer')selected=list.push(n)-1
    if(id==='lowerLayer'){list.unshift(n);selected=0}
    if(id==='removeLayer')selected=Math.min(selected,list.length-1)
    refresh()
  }
  function filterIdeas(){
    $('ideaList').replaceChildren()
    for(const idea of ideas){
      if(!idea.join(' ').toLowerCase().includes($('ideaQuery').value.trim().toLowerCase()))continue
      if(['industry','art','kind'].some((id,i)=>$(id).value&&$(id).value!==idea[i]))continue
      const card=element('article',''),mini=element('div',''),inner=element('div','')
      mini.className='mini'
      mini.append(inner)
      paint(inner,makePage(idea),'mini')
      const button=element('button','添加 · '+idea[3])
      button.onclick=()=>addPage(idea)
      card.append(element('small',idea.slice(0,3).join(' / ')),mini,button)
      $('ideaList').append(card)
    }
    if(!$('ideaList').children.length)$('ideaList').textContent='暂无匹配，请减少筛选条件。'
  }
  ;['industry','art','kind'].forEach((id,i)=>{
    options($(id),[['','全部'],...Array.from(new Set(ideas.map(row=>row[i])),v=>[v,v])],'')
    $(id).onchange=filterIdeas
  })
  $('ideaQuery').oninput=filterIdeas
  filterIdeas()
  const dialog=$('previewDialog')
  let trail=[],paused=false
  function navigate(action){
    if(action==='none'||paused)return
    if(action==='back'){
      if(trail.length===1){dialog.close();return}
      trail.pop()
    }else{
      const [type,id]=action.split(':')
      const target=pages.find(p=>p.id===id)
      if(!target)return
      if(type==='popup'&&trail.at(-1).popup)trail.pop()
      trail.push({target,popup:type==='popup'})
    }
    present()
  }
  function present(){
    const current=trail.at(-1),root=$('demoCanvas')
    $('previousPage').disabled=paused||trail.length===1
    $('pauseDemo').textContent=paused?'继续演示':'中断'
    $('demoName').textContent=paused?'演示已暂停':current.target.name
    if(paused){root.replaceChildren();root.style.backgroundColor='transparent';return}
    paint(root,current.popup?trail.at(-2).target:current.target,'demo')
    if(current.popup){
      for(const el of root.children)el.inert=true
      const overlay=element('div',''),popup=element('div',''),content=element('div','')
      overlay.className='overlay'
      popup.className='sheetPopup'
      content.style.cssText='position:relative;width:390px;height:640px;transform:scale(.87);transform-origin:0 0'
      paint(content,current.target,'demo')
      popup.style.height='557px'
      popup.append(content)
      overlay.append(popup)
      root.append(overlay)
      const close=element('button','关闭弹窗')
      close.onclick=()=>navigate('back')
      $('demoName').append(close)
      close.focus()
    }else (root.querySelector('button:enabled')||$('endDemo')).focus()
  }
  $('present').onclick=()=>{
    trail=[{target:page(),popup:false}]
    paused=false
    dialog.showModal()
    present()
  }
  $('previousPage').onclick=()=>navigate('back')
  $('endDemo').onclick=()=>dialog.close()
  $('pauseDemo').onclick=()=>{paused=!paused;present()}
  dialog.oncancel=e=>{
    if(!paused&&trail.at(-1)?.popup){e.preventDefault();navigate('back')}
  }
  for(const id of ['boardShell','demoShell']){
    const host=$(id)
    new ResizeObserver(()=>{host.firstElementChild.style.transform='scale('+host.clientWidth/W+')'}).observe(host)
  }

  function board(){
    return {width:W,height:H,nodes:page().nodes.map(n=>({...n,fontSize:styles(n,page()).fontSize.slice(0,-2)*1,color:styles(n,page()).color}))}
  }
  function output(){
    const format=$('outputType').selectedIndex
    if(!format)return JSON.stringify(board(),null,2)
    const bg=palette(page().theme)[0]
    const root={position:'relative',width:W,height:H,backgroundColor:bg}
    if(format===1){
      const main=document.createElement('main')
      main.style.cssText='position:relative;width:390px;height:640px;background:'+bg
      for(const n of page().nodes){
        const el=element(n.role==='button'?'button':'div',n.text)
        if(n.role==='button'){el.type='button';el.disabled=n.state===2}
        Object.assign(el.style,styles(n,page()))
        main.append(el)
      }
      return '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>原型布局</title><style>body{margin:0}</style><body>'+main.outerHTML+'</body></html>'
    }
    const tailwind=format===3
    const layout=tailwind?'className="relative w-[390px] h-[640px]" style={{backgroundColor:"'+bg+'"}}':'style={'+JSON.stringify(root)+'}'
    const lines=page().nodes.map(n=>{
      const tag=n.role==='button'?'button':'div',s=styles(n,page())
      let attrs=tag==='button'?' type="button"'+(n.state===2?' disabled':''):''
      if(tailwind){
        attrs+=' className="absolute flex items-center overflow-hidden box-border left-['+n.x+'px] top-['+n.y+'px] w-['+n.width+'px] h-['+n.height+'px] rounded-['+n.radius+'px]"'
        for(const key of ['position','display','alignItems','overflow','boxSizing','left','top','width','height','borderRadius'])delete s[key]
      }
      return '    <'+tag+attrs+' style={'+JSON.stringify(s)+'}>{'+JSON.stringify(n.text).replaceAll('<','\\u003c')+'}</'+tag+'>'
    })
    return 'import React from "react"\n\nexport default function Screen(){\n  return <main '+layout+'>\n'+lines.join('\n')+'\n  </main>\n}\n'
  }
  function save(text,name){
    const link=element('a','')
    link.download=name
    link.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}))
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),1000)
  }
  $('outputType').onchange=()=>{$('sourcePreview').textContent=output()}
  $('emit').onclick=()=>{
    if(!page().nodes.length)return msg('请先添加图层。')
    save(output(),['board.json','screen.html','Screen.jsx','TailwindScreen.jsx'][$('outputType').selectedIndex])
  }
  $('saveProject').onclick=()=>save(JSON.stringify({format:'moka-pages-1',pages},null,2),'moka-pages.json')
  function validate(data){
    if(data?.format!=='moka-pages-1'||!Array.isArray(data.pages)||!data.pages.length||data.pages.length>24)throw Error('项目格式或页数无效')
    const ids=new Set()
    let max=serial
    function id(value){
      if(typeof value!=='string'||!/^item-\d{1,9}$/.test(value)||ids.has(value))throw Error('无效或重复 ID')
      ids.add(value)
      max=Math.max(max,Number(value.slice(5)))
    }
    const within=(x,min,limit)=>Number.isInteger(x)&&x>=min&&x<=limit
    for(const p of data.pages){
      id(p.id)
      if(typeof p.name!=='string'||!p.name.trim()||p.name.length>32||!within(p.theme,0,1)||!Array.isArray(p.nodes)||p.nodes.length>60)throw Error('页面数据无效')
      const targets=data.pages.filter(t=>t!==p).map(t=>t.id)
      for(const n of p.nodes){
        id(n.id)
        if(!['text','button'].includes(n.role)||typeof n.text!=='string'||n.text.length>80||
           !within(n.width,1,W)||!within(n.height,1,H)||!within(n.x,0,W-n.width)||!within(n.y,0,H-n.height)||
           !within(n.radius,0,320)||!within(n.size,0,2)||!within(n.state,0,2)||!within(n.density,0,1))throw Error('图层尺寸或样式无效')
        if(n.action!=='none'&&(n.role!=='button'||(n.action!=='back'&&!targets.some(t=>n.action==='popup:'+t||n.action==='page:'+t))))throw Error('跳转目标无效')
      }
    }
    serial=max
  }
  $('loadProject').onchange=async event=>{
    const file=event.target.files[0]
    if(!file)return
    try{
      if(file.size>2000000)throw Error('项目不能超过 2 MB')
      const data=JSON.parse(await file.text())
      validate(data)
      remember()
      pages=data.pages
      index=0
      selected=page().nodes.length-1
      refresh()
    }catch(e){msg(e instanceof SyntaxError?'JSON 格式错误':e.message)}
    event.target.value=''
  }
  refresh()
})()
