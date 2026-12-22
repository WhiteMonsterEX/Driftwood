import { nature } from '../data/living'
import { appearance,movement } from '../data/player'
import type { Player } from '../entities/player'
import type { Terrain } from '../world/terrain'
import { coast,smooth } from '../world/coast'
import { depthAt } from '../world/traversal'
import { surge } from '../rendering/surf'
import type { View } from '../rendering/meadow'
import { hash,motion,type Climate } from './weather'
const {round,sin,cos,floor}=Math
const cfg=nature.steps,life=nature.life
type Ctx=CanvasRenderingContext2D
type Mark={x:number,y:number,run:boolean,t:number,kind:keyof Omit<typeof cfg,'limit'>,vertical:boolean}
function ring(ctx:Ctx,x:number,y:number,f:number,r:number,seed?:number){
  if(f<0||f>=1)return
  ctx.globalAlpha=.57*(1-f)
  ctx.fillStyle='#ddf9e9'
  for(let i=0;i<29;i++){
    if(i%7===2||i%5===0)continue
    const a=x+round(cos(i*.217)*(2+r*f)),b=y+round(sin(i*.217)*(2+r*f)*.48)
    if(seed===undefined||depthAt(a,b,seed)>.01)ctx.fillRect(a,b,2,1)
  }
  ctx.globalAlpha=1
}
export class Prints{
  marks:Mark[]=[]
  last?:{phase:number,wet:boolean,x:number,y:number}
  track(p:Player,s:Climate,field:Terrain){
    const t=s.t,wet=p.depth>0,last=this.last,phase=floor((p.distance+8)/(appearance.stride/2))%2
    this.last={phase,wet,x:p.x,y:p.y}
    if(!last||Math.hypot(last.x-p.x,last.y-p.y)>32){this.marks.length=0;return}
    if(!p.speed||last.phase===phase&&wet===last.wet)return
    const vertical=p.facing==='south'||p.facing==='north'
    const x=round(p.x)+(vertical?phase?3:-3:p.facing==='west'?-4:4),y=round(p.y)+(vertical?0:phase?1:-1)
    const site=x>=3840?coast(x/32,y/32,s.seed):null
    const path=field.sample(x,y)
    const kind=wet?'splash':last.wet?'drip':site&&site.sand>.67&&site.marsh<.3&&site.distance>-6?
      site.elevation<.18?'wet':'sand':path.worn+path.packed+path.soil>.37?'dust':null
    if(!kind)return
    this.marks.push({x,y,kind,t,vertical,run:p.speed>movement.walk})
    if(this.marks.length>cfg.limit)this.marks.shift()
  }
  draw(ctx:Ctx,s:Climate,time:number){
    for(let i=this.marks.length-1;i>=0;i--){
      const {x,y,kind,t,vertical,run}=this.marks[i]!
      const f=(s.t-t)/cfg[kind]
      if(f>=1||f<0||kind==='wet'&&surge(x,y,time)>.79){this.marks.splice(i,1);continue}
      if(!s.layer.water||!s.settings.density)continue
      if(kind==='sand'||kind==='wet'){
        ctx.globalAlpha=(kind==='wet'?.53:.41)*(1-f)
        ctx.fillStyle='#694731'
        ctx.fillRect(x-2,y-1,vertical?3:5,vertical?4:2)
        ctx.fillRect(x-1,y-2,vertical?2:3,1)
        ctx.fillStyle='#fff3c6';ctx.fillRect(x-2,y+(vertical?3:1),3,1)
      }else{
        const dust=kind==='dust'
        if(kind==='splash')ring(ctx,x,y,f,run?17:12,s.seed)
        const u=kind==='splash'?f*2.7:f
        if(u<1){
          ctx.globalAlpha=(dust?.48:.93)*(1-u)
          ctx.fillStyle=dust?'#edd292':'#ddffff'
          const strength=motion(s)*(run?1.35:1)
          for(let j=0;j<(run?7:4)*s.settings.density;j++){
            const z=sin(j*8+x)*8+s.wind.x*5
            const lift=dust?u*9:u*(1-u)*(14+j*4)
            ctx.fillRect(x+round(z*u*strength),y-round(lift*strength),j%2+1,1+j%2)
          }
        }
      }
      ctx.globalAlpha=1
    }
    s.stats.tracks=this.marks.length
  }
}

