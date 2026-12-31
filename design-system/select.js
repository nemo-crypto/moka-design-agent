// Moka Select：保留表单值、校验及原有 change 事件，交互由共享控件负责。
;(()=>{
 if(window.MokaSelect)return
 const roots=new WeakSet(),mounted=new WeakMap()
 let active=null,serial=0
 const css=`
 .mk-picker{display:inline-grid;position:relative;vertical-align:middle;min-width:0;max-width:100%;color:inherit;font:inherit}
 .mk-picker>select.mk-field{grid-area:1/1;appearance:none!important;opacity:0!important;pointer-events:none!important;min-width:0;max-width:100%;margin:0!important;padding-inline-end:32px!important}
 .mk-picker>.mk-trigger{grid-area:1/1;box-sizing:border-box;min-width:0;display:flex;align-items:center;justify-content:space-between;gap:8px;cursor:pointer;position:relative;border:1px solid var(--line,var(--color-l1,#8885));background:var(--base,var(--color-bg1,var(--well,var(--surface,transparent))));color:inherit;border-radius:var(--control,9px);padding:8px 11px;font:inherit;font-size:14px;line-height:1.4;text-align:start;min-height:42px}
 .mk-trigger>span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
 .mk-trigger:after{content:"";width:6px;height:6px;flex:none;border:solid currentColor;border-width:0 1.6px 1.6px 0;transform:translateY(-2px) rotate(45deg);opacity:.72;margin-inline:3px}
 .mk-trigger[aria-expanded=true]:after{transform:translateY(2px) rotate(225deg)}
 .mk-picker>.mk-trigger:is(:hover,:focus-visible,[aria-expanded=true]){border-color:var(--key,var(--accent,currentColor))}
 .mk-picker>.mk-trigger:focus-visible{outline:none}
 @media(forced-colors:active){.mk-picker>.mk-trigger:focus-visible{border-color:Highlight!important}}
 .mk-picker>.mk-trigger[aria-disabled=true]{cursor:not-allowed;opacity:.46}
 .mk-picker:has(select:invalid[required])>.mk-trigger{border-color:#d66056}
 .mk-picker:has(select[hidden]){display:none}
 dialog.mk-options{position:fixed!important;inset:auto;margin:0;padding:6px;box-sizing:border-box;display:flex;flex-direction:column;gap:4px;overflow:hidden;max-width:calc(100vw - 16px);max-height:min(410px,80dvh);border:1px solid #85859240;border-radius:13px;box-shadow:0 12px 38px #0003,0 2px 6px #0001;background:#fff;color:#202127;font:14px/1.5 system-ui,sans-serif;text-align:start;transform:none;animation:none}
 dialog.mk-options::backdrop{background:transparent}
 dialog.mk-options.mk-dark{background:#23252c;color:#f2f3f6;color-scheme:dark}
 .mk-options .mk-list{min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;outline:none}
 .mk-options .mk-option,.mk-options .mk-group{box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:40px;padding:8px 12px;border-radius:8px;white-space:normal;overflow-wrap:anywhere;cursor:pointer;user-select:none}
 .mk-options .mk-group{cursor:default;font-size:12px;opacity:.65;min-height:30px;font-weight:600}
 .mk-options .mk-option[aria-selected=true]{background:color-mix(in srgb,var(--mk-accent) 12%,transparent);color:var(--mk-accent);font-weight:600}
 .mk-options .mk-option[aria-selected=true]:after{content:'';width:5px;height:10px;flex:none;margin-inline:5px;transform:rotate(45deg) translateY(-2px);border:solid currentColor;border-width:0 2px 2px 0}
 .mk-options .mk-option[data-focus]{box-shadow:inset 0 0 0 1px var(--mk-accent)}
 .mk-options .mk-option[aria-disabled=true]{opacity:.4;cursor:not-allowed}
 .mk-options .mk-bar{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:4px;border-bottom:1px solid #8883;font-weight:600;overflow-wrap:anywhere}
 dialog.mk-options .mk-bar button{cursor:pointer;width:auto;border:none;background:transparent;color:inherit;padding:6px 10px;min-height:44px;white-space:nowrap;font:inherit}
 dialog.mk-options .mk-bar button:last-child{color:var(--mk-accent)}
 dialog.mk-options.mk-sheet{inset:auto 0 0;width:100%;max-width:none;max-height:80dvh;border-radius:20px 20px 0 0;padding:8px 12px max(12px,env(safe-area-inset-bottom));font-size:16px}
 dialog.mk-options.mk-sheet::backdrop{background:#080a125e}
 .mk-sheet .mk-option{min-height:48px}
 @media print{.mk-picker,dialog.mk-options{display:none!important}}
 `
 function node(tag,cls,text){
  const n=document.createElement(tag);n.className=cls
  if(text!=null)n.textContent=text
  return n
 }
 function dark(el){
  for(let a=el;a;a=a.parentElement||a.getRootNode().host){
   const rgb=getComputedStyle(a).backgroundColor.match(/[\d.]+/g)
   if(rgb?.length>=3&&(+rgb[3]||rgb.length===3))return .299*rgb[0]+.587*rgb[1]+.114*rgb[2]<130
  }
  return false
 }
 function open(select,trigger){
  if(select.matches(':disabled')||!select.options.length)return
  active?.()
  const options=[...select.options],multiple=select.multiple
  const sheet=matchMedia('(max-width: 760px)').matches||select.hasAttribute('data-sheet')
  const explicit=sheet||multiple
  const title=trigger.dataset.name
  const panel=node('dialog','mk-options'),list=node('div','mk-list')
  const night=dark(trigger)
  panel.classList.toggle('mk-dark',night);panel.classList.toggle('mk-sheet',sheet)
  const theme=getComputedStyle(trigger)
  const accent=theme.getPropertyValue('--key').trim()||theme.getPropertyValue('--accent').trim()
  panel.style.setProperty('--mk-accent',accent||(night?'#a9cffd':'#295fbd'))
  panel.dir=getComputedStyle(trigger).direction
  panel.setAttribute('aria-label',title)
  list.id='mk-list-'+(++serial);list.tabIndex=0;list.setAttribute('role','listbox');list.setAttribute('aria-label',title)
  if(multiple)list.setAttribute('aria-multiselectable','true')
  const selected=new Set([...select.selectedOptions])
  const allowed=i=>options[i]&&!options[i].matches(':disabled')&&!options[i].hidden&&!options[i].closest('optgroup[hidden]')
  let current=allowed(select.selectedIndex)?select.selectedIndex:options.findIndex((_,i)=>allowed(i))
  const rows=[],abort=new AbortController(),signal=abort.signal
  function close(){
   if(signal.aborted)return
   abort.abort();active=null
   trigger.setAttribute('aria-expanded','false');trigger.removeAttribute('aria-controls')
   panel.close();panel.remove()
   if(trigger.isConnected)trigger.focus({preventScroll:true})
  }
  function commit(){
   const changed=options.some(o=>o.selected!==selected.has(o))
   close()
   if(!changed)return
   if(multiple)options.forEach(o=>o.selected=selected.has(o))
   else select.selectedIndex=options.findIndex(o=>selected.has(o))
   for(const name of ['input','change'])select.dispatchEvent(new Event(name,{bubbles:true}))
  }
  function highlight(index,scroll=true){
   if(!allowed(index))return
   rows[current]?.removeAttribute('data-focus')
   current=index
   const row=rows[current];row.dataset.focus=''
   list.setAttribute('aria-activedescendant',row.id)
   if(scroll)row.scrollIntoView({block:'nearest'})
  }
  function choose(i){
   if(!allowed(i))return
   highlight(i,false)
   if(multiple&&selected.has(options[i]))selected.delete(options[i])
   else{if(!multiple)selected.clear();selected.add(options[i])}
   if(!explicit)return commit()
   rows.forEach((r,j)=>r.setAttribute('aria-selected',selected.has(options[j])))
  }
  if(explicit){
   const bar=node('div','mk-bar'),cancel=node('button','','取消'),ok=node('button','','确认')
   cancel.type=ok.type='button';cancel.onclick=close;ok.onclick=commit
   bar.append(cancel,node('span','',title),ok);panel.append(bar)
  }
  let group
  options.forEach((opt,i)=>{
   if(opt.hidden||opt.closest('optgroup[hidden]'))return
   if(opt.parentElement!==group){
    group=opt.parentElement
    if(group.tagName==='OPTGROUP')list.append(node('div','mk-group',group.label))
   }
   const row=node('div','mk-option',opt.label)
   row.id=list.id+'-'+i;row.setAttribute('role','option');row.setAttribute('aria-selected',opt.selected)
   if(!allowed(i))row.setAttribute('aria-disabled','true')
   row.onclick=()=>choose(i)
   row.onpointermove=e=>{if(e.pointerType==='mouse')highlight(i,false)}
   rows[i]=row;list.append(row)
  })
  if(!list.childElementCount)list.append(node('div','mk-group','暂无选项'))
  panel.append(list)
  const root=select.getRootNode()
  ;(root.body||root).append(panel)
  panel.showModal();active=close
  trigger.setAttribute('aria-expanded','true');trigger.setAttribute('aria-controls',list.id)
  function position(){
   if(!trigger.isConnected){close();return}
   if(sheet)return
   const r=trigger.getBoundingClientRect(),w=Math.min(innerWidth-16,Math.max(r.width,220))
   const below=innerHeight-r.bottom-14,above=r.top-14
   const up=below<Math.min(350,list.scrollHeight+64)&&above>below
   const left=panel.dir==='rtl'?r.right-w:r.left
   Object.assign(panel.style,{width:w+'px',left:Math.max(8,Math.min(innerWidth-w-8,left))+'px',
    maxHeight:Math.min(410,Math.max(80,up?above:below))+'px',top:up?'auto':r.bottom+6+'px',bottom:up?innerHeight-r.top+6+'px':'auto'})
  }
  position();list.focus({preventScroll:true});highlight(current)
  panel.oncancel=e=>{e.preventDefault();close()}
  panel.onpointerdown=e=>{
   const r=panel.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){e.preventDefault();close()}
  }
  window.addEventListener('resize',close,{signal})
  window.addEventListener('scroll',e=>{if(e.target!==list)position()},{signal,capture:true})
  let prefix='',last=0
  list.onkeydown=e=>{
   const k=e.key
   if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return
   if(k==='Tab'){if(!explicit)close();return}
   if(k==='Enter'||k===' '){
    e.preventDefault()
    if(k==='Enter'&&multiple)commit()
    else if(allowed(current)){choose(current);if(k==='Enter'&&sheet)commit()}
    return
   }
   const keys=['ArrowDown','ArrowUp','Home','End']
   if(!keys.includes(k)&&k.length!==1)return
   e.preventDefault()
   const step=k==='ArrowUp'||k==='End'?-1:1
   let start=k==='Home'?-1:k==='End'?0:current
   if(k.length===1){
    const now=performance.now();prefix=(now-last<600?prefix:'')+k.toLowerCase();last=now
    if(prefix.length>1)start--
   }
   for(let n=1;n<=options.length;n++){
    const i=(start+n*step+options.length*2)%options.length
    if(allowed(i)&&(k.length!==1||options[i].label.toLowerCase().startsWith(prefix))){highlight(i);break}
   }
  }
 }
 function mount(select){
  if(mounted.has(select)||select.size>1||!select.parentElement)return
  const box=node('span','mk-picker'),btn=node('button','mk-trigger'),value=node('span','')
  const label=select.getAttribute('aria-label')||select.labels?.[0]?.firstChild?.textContent.trim()||'选择选项'
  btn.type='button';btn.dataset.name=label;btn.append(value);btn.setAttribute('aria-label',label)
  btn.setAttribute('aria-haspopup','listbox');btn.setAttribute('aria-expanded','false')
  box.dataset.field=select.id
  const unselected=select.selectedIndex===-1
  select.before(box);box.append(select,btn)
  if(unselected&&select.selectedIndex!==-1)select.selectedIndex=-1
  select.classList.add('mk-field');select.tabIndex=-1;select.setAttribute('aria-hidden','true')
  function sync(){
   const text=[...select.selectedOptions].map(o=>o.label).join('、')||select.dataset.placeholder||'请选择'
   if(value.textContent!==text)value.textContent=text
   btn.title=text;btn.setAttribute('aria-label',label+' · '+text);btn.disabled=select.matches(':disabled')||!select.options.length
   btn.setAttribute('aria-disabled',btn.disabled)
  }
  mounted.set(select,sync)
  for(const key of ['value','selectedIndex']){
   const desc=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,key)
   Object.defineProperty(select,key,{...desc,set(v){desc.set.call(this,v);sync()}})
  }
  select.addEventListener('change',sync)
  select.addEventListener('focus',()=>btn.focus())
  select.addEventListener('click',e=>{e.preventDefault();open(select,btn)})
  btn.onclick=e=>{e.preventDefault();open(select,btn)}
  btn.onkeydown=e=>{if(['ArrowDown','ArrowUp','Enter',' '].includes(e.key)){e.preventDefault();open(select,btn)}}
  new MutationObserver(sync).observe(select,{attributes:true,attributeFilter:['disabled','label','selected','hidden','multiple'],childList:true,characterData:true,subtree:true})
  sync()
 }
 function install(root=document){
  if(roots.has(root))return
  roots.add(root)
  const style=root.querySelector('style.mk-select-style')||node('style','mk-select-style',css)
  ;(root.head||root).append(style)
  const scan=n=>{
   if(n.shadowRoot&&n.localName==='moka-sample')install(n.shadowRoot)
   n.querySelectorAll?.('moka-sample').forEach(sample=>{if(sample.shadowRoot)install(sample.shadowRoot)})
   if(n.matches?.('select'))mount(n)
   if(n.querySelector?.('select'))n.querySelectorAll('select').forEach(mount)
  }
  scan(root)
  root.addEventListener('reset',()=>queueMicrotask(()=>root.querySelectorAll('select').forEach(s=>mounted.get(s)?.())))
  new MutationObserver(changes=>{
   for(const change of changes)for(const n of change.addedNodes)if(n.nodeType===1)scan(n)
  }).observe(root.body||root,{childList:true,subtree:true})
 }
 window.MokaSelect={install}
 if(document.body)install()
 else document.addEventListener('DOMContentLoaded',()=>install(),{once:true})
})()
