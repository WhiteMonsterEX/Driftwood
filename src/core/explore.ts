import type Phaser from 'phaser'
import type { Woodland } from '../world/woodland'
import type { createView } from '../rendering/woodland'
import { advance, player, frame } from '../entities/player'
import { traveler } from '../rendering/traveler'
import { controls } from '../input/player'
import { movement } from '../data/player'
import { traversal } from '../world/traversal'
import { WORLD_WIDTH } from '../world/coast'
import { HEIGHT } from '../world/habitat'
import { cameraAxis } from '../world/meadow'

export function explore(scene:Phaser.Scene,world:Woodland,view:ReturnType<typeof createView>,signal:AbortSignal){
  const canvas=scene.game.canvas
  const space=traversal(world,view.home)
  const p=player(space.spawn())
  const actor=traveler(p,scene.textures.get('traveler').getSourceImage() as HTMLImageElement)
  let dirty=true,time=0,elapsed=0,opacity=0
  const {initial,min,max,key}=movement.zoom
  let zoom=initial
  try{
    const n=Number(localStorage.getItem(key))
    if(Number.isInteger(n)&&n>=min&&n<=max)zoom=n
  }catch{ /* Storage can be disabled. */ }
  const options={signal}
  const buttons=document.querySelectorAll<HTMLButtonElement>('[data-zoom]')
  function magnify(level:number,persist=true){
    zoom=Math.max(min,Math.min(max,level))
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.zoom)===zoom)))
    if(persist)try{localStorage.setItem(key,String(zoom))}catch{ /* session only */ }
    dirty=true
  }
  buttons.forEach(b=>b.addEventListener('click',()=>magnify(+b.dataset.zoom!),options))
  magnify(zoom,false)
  const input=controls(signal,n=>magnify(zoom+n))
  const menu=document.getElementById('menu')!,panel=document.getElementById('panel')!
  const toggle=()=>{
    panel.hidden=!panel.hidden
    menu.setAttribute('aria-expanded',String(!panel.hidden))
    input.reset()
  }
  menu.addEventListener('click',toggle,options)
  canvas.addEventListener('pointerdown',()=>{if(!panel.hidden)toggle()},options)
  window.addEventListener('keydown',e=>{if(e.key==='Escape')toggle()},options)
  const slider=document.querySelector<HTMLInputElement>('#opacity')!
  slider.addEventListener('input',()=>{
    opacity=slider.valueAsNumber/100
    document.querySelector('output')!.textContent=slider.value+'%'
    dirty=true
  },options)
  const resize=()=>{dirty=true}
  scene.scale.on('resize',resize)
  signal.addEventListener('abort',()=>scene.scale.off('resize',resize),{once:true})
  if(import.meta.env.DEV&&new URLSearchParams(location.search).has('playtest')){
    window.addEventListener('playtest',e=>{
      const {x,y,image,look}=(e as CustomEvent).detail
      if(image&&look){
        actor.look=look
        actor.images=[image]
      }
      if(Number.isFinite(x)&&Number.isFinite(y)&&space.free(x,y)){
        Object.assign(p,player({x,y}),{depth:space.depth(x,y)})
        view.reset()
      }
      dirty=true
    },options)
  }
  canvas.dataset.seed=String(world.seed)
  canvas.dataset.total=String(world.items.length)
  document.getElementById('status')!.hidden=true
  document.body.dataset.scene='play'
  return (delta:number)=>{
    const start=performance.now()
    const moving=p.speed>0,previous=p.facing
    const command=input.read()
    if(!panel.hidden)command.x=command.y=0
    advance(p,command,delta,space)
    if(moving||p.speed||p.facing!==previous)dirty=true
    if(canvas.dataset.water==='true'){
      elapsed+=Math.min(delta,80)
      if(elapsed>=50){time+=elapsed/1000;elapsed=0;dirty=true}
    }
    if(!dirty)return
    const ox=cameraAxis(Math.round(p.x),canvas.width,zoom,WORLD_WIDTH)
    const oy=cameraAxis(Math.round(p.y),canvas.height,zoom,HEIGHT)
    canvas.dataset.origin=ox+','+oy
    canvas.dataset.grid=slider.value
    canvas.dataset.player=[p.x,p.y,p.depth,p.speed].map(n=>n.toFixed(3)).join(',')
    canvas.dataset.facing=p.facing
    canvas.dataset.frame=String(frame(p,actor.look))
    dirty=view.draw(world,ox,oy,zoom,opacity,p,delta,time,actor)
    canvas.dataset.tickMs=(performance.now()-start).toFixed(2)
  }
}
