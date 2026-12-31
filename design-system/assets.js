'use strict'
;(()=>{
 const $=s=>document.querySelector(s)
 const main=$('#assets'),root=document.documentElement,theme=$('#appearance')
 const kind=document.body.dataset.library
 const local=location.protocol==='file:'
 if(!local){
  $('#motionLink').href='/motion-library/'
  $('.wordmark').href='/motion-library/'
 }
 $('.asset-links a[href="'+kind+'-library.html"]').setAttribute('aria-current','page')
 function setMode(mode){
  root.dataset.mode=mode==='light'?'light':'dark'
  theme.textContent=root.dataset.mode==='light'?'☾ 夜间':'☀ 日间'
  try{localStorage.setItem('moka.assets.mode',root.dataset.mode)}catch{}
 }
 let mode
 try{mode=localStorage.getItem('moka.assets.mode')}catch{}
 setMode(new URLSearchParams(location.search).get('mode')||mode)
 theme.onclick=()=>setMode(root.dataset.mode==='dark'?'light':'dark')
 function add(parent,tag,label='',cls=''){
  const el=document.createElement(tag);el.textContent=label;el.className=cls;parent.append(el);return el
 }
 let timeout
 function notify(msg){
  const box=$('#message');box.textContent=msg;box.hidden=false
  clearTimeout(timeout);timeout=setTimeout(()=>box.hidden=true,2400)
 }
 async function copy(text){
  try{await navigator.clipboard.writeText(text);notify('已复制')}
  catch{prompt('浏览器限制自动复制，请手动复制',text)}
 }
 function download(data,name,type){
  const a=document.createElement('a')
  a.download=name;a.href=URL.createObjectURL(new Blob([data],{type}));a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }
 function pills(parent,options,change){
  const box=add(parent,'div','','pills')
  box.setAttribute('role','group');box.setAttribute('aria-label','按风格筛选')
  function mark(key){for(const b of box.children)b.setAttribute('aria-pressed',String(b.value===key))}
  for(const [key,name] of options){
   const b=add(box,'button',name);b.value=key
   b.onclick=()=>{mark(key);change(key)}
  }
  mark('');return {box,mark}
 }
 async function icons(){
  await mountIconCenter(main,copy,notify)
  const weight=$('#ic-weight')
  const {box,mark}=pills(main,Array.from(weight.options,o=>[o.value,o.value?o.textContent:'全部风格']),key=>{
   weight.value=key;weight.dispatchEvent(new Event('change',{bubbles:true}))
  })
  $('.ic-mode').after(box)
  const syncMode=()=>{box.hidden=$('#ic-motion').getAttribute('aria-pressed')==='true'}
  new MutationObserver(syncMode).observe($('#ic-motion'),{attributes:true,attributeFilter:['aria-pressed']})
  syncMode()
  const oldPicker=weight.closest('.mk-picker')||weight
  oldPicker.hidden=true
  for(const b of box.children){
   if(!b.value)continue
   const key=b.value,fill=({solid:'currentColor',duotone:'currentColor',color:'#71c9fa'})[key]||'none'
   const width=({thin:.7,light:1.25,bold:3})[key]||1.9
   b.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" aria-hidden="true" stroke-linejoin="round" stroke="'+(key==='color'?'#ff9c75':'currentColor')+'" stroke-width="'+width+'"><path fill="'+fill+'" fill-opacity="'+(key==='duotone'?.28:1)+'" d="M12 3 2 9l10 6 10-6Z"/><path d="m2 14 10 6 10-6" fill="none"/></svg>')
  }
  new MutationObserver(()=>mark(weight.value)).observe($('#ic-count'),{childList:true})
  const save=$('#ic-save')
  const updateLabel=()=>{
   const label=save.textContent
   if(label==='下载')save.textContent='下载 SVG'
   else if(/^导出 \d+$/.test(label))save.textContent=label+' · SVG'
  }
  new MutationObserver(updateLabel).observe(save,{childList:true})
  updateLabel()
  const png=add($('.ic-action'),'button','PNG','mk-btn png-export')
  png.title='导出当前预览的透明 PNG（3 倍尺寸）'
  png.onclick=async()=>{
   const svg=$('.ic-preview svg')?.cloneNode(true)
   svg?.removeAttribute('data-mk-run')
   if(!svg)return
   const style=getComputedStyle($('.ic-preview div'))
   svg.setAttribute('xmlns','http://www.w3.org/2000/svg')
   const name=$('#ic-name').textContent.replace(':','-')
   const src=new XMLSerializer().serializeToString(svg).replaceAll('currentColor',style.color)
    .replace(/var\((--[\w-]+)\)/g,(_,v)=>style.getPropertyValue(v).trim())
   const url=URL.createObjectURL(new Blob([src],{type:'image/svg+xml'}))
   try{
    const img=new Image();img.src=url;await img.decode()
    const canvas=document.createElement('canvas')
    canvas.width=img.naturalWidth*3;canvas.height=img.naturalHeight*3
    canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
    canvas.toBlob(blob=>blob?download(blob,name+'@3x.png','image/png'):notify('PNG 导出失败'))
   }catch{notify('PNG 导出失败，请尝试 SVG')}finally{URL.revokeObjectURL(url)}
  }
 }
 function fonts(){
  const system=[['sans','系统无衬线','无衬线'],['serif','系统衬线','衬线'],['mono','系统等宽','等宽']].map(([key,name,group])=>({key,name,group,system:true,min:100,max:900}))
  const projects=window.mokaFontProjects
  const fonts=[...window.mokaFonts,...system]
  const names=new Map(fonts.map(f=>[f.key,f.name]))
  for(const f of fonts)f.refs=projects.filter(r=>r[3].includes(f.key))
  const featured=['inter','geist','ibm-plex-mono','dm-sans','geist-mono','roboto-mono','ibm-plex-sans','dm-mono','poppins','jetbrains-mono','overpass','montserrat','roboto','space-grotesk','chivo','public-sans','fira-code']
  const rank=f=>featured.includes(f.key)?featured.indexOf(f.key):featured.length
  fonts.sort((a,b)=>rank(a)-rank(b))
  main.innerHTML=`<div class="spec-head"><h1>字体库</h1><span role="status" id="count"></span></div>
  <details id="projects" class="project-records"><summary>Web3 项目用字 · ${projects.length} 个项目</summary>
  <p class="note">点击项目名查看来源。网页声明可能只用于局部或回退。替代试排使用 Moka 选取的近似字体。</p>
  <div class="project-tools">
   <input type="search" id="project-query" aria-label="搜索项目或声明字体" placeholder="搜索项目、中文名或字体">
   <select id="project-kind" aria-label="项目分类"><option value="">全部分类</option></select>
   <select id="project-match" aria-label="字体收录状态"><option value="">全部状态</option><option value="local">有字体已收录</option><option value="alt">仅替代试排</option></select>
   <button id="project-reset">重置</button>
  </div>
  <div class="note" id="project-count" role="status"></div>
  <div class="records"></div></details>
  <div class="settings"><input id="query" type="search" aria-label="搜索字体" placeholder="搜字体、项目或风格">
  <input id="sample" maxlength="160" aria-label="试字内容" placeholder="输入文字，在全部字体中试排">
  <label>字号<output id="sizeLabel"></output><input id="size" type="range" min="14" max="88" value="40"></label>
  <label>字重<output id="weightLabel"></output><input id="weight" type="range" min="100" max="1000" step="50" value="500"></label>
  <button id="reset" class="mk-btn">重置</button></div>
  <div id="examples"></div>
  <p class="note">拉丁字体中的中文使用系统回退。字重按字体支持范围调整。系统字体仅导出样式，字体包内含原文件、CSS 和许可。</p>
  <div class="type-grid"></div>`
  const grid=$('.type-grid'),query=$('#query'),sample=$('#sample'),size=$('#size'),weight=$('#weight')
  let filter='',usage=''
  const tasks={
   '项目有记录':f=>f.refs.length,
   '交易界面':f=>'inter geist dm-sans roboto ibm-plex-sans onest figtree public-sans notosanssc manrope'.split(' ').includes(f.key),
   '钱包与地址':f=>f.group==='等宽',
   '品牌与活动':f=>['展示','科技','像素','窄体'].includes(f.group),
   '中英文':f=>f.group.startsWith('中文'),
   '可变字重':f=>!f.system&&!f.faces&&f.min!==f.max
  }
  const use=pills(main,[['','全部用途'],...Object.keys(tasks).map(k=>[k,k])],v=>{usage=v;render()})
  use.box.setAttribute('aria-label','按用途筛选')
  use.box.classList.add('uses')
  const examples={'行情':'BTC/USDT  98,642.08  −2.36%','小额资产':'0.00008417 ETH','钱包地址':'0x7a3B018e952Cf001B1282a91E28Fd874adCb5310','品牌标题':'Own the Future','中英混排':'可用余额  1,280.56 USDC','易混字符':'0O  1Il  5S  8B  2Z  ·  9.99%'}
  const presets=$('#examples')
  add(presets,'span','试字')
  for(const [name,label] of Object.entries(examples))add(presets,'button',name).onclick=()=>{sample.value=label;render()}
  const records=$('.records')
  const projectQuery=$('#project-query'),category=$('#project-kind'),availability=$('#project-match')
  let exactKeys=null
  function selectProject(q,keys){
   exactKeys=keys
   query.value=q;filter=usage='';mark('');use.mark('');render()
   $('.project-records').open=false
   query.focus({preventScroll:true});$('.spec-head').scrollIntoView()
  }
  const projectRows=projects.map(([project,site,context,keys,brand,group,alias='',alternative='',extra=[]])=>{
   const row=add(records,'article')
   const title=add(row,'div')
   function source(parent,label,url){
    const link=add(parent,'a',label+' ↗')
    link.href='https://'+url;link.target='_blank';link.rel='noopener'
   }
   source(title,project,site)
   add(title,'small',group)
   const info=add(row,'div')
   const family=keys.map(k=>names.get(k)).join(' / ')
   add(info,'div',context+' · '+(family||brand))
   if(brand&&family)add(info,'small','其他声明 · '+brand)
   for(const [label,url] of extra)source(info,label,url)
   const buttons=add(row,'div')
   if(keys.length)add(buttons,'button','查看已收录').onclick=()=>selectProject(project,keys)
   if(alternative)add(buttons,'button','替代试排 · '+names.get(alternative)).onclick=()=>selectProject(names.get(alternative),[alternative])
   return {row,group,state:keys.length?'local':'alt',text:[project,alias,context,brand,family,...keys,...extra.map(e=>e[0])].join(' ').toLowerCase()}
  })
  for(const name of new Set(projectRows.map(r=>r.group)))category.add(new Option(name,name))
  function showProjects(){
   let count=0
   const q=projectQuery.value.trim().toLowerCase()
   for(const {row,group,state,text} of projectRows){
    row.hidden=!!((category.value&&group!==category.value)||(availability.value&&state!==availability.value)||!text.includes(q))
    if(!row.hidden)count++
   }
   $('#project-count').textContent=count?count+' / '+projects.length+' 个项目':'未找到项目，试试其他关键词或重置筛选。'
  }
  projectQuery.oninput=category.onchange=availability.onchange=showProjects
  $('#project-reset').onclick=()=>{projectQuery.value=category.value=availability.value='';showProjects()}
  showProjects()
  function openProjects(){
   if(location.hash!=='#projects')return
   $('#projects').open=true
   requestAnimationFrame(()=>$('#projects').scrollIntoView())
  }
  window.addEventListener('hashchange',openProjects)
  openProjects()
  const groups=[...new Set(fonts.map(f=>f.group))]
  const {box,mark}=pills(main,[['','全部风格'],...groups.map(g=>[g,g]),['system','系统字体']],s=>{filter=s;render()})
  $('.spec-head').after(use.box,box)
  const token=k=>getComputedStyle(root).getPropertyValue('--'+k).trim()
  const specs=fonts.map(f=>{
   const fallback=token(f.group==='等宽'?'mono':['中文宋体','衬线'].includes(f.group)?'serif':'sans')
   const family=f.system?token(f.key):"'"+f.name+"', "+fallback
   const faces=f.system?[]:f.faces||[f]
   const sheet=faces.map(a=>`@font-face {\n  font-family: '${f.name}';\n  src: url('./${a.file}');\n  font-weight: ${a.min===a.max?a.min:a.min+' '+a.max};\n  font-display: swap;\n}\n`).join('')
   const card=add(grid,'article','','specimen')
   add(card,'h2',f.name)
   const meta=add(card,'div','','font-meta')
   const detail=add(meta,'span')
   if(!f.system){
    const license=add(meta,'a','OFL 1.1 ↗');license.href='font-packs/'+f.key+'.txt';license.target='_blank';license.rel='noopener'
    for(const a of faces){
     const face=new FontFace(f.name,'url("font-packs/'+a.file+'")',{weight:a.min===a.max?String(a.min):a.min+' '+a.max,display:'swap'})
     document.fonts.add(face)
     face.loaded.catch(()=>{card.dataset.failed='true';detail.textContent='字体加载失败，当前显示回退字体'})
    }
   }
   if(f.refs.length){
    const refs=add(card,'div','','refs')
    for(const [name,url,context] of f.refs){
     const link=add(refs,'a',name);link.href='https://'+url;link.title=context;link.target='_blank';link.rel='noopener'
    }
   }
   const preview=add(card,'div','','sample')
   preview.style.fontFamily=family
   const actions=add(card,'div','','exports')
   let css=''
   add(actions,'button','复制 CSS').onclick=()=>copy(css)
   add(actions,'button','导出 CSS').onclick=()=>download(css,f.key+'.css','text/css')
   if(!f.system){
    const a=add(actions,'a','字体包 ↓','pack');a.href='font-packs/'+f.key+'.zip';a.download=f.key+'.zip'
   }
   function update(){
    const target=+weight.value
    const w=f.faces?faces.reduce((best,a)=>Math.abs(a.min-target)<Math.abs(best-target)?a.min:best,f.min):Math.min(f.max,Math.max(f.min,target))
    const cn=f.group.startsWith('中文')
    const label=f.system?'系统回退':cn?'简体中文 · TTF':'拉丁 · WOFF2'
    if(!card.dataset.failed)detail.textContent=f.group+' · '+label+' · '+w+(f.system?'':f.faces?'（400 / 700）':f.min===f.max?'（固定）':'（'+f.min+'–'+f.max+'）')
    preview.style.fontWeight=w;preview.style.fontSize=size.value+'px'
    preview.textContent=sample.value||(cn?'风与山海 2026':f.group==='等宽'?'0123 · $86.40':f.system?'设计 Moka 08':'Moka Studio')
    css=sheet+
     '.moka-'+f.key+' {\n  font-family: '+family+';\n  font-size: '+size.value+'px;\n  font-weight: '+w+';\n  line-height: 1.26;\n  overflow-wrap: anywhere;\n}\n'
   }
   return {card,f,update}
  })
  const empty=add(grid,'div','没有找到匹配的字体。','asset-empty')
  function render(){
   $('#sizeLabel').textContent=size.value+' px';$('#weightLabel').textContent=weight.value
   let count=0
   for(const {card,f,update} of specs){
    card.hidden=!!((filter&&!(filter==='system'?f.system:f.group===filter))||(usage&&!tasks[usage](f))||(exactKeys?!exactKeys.includes(f.key):![f.name,f.key,f.group,...f.refs.flatMap(r=>[r[0],r[6]])].join(' ').toLowerCase().includes(query.value.trim().toLowerCase())))
    if(!card.hidden){count++;update()}
   }
   empty.hidden=count>0;$('#count').textContent=count+' / '+fonts.length+' 款'
  }
  query.oninput=()=>{exactKeys=null;render()}
  for(const input of [size,weight,sample])input.oninput=render
  add(empty,'button','清除筛选').onclick=()=>{exactKeys=null;query.value=filter=usage='';mark('');use.mark('');render()}
  $('#reset').onclick=()=>{exactKeys=null;query.value=sample.value=filter=usage='';use.mark('');size.value=40;weight.value=500;mark('');render()}
  render()
 }
 if(kind==='icon')icons().catch(e=>{notify('图标库载入失败');console.error(e)})
 else fonts()
})()
