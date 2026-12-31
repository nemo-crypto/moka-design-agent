import NumberFlow from 'number-flow'
import React,{useState} from 'react'
import {createRoot} from 'react-dom/client'
import {flushSync} from 'react-dom'
import {animate} from 'motion'
import {SpringValue} from '@react-spring/web'
import autoAnimate from '@formkit/auto-animate'
import EmblaCarousel from 'embla-carousel'
import {Command} from 'cmdk'
import {Toaster,toast} from 'sonner'
import * as Slider from '@radix-ui/react-slider'
import * as Dialog from '@radix-ui/react-dialog'
import {animate as anime} from 'animejs'

const running=new Map()
// 资源库翻页和弹窗重置均会卸载宿主，统一回收监听器。
new MutationObserver(()=>{
 for(const [host,dispose] of running)if(!host.isConnected){
  running.delete(host)
  dispose()
 }
}).observe(document.body,{childList:true,subtree:true})

let serial=0
function mount(id,ctx){
 const {host,stage,main,foot,make,button,out,range,box,small,drag}=ctx
 const cleanup=[]
 running.get(host)?.()
 running.set(host,()=>cleanup.splice(0).forEach(fn=>fn()))
 const style=make('style',main)
 style.textContent=`
 .product{flex:0 0 78%;display:grid;align-content:center;height:100%;border:4px solid var(--demo-bg,#111319);border-radius:16px;color:#10202a;font-weight:700;font-size:16px}
 .notice{position:absolute;inset:0;display:grid;place-items:center;transform:translateZ(0)}
 .notice section{display:contents}
 [data-sonner-toaster]{height:auto!important;position:absolute!important;width:96%!important;left:2%!important;bottom:8px!important;margin:0;padding:0}
 [data-sonner-toast]{background:#233041!important;color:white!important;padding:8px!important;width:100%!important;justify-content:center;display:flex;gap:6px;align-items:center;border-radius:9px}
 [cmdk-root]{width:96%;text-align:left}
 [cmdk-list]{height:64px;overflow:auto}
 [cmdk-item]{padding:5px 10px;cursor:pointer;border-radius:6px}
 [cmdk-item][data-selected=true]{color:#111319;background:var(--c)}
 .slider{display:flex;width:90%;height:26px;align-items:center;touch-action:none}
 .track{position:relative;width:100%;background:#46505e;height:5px;border-radius:6px}
 .fill{position:absolute;background:var(--c);height:100%}
 .thumb{display:block;background:white;width:16px;height:16px;border-radius:100%}
 .confirm{position:absolute;inset:0;background:var(--demo-control,#20232b);align-content:center;border-radius:10px}
 .confirm h2{font-size:14px;margin:0 0 8px}
 footer{flex-wrap:wrap}
 `
 function react(Component){
  const root=createRoot(stage)
  flushSync(()=>root.render(<Component/>))
  cleanup.push(()=>root.unmount())
 }
 if(id===0){
  const card=box('tile','拖动 / 展开')
  card.style.width='48%'
  const bar=box('bar')
  let wide=false,anim
  const move=x=>{
   anim?.stop()
   anim=animate(card,{x,width:wide?'84%':'48%'},{duration:small()?0:.42,type:'tween'})
  }
  drag(card,x=>{anim?.stop();card.style.transform='translateX('+x+'px)'},()=>move(0))
  button('切换布局',()=>{wide=!wide;move(0)})
  const slider=range('进度',v=>bar.style.transform='scaleX('+v/100+')',35)
  slider.style.width='40%'
  stage.onwheel=e=>{slider.value=+slider.value+Math.sign(e.deltaY)*8;slider.oninput()}
  cleanup.push(()=>anim?.stop())
 }else if(id===1){
  const card=box('tile','拖动松手')
  const spring=new SpringValue(0)
  const paint=x=>{card.style.translate=x+'px'}
  let friction=9
  function bounce(x){
   spring.stop();spring.set(x);paint(x)
   spring.start({to:0,immediate:small(),config:{tension:220,friction},onChange:r=>paint(r.value),onRest:()=>paint(0)})
  }
  drag(card,x=>{spring.stop();paint(x)},bounce)
  button('回弹',()=>bounce(70))
  const slider=range('阻尼',v=>friction=4+v*.23,22)
  slider.style.width='42%'
  cleanup.push(()=>spring.stop())
 }else if(id===2){
  const list=box('stack')
  list.style.cssText='grid-template-columns:repeat(4,1fr);align-content:center'
  for(const t of ['A','B','C'])make('div',list,t)
  const ctrl=small()?null:autoAnimate(list,{duration:360})
  button('插入',()=>{if(list.childElementCount<4)make('div',list,'ABCD'.split('').find(x=>!list.textContent.includes(x)))})
  button('删除',()=>{if(list.childElementCount>1)list.lastChild.remove()})
  button('重排',()=>list.prepend(list.lastChild))
  cleanup.push(()=>ctrl?.destroy?.())
 }else if(id===5){
  const view=box('');view.style.cssText='width:100%;height:100%;overflow:hidden'
  const rail=box('','',view);rail.style.cssText='display:flex;touch-action:pan-y;height:100%'
  ;['耳机  /  01','相机  /  02','腕表  /  03'].forEach((t,k)=>box('product',t,rail).style.background=['#adf2bf','#91c6ff','#ffc78c'][k])
  let carousel
  const prev=button('上一件',()=>carousel?.scrollPrev(small())),info=out('1 / 3'),next=button('下一件',()=>carousel?.scrollNext(small()))
  queueMicrotask(()=>{
   if(!host.isConnected||!main.isConnected)return
   carousel=EmblaCarousel(view,{align:'center',containScroll:false})
   const sync=()=>{prev.disabled=!carousel.canScrollPrev();next.disabled=!carousel.canScrollNext();info.value=(1+carousel.selectedScrollSnap())+' / 3'}
   carousel.on('select',sync);sync()
   cleanup.push(()=>carousel.destroy())
  })
 }else if(id===6){
  const amount=new NumberFlow()
  amount.style.fontSize='28px'
  amount.locales='en-US'
  amount.format={style:'currency',currency:'USD'}
  amount.animated=!small()
  stage.append(amount)
  let annual=false,count=5
  const refresh=()=>amount.update(count*(annual?115.2:12))
  const period=button('月付',()=>{annual=!annual;period.textContent=annual?'年付':'月付';refresh()})
  const slider=range('订阅人数',v=>{count=v;refresh()},5)
  slider.style.width='45%'
  slider.min='1'
 }else if(id===7){
  const toasterId='moka-'+(++serial)
  react(()=> <div className="notice">草稿箱<Toaster id={toasterId} position="bottom-center" unstyled/></div>)
  const status=out('1 项')
  button('删除',()=>{status.value='0 项';toast('已移除',{toasterId,action:{label:'撤销',onClick:()=>status.value='1 项'}})})
  button('保存',()=>{
   const key=toast.loading('保存中',{toasterId})
   const timer=setTimeout(()=>toast.success('保存成功',{id:key,toasterId}),650)
   cleanup.push(()=>{clearTimeout(timer);toast.dismiss(key)})
  })
 }else if(id===10){
  const status=out('选择命令')
  react(function Search(){
   const [q,set]=useState('')
   return <Command label="命令搜索"><Command.Input placeholder="搜索命令" value={q} onValueChange={set}/>
    <Command.List><Command.Empty>无匹配结果</Command.Empty>{['新建画板','切换主题','导出预览'].map(t=><Command.Item key={t} onSelect={()=>{status.value=t;set('')}}>{t}</Command.Item>)}</Command.List></Command>
  })
  button('搜索',()=>stage.querySelector('input').focus())
 }else if(id===11){
  const status=out('第一步 · 设置')
  react(function Form(){
   const [v,set]=useState([45])
   return <><Slider.Root className="slider" value={v} onValueChange={set}><Slider.Track className="track"><Slider.Range className="fill"/></Slider.Track><Slider.Thumb className="thumb" aria-label="透明度"/></Slider.Root>
    <Dialog.Root modal={false}><Dialog.Trigger>下一步 · {v}%</Dialog.Trigger>
     <Dialog.Content className="confirm" aria-describedby={undefined}><Dialog.Title>应用 {v}% 透明度？</Dialog.Title>
      <Dialog.Close>返回</Dialog.Close> <Dialog.Close onClick={()=>status.value='已应用 '+v+'%'}>确认</Dialog.Close>
     </Dialog.Content></Dialog.Root></>
  })
 }else if(id===12){
  const ball=box('dot')
  let run
  function play(){
   run?.cancel()
   run=anime(ball,{x:[-70,0,70],y:[22,-25,22],duration:small()?1:960,ease:'inOutSine'})
  }
  button('重播',play);button('暂停',()=>run?.pause());button('继续',()=>run?.play())
  cleanup.push(()=>run?.cancel())
 }
}
window.MokaLive={mount,names:{0:'Motion',1:'React Spring',2:'AutoAnimate',5:'Embla',6:'Number Flow',7:'Sonner',10:'cmdk',11:'Radix UI',12:'Anime.js'}}
