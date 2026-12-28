import { expect,it } from 'vitest'
import { farmFrames } from '../../assets/farm/harvest'
import { crops,rules,stock,varieties,type Species } from '../../src/data/agriculture'
import { items,type Id } from '../../src/data/reclaim'
import { originals } from '../../src/data/interior'
import { advanceFarm,choices,farm,grow,key,plot,point,ready,root,soilColor,stage,supplies,validFarm,watered,wilting,type Plant } from '../../src/world/farm'
import { expandedField } from '../../src/world/coast'
import { populate } from '../../src/world/littoral'
import { integrate,preview } from '../../src/world/homestead'
import { traversal } from '../../src/world/traversal'
import { player } from '../../src/entities/player'
import { count,empty } from '../../src/entities/inventory'
import { fresh,read } from '../../src/core/progress'
import { Work } from '../../src/core/work'

const field=expandedField(),world=integrate(populate(42,field),field)
const k=key(61,64),pos=point(61,64)
function game(){
  const p=point(62,64),w=new Work(fresh(42,p),world,traversal(world),preview(),player(p))
  w.garden.field=field
  const {data:d,garden:g}=w,f=d.farm
  function equip(id:Id,n=1){d.pack[0]={id,n}}
  function act(id:Id,x=61,y=64){
    equip(id)
    const a=g.plan(point(x,y))!
    expect(a.reason,id).toBe('')
    return g.apply(a)
  }
  return {d,g,w,f,act,equip}
}
const plant=(id:Species,serial=1):Plant=>({id,serial,progress:0,repeat:false,dry:0,dead:false})
it('connects every botanical record, planting material, harvest and visual stage',()=>{
  expect(varieties).toHaveLength(17)
  for(const id of varieties){
    const c=crops[id]
    expect(c.botanical).toContain(' ')
    expect(c.stages.length).toBe(rules.thresholds.length)
    expect(items[c.seed].category).toBe('seed')
    expect(items[c.produce].category).toBe('produce')
    for(const name of [c.seed,c.produce,...c.frames,...c.mature,id+7,...[1,2,3,4,5,6].map(i=>id+i+'_w')])
      expect(farmFrames[name],name).toBeDefined()
    expect(farmFrames[id+5]![2]).toBe(c.span*32)
    const t=plot(0);t.plant=plant(id);t.wet=c.seconds
    grow(t,c.seconds-.1);expect(ready(t.plant)).toBe(false)
    grow(t,.1);expect(stage(t.plant)).toBe(5)
  }
})
it('migrates a v2 walk with stored supplies and furniture and validates recovery data',()=>{
  const d=fresh(42,pos)
  d.inside.edits['shed-stock']={...originals['shed-stock']!,rank:3}
  d.inside.stores['shed-stock']=[{id:'wood',n:19},...Array(11).fill(null)]
  d.parts.steps=2;d.changes.g48='gone'
  expect(read(JSON.stringify({...d,version:2,farm:undefined}),42)).toEqual({...d,restoration:{found:['exterior/steps'],finishes:{}}})
  for(const bad of [{water:-1},{time:null},{capacity:0},{tiles:{junk:plot(0)}},{tiles:{[k]:{...plot(0),plant:plant('bean')}}}])
    expect(read(JSON.stringify({...d,farm:{...d.farm,...bad}}),42)).toBeNull()
})
it('makes the shed discovery atomic and renewable without replaying the initial cache',()=>{
  const {d,f}=game()
  expect(supplies(d)).toBe(false)
  d.scene='shed';d.pack.fill({id:'wood',n:99});d.pack[0]=null
  expect(supplies(d)).toBe(false);expect(d.pack[0]).toBeNull()
  d.pack=empty();expect(supplies(d)).toBe(true)
  expect(count(d.pack,'sow_potato')).toBe(3)
  expect(supplies(read(JSON.stringify(d),42)!)).toBe(false)
  for(let n=0;n<varieties.length-stock.length;n++){
    advanceFarm(f,120)
    expect(supplies(d)).toBe(false)
    expect(supplies(d,choices(f).at(-1))).toBe(true)
    expect(supplies(d,'carrot')).toBe(false)
  }
  for(const id of varieties)expect(count(d.pack,crops[id].seed)).toBeGreaterThan(0)
})
it('reserves paths, buildings, coastal land and the garden aisle, requiring clearance',()=>{
  const {g,act,f}=game()
  for(const [x,y] of [[60,64],[63,64],[52,61],[63,55],[150,64],[61,63],[65,64]] as const)
    expect(g.suitable(x,y)).toBeTruthy()
  act('hoe');expect(f.tiles[k]).toEqual(plot(0))
  expect(soilColor(f.tiles[k]!,0)).toBe('fresh')
  advanceFarm(f,21);expect(soilColor(f.tiles[k]!,f.time)).toBe('dry')
})
it('revalidates at impact, rejects occupied tiles and spends just one seed',()=>{
  const {w,f,g,equip,d,act}=game()
  act('hoe');equip('sow_radish',2)
  const a=g.plan(pos)!
  d.pack[0]=null;expect(g.apply(a)).toBeTruthy();expect(f.tiles[k]!.plant).toBeNull()
  equip('sow_radish',2)
  g.start(a);g.start(a);w.tick(80);expect(f.tiles[k]!.plant).toBeNull()
  w.tick(140);w.tick(240)
  expect(g.plan(pos)?.reason).toMatch(/planted/)
  expect(g.apply(a)).toBeTruthy()
  expect(count(d.pack,'sow_radish')).toBe(1);expect(f.next).toBe(2)
})
it('protects roots and supports, returning only removed fittings',()=>{
  const {g,f,act,equip,w,d}=game()
  act('hoe');equip('sow_bean')
  expect(g.plan(pos)?.reason).toMatch(/trellis/)
  act('trellis');expect(w.space.free(pos.x,pos.y-11)).toBe(false)
  act('hammer');expect(count(d.pack,'trellis')).toBe(1)
  expect(w.space.free(pos.x,pos.y-11)).toBe(true)
  act('rim');act('trellis');act('sow_bean')
  equip('hammer');expect(g.plan(pos)?.reason).toMatch(/Harvest/)
  expect(validFarm(f)).toBe(true)
})
it('reserves two tilled cells, rejects neighbours with crops or supports and frees both',()=>{
  const {f,act,equip,g}=game()
  act('hoe');equip('sow_pumpkin')
  expect(g.plan(pos)?.reason).toMatch(/right/)
  const east=f.tiles[key(62,64)]=plot(0)
  east.support='stake';expect(g.plan(pos)?.reason).toBeTruthy()
  east.support=null;east.plant=plant('carrot');expect(g.plan(pos)?.reason).toBeTruthy()
  east.plant=null;act('sow_watermelon')
  expect(root(f,62,64)).toBe(61);expect(validFarm(f)).toBe(true)
  equip('sow_pumpkin');expect(g.plan(point(62,64))?.reason).toBeTruthy()
  f.tiles[k]!.plant!.progress=1;act('sickle',62)
  expect(root(f,62,64)).toBe(62)
})
it('waters one cell, never overspends or stacks and preserves the can',()=>{
  const {d,g,equip,f,act}=game()
  equip('can');expect(g.plan(pos)?.reason).toMatch(/Till/)
  act('hoe');equip('can');expect(g.plan(pos)?.reason).toMatch(/Refill/)
  const t=f.tiles[k]!
  f.water=f.capacity
  for(let i=0;i<12;i++){
    act('can');expect(watered(f,t,61,64)).toBe(false)
    expect(t.wet).toBe(60);advanceFarm(f,5)
  }
  expect(f.water).toBe(0);expect(watered(f,t,61,64)).toBe(false)
  expect(read(JSON.stringify(d),42)?.farm).toEqual(f)
})
it('applies duration multipliers separately from dry and stress rates',()=>{
  for(const grade of ['poor','normal','rich','fertilized'] as const){
    const t=plot(0,grade);t.plant=plant('corn');t.wet=60
    grow(t,150)
    expect(t.plant.progress).toBeCloseTo((60+60*.67+30*.33)/(180*rules.durations[grade]))
    expect(wilting(t.plant)).toBe(true)
  }
  const {act,f}=game();act('hoe');act('compost');expect(f.tiles[k]!.fertility).toBe('fertilized')
})
it('serializes stress, keeps progress on recovery and stops dead mature crops permanently',()=>{
  const {d,f,act}=game()
  act('hoe');act('sow_carrot');f.water=2;act('can')
  const t=f.tiles[k]!,o=t.plant!
  advanceFarm(f,120);expect(o.dry).toBe(60);expect(wilting(o)).toBe(true)
  const progress=o.progress
  expect(read(JSON.stringify(d),42)?.farm).toEqual(f)
  act('can');expect(o.dry).toBe(0);expect(o.progress).toBe(progress)
  advanceFarm(f,239);expect(ready(o)).toBe(true)
  advanceFarm(f,1);expect(o.dead).toBe(true);expect(ready(o)).toBe(false)
  expect(read(JSON.stringify(d),42)?.farm).toEqual(f)
  act('sickle');expect(t.plant).toBeNull()
})
it('rejects a full pack, simultaneous repeated harvests and stale transactions',()=>{
  const {f,d,g,act,equip}=game()
  act('hoe');act('sow_potato');f.tiles[k]!.plant!.progress=1
  d.pack.fill({id:'wood',n:99});const a=g.plan(pos)!
  expect(g.apply(a)).toMatch(/full/);expect(f.harvests).toBe(0)
  d.pack[1]=null;g.apply(a);g.apply(a)
  expect(count(d.pack,'potato')).toBe(3);expect(f.harvests).toBe(1)
  act('sow_radish');f.tiles[k]!.plant!.progress=1;equip('wood',99)
  expect(g.apply(a)).toBeTruthy();expect(f.harvests).toBe(1)
})
it('matures simultaneous crops, saves and resumes shorter flowering cycles',()=>{
  const {f,d,g,act,equip}=game()
  act('hoe');act('sow_strawberry');f.water=1;act('can')
  const t=f.tiles[k]!,o=t.plant!
  o.progress=.8
  f.tiles['62,64']={...t,plant:{...o,serial:f.next++}}
  advanceFarm(f,30)
  expect(Object.values(f.tiles).every(v=>ready(v.plant!))).toBe(true)
  equip('axe');const a=g.plan(pos)!
  g.apply(a);g.apply(a);expect(count(d.pack,'strawberry')).toBe(2)
  expect(stage(o)).toBe(3)
  advanceFarm(f,20);const saved=read(JSON.stringify(d),42)!.farm
  expect(saved).toEqual(f);saved.tiles[k]!.wet=60;advanceFarm(saved,25)
  expect(ready(saved.tiles[k]!.plant!)).toBe(true)
  expect(validFarm(farm())).toBe(true)
})
