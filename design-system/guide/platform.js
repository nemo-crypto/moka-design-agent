'use strict'
const range=$('allocation')
let dragStart=null,platform
function setAllocation(value,cancelled=false){
  const old=$('percent').textContent
  range.value=value
  const next=range.value+'%'
  $('percent').textContent=next
  $('subtract').disabled=range.value==='0'
  $('add').disabled=range.value==='100'
  if(cancelled)$('signal').textContent='已取消，恢复到 '+next
  else if(old!==next||!$('signal').textContent)$('signal').textContent=platform==='桌面'?'当前选择 '+next+' · 保留可见焦点':'当前选择 '+next+' · 仅档位改变时考虑系统选择反馈'
}
choices('systems',[
  ['iOS','44 × 44 pt · 触控建议','优先用系统选择器、切换器和滑杆。边缘返回取消后保留编辑内容，完成后返回上一级。避免叠加系统已有的触觉。'],
  ['Android','48 × 48 dp · 触控建议','区分系统 Back 和应用内向上导航。预览返回和取消返回均不提交；键盘、模态和页面按当前层级处理。'],
  ['桌面','键盘、鼠标和触控板','Tab 到达控件，方向键调节，悬停说明可通过焦点获得。拖出取消时不提交。']
],row=>{
  platform=row[0]
  $('nativeTitle').textContent=row[1]
  $('nativeText').textContent=row[2]
  $('nativeCard').style.setProperty('--hit',platform==='Android'?'48px':'44px')
  $('signal').textContent=''
  setAllocation(range.value)
})
range.onpointerdown=()=>{dragStart=range.value}
range.onpointerup=e=>{
  const r=range.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)cancelDrag()
  dragStart=null
}
function cancelDrag(){
  if(dragStart===null)return
  setAllocation(dragStart,true)
  dragStart=null
}
range.onpointercancel=cancelDrag
range.onkeydown=e=>{if(e.key==='Escape')cancelDrag()}
range.oninput=()=>setAllocation(range.value)
$('subtract').onclick=()=>setAllocation(+range.value-5)
$('add').onclick=()=>setAllocation(+range.value+5)
$('restore').onclick=()=>setAllocation(50)

const wide=$('wideBox'),frame=wide.querySelector('iframe')
let activeSize
function sizeFrame(){
  if(!activeSize||!wide.clientWidth)return
  const [name,w,h]=activeSize
  const factor=$('actualSize').checked?1:Math.min(1,wide.clientWidth/w)
  wide.style.overflowX=$('actualSize').checked?'auto':'hidden'
  frame.width=w
  frame.height=h
  frame.style.transform='scale('+factor+')'
  wide.style.height=Math.min(h*factor,760)+'px'
  $('windowHint').textContent=name+' · '+w+' × '+h+' · '+Math.round(factor*100)+'%　选择一个交易对再切换尺寸，核对当前选项。'
}
choices('windows',[
 ['分屏',480,900],['平板竖向',834,1194],['平板横向',1194,834],['桌面',1440,900],['大屏',1920,1080],['宽屏',2560,1080],['超宽屏',3440,1440]
],row=>{activeSize=row;sizeFrame()})
new ResizeObserver(sizeFrame).observe(wide)
$('actualSize').onchange=sizeFrame
function syncMode(){
  frame.contentWindow.postMessage({mode:document.documentElement.dataset.mode||'light'},'*')
}
frame.onload=syncMode
syncMode()
new MutationObserver(syncMode).observe(document.documentElement,{attributes:true,attributeFilter:['data-mode']})
