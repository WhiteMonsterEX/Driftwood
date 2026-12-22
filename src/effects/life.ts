import { nature } from '../data/living'
import { habitat,clamp } from '../world/habitat'
import { coast,smooth } from '../world/coast'
import type { Item } from '../world/woodland'
import type { View } from '../rendering/meadow'
import { activity,hash,motion,pulse,type Climate } from './weather'
import { halo } from './light'
const {sin,cos,round,floor}=Math
const cfg=nature.life,cap=cfg.budgets
type Ctx=CanvasRenderingContext2D

export function firefly(t:number,id:number,seed:number){
  const period=cfg.beetlePeriod+cfg.beetleRange*hash(id,seed)
  const local=t+hash(id,seed+13)*period
  const cycle=floor(local/period),jitter=hash(id+cycle,seed+19)
  const u=(local%period-.8*jitter)/(cfg.pulse*(.78+.4*hash(id,cycle)))
  return jitter<.18||u<0||u>1?0:sin(u*Math.PI)**1.35
}
export function signalSite(x:number,y:number,seed:number){
  if(x>=3840){
    const c=coast(x/32,y/32,seed)
    return c.depth===0&&c.distance< -10&&c.moisture>.28&&c.sand<.6
  }
  const h=habitat(x,y,seed)
  return !h.reserve&&h.moisture>.25&&h.sand<.66
}
export function dampEdge(x:number,y:number,seed:number){
  if(x>=3840)return false
  const site=habitat(x,y,seed)
  return !site.reserve&&site.moisture>cfg.edgeMoisture&&site.density>cfg.edgeCover[0]!&&site.density<cfg.edgeCover[1]!
}
function bug(ctx:Ctx,s:Climate,o:Item,r:number,dragon:boolean){
  const t=s.t*motion(s)*(.78+.49*r)+127*r
  const move=smooth(-.48,.48,sin(t*.88))
  const leg=dragon?smooth(-.2,.2,cos(t*1.9)):cos(t*1.68)
  const x=o.x+round(move*(leg*23+9*sin(t*.6)+s.wind.x*10))
  const y=o.y-12+round(move*(-12+sin(t*2.4)*7+cos(t*3.9)*4+s.wind.y*10))
  const flap=round(1.4+1.2*sin(t*(dragon?30:16)))
  ctx.fillStyle='#322621'
  ctx.fillRect(x,y-1,1,dragon?6:3)
  ctx.fillStyle=dragon?'#aee9dd':r<.48?'#ffb343':'#fff2c1'
  for(const sign of [-1,1]){
    ctx.fillRect(x+(sign<0?-flap:1),y-2,flap,dragon?1:3)
    ctx.fillRect(x+sign,y+1,sign,1)
  }
  if(dragon){ctx.fillStyle='#44b3b6';ctx.fillRect(x,y,1,3)}
  s.stats.insects++
}
// Phases belong to fixed plants. Even if culled for minutes, each resumes in place.
export function visitors(ctx:Ctx,s:Climate,items:Item[],v:View){
  const {stats,light,t,seed,wind,layer}=s
  const density=s.settings.density*(s.settings.reduce?.24:1)
  if(!density)return
  const day=activity(light.h,cfg.day),night=activity(light.h,cfg.flash)
  const fog=activity(light.h,cfg.fog)*(1-wind.speed*.85)
  const drift=motion(s)
  for(const o of items){
    const {x,y,id,key}=o
    if(x<v.x-48||y<v.y-42||x>v.x+v.w+48||y>v.y+v.h+100)continue
    const r=hash(id,seed+2),rank=hash(id,seed+7)
    const flower=key.startsWith('grass_flower')||/^(bloom|goldenrod|wild|purple)$/.test(key)
    const reed=/^(cord|rush|glass)/.test(key)
    const tree=o.species&&o.stage>=2
    if(layer.wildlife&&stats.insects<cap.insects){
      if(night&&(tree||flower||key.startsWith('fern'))&&x>=v.x-8&&x<v.x+v.w+8&&y>=v.y&&y<v.y+v.h+20
        &&r<cfg.flashChance*density&&signalSite(x,y,seed)
        &&(!tree||r<.17*density||dampEdge(x,y,seed))){
        const cluster=hash(x>>8,(y>>8)+seed)
        const show=night*(.44+.56*smooth(-.94,-.26,sin(t*.057+cluster*14)))*(1-.36*wind.speed)
        if(show>.025){
          // Dormant beetles must not use the draw budget ahead of visible flashes.
          const power=firefly(t,id,seed)*show
          if(power>.01){
            stats.insects++
            const phase=t*drift*(.52+.31*rank)+id
            const a=x+round(15*cos(phase)+sin(phase*2.2)*7+wind.x*6)
            const b=y-15+round(7*sin(phase*1.5)+wind.y*6-power*6)
            halo(ctx,a,b,9,'215,244,72',power*.66)
            ctx.globalAlpha=Math.sqrt(power);ctx.fillStyle='#f6ff96';ctx.fillRect(a,b,2,2);ctx.globalAlpha=1
            stats.flashes++
          }
        }
      }
      if(day&&(flower||reed)&&r<density*(flower?cfg.flowerChance:cfg.dragonChance)
        &&rank<day*(1-.65*wind.speed)&&sin(t*.1+id)>0
        &&(!reed||coast(x/32,y/32,seed).moisture>.36)){
        ctx.globalAlpha=smooth(0,.21,sin(t*.1+id))*smooth(0,.14,day*(1-.65*wind.speed)-rank)
        bug(ctx,s,o,rank,reed)
        ctx.globalAlpha=1
      }
    }
    if(!layer.air)continue
    if(day&&flower&&rank<.26*density&&stats.motes<cap.motes){
      const f=(r+t*.18)%1
      ctx.globalAlpha=day*.6*sin(f*Math.PI)**2
      ctx.fillStyle='#fff5b7';ctx.fillRect(x+round(45*wind.x*f*drift),y-11-round((19-12*wind.y)*f*drift),1,1)
      ctx.globalAlpha=1;stats.motes++
    }
    if(!tree||o.species==='sabal'||rank>density*.58||stats.leaves>=cap.leaves)continue
    const age=(t+cfg.leafCycle*r)%cfg.leafCycle
    if(age>cfg.litter||!drift)continue
    const f=clamp(age/cfg.leafFall),fall=f<1
    const gust=fall?0:wind.gust*drift
    const a=x+round((rank-.26)*52+sin(age*4)*(1-f)*6+drift*(fall?wind.x:0)*f*(1-f)*50+f*10*Math.cos(nature.wind.direction)+gust*4*wind.x)
    const b=y+round(8-(1-f)*Math.min(91,o.radius*1.6)+sin(age*3)*(1-f)*4-gust*3)
    ctx.globalAlpha=smooth(cfg.litter,cfg.litter-5,age)*.85
    ctx.fillStyle=fall?'#cfab55':'#886134'
    const needle=o.species!=='magnolia'&&o.species!=='oak'
    ctx.fillRect(a,b,fall&&cos(age*7)>.23?1:3,needle?1:2)
    if(!needle){ctx.fillStyle='#60421e';ctx.fillRect(a+1,b+2,2,1)}
    ctx.globalAlpha=1;stats.leaves++
  }
  if(layer.air&&fog>.01){
    // Habitat-centred elongated wisps, independent of viewport boundaries.
    for(let i=floor((v.x-179)/176);i*176<v.x+v.w+180;i++)
      for(let j=floor((v.y-50)/74);j*74<v.y+v.h+50;j++){
        const r=hash(i+seed,j)
        if(r>density*.64||stats.mist>=cap.mist)continue
        const x=i*176,y=j*74
        if(!(x<3840?habitat(x,y,seed).moisture>.53:coast(x/32,y/32,seed).marsh>.3))continue
        const phase=t*.18+r*51
        ctx.save();ctx.translate(x+sin(phase)*36*drift+wind.x*42,y+cos(phase)*7*drift+wind.y*12)
        ctx.scale(1,.23)
        halo(ctx,0,0,128,'208,222,224',fog*(.14+.08*sin(phase*.71)))
        ctx.restore();stats.mist++
      }
  }
}

