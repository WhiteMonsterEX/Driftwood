import { nature } from '../data/living'
import { noise,clamp,WIDTH,HEIGHT } from '../world/habitat'
import { occupied,openings,onWalk,intersects } from '../world/homestead'
import type { Terrain } from '../world/terrain'
import type { Gear } from '../rendering/work'
import type { View } from '../rendering/meadow'
import { hash,motion } from './weather'
import { bendSprite } from './grass'

const {floor,round,sin}=Math
const exclusions=[...occupied,...openings]
type Clump={x:number,y:number,cell:string,design:number,phase:number,patch:number}
export function grassSite(x:number,y:number,field:Terrain){
  if(x<6||y<6||x>=WIDTH-6||y>=HEIGHT-4)return false
  const i=floor(x/32),j=floor(y/32)
  if(onWalk(i,j)||exclusions.some(b=>intersects([i,j,1,1],b))||i===63&&j>=62&&j<=66)return false
  for(const u of [-6,0,6]){
    const ground=field.sample(x+u,y)
    if(ground.packed+ground.worn+ground.soil>.09)return false
  }
  return true
}
// A very slow change in the upper end of each patch's height range.
// No resource IDs, changes to tilled soil or wall time enter this calculation.
export function bladeHeight(patch:number,hours:number){
  const age=clamp((hours-nature.clock.start)/(24*nature.grass.growthDays))
  return 5+round(15*clamp((patch-.58+age*.105)/.32)**1.6)
}
function scatter(left:number,top:number,field:Terrain,seed:number){
  const result:Clump[]=[]
  for(let i=left;i<left+128;i+=16)for(let j=top;j<top+128;j+=8){
    const x=i+floor(hash(i+seed,j)*16),y=j+floor(hash(i,j+seed)*8)
    const patch=.72*noise(x,y,85,seed+303)+.28*noise(x,y,29,seed+111)
    if(hash(i+seed,j+91)>.18+.92*patch||!grassSite(x,y,field))continue
    result.push({x,y,cell:floor(x/32)+','+floor(y/32),design:floor(12*hash(i,j+seed+12)),
      phase:-x*.034-y*.021+hash(j,i),patch})
  }
  return result.sort((a,b)=>a.patch-b.patch)
}
// Narrow pixel strokes in staggered fans. A shared small set of native
// poses keeps the cost proportional to visible clumps rather than blades.
function blades(design:number,h:number){
  const c=document.createElement('canvas')
  c.width=20;c.height=h
  const ctx=c.getContext('2d')!
  const colors=design%3?['#40531f','#78822b','#b2ab45']:['#3e5421','#707d30','#a1a943']
  for(let i=0;i<10;i++){
    const base=floor(hash(i,design)*14)-7,len=round(h*(.42+hash(i+13,design)*.58))
    const slope=base*.27+hash(design,i+56)*3-1.5
    for(let j=0;j<len;j++){
      ctx.fillStyle=colors[j<len*.35?0:j<len*.78?1:2]!
      ctx.fillRect(10+base+round(slope*(j/len)**1.6),h-1-j,1,1)
    }
  }
  return c
}
export function meadowGrass(field:Terrain){
  type Patch={list:Clump[],short:number,still?:HTMLCanvasElement}
  const chunks=new Map<number,Patch>(),frames=new Map<number,HTMLCanvasElement>()
  const cleared=new Set<string>()
  // Sort by growth potential so the resting sheet is reusable until
  // another tuft grows beyond five pixels. Contacts and gusts bypass it.
  function resting(list:Clump[],left:number,top:number){
    const sheet=document.createElement('canvas')
    sheet.width=148;sheet.height=133
    const brush=sheet.getContext('2d')!
    brush.globalAlpha=.65
    for(const o of list)brush.drawImage(frames.get(80+o.design)!,o.x-left,o.y-top)
    return sheet
  }
  for(let d=0;d<12;d++)frames.set(80+d,blades(d,5))
  let seed=-1,changeCount=-1
  return (ctx:CanvasRenderingContext2D,v:View,gear:Gear)=>{
    const {sky:s,wake,work}=gear,{data,p,world}=work
    if(!s.layer.grass||v.x>WIDTH)return
    if(seed!==s.seed){seed=s.seed;chunks.clear();changeCount=-1}
    const changes=Object.keys(data.changes)
    if(changeCount!==changes.length){
      cleared.clear()
      for(const k of changes){
        if(k[0]!=='w')continue
        const o=world.items[Number(k.slice(1))]
        if(o&&(o.layer==='plant'||o.layer==='floor'))cleared.add(floor(o.x/32)+','+floor(o.y/32))
      }
      changeCount=changes.length
    }
    const strength=motion(s),wind=s.wind.x*strength,phase=s.t*2.3
    const front:Clump[]=[]
    function draw(o:Clump){
      const {x,y,design,patch}=o,h=bladeHeight(patch,data.clock.hours)
      const local=Math.abs(p.x-x)<184&&Math.abs(p.y-y)<184
      const bend=local?wake.bend(x,y,s.t):null
      const push=(bend?.push??0)*strength,fold=(bend?.fold??0)*strength
      const lean=wind*(.35+.15*h)*(.84+.66*sin(phase+o.phase)) + push*(.58+h*.04)
      const id=h*16+design
      let frame=frames.get(id)
      if(!frame){frame=blades(design,h);frames.set(id,frame)}
      ctx.globalAlpha=h<=5?.65:.89
      bendSprite(ctx,frame,0,0,20,h,x-10,y-h,lean,fold)
      ctx.globalAlpha=1
    }
    for(let j=floor(v.y/128);j*128<v.y+v.h+21;j++){
      for(let i=floor((v.x-18)/128);i*128<Math.min(WIDTH,v.x+v.w+18);i++){
        const key=i+j*64
        const left=i*128,top=j*128
        let patch=chunks.get(key)
        if(!patch){
          patch={list:scatter(left,top,field,s.seed),short:0}
          if(chunks.size>=nature.grass.patchLimit)chunks.delete(chunks.keys().next().value!)
          chunks.set(key,patch)
        }
        const {list}=patch
        // At this wind speed even the most exposed short tip rounds to zero.
        const rest=Math.abs(wind)<.30&&list.length>0&&
          !wake.trail.some(q=>Math.abs(q.x-left-64)<85&&Math.abs(q.y-top-64)<85)&&
          !list.some(o=>data.farm.tiles[o.cell]||cleared.has(o.cell))
        if(rest){
          let count=patch.short
          while(count<list.length&&bladeHeight(list[count]!.patch,data.clock.hours)===5)count++
          while(count>0&&bladeHeight(list[count-1]!.patch,data.clock.hours)>5)count--
          if(!patch.still||count!==patch.short){
            patch.still=resting(list.slice(0,count),left,top)
            patch.short=count
          }
          ctx.drawImage(patch.still,left-10,top-5)
        }
        for(let n=rest?patch.short:0;n<list.length;n++){
          const o=list[n]!
          if(o.x<v.x-18||o.x>v.x+v.w+18||o.y<v.y||o.y>v.y+v.h+20||data.farm.tiles[o.cell]||cleared.has(o.cell))continue
          if(o.y>=p.y&&o.y<p.y+21&&Math.abs(o.x-p.x)<27)front.push(o)
          else draw(o)
        }
      }
    }
    ctx.globalAlpha=1
    return ()=>{for(const o of front)draw(o);ctx.globalAlpha=1}
  }
}
