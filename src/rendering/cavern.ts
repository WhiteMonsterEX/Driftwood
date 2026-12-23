import { cameraAxis } from '../world/meadow'
import { width,height,tuning as t } from '../world/cavern'
import { clamp } from '../world/habitat'
import { paintPlayer,type Actor } from './traveler'
import type { createView } from './woodland'
import { chamber } from './limestone'

export function underground(){
  let rock:HTMLCanvasElement|undefined
  const bake=chamber()
  function warm(budget=Infinity){
    const end=performance.now()+budget
    while(!rock){
      const step=bake.next()
      if(step.done)rock=step.value
      if(performance.now()>=end)break
    }
  }
  function draw(view:ReturnType<typeof createView>,canvas:HTMLCanvasElement,actor:Actor,z:number){
    const {surface,image}=view,c=surface.context,p=actor.point,sky=actor.gear!.sky
    const ox=cameraAxis(Math.round(p.x),canvas.width,z,width)
    const oy=cameraAxis(Math.round(p.y)-22,canvas.height,z,height)
    const left=Math.floor(-ox/z),top=Math.floor(-oy/z)
    const w=Math.ceil(canvas.width/z)+2,h=Math.ceil(canvas.height/z)+2
    surface.setSize(w,h)
    image.setPosition(ox+left*z,oy+top*z).setScale(z).setSize(w,h)
    canvas.dataset.origin=ox+','+oy
    canvas.dataset.water='false'
    c.save();c.imageSmoothingEnabled=false
    c.fillStyle='#10141b';c.fillRect(0,0,w,h)
    c.translate(-left,-top);warm();c.drawImage(rock!,0,0)
    const day=sky.light.day,time=sky.t
    const dot=(x:number,y:number,n:number,color:string)=>{
      c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),n,1)
    }
    if(!sky.settings.reduce){
      for(const [x,y,period] of [[413,227,6.8],[454,282,11.4],[761,214,9.1],[148,369,14.7]] as const){
        const s=time%period
        if(s<.43)dot(x,y-62+335*s*s,2,'#d2e4de')
        else if(s<1.9){
          const u=(s-.43)/1.47
          c.globalAlpha=(1-u)*.8
          for(let i=0;i<32;i++)dot(x+16*u*Math.cos(i*.196),y+6*u*Math.sin(i*.196),2,'#b8dbdb')
          c.globalAlpha=1
        }
      }
    }
    const px=Math.round(p.x),py=Math.round(p.y)
    c.fillStyle='#090c1480';c.beginPath();c.ellipse(px,py,10,4,0,0,7);c.fill()
    c.fillStyle='#071025';c.globalAlpha=clamp(.3+(1-t.ambient)*.6)
    c.fillRect(left,top,w,h)
    c.globalAlpha=1
    function light(x:number,y:number,rx:number,ry:number,color:string,power:number){
      c.save();c.translate(x,y);c.scale(rx,ry)
      const g=c.createRadialGradient(0,0,0,0,0,1)
      g.addColorStop(0,color);g.addColorStop(1,color+'00')
      c.fillStyle=g;c.globalAlpha=clamp(power);c.fillRect(-1,-1,2,2);c.restore()
    }
    for(const [x,y] of [[152,295],[747,287],[575,402],[319,462]] as const)
      light(x,y,115,100,'#020616',.4*t.shadow)
    c.globalCompositeOperation='screen'
    light(421,229,162,136,'#bddacf',.125)
    c.save();c.translate(450,673);c.transform(1,0,.21,1,0,0)
    light(0,0,149,288*t.reach,'#ffda92',day*t.entrance*.32)
    light(0,0,60,198*t.reach,'#fff1bd',day*t.entrance*.29)
    light(0,0,52,75,'#c5e2ff',.35)
    c.restore()
    c.globalCompositeOperation='source-over';c.globalAlpha=1
    paintPlayer(c,{point:p,look:actor.look,images:actor.images},time)
    c.globalAlpha=1
    if(!sky.settings.reduce){
      const s=time*t.drift
      for(let i=0;i<32*t.dust*sky.settings.density;i++){
        const u=(i*.618+s*.057)%1
        c.globalAlpha=day*.82*Math.sin(u*Math.PI)
        dot(450-45*u+41*Math.sin(i*9+s*.53),649-u*169,1,'#ffedaf')
      }
      c.globalAlpha=1;c.globalCompositeOperation='source-over'
      const flight=time%103
      if(flight<3.6){
        const x=268+flight*125,y=215+Math.sin(flight*3)*16
        for(let i=-7;i<=7;i++)dot(x+i,y+Math.abs(i)*Math.sin(time*37)*.72,2,'#11141b')
        dot(x-1,y+1,4,'#11141b')
      }
    }
    c.restore();surface.refresh()
  }
  return {warm,draw}
}