export function hotspot(i:number,j:number,seed:number){
  const cell=life.fishCell,x=round((i+.2+.6*hash(i+seed,j))*cell),y=round((j+.2+.6*hash(i,j+seed))*cell)
  if(x<3840||x>6360||y<32||y>2528)return
  const c=coast(x/32,y/32,seed)
  if(c.depth<life.fishDepth[0]!||c.depth>life.fishDepth[1]!||c.clarity<life.clarity)return
  // Validate the swim corridor and the surface ring before admitting the site.
  for(let a=-32;a<=32;a+=8)for(let b=-16;b<=16;b+=8)if(depthAt(x+a,y+b,seed)<.09)return
  return {x,y,depth:c.depth,clarity:c.clarity,energy:c.exposure,id:hash(i+seed,j+73)}
}
type Spot=NonNullable<ReturnType<typeof hotspot>>
export class Shoals{
  cache=new Map<number,Spot|null>()
  wakes:{x:number,y:number,f:number,jump:boolean}[]=[]
  swim(ctx:Ctx,s:Climate,v:View,beds:{x:number,y:number}[]){
    this.wakes.length=0
    if(!s.layer.water||!s.layer.wildlife||!s.settings.density)return
    const cell=life.fishCell
    for(let i=Math.max(32,floor((v.x-40)/cell));i*cell<v.x+v.w+40;i++){
      for(let j=floor((v.y-36)/cell);j*cell<v.y+v.h+36;j++){
        const key=i*100+j
        if(!this.cache.has(key)){
          if(this.cache.size>=256)this.cache.delete(this.cache.keys().next().value!)
          this.cache.set(key,hotspot(i,j,s.seed)??null)
        }
        const o=this.cache.get(key)
        if(!o||s.stats.fish>=life.budgets.fish)continue
        const cover=beds.some(q=>Math.abs(q.x-o.x)<35&&Math.abs(q.y-o.y)<29)
        if(o.id>life.fishChance*(cover?1.45:1)*s.settings.density)continue
        const t=s.t*motion(s),phase=t*(.37+.33*o.id)+o.id*87
        const x=o.x+23*sin(phase),y=o.y+7*cos(phase*1.43)
        const f=(t+o.id*719)%(27+o.id*29),jump=(t+o.id*1317)%(156+o.id*148)
        if(f<3||jump<3){
          const age=Math.min(f,jump),start=phase-age*(.37+.33*o.id)
          this.wakes.push({x:o.x+round(23*sin(start)),y:o.y+round(7*cos(start*1.43)),f:age,jump:jump<3})
        }
        if(jump<.55)continue
        const strength=smooth(3,.4,o.depth)*(.43+.57*o.clarity)*(.46+.54*s.light.day)*(1-.32*o.energy*s.wind.speed)
        if(strength<.07)continue
        ctx.globalAlpha=.76*strength
        ctx.fillStyle='#102e32'
        // Turn with the tangent of the swim path, including the tail.
        const angle=Math.atan2(-10*sin(phase*1.43),23*cos(phase))
        const dx=cos(angle),dy=sin(angle)
        ctx.beginPath()
        for(let k=-8;k<=5;k++){
          const flick=k<0?k*k*.035*sin(t*6.4+o.id*83+k*.34):0
          const w=k< -6?3:k< -4?2:k< -2?3:k<3?4:3
          const a=round(x+dx*k-dy*flick),b=round(y+dy*k+dx*flick)
          const width=2+round((w-2)*Math.abs(dy)),height=2+round((w-2)*Math.abs(dx))
          ctx.rect(a-(width>>1),b-(height>>1),width,height)
        }
        ctx.fill()
        ctx.globalAlpha=1;s.stats.fish++
      }
    }
  }
  surface(ctx:Ctx,s:Climate){
    for(const {x,y,f,jump} of this.wakes){
      if(jump&&f<.55){
        const u=f/.55,b=y-round(13*sin(Math.PI*u)),a=x+round(9*u)
        const tilt=round((u-.5)*5)
        ctx.fillStyle='#203d42'
        for(let i=-5;i<6;i++){
          const h=Math.abs(i)<3?2:1
          ctx.fillRect(a+i,b-h+round(tilt*i/5),1,2*h)
        }
        ctx.fillRect(a-7,b-tilt-2,2,4)
        ctx.fillStyle='#769e91';ctx.fillRect(a-3,b-1,6,2)
        ctx.fillStyle='#cee2ce';ctx.fillRect(a-1,b+1,3,1);ctx.fillRect(a+3,b+tilt-1,1,1)
        s.stats.jumps++
      }
      ring(ctx,x,y,f/2,15)
      ring(ctx,x+(jump?9:0),y,(f-.56)/2.44,18)
    }
  }
}
export function spray(ctx:Ctx,s:Climate,x:number,y:number,wave:number,energy:number){
  if(!s.layer.water||wave<.6||energy<.27||s.stats.spray>=life.budgets.spray||!s.settings.density)return
  s.stats.spray++
  const lift=(wave-.6)*energy*motion(s)
  ctx.fillStyle='#f3fff5'
  ctx.globalAlpha=lift
  for(let i=0;i<7*s.settings.density;i++)
    ctx.fillRect(x+round(sin(i*7)*8+lift*s.wind.x*19),y-round((10+i*5)*lift),2,1)
  ctx.globalAlpha=1
}
