import {hand,type Gear} from './work'
import sheet from '../../assets/player/traveler.png?no-inline'
import { appearance, movement, type Look } from '../data/player'
import { frame, type Player } from '../entities/player'
import { surge } from './surf'

export const publicSheet=sheet
export type Actor={gear?:Gear,point:Player, look:Look, images:HTMLImageElement[]}

export function paintPlayer(ctx:CanvasRenderingContext2D,actor:Actor,time:number,still=false,waterline?:number){
  const {point:p,look,images}=actor
  const x=Math.round(p.x),y=Math.round(p.y)
  const sx=frame(p,look)*look.width,sy=look.rows[p.facing]*look.height
  const wave=still?0:surge(x,y,time)
  const submerged=waterline??(p.depth>0?Math.max(1,Math.round(movement.water.immersion*
    Math.sqrt(p.depth/movement.water.limit)+wave)):0)
  if(!submerged&&!actor.gear?.work.data.cave&&actor.gear?.sky.layer.shadows&&actor.gear.work.data.scene==='outside'){
    const l=actor.gear.sky.light
    ctx.save()
    ctx.translate(x,y)
    ctx.transform(1,0,-l.east*.34,-l.length*.29,0,0)
    ctx.fillStyle='#17211d';ctx.globalAlpha=l.shadow*.85
    ctx.fillRect(-5,-23,11,24);ctx.fillRect(-6,-34,13,12)
    ctx.restore()
  }
  if(submerged){
    ctx.fillStyle='#143d431a'
    ctx.fillRect(x-6,y-2,12,3)
    ctx.fillRect(x-4,y-3,8,5)
  }else{
    ctx.fillStyle='#1e191749'
    ctx.fillRect(x-8,y-2,16,4)
    ctx.fillRect(x-5,y-1,11,3)
  }
  if(actor.gear)hand(ctx,actor.gear,true)
  // Attenuate the strip below the moving waterline.
  const split=look.anchor.y-submerged
  for(const wet of [false,true]){
    if(wet&&!submerged)break
    ctx.globalAlpha=wet?.32:1
    for(const [i,layer] of look.layers.entries()){
      const end=submerged?Math.min(look.height,Math.max(0,split-layer.y)):look.height
      const offset=wet?end:0,h=wet?look.height-end:end
      if(h)ctx.drawImage(images[i]!,sx,sy+offset,look.width,h,
        x-look.anchor.x+layer.x,y-look.anchor.y+layer.y+offset,look.width,h)
    }
  }
  ctx.globalAlpha=1
  if(actor.gear)hand(ctx,actor.gear,false)
  if(submerged){
    // A broken meniscus follows the near half of the immersed legs.
    // The existing wave height controls the line and footfalls own the rings.
    const phase=time*2.1+x*.023+y*.032
    ctx.fillStyle='#c2ede2'
    for(let i=-8;i<=8;i++){
      const ripple=Math.sin(phase+i*.57)
      ctx.globalAlpha=(.23+.17*ripple)*(.6+.4*Math.abs(i)/8)
      const near=Math.round(1.7*(1-i*i/64)+ripple*.55)
      ctx.fillRect(x+i,y-submerged+near,1,1)
    }
    ctx.globalAlpha=1
  }
}
export function traveler(point:Player,image:HTMLImageElement):Actor {
  const sheets:Record<string,HTMLImageElement>={body:image}
  const {layers,order,width,height,steps,idle,rows}=appearance
  const sorted=[...layers].sort((a,b)=>order.indexOf(a.slot)-order.indexOf(b.slot))
  const images=sorted.map(({slot})=>{
    const sheet=sheets[slot]
    if(!order.includes(slot)||!sheet||sheet.width!==width*(1+Math.max(idle,...steps))||
       sheet.height!==height*(1+Math.max(...Object.values(rows))))
      throw new Error('Invalid traveler sheet for '+slot)
    return sheet
  })
  return {point,look:{...appearance,layers:sorted},images}
}
