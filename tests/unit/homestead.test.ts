import { expect, it } from 'vitest'
import { expandedField } from '../../src/world/coast'
import { populate } from '../../src/world/littoral'
import { checkSite, component, cottage, directions, finishes, integrate, intersects, mask,
  occupied, order, preview, snap, soil, yardFrames } from '../../src/world/homestead'
import { connections, damage, fencePlan, fencePosts, walkDistance } from '../../src/rendering/grounds'
import { additions, facilities } from '../../src/data/property'

it('preserves every remote site and replays the localized planting plan',()=>{
  const field=expandedField()
  const before=field.values.slice()
  for(const seed of [42,17,91]){
    const base=populate(seed,field)
    const snapshot=JSON.stringify(base.items.filter(o=>o.x<46*32||o.x>67*32||o.y<55*32||o.y>66*32))
    const n=base.items.length
    const {items}=integrate(base,field)
    expect(snapshot===JSON.stringify(items.slice(0,n).filter(o=>o.x<46*32||o.x>67*32||o.y<55*32||o.y>66*32))).toBe(true)
    expect(items.slice(n).every(o=>o.x>=47*32&&o.x<70*32&&o.y>53*32&&o.y<69*32)).toBe(true)
    expect(items.some(o=>o.species&&!o.removed&&occupied.some(r=>intersects(r,[o.x/32,o.y/32,.01,.01])))).toBe(false)
    if(seed===42)expect(JSON.stringify(integrate(populate(seed,field),field).items)===JSON.stringify(items)).toBe(true)
  }
  expect(field.values.every((v,i)=>before[i]===v)).toBe(true)
},30000)

it('registers every material and independent repair state in drawing order',()=>{
  const home=preview()
  expect(order.indexOf('shingles')).toBeGreaterThan(order.indexOf('rafters'))
  expect(order.indexOf('ivy')).toBeGreaterThan(order.indexOf('rail'))
  expect(order.indexOf('frame')).toBeLessThan(order.indexOf('west'))
  for(const k of order){
    for(let state=0;state<4;state++)for(let material=0;material<(finishes[k]?.length??1);material++){
      home.layers[k]={state,material,visible:true}
      const id=component(k,home)
      if(!id){expect(['ivy','stains']).toContain(k);expect(state).toBe(3);continue}
      const [,,w,h,ax,ay]=yardFrames[id]!
      expect(112-ax!+w!).toBeLessThanOrEqual(224)
      expect(184-ay!+h!).toBeLessThanOrEqual(192)
    }
  }
  for(const key of [...Object.keys(facilities),...Object.keys(additions)])expect(yardFrames[key]).toBeDefined()
})
it('keeps materials, vegetation and illustration presets isolated',()=>{
  const a=preview(),b=preview()
  a.layers.left.state=3
  a.plants=false
  expect(component('ivy',a)).toBeUndefined()
  expect(component('ivy',b)).toBeDefined()
  expect(a.layers.right.state).toBe(0)
  expect(a.layers.shingles.state).toBe(0)
  expect(b.layers.left.state).toBe(0)
  expect(preview(2).layers.shingles.material).toBe(1)
})
it('protects occupied tiles and entrance clearance without blocking on the roof',()=>{
  expect(snap({x:1887,y:1930})).toEqual([58,60,2,2])
  expect(checkSite([58,60,2,2])).toBe('Reserved access')
  expect(checkSite([55,57,1,1])).toBe('Occupied')
  expect(checkSite([58,56,1,1])).toBe('Clear')
  expect(checkSite([68,55,1,1])).toBe('Outside boundary')
  expect(intersects(cottage.collision,cottage.entrance)).toBe(false)
  expect(checkSite(cottage.sockets.west)).toBe('Clear')
})
it('matches every cardinal junction at the shared pixel and leaves two gate openings',()=>{
  for(let n=0;n<16;n++){
    const bits=mask(0,0,(x,y)=>!!(n&1<<directions.findIndex(([a,b])=>a===x&&b===y)))
    expect(bits).toBe(n)
    for(let j=0;j<32;j++) {
      expect(connections(31,j,bits|2)).toBe(connections(0,j,8))
      expect(connections(j,31,bits|4)).toBe(connections(j,0,1))
    }
  }
  const home=preview(1)
  expect(fencePlan(home).filter(e=>e.gate)).toHaveLength(2)
  home.gate=2
  expect(fencePlan(home).filter(e=>e.gate)).toHaveLength(4)
  expect(fencePlan(home).some(e=>e.links===14||e.links===11)).toBe(true)
})
it('keeps cultivation, moisture and fertility independent',()=>{
  expect(soil(5).cultivation).toBe(soil(4).cultivation)
  expect(soil(5).moisture).toBeGreaterThan(soil(4).moisture)
  expect(soil(6).fertility).toBeGreaterThan(soil(5).fertility)
  expect(soil(6).moisture).toBe(soil(3).moisture)
})

it('keeps one post per joint and both hinges clear of the double opening',()=>{
  for(const stage of [0,1,2])for(const gate of [0,1,2,3]){
    const home=preview(stage)
    home.gate=gate
    const edges=fencePlan(home)
    const posts=fencePosts(edges,gate)
    const ids=new Set(posts.map(p=>p.x+','+p.y))
    expect(ids.size).toBe(posts.length)
    for(const e of edges)for(const i of [0,1]){
      const x=e.x+(e.vertical?0:i),y=e.y+(e.vertical?i:0)
      const between=gate>=2&&((x===50&&y===64)||(x===58&&y===67))
      expect(ids.has(x+','+y)).toBe(!between)
    }
    expect(edges.every(e=>damage(e,0)===0&&(!e.gate||damage(e,3)===0))).toBe(true)
    expect(new Set(edges.map(e=>damage(e,3)))).toEqual(new Set([0,1,2,3]))
  }
})

it('continues stone courses across both junctions and around the road end',()=>{
  for(let x=16;x<=464;x++)expect(walkDistance(x,304)).toBe(0)
  for(const x of [240,400]){
    for(let y=x===240?240:208;y<=304;y++)expect(walkDistance(x,y)).toBe(0)
    expect(walkDistance(x-6,298)).toBe(6)
    expect(walkDistance(x+6,298)).toBe(6)
  }
  expect(walkDistance(7,292)).toBe(15)
  expect(walkDistance(480,304)).toBe(16)
})
