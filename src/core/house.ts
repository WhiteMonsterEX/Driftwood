import { discoverSurface,interiorSteps } from './restoration'
import { dependency } from '../data/restoration'
import { learn } from './fieldbook'
import { buildings,costs,finishes,furniture,isFurniture,originals,recipes,rooms,waste,
  type Piece,type Room,type Surface,type Litter } from '../data/interior'
import { isTool,plans } from '../data/reclaim'
import { give,move,pay,type Pack,type Stack } from '../entities/inventory'
import { getPiece,invalid,layout } from '../world/interior'
import type { Progress } from './progress'
import type { Position } from '../world/spatial'

export type Interior={next:number,edits:Record<string,Piece>,stores:Record<string,Pack>,cleared:string[],
  repairs:Record<string,number>,materials:Record<string,string>}
export const homeState=():Interior=>({next:1,edits:{},stores:{},cleared:[],repairs:{},materials:{}})
export const keyOf=(room:Room,s:Surface|Litter)=>room+'.'+s.key
export const condition=(d:Progress,r:Room,s:Surface)=>s.shared?d.parts[s.shared]??0:d.inside.repairs[keyOf(r,s)]??0
export const cost=(s:Surface,rank=0,room:Room='cottage')=>room==='shed'?(s.shared?plans[s.shared].cost:costs[s.kind]):interiorSteps(s)[rank]?.cost??{}
export function mend(d:Progress,r:Room,s:Surface){
  const level=condition(d,r,s)
  if(r==='shed'){
    if(level>=3||d.pack[d.slot]?.id!=='hammer'||!pay(d.pack,cost(s,level,r)))return false
    d.inside.repairs[keyOf(r,s)]=level+1;return true
  }
  const step=interiorSteps(s)[level],needs=s.shared?dependency(s.shared,level):undefined
  if(d.scene!==r||!step||d.pack[d.slot]?.id!==step.tool||
    needs&&(d.parts[needs.part]??0)<needs.rank||!pay(d.pack,step.cost))return false
  discoverSurface(d,r,s)
  if(s.shared)d.parts[s.shared]=level+1
  else d.inside.repairs[keyOf(r,s)]=level+1
  return true
}
export const options=(s:Surface)=>s.kind==='floor'||s.kind==='wall'?finishes[s.kind]:[]
export function finish(d:Progress,r:Room,s:Surface,value:string){
  if(condition(d,r,s)!==3||!options(s).includes(value))return false
  d.inside.materials[keyOf(r,s)]=value
  return true
}
export function clean(d:Progress,r:Room,s:Litter){
  const {tool,loot}=waste[s.id],key=keyOf(r,s)
  if(d.inside.cleared.includes(key)||tool&&d.pack[d.slot]?.id!==tool)return false
  const next=structuredClone(d.pack)
  for(const [k,n] of Object.entries(loot))if(give(next,k as keyof typeof loot,n))return false
  d.inside.cleared.push(key);d.pack=next
  return true
}
export const price=(p:Piece)=>p.id==='workbench'?costs.workbench:costs.piece
export function restorePiece(d:Progress,uid:string){
  const p=getPiece(d,uid)
  if(!p||p.room!==d.scene||p.rank>=3||d.pack[d.slot]?.id!=='hammer'||!pay(d.pack,price(p)))return false
  d.inside.edits[uid]={...p,rank:p.rank+1}
  return true
}
export function proposal(d:Progress,r:Room,p:Piece,player:Position){
  return invalid(r,[...layout(d,r).filter(q=>q.uid!==p.uid),p],player)
}
export function place(d:Progress,p:Piece,player:Position){
  const orig=getPiece(d,p.uid)
  if(!orig||p.room!==d.scene||orig.id==='workbench'||!(orig.room==='pack'||orig.room===p.room))return false
  const next={...orig,x:p.x,y:p.y,room:p.room,turn:p.turn}
  if(!orientation(next)||proposal(d,p.room,next,player))return false
  if(orig.room==='pack'){
    const i=d.pack.findIndex(s=>s?.uid===p.uid)
    if(i===-1)return false
    d.pack[i]=null
  }
  d.inside.edits[p.uid]=next
  return true
}
export function packPiece(d:Progress,uid:string){
  const p=getPiece(d,uid),slot=d.pack.indexOf(null)
  if(!p||p.room!==d.scene||slot<0||p.id==='workbench'||invalid(p.room,layout(d,p.room).filter(q=>q.uid!==uid)))return false
  d.pack[slot]={id:p.id,n:1,uid}
  d.inside.edits[uid]={...p,room:'pack'}
  return true
}
export function available(d:Progress){
  return recipes.filter(r=>!('sample' in r)||d.book.knowledge[r.sample]===3)
}
export function craft(d:Progress,id:string){
  const recipe=available(d).find(q=>q.id===id),bench=getPiece(d,'shed-bench')
  if(!recipe||bench?.room!==d.scene||bench.rank!==3||recipe.station!==bench.id)return false
  const copy=structuredClone(d.pack),item=recipe.output
  if(!pay(copy,recipe.cost))return false
  if(isFurniture(item)){
    const slot=copy.indexOf(null)
    if(slot<0)return false
    const uid='made-'+d.inside.next++
    copy[slot]={id:item,uid,n:1}
    d.inside.edits[uid]={uid,id:item,x:0,y:0,room:'pack',turn:0,rank:3,on:false}
  }else if(give(copy,item,recipe.n))return false
  learn(d,"craft",id)
  d.pack=copy
  return true
}
export function storage(d:Progress,uid:string):Pack{
  const p=getPiece(d,uid)
  return d.inside.stores[uid]??Array(p?furniture[p.id].capacity:0).fill(null)
}
const protectedStack=(s:Stack|null|undefined)=>s&&(isTool(s.id)||isFurniture(s.id))
export function transfer(d:Progress,uid:string,from:number,to:number,split:boolean){
  const p=getPiece(d,uid),store=storage(d,uid),all=[...d.pack,...store]
  if(!p||p.room!==d.scene||!store.length||protectedStack(all[from])||protectedStack(all[to])||!all[from]||all[to]===undefined)return false
  const before=all[from]
  move(all,from,to,split)
  if(before===all[from])return false
  d.inside.stores[uid]=all.slice(d.pack.length)
  d.pack=all.slice(0,d.pack.length)
  return true
}
const rank=(n:number)=>Number.isInteger(n)&&n>=0&&n<=3
function orientation(p:Piece){
  return Number.isInteger(p.turn)&&p.turn>=0&&p.turn<Math.max(1,furniture[p.id].frames.length)
    &&Number.isInteger(p.x)&&Number.isInteger(p.y)
}
export function validHouse(d:Progress,stack:(s:Stack)=>boolean){
  const a=d.inside
  if(!a||![a.edits,a.stores,a.repairs,a.materials].every(v=>v&&Object.getPrototypeOf(v)===Object.prototype)
    ||!Number.isSafeInteger(a.next)||a.next<1||!Array.isArray(a.cleared)||!['outside',...buildings].includes(d.scene))return false
  let made=0
  for(const [k,p] of Object.entries(a.edits)){
    if(!p||k!==p.uid||!isFurniture(p.id)||!rank(p.rank)||!orientation(p)||typeof p.on!=='boolean'
      ||p.on&&(!furniture[p.id].light||p.rank!==3))return false
    if(Object.hasOwn(originals,k)){
      const q=originals[k]!
      if(q.id!==p.id||p.id==='workbench'&&(p.room!==q.room||p.x!==q.x||p.y!==q.y))return false
    }else{
      if(!/^made-[1-9]\d*$/.test(k)||Number(k.slice(5))>=a.next||!recipes.some(r=>r.output===p.id))return false
      made++
    }
    if(p.room==='pack'){
      if(d.pack.filter(s=>s?.uid===k&&s.id===p.id).length!==1)return false
    }else if(!buildings.includes(p.room))return false
  }
  if(made!==a.next-1||d.pack.some(s=>s&&(isFurniture(s.id)?typeof s.uid!=='string'||a.edits[s.uid]?.room!=='pack'||a.edits[s.uid]?.id!==s.id:s.uid!==undefined)))return false
  for(const [k,slots] of Object.entries(a.stores)){
    const p=getPiece(d,k)
    if(!p||!Array.isArray(slots)||!slots.length||slots.length!==furniture[p.id].capacity||
      !slots.every(s=>s===null||stack(s)&&!protectedStack(s)&&s.uid===undefined))return false
  }
  const keys=new Map<string,Surface>(),cleared=new Set<string>()
  for(const r of buildings){
    if(invalid(r,layout(d,r)))return false
    for(const s of rooms[r].surfaces)if(!s.shared)keys.set(keyOf(r,s),s)
    for(const s of rooms[r].debris)cleared.add(keyOf(r,s))
  }
  return a.cleared.every(k=>cleared.has(k))&&Object.entries(a.repairs).every(([k,n])=>keys.has(k)&&rank(n))
    &&Object.entries(a.materials).every(([k,v])=>a.repairs[k]===3&&options(keys.get(k)!).includes(v))
}
