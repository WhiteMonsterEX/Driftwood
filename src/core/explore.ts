import { ridge,bedrock,bank } from '../world/cavern'
import { underground } from '../rendering/cavern'
import { caveControls,mineControls } from '../ui/caveControls'
import { Prints } from '../effects/water'
import { label,tickWorld } from '../world/clock'
import { nature } from '../data/living'
import { conditions } from '../ui/conditions'
import { clearCounts,climate,windAt,lightAt } from '../effects/weather'
import { Wake } from '../effects/grass'
import { drawRoom } from '../rendering/room'
import { journal,safePosition } from './progress'
import { Work } from './work'
import { mountWork } from '../ui/work'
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
  const lab=import.meta.env.DEV&&new URLSearchParams(location.search).has('farmtest')
  const station=import.meta.env.DEV&&new URLSearchParams(location.search).has('nature')
  const book=journal(world.seed,space.spawn(),lab||station?()=>sessionStorage:undefined)
  const cave=underground(signal)
  let waiting=false
  const p=player(book.data.cave??book.data.position)
  const work=new Work(book.data,world,space,view.home,p)

  work.mining.free=cave.space.free
  work.garden.field=view.field
  const actor=traveler(p,scene.textures.get('traveler').getSourceImage() as HTMLImageElement)
  const sky=climate(world.seed),wake=new Wake()
  const prints=new Prints()
  actor.gear={prints,sky,wake,work,farm:scene.textures.get('harvest').getSourceImage() as HTMLImageElement,sheet:scene.textures.get('items').getSourceImage() as HTMLImageElement}
  let dirty=true,time=0,elapsed=0,opacity=book.data.grid/100,since=0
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
  const ui=mountWork(work,book,canvas,scene.textures.get('yard').getSourceImage() as HTMLImageElement,
    input,signal,()=>{dirty=true},()=>zoom)
  const home=ui.house
  const shade=document.getElementById("shade")!
  const joinery=scene.textures.get('joinery').getSourceImage() as HTMLImageElement
  const cottageRoom=scene.textures.get('cottageRoom').getSourceImage() as HTMLImageElement
  const active=()=>book.data.cave?cave.space:book.data.scene==='outside'?space:home.space
  if(!book.data.cave&&book.data.scene==='outside'&&bedrock(p.x,p.y))Object.assign(p,bank)
  Object.assign(p,safePosition(active(),p))
  p.depth=active().depth(p.x,p.y)
  window.addEventListener('pagehide',ui.save,options)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)ui.save()},options)
  const menu=document.getElementById('menu')!,panel=document.getElementById('panel')!
  const toggle=()=>{
    panel.hidden=!panel.hidden
    work.held=false
    menu.setAttribute('aria-expanded',String(!panel.hidden))
    input.reset()
  }
  menu.addEventListener('click',toggle,options)
  canvas.addEventListener('pointerdown',()=>{if(!panel.hidden)toggle()},options)
  window.addEventListener('keydown',e=>{if(e.key==='Escape')toggle()},options)
  const slider=document.querySelector<HTMLInputElement>('#opacity')!
  slider.value=String(book.data.grid)
  document.querySelector('output')!.textContent=slider.value+'%'
  slider.addEventListener('input',()=>{
    opacity=slider.valueAsNumber/100
    book.data.grid=slider.valueAsNumber
    ui.save()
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
      if(Number.isFinite(x)&&Number.isFinite(y)&&active().free(x,y)){
        Object.assign(p,player({x,y}),{depth:active().depth(x,y)})
        view.reset()
      }
      dirty=true
    },options)
  }
  if(new URLSearchParams(location.search).has('geology'))caveControls(signal,()=>{dirty=true})
  if(import.meta.env.DEV&&new URLSearchParams(location.search).has("geology"))mineControls(signal)
  const display=conditions(sky,signal,()=>{dirty=true})
  let debug:ReturnType<typeof import('../ui/natureLab').natureLab>|undefined
  if(import.meta.env.DEV&&(station||new URLSearchParams(location.search).has('playtest'))){
    void import('../ui/natureLab').then(m=>{
      debug=m.natureLab(sky,signal,canvas,station,()=>{dirty=true})
      canvas.dataset.station='true'
    })
  }
  sky.t=book.data.clock.hours*nature.clock.day/24
  let pending=0,checkpoint=0,refresh=0
  if(import.meta.env.DEV&&lab){
    void import('../ui/farmLab').then(m=>m.farmLab(work,ui,signal,()=>{dirty=true}))
  }
  canvas.dataset.seed=String(world.seed)
  canvas.dataset.total=String(world.items.length)
  document.getElementById('status')!.hidden=true
  document.body.dataset.scene='play'
  return (delta:number)=>{
    const start=performance.now()
    const moving=p.speed>0,previous=p.facing
    const command=input.read()
    const room=book.data.cave?'cavern':book.data.scene
    if(room==='cavern'&&!cave.ready()){
      waiting=true
      shade.classList.add('dark')
      return
    }
    if(waiting){
      waiting=false;input.reset();dirty=true
      shade.classList.remove('dark')
      return
    }
    canvas.dataset.room=room
    if(!panel.hidden||ui.modal.open||home.pause())command.x=command.y=0
    if((command.x||command.y)&&home.a.pose)home.stand()
    advance(p,command,delta,active())
    home.walk(command.y)
    const clock=book.data.clock,cfg=nature.clock
    const speed=debug?.rate()??1
    const activeTime=speed>0&&!document.hidden&&!ui.modal.open&&panel.hidden&&!home.pause()&&delta<=cfg.maxGap
    if(activeTime){
      sky.t+=delta/1000
      refresh+=delta
      const interval=room==='cavern'&&!sky.settings.reduce?16:room!=='outside'||sky.settings.reduce?65:nature.buffer.refresh
      if(refresh>=interval){dirty=true;refresh%=interval}
      if(!lab){
        pending+=speed*delta/1000
        if(pending>=cfg.step){
          if(tickWorld(book.data,pending))dirty=true
          checkpoint+=pending;pending=0
          if(checkpoint>=cfg.saveEvery){ui.save();checkpoint=0}
        }
      }
    }
    if(room==='outside'){wake.follow(p,sky.t);prints.track(p,sky,view.field)}
    else {wake.trail.length=0;prints.marks.length=0;delete prints.last}
    sky.light=lightAt(clock.hours+pending*24/cfg.day)
    sky.wind=windAt(sky.t,world.seed)
    debug?.apply()
    const stamp=label(Math.floor((clock.hours+pending*24/cfg.day)/24)*24+sky.light.h)
    if(display.textContent!==stamp)display.textContent=stamp
    if((room==='outside'||room==='cavern'&&activeTime)&&work.tick(Math.min(100,delta)))dirty=true
    if(room!=='outside'&&room!=='cavern'&&work.tickInterior(Math.min(100,delta)))dirty=true
    ui.flush()
    since+=delta
    if(moving&&(!p.speed||since>3000)){ui.save();since=0}
    if(moving||p.speed||p.facing!==previous)dirty=true
    if(activeTime&&canvas.dataset.water==='true'){
      elapsed+=Math.min(delta,80)
      if(elapsed>=50){time+=elapsed/1000;elapsed=0;dirty=true}
    }
    if(room==='outside'&&Math.abs(p.x-ridge.x)<830&&Math.abs(p.y-ridge.y)<830)cave.warm(1)
    if(!dirty)return
    const ox=cameraAxis(Math.round(p.x),canvas.width,zoom,WORLD_WIDTH)
    const oy=cameraAxis(Math.round(p.y),canvas.height,zoom,HEIGHT)
    canvas.dataset.origin=ox+','+oy
    canvas.dataset.grid=slider.value
    canvas.dataset.player=[p.x,p.y,p.depth,p.speed].map(n=>n.toFixed(3)).join(',')
    canvas.dataset.working=String(work.busy)
    canvas.dataset.facing=p.facing
    canvas.dataset.frame=String(frame(p,actor.look))
    clearCounts(sky)
    ui.update()
    if(room==='cavern'){
      cave.draw(view,canvas,actor,zoom);dirty=false
    }else if(room!=='outside'){
      drawRoom(view,canvas,room==='cottage'?cottageRoom:joinery,book.data,room,home.a,actor,zoom,opacity)
      dirty=false
    }else dirty=view.draw(world,ox,oy,zoom,opacity,p,delta,time,actor)
    if(import.meta.env.DEV&&debug)canvas.dataset.fx=JSON.stringify(sky.stats)
    canvas.dataset.tickMs=(performance.now()-start).toFixed(2)
  }
}
