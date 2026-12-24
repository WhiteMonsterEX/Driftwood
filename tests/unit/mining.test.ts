import { expect,it } from 'vitest'
import { fresh,read,journal } from '../../src/core/progress'
import { examine,level,observe,title } from '../../src/core/fieldbook'
import { fit,replenish,exposures } from '../../src/core/mining'
import { strata,minerals } from '../../src/data/minerals'
import { originals } from '../../src/data/interior'
import { available,craft,transfer } from '../../src/core/house'
import { count,give } from '../../src/entities/inventory'
import { bank,cavernSpace,landing,relief,waterline } from '../../src/world/cavern'
import { near } from '../../src/world/harvest'

it('migrates a v4 cavern walk once and preserves a pre-mining recovery copy',()=>{
  const db=new Map<string,string>()
  const key='driftwood.walk.42',d=fresh(42,bank)
  give(d.pack,'pick',1)
  const raw=JSON.stringify({...d,cave:landing,book:undefined,mine:undefined,version:4})
  db.set(key,raw)
  const store=()=>({getItem:(k:string)=>db.get(k)??null,setItem:(k:string,v:string)=>db.set(k,v)} as unknown as Storage)
  const save=journal(42,bank,store)
  expect(save.data).toEqual({...d,cave:landing})
  expect(save.save()).toBe('')
  expect(db.get(key+'.pre-mining')).toBe(raw)
  expect(journal(42,bank,store).data).toEqual(save.data)
  expect(read(JSON.stringify({...save.data,mine:{...d.mine,seams:{bad:{}}}}),42)).toBeNull()
})
it('reserves dry walkable sites and relocates spent seams without rerolling on reload',()=>{
  const space=cavernSpace(),points=[]
  for(const k of minerals)for(const [x,y] of strata[k].sites){
    expect(space.free(x,y)).toBe(true)
    expect(waterline(x,y)).toBeLessThan(-13)
    expect(relief(x,y)).toBeGreaterThan(25)
    for(const a of points)expect(near(a,{x,y})).toBeGreaterThanOrEqual(76)
    points.push({x,y})
  }
  for(const seed of [1,42,123]){
    const d=fresh(seed,bank)
    replenish(d,landing)
    expect(exposures(d)).toHaveLength(20)
    const a=d.mine.seams['stone-0']!
    a.due=14
    expect(replenish(d,landing)).toBe(false)
    d.clock.hours=15
    const copy=read(JSON.stringify(d),seed)!
    expect(replenish(d,landing)).toBe(true)
    replenish(copy,landing)
    expect(copy.mine).toEqual(d.mine)
    expect(d.mine.seams['stone-0']!.site).not.toBe(a.site)
    expect(replenish(d,landing)).toBe(false)
  }
})
it('keeps unidentified samples stable in storage and gates new recipes at the point of payment',()=>{
  const d=fresh(42,bank)
  d.scene='shed'
  d.inside.edits['shed-bench']={...originals['shed-bench']!,rank:3}
  give(d.pack,'iron',3);give(d.pack,'wood',4);give(d.pack,'fiber',1)
  observe(d,'iron',0)
  expect(observe(d,'iron',0)).toBe(false)
  expect(title(d,'iron')).not.toContain('Iron')
  expect(transfer(d,'shed-stock',0,24,true)).toBe(true)
  expect(craft(d,'joinery-portrait')).toBe(false)
  expect(examine(d,'iron')).toBe(true)
  expect(title(d,d.inside.stores['shed-stock']![0]!.id)).toBe('Iron ore')
  examine(d,'iron')
  expect(examine(d,'iron')).toBe(false)
  expect(available(d).some(r=>r.output==='portrait')).toBe(true)
  expect(craft(d,'joinery-portrait')).toBe(true)
  expect(count(d.pack,'portrait')).toBe(1)
  expect(read(JSON.stringify(d),42)).toEqual(d)
})
it('fits the original pick only once and learns from different exposures',()=>{
  const d=fresh(42,bank)
  d.scene='shed'
  give(d.pack,'wood',6);give(d.pack,'fiber',4);give(d.pack,'pick',1)
  expect(fit(d)).toBe(false)
  give(d.pack,'stone',8)
  expect(fit(d)).toBe(true)
  expect(fit(d)).toBe(false)
  expect(count(d.pack,'stone')).toBe(4)
  for(let i=0;i<5;i++)observe(d,'quartz',i)
  expect(level(d,'Perception')).toBeGreaterThan(1)
  expect(d.book.knowledge.quartz).toBe(3)
  expect(new Set(d.book.notes.map(n=>n.key)).size).toBe(d.book.notes.length)
})
