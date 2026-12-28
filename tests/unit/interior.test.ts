import { it,expect } from 'vitest'
import { fresh,read,safePosition,journal } from '../../src/core/progress'
import { craft,clean,finish,mend,restorePiece,packPiece,place,transfer,storage } from '../../src/core/house'
import { rooms,buildings,originals,furniture } from '../../src/data/interior'
import { getPiece,layout,indoors,invalid,entrance } from '../../src/world/interior'
import { give,move,count } from '../../src/entities/inventory'
import { roomsAtlas } from '../../assets/interior/joinery'
import { sprite } from '../../src/rendering/room'

const p=rooms.shed.arrival
function setup(){
  const d=fresh(42,p)
  d.scene='shed'
  give(d.pack,'hammer',1);give(d.pack,'wood',39)
  return d
}
const check=(d:ReturnType<typeof setup>)=>read(JSON.stringify(d),42)
it('has art in each condition, chair orientation, icon and lighting state',()=>{
  for(const [key,s] of Object.entries(furniture)){
    expect(roomsAtlas[key]).toBeDefined()
    for(const frame of s.frames.length?s.frames:[key])
      for(const suffix of ['','_0','_1','_2',...s.light?['_lit']:[]])expect(roomsAtlas[frame+suffix]).toBeDefined()
  }
  expect(sprite(originals['cottage-south']!)).toBe('chair1_0')
})
it('routes entrances, checks the feet and recovers invalid indoor positions',()=>{
  for(const r of buildings){
    const plan=rooms[r],list=layout(setup(),r),space=indoors(r,list)
    expect(entrance(plan.door)).toBe(r)
    expect(invalid(r,list)).toBe('')
    expect(space.free(plan.arrival.x,plan.arrival.y)).toBe(true)
    expect(space.free(40,24)).toBe(false)
    expect(safePosition(space,{x:0,y:-9})).toEqual(plan.arrival)
  }
  const space=indoors('shed',layout(setup(),'shed'))
  expect(space.free(128,78)).toBe(false)
  expect(space.free(128,150)).toBe(true)
})
it('keeps exits and circulation clear and permits rugs, rotating and supported pieces',()=>{
  const d=setup(),q=originals['cottage-north']!
  d.scene='cottage'
  for(const [x,y] of [[8,11],[11,2],[4,4],[17,5],[9,10]] as const)
    expect(place(d,{...q,x,y},rooms.cottage.arrival)).toBe(false)
  expect(place(d,{...q,x:3,y:9,turn:1},rooms.cottage.arrival)).toBe(true)
  expect(getPiece(d,q.uid)?.turn).toBe(1)
  expect(packPiece(d,'cottage-eat')).toBe(false)
  const jug=originals['cottage-jug']!
  expect(place(d,{...jug,x:1,y:1},p)).toBe(true)
  expect(place(d,{...jug,x:7,y:6},p)).toBe(false)
  expect(check(d)).toEqual(d)
})
it('rejects a wall of furniture even when placed beyond the exit reserve',()=>{
  const row=Array.from({length:10},(_,x)=>({...originals['shed-seat']!,x,y:4}))
  expect(invalid('shed',row)).toContain('route')
})
it('cleans once, repairs independently, shares costs with the porch and gates finishes',()=>{
  const d=setup(),r='cottage'
  d.scene=r
  const entry=rooms[r].surfaces.find(s=>s.key==='entry')!,door=rooms[r].surfaces.find(s=>s.shared==='door')!
  const dust=rooms[r].debris.find(o=>o.key==='dust')!
  expect(clean(d,r,dust)).toBe(true)
  expect(clean(d,r,dust)).toBe(false)
  expect(d.inside.repairs).toEqual({})
  expect(finish(d,r,entry,'slate')).toBe(false)
  for(let i=0;i<3;i++)expect(mend(d,r,entry)).toBe(true)
  expect(finish(d,r,entry,'slate')).toBe(true)
  expect(finish(d,r,entry,'lime')).toBe(false)
  give(d.pack,'salvage',1);d.parts.door=2
  expect(mend(d,r,door)).toBe(true)
  expect(d.parts.door).toBe(3)
  expect(mend(d,r,door)).toBe(false)
  expect(d.inside.repairs).toEqual({'cottage.entry':3})
  expect(check(d)).toEqual(d)
})
it('keeps processing atomic through bench repairs, full inventory and insufficient materials',()=>{
  const d=setup()
  expect(craft(d,'joinery-lumber')).toBe(false)
  expect(packPiece(d,'shed-bench')).toBe(false)
  for(let i=0;i<3;i++)expect(restorePiece(d,'shed-bench')).toBe(true)
  expect(craft(d,'joinery-chest')).toBe(false)
  expect(craft(d,'joinery-lumber')).toBe(true)
  expect(craft(d,'joinery-lumber')).toBe(true)
  give(d.pack,'stone',99*21)
  const old=structuredClone(d)
  expect(craft(d,'joinery-chest')).toBe(false)
  expect(d).toEqual(old)
  d.pack[12]=null
  expect(craft(d,'joinery-chest')).toBe(true)
  expect(count(d.pack,'lumber')).toBe(1)
  expect(d.pack.at(12)?.uid).toBe('made-1')
  expect(check(d)).toEqual(d)
})
it('swaps, splits and reunites stacks across a packed and relocated container without duplication',()=>{
  const d=setup(),uid='shed-stock'
  give(d.pack,'stone',9)
  expect(transfer(d,uid,0,24,false)).toBe(false)
  expect(transfer(d,uid,1,24,true)).toBe(true)
  expect(transfer(d,uid,2,24,false)).toBe(true)
  expect(transfer(d,uid,2,1,false)).toBe(true)
  expect(count(d.pack,'wood')).toBe(39)
  expect(count(storage(d,uid),'stone')).toBe(9)
  expect(packPiece(d,uid)).toBe(true)
  expect(packPiece(d,uid)).toBe(false)
  move(d.pack,2,10)
  expect(d.pack[10]?.uid).toBe(uid)
  const next=check(d)!
  expect(place(next,{...getPiece(next,uid)!,room:'shed',x:6,y:4},p)).toBe(true)
  expect(transfer(next,uid,24,2,false)).toBe(true)
  expect(transfer(next,uid,24,2,false)).toBe(false)
  expect(count(next.pack,'stone')).toBe(9)
  expect(check(next)).toEqual(next)
  give(next.pack,'stone',99*24)
  expect(packPiece(next,uid)).toBe(false)
})
it('preserves version one progress and rejects bad scenes, duplicate identities and corrupted storage',()=>{
  const d=setup()
  d.changes.w67='stump';d.parts.rail=2
  const legacy={...structuredClone(d),scene:undefined,inside:undefined,version:1}
  expect(read(JSON.stringify(legacy),42)).toEqual({...d,scene:'outside',restoration:{found:['exterior/rail'],finishes:{}}})
  expect(read(JSON.stringify({...d,scene:'barn'}),42)).toBeNull()
  expect(packPiece(d,'shed-stock')).toBe(true)
  d.pack[9]=d.pack[2]!
  expect(check(d)).toBeNull()
  d.pack[9]=null;d.inside.stores['shed-stock']=[]
  expect(check(d)).toBeNull()
  const values=new Map([['driftwood.walk.42',JSON.stringify(d)],['driftwood.walk.42.previous',JSON.stringify(legacy)]])
  const db=()=>({getItem:(k:string)=>values.get(k),setItem:(k:string,v:string)=>values.set(k,v)}) as unknown as Storage
  const j=journal(42,p,db)
  expect(j.save()).toContain('paused')
  expect(j.data.parts.rail).toBe(2)
  expect(j.reset(true)).toBe(true)
  expect(journal(42,p,db).data.scene).toBe('outside')
})

