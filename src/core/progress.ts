import { migrateCottage,restoreExperience } from '../world/cottageMigration'
import { restoration,validRestoration,migrateProjects } from './restoration'
import { mine,validMine } from './mining'
import { notebook,validBook } from './fieldbook'
import { clock,validClock,type Clock } from '../world/clock'
import { farm,validFarm,type Farm } from '../world/farm'
import { homeState,validHouse,type Interior } from './house'
import { isFurniture,type Room } from '../data/interior'
import { bag,items,remnants,tools,isTool,type Id } from '../data/reclaim'
import { count,empty,type Pack,type Stack } from '../entities/inventory'
import { order,type Part } from '../world/homestead'
import type { Position } from '../world/spatial'
import type { Traversal } from '../world/traversal'

export type Drop=Stack & Position & {manual?:boolean}
export type Progress={
  cave?:Position,version:7,restoration:ReturnType<typeof restoration>,mine:ReturnType<typeof mine>,book:ReturnType<typeof notebook>,clock:Clock,farm:Farm,scene:Room|'outside',inside:Interior,seed:number,position:Position,pack:Pack,slot:number,grid:number,
  changes:Record<string,'gone'|'stump'>,hits:Record<string,number>,
  parts:Partial<Record<Part,number>>,drops:Drop[]
}
export const fresh=(seed:number,position:Position):Progress=>({
  version:7,restoration:restoration(),mine:mine(),book:notebook(),clock:clock(),farm:farm(),scene:'outside',inside:homeState(),seed,position,pack:empty(),slot:0,grid:0,changes:{},hits:{},parts:{},drops:[],
})
const integer=(n:number,max:number)=>Number.isInteger(n)&&n>=0&&n<=max
const point=(p:Position)=>Number.isFinite(p.x)&&Number.isFinite(p.y)
const stack=(s:Stack)=>typeof s.id==='string'&&Object.hasOwn(items,s.id)&&
  integer(s.n,items[s.id].limit)&&s.n>0
const record=(o:object)=>!!o&&Object.getPrototypeOf(o)===Object.prototype
const objectKey=(s:string)=>/^[wg][0-9]+$/.test(s)||Object.hasOwn(remnants,s)
export function read(raw:string,seed:number):Progress|null{
  try{
    const parsed=JSON.parse(raw)
    const previous=parsed.version===1?{...parsed,version:2,scene:'outside',inside:homeState()}:parsed
    const third=previous.version===2?{...previous,version:3,farm:farm()}:previous
    const fourth=third.version===3?{...third,version:4,clock:clock()}:third
    const fifth=fourth.version===4?{...fourth,version:5,mine:mine(),book:notebook()}:fourth
    const v:Progress=fifth.version===5?{...fifth,version:7,restoration:restoration()}:fifth.version===6?{...fifth,version:7}:fifth
    if(fifth.version===6&&!restoreExperience(v))return null
    if(fifth.version<7&&!migrateCottage(v))return null
    if(fifth.version<7&&v.scene==='cottage')v.position={x:288,y:354}
    if(v.cave!==undefined&&(!point(v.cave)||v.scene!=="outside"))return null
    if(v.version!==7||!validMine(v.mine)||!validBook(v.book)||!validClock(v.clock)||!validFarm(v.farm)||v.seed!==seed||!point(v.position)||!integer(v.slot,bag.bar-1)||!integer(v.grid,40)
      ||!Array.isArray(v.pack)||v.pack.length!==bag.slots||!v.pack.every(s=>s===null||stack(s))
      ||tools.some(k=>count(v.pack,k)>1)||!Array.isArray(v.drops)
      ||!v.drops.every(s=>stack(s)&&point(s)&&!isTool(s.id)&&!isFurniture(s.id)&&s.id!=='lumber'&&s.uid===undefined&&(s.manual===undefined||typeof s.manual==='boolean'))
      ||!record(v.parts)||!Object.entries(v.parts).every(([k,n])=>order.includes(k as Part)&&integer(n,3))
      ||!record(v.changes)||!Object.entries(v.changes).every(([k,c])=>objectKey(k)&&(c==='gone'||c==='stump'&&/^w\d+$/.test(k)))
      ||!record(v.hits)||!Object.entries(v.hits).every(([k,n])=>objectKey(k)&&integer(n,99)))return null
    if(!validHouse(v,stack)||!validRestoration(v.restoration,v.parts))return null
    if(fifth.version===5)migrateProjects(v)
    return v
  }catch{return null}
}
export function safePosition(space:Traversal,p:Position){
  if(space.free(p.x,p.y)&&[[1,0],[0,1],[-1,0],[0,-1]].some(([x=0,y=0])=>{
    for(let i=1;i<=5;i++)if(!space.free(p.x+x*i,p.y+y*i))return false
    return true
  }))return p
  return space.spawn()
}
export function journal(seed:number,start:Position,storage:()=>Storage=()=>localStorage){
  const key='driftwood.walk.'+seed,previous=key+'.previous'
  let last:string|null=null,warning='',locked=false
  let legacy=false
  let data=fresh(seed,start)
  try{
    last=storage().getItem(key)
    if(last!==null){
      const result=read(last,seed)
      if(result){data=result;legacy=JSON.parse(last).version<7}
      else{
        locked=true
        const backup=read(storage().getItem(previous)??'',seed)
        if(backup)data=backup
        warning='Save unreadable or incompatible. '+(backup?'Showing previous save. ':'')+'Saving paused.'
      }
    }
  }catch{locked=true;warning='Storage unavailable. This walk is temporary.'}
  function save(){
    if(locked)return warning
    try{
      const raw=JSON.stringify(data)
      if(raw===last)return ''
      const db=storage()
      if(db.getItem(key)!==last){
        locked=true;warning='Another tab changed this save. Reload before continuing.'
        return warning
      }
      if(legacy&&last&&!db.getItem(key+'.pre-cottage'))db.setItem(key+'.pre-cottage',last)
      if(legacy&&last&&JSON.parse(last).version<5&&!db.getItem(key+'.pre-mining'))db.setItem(key+'.pre-mining',last)
      if(legacy&&last&&JSON.parse(last).version<4&&!db.getItem(key+'.pre-clock'))db.setItem(key+'.pre-clock',last)
      if(last)db.setItem(previous,last)
      db.setItem(key,raw)
      legacy=false
      last=raw
      return ''
    }catch{return 'Could not save. Check browser storage.'}
  }
  function reset(restore:boolean){
    const db=storage()
    if(db.getItem(key)!==last)return false
    const copy=db.getItem(previous)
    if(restore&&(!copy||!read(copy,seed)))return false
    if(last)db.setItem(key+'.recovery',last)
    if(restore)db.setItem(key,copy!)
    else{db.removeItem(key);db.removeItem(previous)}
    locked=true
    return true
  }
  return {data,warning,save,reset}
}
export const selected=(data:Progress):Id|undefined=>data.pack[data.slot]?.id
