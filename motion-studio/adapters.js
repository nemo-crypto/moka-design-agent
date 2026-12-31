// 先完成自定义素材解码，再启动引擎。销毁后不再回写画布。
import {draw,prepareArtwork} from './render.js'
export function playWith(engine, canvas, config) {
 const total=config.duration+config.delay
 const media=matchMedia('(prefers-reduced-motion: reduce)')
 let disposed=false,stop=()=>{}
 function finish(){
  stop()
  draw(canvas,config,total)
 }
 function onChange(){if(media.matches)finish()}
 function begin(){
  if(disposed)return
  if(config.reduced||media.matches){finish();return}
  media.addEventListener('change',onChange)
  if(engine.to){
   const clock={ms:0}
   const tween=engine.to(clock,{ms:total,duration:total/1000,ease:'none',onUpdate:()=>draw(canvas,config,clock.ms)})
   stop=()=>tween.kill()
  }else{
   const animation=engine.animate(0,total,{duration:total/1000,ease:'linear',onUpdate:ms=>draw(canvas,config,ms)})
   stop=()=>animation.stop()
  }
 }
 if(config.art)prepareArtwork(config).then(begin).catch(()=>{if(!disposed)canvas.dispatchEvent(new Event('error'))})
 else begin()
 return ()=>{disposed=true;media.removeEventListener('change',onChange);stop()}
}
