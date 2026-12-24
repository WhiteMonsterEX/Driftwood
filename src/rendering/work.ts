import type { Prints } from '../effects/water'
import type { Climate } from '../effects/weather'
import type { Wake } from '../effects/grass'
import { isMineral } from '../data/minerals'
import { specimen } from './minerals'
import { gardenHand,stampFarm } from './farm'
import { cropItem } from '../data/agriculture'
import { items,grip,swing,balance,toolPivot,type Id } from '../data/reclaim'
import type { Work } from '../core/work'
import type { Item } from '../world/woodland'
import type { View } from './meadow'
import type { Position } from '../world/spatial'
import { near } from '../world/harvest'


type Ctx=CanvasRenderingContext2D
export type Gear={prints:Prints,sky:Climate,wake:Wake,work:Work,farm:HTMLImageElement,sheet:HTMLImageElement}
export function hand(ctx:Ctx,gear:Gear,behind:boolean){
  const {work,sheet}=gear
  if(work.garden.motion)return gardenHand(ctx,gear,behind)
  const s=work.strike
  if(!s)return
  const p=work.p,g=grip[p.facing],spec=swing[s.tool]
  const phase=s.age/spec.duration
  if(behind!==g.behind||phase>1)return
  let action=phase<spec.impact?(phase/spec.impact)**2:1-((phase-spec.impact)/(1-spec.impact))**2
  ctx.save()
  let angle=(g.angle+(action-.55)*spec.arc)*Math.PI/180
  const cave=!!work.data.cave
  const side=cave?s.target.x<p.x?-1:1:g.flip
  const x=Math.round(p.x)+(cave?side*7:g.x),y=Math.round(p.y)+g.y
  if(cave){
    // Aim the forward tine at the near face. The forearm follows the
    // downswing, rather than rotating the tool around a fixed wrist.
    const contact=spec.impact
    action=phase<contact?(phase/contact)**2:
      1-Math.max(0,(phase-contact-.09)/(1-contact-.09))**1.4
    const dx=s.target.x-x,dy=s.target.y-9-y
    const length=Math.max(1,Math.hypot(dx,dy))
    const extension=Math.max(-3,Math.min(10,length-16))*action
    const bearing=Math.atan2(dy,Math.max(1,dx*side))-.06
    const lift=p.facing==='north'?-1.24:-1.05
    angle=lift+(bearing-lift)*action
    const u=Math.round(dx/length*extension),v=Math.round(dy/length*extension-5*(1-action))
    ctx.fillStyle='#9f6331'
    for(let i=0;i<10;i++)ctx.fillRect(x+Math.round(i*u/10)-2,y+Math.round(i*v/10)-2,4,4)
    ctx.translate(x+u,y+v)
  }else ctx.translate(x,y+Math.round(action*2))
  ctx.scale(side,1)
  ctx.fillStyle='#70391d'
  ctx.fillRect(-3,-1,7,5)
  ctx.fillStyle='#f1b358'
  ctx.fillRect(-3,-2,6,4)
  ctx.rotate(angle)
  ctx.drawImage(sheet,items[s.tool].equipped!*20,0,20,20,-toolPivot.x,-toolPivot.y,20,20)
  ctx.restore()
}
export function timber(ctx:Ctx,o:Item,w:Work,paint:()=>void){
  const f=w.falling
  if(f?.target.object===o){
    const u=f.age/balance.fall
    ctx.save()
    ctx.translate(o.x,o.y)
    ctx.rotate(f.side*u*u*1.47)
    ctx.translate(-o.x,-o.y)
    ctx.globalAlpha=Math.min(1,(1-u)*5)
    paint()
    ctx.restore()
    return true
  }
  const s=w.strike
  if(s?.target.object===o&&s.landed&&w.burst&&w.burst.age<150){
    ctx.save()
    ctx.translate(Math.round(Math.sin(w.burst.age/25)*2),0)
    paint()
    ctx.restore()
    return true
  }
  return false
}
export function fieldwork(ctx:Ctx,{work:w,sheet,farm}:Gear,v:View){
  function loot(p:Position,id:Id,found=false){
    if(p.x<v.x-20||p.x>v.x+v.w+20||p.y<v.y-10||p.y>v.y+v.h+25)return
    const u=found?0:Math.max(0,1-w.delay/300)
    const pull=!found&&w.delay&&near(p,w.p)<38?u*u:0
    const x=Math.round(p.x+(w.p.x-p.x)*pull),y=Math.round(p.y+(w.p.y-p.y)*pull-4*Math.sin(u*Math.PI))
    ctx.fillStyle='#2a201973';ctx.fillRect(x-8,y-3,16,4)
    if(found){
      ctx.fillStyle='#fff4bf';ctx.fillRect(x+7,y-22,1,5);ctx.fillRect(x+5,y-20,5,1)
    }
    if(isMineral(id)&&id!=='stone')return ctx.drawImage(specimen(id),x-10,y-16,20,20)
    if(cropItem(id))return stampFarm(ctx,farm,id,x-14,y-26,28)
    ctx.drawImage(sheet,items[id].pickup*20,0,20,20,x-10,y-18,20,20)
  }
  for(const t of w.yard)if(t.find)loot(t,t.find,true)
  for(const drop of w.data.drops)loot(drop,drop.id)
  const cursor=w.garden.target
  if(cursor&&!w.busy){
    const x=cursor.x*32,y=cursor.y*32
    ctx.fillStyle=cursor.reason?'#f08b70bc':'#ffe999e0'
    for(const i of [0,1])for(const j of [0,1]){
      ctx.fillRect(x+2+21*i,y+2+27*j,7,1)
      ctx.fillRect(x+2+27*i,y+2+21*j,1,7)
    }
  }
  const hint=w.hint
  if(hint&&!w.busy){
    ctx.save()
    ctx.translate(hint.x,hint.y+2)
    ctx.strokeStyle='#49311f';ctx.lineWidth=3
    ctx.beginPath();ctx.moveTo(-9,-3);ctx.lineTo(-9,0);ctx.lineTo(-4,0)
    ctx.moveTo(9,-3);ctx.lineTo(9,0);ctx.lineTo(4,0);ctx.stroke()
    ctx.lineWidth=1.5;ctx.strokeStyle='#ffe09b';ctx.stroke()
    ctx.restore()
  }
  const b=w.burst
  if(b){
    ctx.save()
    const u=b.age/270
    ctx.globalAlpha=1-u*u;ctx.fillStyle=b.color
    for(let i=0;i<8;i++)ctx.fillRect(Math.round(b.x+(i-3.5)*6*u),Math.round(b.y-(8+i%3*4)*4*u*(1-u)),2,2)
    ctx.restore()
  }
}
