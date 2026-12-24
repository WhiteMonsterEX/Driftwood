import { deposits } from './minerals'
import { cameraAxis } from '../world/meadow'
import { width,height,north,tuning as t,waterline,cavernSpace,type Boulder } from '../world/cavern'
import { clamp } from '../world/habitat'
import { paintPlayer,type Actor } from './traveler'
import type { createView } from './woodland'
import { chamber } from './karst'
import { field,sight } from '../world/sight'
import { flight } from '../world/flight'
import { formations } from './dripstone'

const drips=[[414,210,7.4],[450,304,11.7],[765,212,10.1],[147,376,15.1],
  [1340,-370,8.3],[1473,-191,9.3],[1550,-613,6.7],[1773,112,13.7]] as const
type Ring={x:number,y:number,start:number,splash:boolean}
type Art={bands:CanvasImageSource,canvas:CanvasImageSource,pool:CanvasImageSource,blocked:Uint8Array,boulders:Boulder[]}
export function underground(signal:AbortSignal){
  const bake=chamber(),space=cavernSpace()
  let rock:Art|undefined,spires:ReturnType<typeof formations>=[]
  let vision:ReturnType<typeof sight>
  const mask=document.createElement('canvas')
  mask.width=field.w;mask.height=field.h
  const stencil=mask.getContext('2d')!,shade=stencil.createImageData(field.w,field.h)
  const color='#060911'
  let worker:Worker|undefined,attempted=false,timeout=0
  function stop(){
    clearTimeout(timeout)
    worker?.terminate()
    worker=undefined
  }
  signal.addEventListener('abort',()=>{
    stop()
    if(rock?.canvas instanceof ImageBitmap)rock.canvas.close()
    if(rock?.bands instanceof ImageBitmap)rock.bands.close()
    if(rock?.pool instanceof ImageBitmap)rock.pool.close()
  },{once:true})
  function finish(art:Art){
    stop()
    rock=art
    for(const b of art.boulders)space.bases.add(b)
    vision=sight(art.blocked)
    spires=formations()
  }
  // Transfer both fixed panels once. Unsupported browsers use the same
  // generator locally, in small slices as the traveler approaches.
  function warm(budget=Infinity){
    if(rock||worker)return
    if(!attempted&&typeof OffscreenCanvas!=='undefined'&&typeof Worker!=='undefined'){
      attempted=true
      try{
        worker=new Worker(new URL('./karstWorker.ts',import.meta.url),{type:'module'})
        worker.onmessage=(e:MessageEvent<Art>)=>finish(e.data)
        worker.onerror=stop
        timeout=window.setTimeout(stop,12000)
        return
      }catch{stop()}
    }
    const end=performance.now()+budget
    do{
      const step=bake.next()
      if(step.done){finish(step.value);return}
    }while(performance.now()<end)
  }
  function ready(){
    warm()
    return !!rock
  }
  const rings:Ring[]=[]
  let immersion=0,previous=-Infinity
  let last:Ring|undefined,wet=false
  function draw(view:ReturnType<typeof createView>,canvas:HTMLCanvasElement,actor:Actor,z:number){
    const {surface,image}=view,c=surface.context,p=actor.point,sky=actor.gear!.sky
    const px=Math.round(p.x),py=Math.round(p.y)
    const ox=cameraAxis(px,canvas.width,z,width)
    const oy=cameraAxis(py-north-22,canvas.height,z,height)-north*z
    const left=Math.floor(-ox/z),top=Math.floor(-oy/z)
    const w=Math.ceil(canvas.width/z)+2,h=Math.ceil(canvas.height/z)+2
    const on=(x:number,y:number,r:number)=>x+r>left&&x-r<left+w&&y+r>top&&y-r<top+h
    surface.setSize(w,h)
    image.setPosition(ox+left*z,oy+top*z).setScale(z).setSize(w,h)
    canvas.dataset.origin=ox+','+oy
    canvas.dataset.water='false'
    c.save();c.imageSmoothingEnabled=false
    c.fillStyle='#0a0d14';c.fillRect(0,0,w,h)
    c.translate(-left,-top)
    c.drawImage(rock!.canvas,0,north)
    if(t.band<1&&on(425,258,140)){
      c.globalAlpha=1-t.band;c.drawImage(rock!.bands,310,195)
    }
    c.globalAlpha=clamp(.97+(1-t.clarity)*.45+(t.depthTint-1)*.25)
    c.drawImage(rock!.pool,0,north)
    if(t.depthTint>1){
      c.globalAlpha=clamp(t.depthTint-1);c.drawImage(rock!.pool,0,north)
    }
    c.globalAlpha=1
    const day=sky.light.day,time=sky.t,animate=!sky.settings.reduce
    const dot=(x:number,y:number,n:number,color:string)=>{
      c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),n,1)
    }
    function light(x:number,y:number,rx:number,ry:number,color:string,power:number,beam=false){
      c.save();c.translate(x,y);c.scale(rx,ry)
      const g=c.createRadialGradient(0,0,0,0,0,1)
      g.addColorStop(0,color)
      if(beam)g.addColorStop(.42,color+'54')
      g.addColorStop(1,color+'00')
      c.fillStyle=g;c.globalAlpha=clamp(power);c.fillRect(-1,-1,2,2);c.restore()
    }
    const now=performance.now(),dt=now-previous
    previous=now
    if(vision.update(px,py,dt,t.smoothing)){
      const fog=vision.fog
      for(let i=0;i<fog.length;i++)shade.data[4*i+3]=fog[i]!
      stencil.putImageData(shade,0,0)
    }
    const {sample}=vision
    const visible=spires.filter(s=>on(s.x,s.y,s.h+26)&&sample(s.x,s.y+(s.ceiling?93:0))>0)
    for(const s of visible){
      if(s.ceiling)light(s.x,s.y,s.w*3,46,'#070b11',.85*t.shadow)
      else {
        light(s.x+3,s.y,s.w*2.1,s.w*.62,'#050911',.97*t.shadow)
        light(s.x+s.w,s.y+6,s.w*3,s.w,'#050911',.54*t.shadow)
      }
    }
    const shake=animate&&t.events&&t.tremor?time%(87/t.events):87
    function spire(s:typeof visible[number]){
      const x=s.x-2*s.w-4,y=s.y-(s.ceiling?0:s.h+4)
      const loose=s.ceiling&&s.h>60&&s.x%3===0&&shake<1.4
      const dx=loose?Math.round(t.tremor*Math.sin(shake*21)*(1-shake/1.4)):0
      const opacity=c.globalAlpha
      c.globalAlpha*=sample(s.x,s.y+(s.ceiling?93:0))
      c.drawImage(s.lit(t.formation),x+dx,y)
      if(loose)for(let i=0;i<5;i++){
        const u=shake-i*.13
        if(u>0&&u<.8)dot(s.x+Math.sin(i*8)*7,y+s.h+u*u*76,1+i%2,'#ab9876')
      }
      c.globalAlpha=opacity
    }
    function wave(x:number,y:number,u:number,splash=false){
      const r=(splash?25:17)*Math.sqrt(u)
      c.globalAlpha=clamp((1-u)*t.ripples*.83)
      for(let i=0;i<42;i++){
        const a=i*.15,X=x+r*Math.cos(a),Y=y+r*.46*Math.sin(a)
        if(waterline(X,Y)>0)dot(X,Y,2,'#b2deda')
      }
      if(splash&&u<.37)for(let i=0;i<7;i++)
        dot(x+Math.sin(i*4)*u*54,y-56*u+152*u*u+i%3,2,'#cde5dc')
      c.globalAlpha=1
    }
    if(animate&&t.drops)for(const [x,y,period] of drips){
      if(!on(x,y,90))continue
      const s=time%(period/t.drops)
      if(s<.43)dot(x,y-62+335*s*s,2,'#d2e4de')
      else if(s<1.9)wave(x,y,(s-.43)/1.47)
    }
    if(animate&&p.speed&&((p.depth>0)!==wet||p.depth>0&&(!last||Math.hypot(last.x-px,last.y-py)>16))){
      last={x:px,y:py,start:time,splash:wet!==(p.depth>0)}
      rings.push(last)
      if(rings.length>12)rings.shift()
    }
    wet=p.depth>0
    while(rings.length&&time-rings[0]!.start>1.13)rings.shift()
    if(animate)for(const r of rings)if(on(r.x,r.y,30))wave(r.x,r.y,(time-r.start)/1.13,r.splash)
    if(animate){
      const s=time*t.drift
      if(on(450,600,180))for(let i=0;i<32*t.dust*sky.settings.density;i++){
        const u=(i*.618+s*.057)%1
        c.globalAlpha=day*.82*Math.sin(u*Math.PI)
        dot(450-45*u+41*Math.sin(i*9+s*.53),649-u*169,1,'#ffedaf')
      }
      c.globalAlpha=1
    }
    deposits(c,actor.gear!.work,on)
    // Keep hidden passages opaque. Apply the mask before overhangs, whose
    // projected pixels can lie far outside their visible ground footprint.
    const mx=vision.x-field.rx*field.pitch-1,my=vision.y-field.ry*field.pitch-1
    c.globalCompositeOperation='destination-in'
    c.imageSmoothingEnabled=true
    c.drawImage(mask,mx,my,field.w*field.pitch,field.h*field.pitch)
    c.imageSmoothingEnabled=false
    c.globalCompositeOperation='source-over'
    const bat=animate?flight(time,t.bats):undefined
    function drawBat(){
      if(!bat)return
      const {x,y,altitude,alpha}=bat
      c.globalAlpha=alpha*sample(x,y)
      for(let i=-7;i<=7;i++)dot(x+i,y-altitude+Math.abs(i)*Math.sin(time*37)*.72,2,'#090b10')
      dot(x-1,y-altitude+1,4,'#090b10')
      c.globalAlpha=1
    }
    const batDepth=bat?bat.y-bat.altitude*.6:Infinity
    let flying=!!bat
    for(const s of visible)if(s.y<=py){
      if(flying&&s.y>batDepth){drawBat();flying=false}
      spire(s)
    }
    if(flying&&batDepth<=py){drawBat();flying=false}
    const waist=17
    const step=waist*dt/135
    immersion=wet?Math.min(waist,immersion+step):Math.max(0,immersion-step)
    if(!immersion)light(px,py,14,6,'#090c14',.77)
    paintPlayer(c,actor,time,true,Math.round(immersion))
    for(const s of visible)if(s.y>py){
      if(flying&&s.y>batDepth){drawBat();flying=false}
      const dist=Math.max(Math.abs(px-s.x)-s.w,s.y-py-s.h-24)
      c.globalAlpha=clamp(.38+Math.max(0,dist)/39)
      spire(s);c.globalAlpha=1
    }
    if(flying)drawBat()
    // Depth sorting is complete. Shade both sides of the player together.
    c.globalCompositeOperation='source-atop'
    c.fillStyle='#071025';c.globalAlpha=clamp(.19+(1-t.ambient)*.55)
    c.fillRect(left,top,w,h)
    c.globalAlpha=1
    for(const [x,y] of [[152,295],[747,287],[575,402],[319,462],[490,-392],[1110,-368],
      [729,-245],[1671,-13],[1167,361],[1572,302],[1607,-490]] as const)
      if(on(x,y,150))light(x,y,149,113,'#020616',1-Math.exp(-.75*t.shadow))
    for(const [x,y] of drips)if(on(x,y,175))
      light(x,y,170,125,'#97d9d2',.105+(animate?.011*Math.sin(time*1.6+x):0))
    for(const [x,y] of [[295,-157],[770,-507],[1722,155],[1811,439]] as const)
      if(on(x,y,191))light(x,y,188,146,'#efc38d',.095)
    c.globalCompositeOperation='destination-over'
    c.fillStyle=color;c.fillRect(left,top,w,h)
    // The beam is scattered light in the doorway, including the space
    // outside the floor silhouette. No underlying hidden terrain is drawn.
    c.globalCompositeOperation='source-over'
    const opening=sample(450,620)
    if(opening&&on(450,673,580)){
      c.save();c.translate(450,673);c.transform(1,0,.21,1,0,0)
      light(0,0,149,288*t.reach,'#ffda92',opening*day*t.entrance*.32,true)
      light(0,0,60,198*t.reach,'#fff1bd',opening*day*t.entrance*.29,true)
      light(0,0,52,75,'#c5e2ff',opening*.35)
      c.restore()
    }
    c.restore();surface.refresh()
  }
  return {warm,ready,draw,space}
}
