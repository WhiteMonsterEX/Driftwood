import { balance as b, finds,items, reach,remnants,tools,type Tool,type Cost } from '../data/reclaim'
import { anchor } from './homestead'
import { frames,species } from '../data/woodland'
import type { Item,Woodland } from './woodland'
import type { Position } from './spatial'
import type { traversal,Traversal } from './traversal'
import type { Progress } from '../core/progress'
import type { Player } from '../entities/player'
import { count } from '../entities/inventory'

export type Job={name:string,tool:Tool|null,hits:number,yield:Cost}
export type Target=Position & Job & {key:string,object?:Item,find?:Tool,bound?:string}
export const near=(a:Position,b:Position)=>Math.hypot(a.x-b.x,a.y-b.y)
export function natural(o:Item):Job|undefined{
  if(o.removed||o.coastal&&!o.species)return
  const {key,stage}=o
  if(o.species)return {name:species[o.species].name,tool:'axe',hits:b.treeHits[stage]!,yield:{wood:b.treeWood[stage]!}}
  if(b.pebbles.includes(key))return {name:'Loose stones',tool:null,hits:1,yield:{stone:3}}
  if(b.loose.includes(key))return {name:'Branch',tool:null,hits:1,yield:{wood:2}}
  if(o.layer==='wood'){
    if(b.rocks.includes(key)){
      const big=o.rx>14
      return {name:'Rock',tool:'pick',hits:big?b.largeRockHits:b.rockHits,yield:{stone:big?b.largeStone:b.rockStone}}
    }
    const stump=key==='cut'
    return {name:stump?'Stump':'Deadwood',tool:'axe',hits:stump?b.stumpHits:b.logHits,
      yield:{wood:stump?b.stumpWood:b.logWood}}
  }
  if(o.layer==='floor'||o.layer==='plant'){
    const bush=b.bushes.includes(key)
    return {name:bush?'Brush':key==='vine'?'Vine':'Weeds',tool:'sickle',
      hits:bush?b.shrubHits:b.weedHits,yield:{fiber:bush?3:1}}
  }
}
export function change(world:Woodland,space:ReturnType<typeof traversal>,key:string,kind:'stump'|'gone'){
  const bound=remnants[key]?.bound
  if(bound)space.dismantled.add(bound)
  if(!/^w\d+$/.test(key))return
  const o=world.items[Number(key.slice(1))]
  if(!o)return
  if(o.species)world.trees.remove(o)
  if(kind==='stump'){
    o.layer='wood';o.key='cut';o.rx=Math.min(12,o.rx);o.ry=Math.min(7,o.ry)
    o.shade=o.stage=o.radius=0
    delete o.species;delete o.coastal
  }else {o.removed=true;world.index.remove(o)}
  // Keep canonical array positions for saved IDs. Unlink attached fungi and moss.
  for(const a of world.index.near(o.x,o.y,34))
    if(a.host===o.id&&['shelf','moss'].includes(a.key)){a.removed=true;world.index.remove(a)}
}
export function yardTargets(data:Progress){
  const list:Target[]=[]
  for(const find of tools){
    const [x,y]=finds[find]
    if(!count(data.pack,find))list.push({x:anchor.x+x,y:anchor.y+y,find,key:find,
      name:items[find].name,tool:null,hits:1,yield:{}})
  }
  for(const [key,t] of Object.entries(remnants))if(!data.changes[key])
    list.push({...t,key,x:t.x+anchor.x,y:t.y+anchor.y})
  return list
}
export function reachable(p:Position,t:Target,space:Traversal,limit?:number){
  const d=near(p,t)
  if(d>(limit??(t.tool?reach.sweep[t.tool]:reach.hand))+(t.object?.rx??0))return false
  for(let i=reach.lineStep;i<d;i+=reach.lineStep)
    if(!space.free(p.x+(t.x-p.x)*i/d,p.y+(t.y-p.y)*i/d,t.object?.id??t.bound))return false
  return space.free(t.x,t.y,t.object?.id??t.bound)
}
export function aim(world:Woodland,space:Traversal,p:Player,fixed:Target[],held:Tool|undefined,at?:Position){
  const center=at??p
  const candidates=fixed.filter(t=>near(center,t)<72)
  for(const o of world.index.near(center.x,center.y,92)){
    const job=natural(o)
    if(job)candidates.push({...job,x:o.x,y:o.y,key:'w'+o.id,object:o})
  }
  let best:Target|undefined,score=Infinity
  for(const t of candidates){
    const d=near(p,t)
    let value=d
    if(at){
      const f=t.object&&frames[t.object.key]
      const h=Math.min(52,f?.[5]??14)
      const dx=Math.max(0,Math.abs(t.x-at.x)-(t.object?.rx??0))
      const dy=Math.max(0,t.y-h-at.y,at.y-t.y)
      if(Math.hypot(dx,dy)>reach.aim)continue
      value=Math.hypot(dx,dy)+Math.abs(at.x-t.x)*.3+Math.abs(at.y-t.y+h*.4)*.16
      if(t.find)value-=7
      else if(!t.tool)value-=2.5
      if(held&&held===t.tool)value-=3
    }else{
      if(t.tool&&held!==t.tool)continue
      const dot=(p.facing==='east'?t.x-p.x:p.facing==='west'?p.x-t.x:p.facing==='south'?t.y-p.y:p.y-t.y)/(d||1)
      if(t.tool&&dot<reach.cone&&d>12)continue
      if(!reachable(p,t,space))continue
      value-=t.find?110:t.tool?40+dot*15:0
    }
    if(value<score){best=t;score=value}
  }
  return best
}
