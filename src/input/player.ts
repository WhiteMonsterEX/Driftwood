import { movement } from '../data/player'
import type { Direction } from '../entities/player'

export function controls(signal:AbortSignal,zoom:(step:number)=>void){
  const pressed=new Set<string>()
  const bindings=movement.controls
  const keys=[bindings.up,bindings.down,bindings.left,bindings.right,bindings.run].flat()
  const held=(group:string[])=>Number(group.some(code=>pressed.has(code)))
  const stick=document.querySelector<HTMLElement>('#stick')!
  const thumb=stick.querySelector<HTMLElement>('span')!
  const run=document.querySelector<HTMLElement>('#run')!
  let steering:number|undefined,sprinting:number|undefined
  let x=0,y=0
  function rest(){
    steering=undefined
    thumb.style.transform=''
    x=y=0
  }
  function release(){
    sprinting=undefined
    run.setAttribute('aria-pressed','false')
  }
  function reset(){pressed.clear();rest();release()}
  const options={signal}
  window.addEventListener('keydown',e=>{
    if(document.querySelector("dialog[open]")||e.metaKey||e.ctrlKey||e.altKey||e.target instanceof HTMLInputElement)return
    if(keys.includes(e.code))pressed.add(e.code)
    else if(['=','+','-'].includes(e.key))zoom(e.key==='-'?-1:1)
    else return
    e.preventDefault()
  },options)
  window.addEventListener('keyup',e=>pressed.delete(e.code),options)
  window.addEventListener('blur',reset,options)
  window.addEventListener('pagehide',reset,options)
  document.addEventListener('visibilitychange',reset,options)
  window.addEventListener('resize',()=>{rest();release()},options)
  function aim(e:PointerEvent){
    if(e.pointerId!==steering)return
    const box=stick.getBoundingClientRect()
    const dx=e.clientX-box.left-box.width/2,dy=e.clientY-box.top-box.height/2
    const radius=box.width*.32,len=Math.hypot(dx,dy)
    const ratio=Math.min(1,radius/(len||1))
    thumb.style.transform='translate('+dx*ratio+'px,'+dy*ratio+'px)'
    x=len>radius*bindings.deadZone?dx/len:0
    y=len>radius*bindings.deadZone?dy/len:0
  }
  stick.addEventListener('pointerdown',e=>{
    if(steering!==undefined)return
    steering=e.pointerId
    stick.setPointerCapture(e.pointerId)
    aim(e)
  },options)
  stick.addEventListener('pointermove',aim,options)
  run.addEventListener('pointerdown',e=>{
    if(sprinting!==undefined)return
    sprinting=e.pointerId
    run.setPointerCapture(e.pointerId)
    run.setAttribute('aria-pressed','true')
  },options)
  for(const el of [stick,run]){
    el.addEventListener('contextmenu',e=>e.preventDefault(),options)
    for(const event of ['pointerup','pointercancel','lostpointercapture'] as const)
      el.addEventListener(event,e=>{
        if(e.pointerId===steering)rest()
        if(e.pointerId===sprinting)release()
      },options)
  }
  return {reset,read:():Direction=>({
    x:x||held(bindings.right)-held(bindings.left),
    y:y||held(bindings.down)-held(bindings.up),
    run:sprinting!==undefined||!!held(bindings.run),
  })}
}
