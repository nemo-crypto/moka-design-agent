import {useEffect, useRef} from 'react'
import {play} from './motion'
import './motion.css'

export function Motion({label, eventId}:{label:string,eventId:string}){
  const ref=useRef<HTMLCanvasElement>(null)
  useEffect(()=>play(ref.current!,{}),[eventId])
  return <canvas className="moka-motion" role="img" aria-label={label} ref={ref}/>
}
