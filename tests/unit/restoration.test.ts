import { it,expect } from 'vitest'
import { fresh,journal,read } from '../../src/core/progress'
import { discoverExterior,projects,customize } from '../../src/core/restoration'
import { preview,anchor } from '../../src/world/homestead'
import { construction } from '../../src/data/restoration'
import { repair,checkRepair,worksite } from '../../src/world/restore'
import { give,count } from '../../src/entities/inventory'

it('records projects without payment, exposes next stages and preserves migrated repairs and backups',()=>{
  const d=fresh(42,anchor)
  const raw=JSON.stringify({...d,version:5,restoration:undefined,parts:{steps:2},inside:{...d.inside,repairs:{'shed.posts':1}}})
  const key='driftwood.walk.42',map=new Map([[key,raw]])
  const db=()=>({getItem:(k:string)=>map.get(k)??null,setItem:(k:string,v:string)=>map.set(k,v)}) as unknown as Storage
  const j=journal(42,anchor,db)
  expect(j.data.parts.steps).toBe(2)
  expect(projects(j.data).map(p=>[p.key,p.rank])).toEqual([['exterior/steps',2],['shed/posts',1]])
  discoverExterior(j.data,'left');discoverExterior(j.data,'left')
  expect(projects(j.data).find(p=>p.key==='exterior/left')?.steps).toEqual(construction.left)
  expect(j.data.pack).toEqual(d.pack)
  expect(j.save()).toBe('')
  expect(map.get(key+'.pre-restoration')).toBe(raw)
  expect(read(map.get(key)!,42)).toEqual(j.data)
})
it('requires secure dependencies, exact stage, appropriate tool and atomic stage material payment',()=>{
  const d=fresh(42,anchor),h=preview(),at=worksite('shingles')
  give(d.pack,'hammer',1)
  expect(repair(d,h,at,'shingles',0)).toBe(true)
  expect(checkRepair(d,at,'shingles')).toContain('Stabilize')
  d.parts.deck=1
  expect(repair(d,h,at,'shingles',1)).toBe(false)
  give(d.pack,'wood',10);give(d.pack,'salvage',2)
  expect(repair(d,h,at,'shingles',1)).toBe(true)
  expect(count(d.pack,'wood')).toBe(4)
  expect(repair(d,h,at,'shingles',2)).toBe(false)
  d.parts.deck=3
  expect(repair(d,h,at,'shingles',2)).toBe(true)
  expect(count(d.pack,'wood')).toBe(0)
  expect(count(d.pack,'salvage')).toBe(0)
  expect(customize(d,h,'shingles',1)).toBe(true)
  expect(customize(d,h,'shingles',9)).toBe(false)
  expect(read(JSON.stringify(d),42)?.restoration.finishes.shingles).toBe(1)
})
