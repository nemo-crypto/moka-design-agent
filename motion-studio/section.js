// 兼容旧书签，独立渲染仅用于组件测试。
if(window.parent===window&&!new URLSearchParams(location.search).has('standalone')){
 const growth=!!document.getElementById('refs')
 const prefix=growth?'growth':'lab'
 const sections=[...document.querySelectorAll('.panels>section')]
 const index=sections.findIndex(n=>(n.id||n.getAttribute('aria-labelledby'))===location.hash.slice(1))
 const route=location.hash==='#refs'?'shelf=projects':index>=0?'demo='+prefix+index:'shelf='+prefix
 location.replace('index.html?'+route)
}
if(window.parent!==window){
 window.addEventListener('message',({source,data})=>{
  if(source===window.parent&&data?.type==='moka-theme'&&['light','dark'].includes(data.theme))
   document.documentElement.dataset.theme=data.theme
 })
 const params=new URLSearchParams(window.MokaSection||location.search)
 const id=params.get('part')
 const sections=[...document.querySelectorAll('.panels>section')]
 function focusPart(index){
  sections.forEach((section,i)=>section.hidden=i!==index)
  window.scrollTo(0,0)
 }
 if(id!==null&&sections[+id]){
  const style=document.createElement('style')
  style.textContent='header,.intro,nav,[hidden]{display:none!important}.frame{width:100%;padding:0}.panels{display:block;margin:0}section{min-height:100dvh;padding:0 14px 16px;border:0;border-radius:0}h2 small{display:none}body{margin:0}'
  document.head.append(style)
  focusPart(+id)
  sections.forEach((section,index)=>section.addEventListener('moka-jump',()=>focusPart(index)))
  if(params.has('light'))document.documentElement.dataset.theme='light'
  if(params.has('reduce')){const r=document.getElementById('reduce');r.checked=true;r.onchange?.()}
  document.addEventListener('click',e=>{
   const anchor=e.target.closest('a')
   if(!anchor)return
   e.preventDefault()
   const i=sections.findIndex(section=>'#'+section.id===anchor.hash)
   if(i>=0)focusPart(i)
  })
  document.addEventListener('focusin',e=>{
   const i=sections.findIndex(section=>section.contains(e.target))
   if(i>=0&&sections[i].hidden)focusPart(i)
  })
 }
}
