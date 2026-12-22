import { nature } from '../data/living'
import type { Player } from '../entities/player'
import { clamp } from '../world/habitat'
import { motion,pulse,type Climate } from './weather'
type Contact={x:number,y:number,dx:number,dy:number,t:number,force:number}
const g=nature.grass
export class Wake{
  trail:Contact[]=[]
  follow(p:Player,t:number){
    while(this.trail[0]&&t-this.trail[0].t>g.recovery)this.trail.shift()
    const last=this.trail.at(-1)
    const dx=last?p.x-last.x:0,dy=last?p.y-last.y:0,d=Math.hypot(dx,dy)
    if(d>45||p.depth>0)this.trail.length=0
    if(p.depth>0||last&&d<3&&t-last.t<.09)return
    this.trail.push({x:p.x,y:p.y,dx:d?dx/d:0,dy:d?dy/d:0,t,force:p.speed>96?g.run:p.speed?g.walk:2})
    if(this.trail.length>g.maxTracks)this.trail.shift()
  }
  bend(x:number,y:number,t:number){
    const p=this.trail.at(-1)
    if(!p||Math.abs(x-p.x)>180||Math.abs(y-p.y)>180)return {push:0,fold:0}
    let amount=0,side=0
    for(const q of this.trail){
      const dx=x-q.x,dy=(y-q.y)*1.24
      const weight=1-(dx*dx+dy*dy)/(g.radius*g.radius)
      if(weight<=0)continue
      const k=weight**2*q.force*clamp(1-(t-q.t)/g.recovery)**2
      if(k>amount){
        amount=k
        side=q.dx*.83+Math.tanh(dx*.25)*(.42+Math.abs(q.dy)*.68)
      }
    }
    return {push:amount*side,fold:amount*.53}
  }
}
// Discrete shear bands keep the root stationary and never sample between source pixels.
export function bendSprite(ctx:CanvasRenderingContext2D,img:CanvasImageSource,u:number,v:number,w:number,h:number,
  x:number,y:number,lean:number,fold=0){
  const dx=Math.round(lean),squash=Math.min(h>>2,Math.round(fold))
  if(!dx&&!squash){ctx.drawImage(img,u,v,w,h,x,y,w,h);return}
  // Keep the fractional lean until the row boundary is known. As wind
  // changes, only rows crossing a half-pixel threshold change column.
  if(!squash){
    const sign=Math.sign(dx),span=Math.abs(lean)
    let start=0
    for(let i=Math.abs(dx);i>=0;i--){
      const end=i?Math.floor((h-1)*(1-(i-.5)/span))+1:h
      if(end>start)ctx.drawImage(img,u,v+start,w,end-start,x+i*sign,y+start,w,end-start)
      start=end
    }
    return
  }
  const n=Math.min(8,Math.max(2,1+Math.abs(dx),1+squash))
  for(let i=0;i<n;i++){
    const a=Math.floor(h*i/n),b=Math.floor(h*(i+1)/n)
    const offset=Math.round(squash*(1-i/n)),end=Math.round(squash*(1-(i+1)/n))
    ctx.drawImage(img,u,v+a,w,b-a,x+Math.round(dx*(1-i/(n-1))),y+a+offset,w,b-a+end-offset)
  }
}
export function herb(s:Climate,wake:Wake,x:number,y:number,flex:number){
  const bend=wake.bend(x,y,s.t)
  if(bend.fold>.15)s.stats.bends++
  return {lean:motion(s)*flex*(2.9*s.wind.x*pulse(s,x,y)+bend.push),fold:motion(s)*flex*bend.fold}
}

// Common wind poses repeat across dense reed stands. Cache quarter-pixel lean
// as integer row offsets, never per-instance state or temporary contact compression.
export function poses(){
  const cache=new Map<string,HTMLCanvasElement>()
  return (ctx:CanvasRenderingContext2D,img:CanvasImageSource,key:string,u:number,v:number,w:number,h:number,
    x:number,y:number,lean:number,fold=0)=>{
    const dx=Math.round(Math.round(lean*4)/4)
    if(!dx||fold>=.5||w>72||h>72)return bendSprite(ctx,img,u,v,w,h,x,y,lean,fold)
    const pose=Math.round(lean*4)/4
    const k=key+':'+pose
    let frame=cache.get(k)
    if(!frame){
      frame=document.createElement('canvas')
      frame.width=w+Math.abs(dx);frame.height=h
      bendSprite(frame.getContext('2d')!,img,u,v,w,h,Math.max(0,-dx),0,pose)
      if(cache.size>=384)cache.delete(cache.keys().next().value!)
      cache.set(k,frame)
    }
    ctx.drawImage(frame,x+Math.min(0,dx),y)
  }
}