export function openings(ctx:Ctx,s:Climate,items:Item[]){
  const l=s.light
  if(!s.layer.air||!s.layer.lighting||l.day<.3)return
  for(const o of items){
    if(!o.species||o.stage<3||o.coastal||o.shade>.89)continue
    const r=hash(o.id,s.seed+31)
    const dx=round(l.east*o.radius*.54+pulse(s,o.x,o.y)*s.wind.x*motion(s)*4)
    const x=o.x+dx,y=o.y+round(o.radius*.34*l.length)
    ctx.fillStyle='#fff3aa'
    ctx.globalAlpha=l.day*.13
    for(let k=0;k<4;k++)ctx.fillRect(x+round(sin(k+o.id)*13),y+round(cos(k*7+o.id)*6),3+k,2)
    ctx.globalAlpha=1
    if(s.stats.shafts>=cap.shafts||r>.19||l.h>9||l.h<5.75||o.shade>.86||!dampEdge(x,y,s.seed))continue
    const glow=l.gold*l.day*s.settings.density*smooth(.15,.95,cos(s.t*.23+o.id))*.24
    if(glow<.003||items.some(q=>q!==o&&q.species&&Math.abs(q.x-x)<q.radius*.72&&Math.abs(q.y-y)<q.radius*.7))continue
    const g=ctx.createLinearGradient(x,y-92,x,y+5)
    g.addColorStop(0,'#ffedac00');g.addColorStop(.8,'#ffedac');g.addColorStop(1,'#ffedac00')
    ctx.globalAlpha=glow;ctx.fillStyle=g;ctx.beginPath()
    ctx.moveTo(x-51*l.east,y-92);ctx.lineTo(x-51*l.east+6,y-92)
    ctx.lineTo(x+16,y+6);ctx.lineTo(x-5,y+6);ctx.fill();ctx.globalAlpha=1
    s.stats.shafts++
  }
}
