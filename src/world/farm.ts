import { crops,rules,stock,varieties,type Fertility,type Species,type Support } from '../data/agriculture'
import { give } from '../entities/inventory'
import type { Progress } from '../core/progress'
import type { Position } from './spatial'

export type Plant={serial:number,id:Species,progress:number,repeat:boolean,dry:number,dead:boolean}
export type Plot={wet:number,fertility:Fertility,compost:boolean,tilled:number,support:Support|null,rim:boolean,plant:Plant|null}
export type Farm={time:number,water:number,capacity:number,next:number,found:boolean,packets:number,refill:number,harvests:number,tiles:Record<string,Plot>}
export const farm=():Farm=>({time:0,water:0,capacity:rules.capacity,next:1,found:false,packets:0,refill:0,harvests:0,tiles:{}})
export const key=(x:number,y:number)=>x+','+y
export const point=(x:number,y:number)=>({x:x*32+16,y:y*32+16})
export const cell=({x,y}:Position)=>({x:Math.floor(x/32),y:Math.floor(y/32)})
export function touchesSupport(p:Position,x:number,y:number){
  const b=rules.supportBase
  return Math.abs(p.x-x*32-b.x)<b.rx&&Math.abs(p.y-y*32-b.y)<b.ry
}
export const oldBed=(x:number,y:number)=>x>=61&&x<=65&&x!==63&&y>=63&&y<=65
export const inRange=(x:number,y:number)=>{
  const [l=0,t=0,r=0,b=0]=rules.bounds
  return x>=l&&x<r&&y>=t&&y<b
}
export const plot=(time:number,fertility:Fertility='normal'):Plot=>({
  wet:0,fertility,compost:false,tilled:time,support:null,rim:false,plant:null})
export const root=(f:Farm,x:number,y:number)=>{
  const left=f.tiles[key(x-1,y)]?.plant
  return left&&crops[left.id].span===2?x-1:x
}
export function stage(o:Plant){
  if(o.dead)return 7
  if(o.progress>=1)return 5
  if(o.repeat)return crops[o.id].post+Math.floor(o.progress*(5-crops[o.id].post))
  return rules.thresholds.filter(n=>o.progress>=n).length-1
}
export const wilting=(o:Plant)=>!o.dead&&o.dry>=rules.day*rules.stress
export const soilColor=(t:Plot,now:number)=>t.wet>0?'wet':t.fertility==='poor'?'poor':
  t.fertility==='rich'||t.compost?'rich':now-t.tilled<rules.day/3?'fresh':'dry'
export const ready=(o:Plant)=>!o.dead&&o.progress>=1
// Integrate across watering and neglect boundaries, including multi-day test steps.
export function grow(t:Plot,seconds:number){
  const watered=Math.min(t.wet,seconds),dry=seconds-watered
  t.wet-=watered
  const o=t.plant
  if(!o||o.dead)return
  const c=crops[o.id]
  if(watered)o.dry=0
  const old=o.dry
  o.dry=Math.min(c.neglect*rules.day,old+dry)
  let gain=watered
  for(let day=0;day<c.neglect;day++){
    const part=Math.min(o.dry,(day+1)*rules.day)-Math.max(old,day*rules.day)
    gain+=Math.max(part,0)*rules.dryRates[Math.min(day,rules.dryRates.length-1)]!
  }
  const duration=(o.repeat?c.regrow:c.seconds)*rules.durations[t.fertility]/c.fertility
  o.progress=Math.min(1,o.progress+gain/duration)
  if(o.progress>1-1e-10)o.progress=1
  if(o.dry>=rules.day*c.neglect)o.dead=true
}
export function advanceFarm(f:Farm,seconds:number){
  if(!(seconds>0&&Number.isFinite(seconds)))return false
  const now=f.time
  f.time+=seconds
  let changed=false
  for(const t of Object.values(f.tiles)){
    const o=t.plant,prior=o?stage(o):0,wilt=o&&wilting(o),color=soilColor(t,now)
    if(o||t.wet)grow(t,seconds)
    if(color!==soilColor(t,f.time)||o&&(stage(o)!==prior||wilting(o)!==wilt))changed=true
  }
  return changed
}
// One rotating, limited alternative until the gardener replaces this test source.
const reserves:Species[]=['bean','pumpkin','strawberry',...varieties.filter(k=>
  !stock.includes(k)&&!['bean','pumpkin','strawberry'].includes(k))]
export const choices=(f:Farm)=>[...stock,reserves[f.packets%reserves.length]!]
export function supplies(d:Progress,id?:Species){
  const f=d.farm
  if(d.scene!=='shed'||f.found&&(!id||!choices(f).includes(id)||f.time<f.refill))return false
  const pack=structuredClone(d.pack)
  for(const k of f.found?[id!]:stock)if(give(pack,crops[k].seed,f.found?2:rules.starterCount))return false
  if(f.found)f.packets++
  d.pack=pack;f.found=true;f.refill=f.time+rules.resupply
  return true
}
export function watered(f:Farm,t:Plot,x:number,y:number){
  if(t.plant?.dead||f.water<rules.charge||t.wet>rules.moisture-rules.refresh)return false
  f.water-=rules.charge
  for(const [dx,dy] of rules.coverage){
    const tile=f.tiles[key(x+dx,y+dy)]
    if(!tile||tile.plant?.dead)continue
    tile.wet=rules.moisture/(tile.plant?crops[tile.plant.id].moisture:1)
    if(tile.plant)tile.plant.dry=0
  }
  return true
}
const valid=(v:number,limit=Number.MAX_SAFE_INTEGER)=>Number.isFinite(v)&&v>=0&&v<=limit
const int=(v:number,limit?:number)=>Number.isSafeInteger(v)&&valid(v,limit)
export function validFarm(f:Farm){
  if(!f||!valid(f.time)||!int(f.capacity,999)||!f.capacity||!int(f.water,f.capacity)||!valid(f.refill)
    ||typeof f.found!=='boolean'||!int(f.packets)||!int(f.harvests)||!int(f.next)||!f.next||
    !f.tiles||Object.getPrototypeOf(f.tiles)!==Object.prototype)return false
  const used=new Set<number>()
  for(const [k,t] of Object.entries(f.tiles)){
    const [x=-1,y=-1]=k.split(',').map(Number)
    if(!int(x)||!int(y)||key(x,y)!==k||!inRange(x,y)||!t||!valid(t.wet,rules.moisture)||!valid(t.tilled,f.time)
      ||typeof t.fertility!=='string'||!Object.hasOwn(rules.durations,t.fertility)||typeof t.rim!=='boolean'||t.compost!==(t.fertility==='fertilized')
      ||![null,'stake','trellis'].includes(t.support))return false
    const o=t.plant
    if(o===null)continue
    if(!o||typeof o.id!=='string'||!Object.hasOwn(crops,o.id)||!int(o.serial,f.next-1)||!o.serial||used.has(o.serial)||
      !valid(o.progress,1)||typeof o.repeat!=='boolean'||o.repeat&&!crops[o.id].regrow)return false
    used.add(o.serial)
    const c=crops[o.id],limit=c.neglect*rules.day
    if(!valid(o.dry,limit)||o.dead!==(o.dry===limit)||o.dry&&t.wet||c.support!==t.support)return false
    if(c.span===2){
      const east=f.tiles[key(x+1,y)]
      if(!east||east.plant||east.support)return false
    }
  }
  return true
}