it('migrates cottage identities, occupied storage, finishes and blocked custom furniture safely',()=>{
  const d=setup()
  d.scene='cottage';d.position={x:256,y:354}
  d.parts.steps=2;d.inside.repairs['cottage.entry']=3;d.inside.materials['cottage.entry']='slate'
  d.inside.edits['cottage-box']={...originals['cottage-box']!,x:13,y:8,rank:3}
  d.inside.stores['cottage-box']=[{id:'stone',n:11},...Array(11).fill(null)]
  d.inside.edits['cottage-north']={...originals['cottage-north']!,x:11,y:2,rank:3,turn:1}
  const migrated=read(JSON.stringify({...d,version:5}),42)!
  expect(migrated).not.toBeNull()
  expect(migrated.position).toEqual(rooms.cottage.arrival)
  expect(migrated.inside.stores).toEqual(d.inside.stores)
  expect(migrated.inside.repairs).toEqual(d.inside.repairs)
  expect(migrated.inside.materials).toEqual(d.inside.materials)
  expect(getPiece(migrated,'cottage-box')).toMatchObject({x:14,y:8,rank:3})
  expect(getPiece(migrated,'cottage-north')).toMatchObject({rank:3,turn:1})
  expect(invalid('cottage',layout(migrated,'cottage'))).toBe('')
  expect(migrated.restoration.found).toEqual(expect.arrayContaining(['exterior/steps','cottage/entry']))
  expect(check(migrated)).toEqual(migrated)
  const rejected=structuredClone(d)
  rejected.book.xp.Strength=168
  const recovered=read(JSON.stringify({...rejected,version:6}),42)!
  expect(recovered.book.xp.Strength).toBe(20)
  expect(recovered.inside.stores).toEqual(d.inside.stores)
})
