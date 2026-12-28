import { construction } from '../../src/data/restoration'
import { expect,it } from 'vitest'
import { bag,items,plans,tools,type Id } from '../../src/data/reclaim'
import { player } from '../../src/entities/player'
import { give,move,count,pay,empty } from '../../src/entities/inventory'
import { fresh,read,journal,safePosition } from '../../src/core/progress'
import { Work } from '../../src/core/work'
import { expandedField } from '../../src/world/coast'
import { populate } from '../../src/world/littoral'
import { integrate,preview,order,anchor } from '../../src/world/homestead'
import { traversal } from '../../src/world/traversal'
import { repair,worksite,checkRepair } from '../../src/world/restore'
import { natural,reachable,yardTargets } from '../../src/world/harvest'

function fixture(seed=42){
  const field=expandedField(),world=integrate(populate(seed,field),field),space=traversal(world)
  const p=player(space.spawn()),data=fresh(seed,{x:p.x,y:p.y})
  return new Work(data,world,space,preview(),p)
}
const w=fixture()
it('registers six individual tools and nine stackable materials',()=>{
  expect(Object.values(items).filter(i=>i.category==='resource')).toHaveLength(9)
  expect(bag.bar).toBe(8)
  expect(empty()).toHaveLength(24)
  for(const tool of tools){
    expect(items[tool].limit).toBe(1)
    expect(items[tool].action).toBeTruthy()
  }
})
it('splits, merges, swaps and preserves overflow without partial payment',()=>{
  const a=empty()
  give(a,'wood',101);move(a,0,2,true);move(a,2,1)
  expect(a[1]?.n).toBe(52)
  give(a,'axe',1);move(a,2,1)
  expect(a[1]?.id).toBe('axe')
  expect(pay(a,{wood:10,stone:1})).toBe(false)
  expect(count(a,'wood')).toBe(101)
  expect(give(a,'fiber',2100)).toBe(21)
  expect(give(a,'hammer',1)).toBe(1)
})
it('keeps tools and finite salvage accessible without crafting on alternate seeds',()=>{
  for(const game of [w,fixture(1),fixture(17),fixture(91),fixture(999999)]){
    const total:Record<string,number>={}
    for(const t of yardTargets(game.data)){
      expect(Array.from({length:7},(_,i)=>({x:t.x+i*5-15,y:t.y+25}))
        .some(p=>game.space.free(p.x,p.y)&&reachable(p,t,game.space)),t.key).toBe(true)
      for(const [id,n] of Object.entries(t.yield))total[id]=(total[id]??0)+n
    }
    for(const o of game.world.items){
      const job=natural(o)
      if(job)for(const [id,n] of Object.entries(job.yield))total[id]=(total[id]??0)+n
      if(o.coastal==='rock')expect(job).toBeUndefined()
    }
    for(const plan of Object.values(plans))for(const [key,n] of Object.entries(plan.cost))total[key]!-=n*3
    expect(Math.min(...Object.values(total))).toBeGreaterThanOrEqual(0)
  }
},30000)
it('checks distance, intervening walls, unique finds and required tools',()=>{
  const t=w.yard.find(t=>t.find==='axe')!
  w.use(t)
  expect(w.data.pack).toEqual(empty())
  Object.assign(w.p,{x:t.x,y:t.y+24})
  expect(reachable(w.p,t,{...w.space,free:(_,y)=>y<t.y+8||y>t.y+14})).toBe(false)
  w.use(t);w.use(t)
  expect(count(w.data.pack,'axe')).toBe(1)
  expect(w.yard.some(t=>t.find==='axe')).toBe(false)
  const chair=w.yard.find(t=>t.key==='chair')!
  Object.assign(w.p,{x:chair.x,y:chair.y+20})
  w.use(chair);w.tick(500)
  expect(w.data.changes.chair).toBeUndefined()
  expect(w.space.free(chair.x,chair.y)).toBe(false)
  give(w.data.pack,'hammer',1);w.data.slot=1;w.use(chair,true)
  for(let n=0;n<25;n++)w.tick(60)
  expect(w.space.free(chair.x,chair.y)).toBe(true)
  expect(count(w.data.pack,'salvage')).toBe(4)
})
it('leaves full-pack pickups in place across a reload and collects once',()=>{
  const g=fixture(),t=g.yard.find(t=>t.key==='boards')!
  Object.assign(g.p,{x:t.x,y:t.y+20})
  give(g.data.pack,'fiber',99*24)
  g.use(t);g.use(t);g.tick(400)
  const d=read(JSON.stringify(g.data),42)!
  expect(d.drops).toHaveLength(1)
  expect(d.changes.boards).toBe('gone')
  d.pack[0]=null
  const resumed=new Work(d,g.world,g.space,g.home,g.p)
  resumed.tick(300);resumed.tick(300)
  expect(count(d.pack,'wood')).toBe(6)
  expect(d.drops).toEqual([])
})
it('applies damage only at impact, locks one target and changes a mature tree to a removable stump',()=>{
  const g=fixture(),o=g.world.items[0]!
  give(g.data.pack,'axe',1)
  Object.assign(g.p,{x:o.x,y:o.y+25,facing:'north'})
  const t=g.target()!
  expect(t.object).toBe(o)
  g.use(t);g.use(t);g.tick(200)
  expect(g.data.hits.w0).toBeUndefined()
  g.tick(80);g.tick(240)
  expect(g.data.hits.w0).toBe(1)
  g.use(t,true)
  for(let i=0;i<150;i++)g.tick(50)
  expect(g.data.changes.w0).toBe('stump')
  expect(g.space.free(o.x,o.y)).toBe(false)
  expect(g.world.trees.near(o.x,o.y,1)).not.toContain(o)
  const stump=g.target()!
  expect(stump.name).toBe('Stump')
  g.use(stump,true)
  for(let i=0;i<45;i++)g.tick(50)
  expect(count(g.data.pack,'wood')).toBe(t.yield.wood!+4)
  expect(g.space.free(o.x,o.y)).toBe(true)
  expect(g.world.index.near(o.x,o.y,1)).not.toContain(o)
  expect(g.burst).toBeUndefined()
})
it('repairs all layers independently with atomic costs and rank guards',()=>{
  const data=fresh(42,anchor),h=preview()
  give(data.pack,'hammer',1);give(data.pack,'sickle',1)
  expect(repair(data,h,worksite('shingles'),'shingles',0)).toBe(true)
  expect(checkRepair(data,worksite('shingles'),'shingles')).toContain('Stabilize')
  delete data.parts.shingles;h.layers.shingles.state=0
  expect(repair(data,h,{x:anchor.x,y:anchor.y-120},'steps',0)).toBe(false)
  for(const id of order){
    const point=worksite(id)
    data.slot=id==='ivy'?1:0
    expect(repair(data,h,{x:point.x,y:point.y-120},id,0)).toBe(false)
    for(let rank=0;rank<3;rank++){
      for(const [k,n] of Object.entries(construction[id][rank]!.cost))give(data.pack,k as Id,n)
      expect(repair(data,h,point,id,rank)).toBe(true)
      expect(repair(data,h,point,id,rank)).toBe(false)
      expect(data.pack.slice(2).every(s=>s===null)).toBe(true)
      expect(h.layers[id].state).toBe(rank+1)
      if(id==='support')expect(h.layers.frame.state).toBe(0)
    }
    expect(repair(data,h,point,id,3)).toBe(false)
  }
})
it('rejects invalid saves, preserves unreadable originals, guards other tabs and recovers a backup',()=>{
  const map=new Map<string,string>(),store=()=>({getItem:(k:string)=>map.get(k)??null,
    setItem:(k:string,v:string)=>map.set(k,v),removeItem:(k:string)=>map.delete(k)}) as unknown as Storage
  const a=journal(42,anchor,store),other=journal(42,anchor,store)
  give(a.data.pack,'hammer',1);a.save()
  expect(other.save()).toContain('Another tab')
  a.data.slot=2;a.save()
  const key='driftwood.walk.42'
  map.set(key,'broken')
  const locked=journal(42,anchor,store)
  expect(locked.save()).toContain('paused')
  expect(map.get(key)).toBe('broken')
  expect(locked.reset(true)).toBe(true)
  expect(count(journal(42,anchor,store).data.pack,'hammer')).toBe(1)
  expect(map.get(key+'.recovery')).toBe('broken')
  for(const fields of [{version:99},{seed:17},{parts:{rail:4}},{pack:[]},{slot:-1},
    {pack:a.data.pack.map((s,i)=>i===1?{id:'hammer',n:1}:s)}])
    expect(read(JSON.stringify({...a.data,...fields}),42)).toBeNull()
  expect(safePosition(w.space,{x:anchor.x,y:anchor.y-70})).toEqual(w.space.spawn())
})

it('keeps one recoverable cave drop through a full pack, contact save and reload',()=>{
  const job=fixture(),d=job.data
  d.cave={x:450,y:613}
  give(d.pack,'pick',1)
  give(d.pack,'wood',23*99)
  Object.assign(job.p,d.cave)
  job.tick(16)
  Object.assign(job.p,{x:418,y:582})
  job.mining.start(job.mining.target()!)
  for(let i=0;i<3;i++)job.tick(100)
  expect(d.mine.seams['stone-0']!.damage).toBe(1)
  const saved=read(JSON.stringify(d),42)!
  expect(saved.mine).toEqual(d.mine)
  for(let i=0;i<25;i++)job.tick(100)
  expect(d.mine.drops).toHaveLength(1)
  const restored=read(JSON.stringify(d),42)!
  expect(restored.mine).toEqual(d.mine)
  const n=d.mine.drops[0]!.n
  d.pack[1]=null
  for(let i=0;i<12;i++)job.tick(100)
  expect(count(d.pack,'stone')).toBe(n)
  expect(d.mine.drops).toEqual([])
})
