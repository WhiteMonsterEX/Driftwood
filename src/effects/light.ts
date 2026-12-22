import type { Progress } from '../core/progress'
import { furniture, type Room } from '../data/interior'
import { layout } from '../world/interior'
import { anchor,type Rect } from '../world/homestead'
import { motion,type Climate } from './weather'
import type { View } from '../rendering/meadow'
type Ctx=CanvasRenderingContext2D
const round=Math.round

export function ambient(ctx:Ctx,v:View,s:Climate){
  if(!s.layer.lighting)return
  const {day,gold}=s.light
  const dark=Math.max(0,.94-day)/.94*(1-.44*s.settings.brightness)
  ctx.save()
  if(dark>.001){
    ctx.globalCompositeOperation='multiply'
    ctx.globalAlpha=dark
    ctx.fillStyle='#35508d'
    ctx.fillRect(v.x,v.y,v.w,v.h)
    ctx.globalCompositeOperation='source-over'
    ctx.globalAlpha=dark*.22
    ctx.fillStyle='#153670'
    ctx.fillRect(v.x,v.y,v.w,v.h)
  }
  if(gold>.001){
    ctx.globalAlpha=gold*.17;ctx.fillStyle='#ff893a'
    ctx.fillRect(v.x,v.y,v.w,v.h)
  }
  ctx.restore()
}
export function halo(ctx:Ctx,x:number,y:number,size:number,color:string,alpha:number){
  if(alpha<.004)return
  const g=ctx.createRadialGradient(x,y,0,x,y,size)
  g.addColorStop(0,'rgba('+color+','+alpha+')')
  g.addColorStop(1,'rgba('+color+',0)')
  ctx.fillStyle=g;ctx.fillRect(x-size,y-size,2*size,2*size)
}
export function sources(d:Progress,r:Room){
  return layout(d,r).filter(p=>p.on&&p.rank===3&&furniture[p.id].light>0)
}
export function flicker(s:Climate){
  return 1+motion(s)*(.054*Math.sin(s.t*10)+.043*Math.sin(s.t*16.1)+.05*Math.sin(s.t*3.9))
}
// Project the two tangents of each blocker away from the light and clip its umbra.
export function occlude(ctx:Ctx,x:number,y:number,size:number,boxes:Rect[]){
  for(const [i,j,w,h] of boxes){
    const dx=i+w/2-x,dy=j+h/2-y
    if(Math.abs(dx)>size+w/2||Math.abs(dy)>size+h/2||Math.abs(dx)<=w/2&&Math.abs(dy)<=h/2)continue
    const angle=Math.atan2(dy,dx)
    const corners=[[i-x,j-y],[i+w-x,j-y],[i-x,j+h-y],[i+w-x,j+h-y]] as const
    const ordered=corners.map(([a,b])=>{
      const t=Math.atan2(b,a)-angle
      return {a,b,t:Math.atan2(Math.sin(t),Math.cos(t))}
    }).sort((a,b)=>a.t-b.t)
    const a=ordered[0]!,b=ordered[3]!
    ctx.beginPath();ctx.rect(x-size,y-size,size*2,size*2)
    ctx.moveTo(x+a.a,y+a.b);ctx.lineTo(x+b.a,y+b.b)
    ctx.lineTo(x+b.a*200,y+b.b*200);ctx.lineTo(x+a.a*200,y+a.b*200)
    ctx.closePath();ctx.clip('evenodd')
  }
}
export function exterior(ctx:Ctx,v:View,s:Climate,d:Progress){
  const {x,y}=anchor
  if(x-135>v.x+v.w||x+256<v.x||y-265>v.y+v.h||y+24<v.y)return
  const house=sources(d,'cottage'),night=1-s.light.day
  const fire=house.some(p=>p.id==='hearth')&&d.parts.chimney===3
  function window(a:number,b:number,rank=0,heat=false){
    if(!s.layer.lighting||!rank||night<.025)return
    const strength=night*(rank/3)*(heat?flicker(s):1)
    halo(ctx,a,b,38,'255,147,50',strength*.39)
    ctx.fillStyle='#ffc66c'
    ctx.globalAlpha=.62*strength
    for(const dx of [-8,1])for(const dy of [-9,1])ctx.fillRect(a+dx,b+dy,7,8)
    ctx.globalAlpha=1
    halo(ctx,a,b,13,'255,223,121',strength*.25)
    if(s.layer.wildlife&&rank===3&&s.settings.density>.35&&Math.sin(s.t*.14+a)>.64){
      const u=s.t*motion(s)
      ctx.fillStyle='#ffe3ac'
      ctx.fillRect(a+round(14*Math.cos(u*3)),b+round(9*Math.sin(u*4.1)),round(2+Math.sin(u*16)),1)
      s.stats.insects++
    }
  }
  if(house.some(p=>p.x<10))window(x-48,y-63,d.parts.left,fire)
  if(house.some(p=>p.x>=10))window(x+50,y-63,d.parts.right)
  if(sources(d,'shed').length)window(x+187,y-124,d.inside.repairs['shed.light'])
  if(s.layer.air&&fire&&s.settings.density){
    for(let i=0;i<7;i++){
      const u=(s.t*(.08+.19*motion(s))+i/7)%1
      const drift=s.wind.x*45*u+Math.sin(u*10+s.t)*3
      halo(ctx,x+74+drift,y-181-u*67,4+u*15,'206,201,187',.26*(1-u)*s.settings.density)
    }
  }
}
