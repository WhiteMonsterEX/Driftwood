import { expect, it } from 'vitest'
import { SPECIES, frames, species } from '../../src/data/woodland'
import { WIDTH, HEIGHT, habitat } from '../../src/world/habitat'
import { generate, worldField, onRoute, blocks } from '../../src/world/woodland'

const field=worldField()
it('spans the rectangular field and accepts edits at both far corners',()=>{
  expect([field.side,field.rows,WIDTH,HEIGHT]).toEqual([120,80,3840,2560])
  expect(field.values.length).toBe(9600*16)
  const p=field.paint(119,79,3)
  expect(field.sample(3838,2559).soil).toBeCloseTo(1)
  field.paint(119,79,p.values)
  expect(()=>field.paint(20,80,0)).toThrow()
})
it('keeps corridors clear and supports all species and ages across seeds',()=>{
  for (const seed of [17,42,91]) {
    const {items}=generate(seed,field)
    const trees=items.filter(o=>o.species)
    expect(items.some(o=>o.key==='shelf')).toBe(true)
    expect(trees.filter(o=>o.key.endsWith('_flower')).length).toBeLessThan(
      trees.filter(o=>o.species==='magnolia').length*.15)
    expect(items.every(o=>o.layer==='plant'||o.key.startsWith('earth')||frames[o.key])).toBe(true)
    expect(items.filter(o=>o.rx).every(o=>!onRoute(field,o.x,o.y,o.rx,o.ry))).toBe(true)
    expect(items.filter(o=>o.layer==='wood'||o.species).every(o=>!habitat(o.x,o.y,seed).reserve)).toBe(true)
    expect(items.filter(o=>o.key==='shelf').every(o=>items[o.host!]!.layer==='wood')).toBe(true)
    expect(trees.filter(o=>o.species==='longleaf').every(o=>habitat(o.x,o.y,seed).sand>.42)).toBe(true)
    expect(trees.filter(o=>o.species==='magnolia').every(o=>habitat(o.x,o.y,seed).moisture>.42)).toBe(true)
    for (const key of SPECIES) {
      const stand=trees.filter(o=>o.species===key)
      expect(new Set(stand.map(o=>o.stage)).size,key).toBe(5)
      const tree=stand.find(o=>o.stage===3)!
      expect(tree.rx).toBe(species[key].trunk)
      expect(blocks(tree,tree.x,tree.y)).toBe(true)
      expect(blocks(tree,tree.x+tree.radius,tree.y)).toBe(false)
    }
  }
})
it('reproduces the complete seed and indexes local queries',()=>{
  const world=generate(42,field)
  expect(JSON.stringify(generate(42,field).items)===JSON.stringify(world.items)).toBe(true)
  const test=world.index.query(200,200,800,800)
  expect(test.length).toBe(world.items.filter(o=>o.x>=200 && o.x<=800 && o.y>=200 && o.y<=800).length)
})
it('connects the worn track from the north boundary to the south',()=>{
  const seen=new Set<number>()
  const queue=Array.from({length:field.width},(_,i)=>i).filter(i=>field.values[i]===2)
  while (queue.length) {
    const i=queue.pop()!
    if (seen.has(i) || field.values[i]!==2) continue
    seen.add(i)
    queue.push(i+field.width,i-field.width)
    if (i%field.width) queue.push(i-1)
    if ((i+1)%field.width) queue.push(i+1)
  }
  expect(seen.size).toBe(field.values.filter(k=>k===2).length)
  expect([...seen].some(i=>i>=field.values.length-field.width)).toBe(true)
})

it('skips blending only where interpolation cannot reach any earth sample',()=>{
  for (let ty=0;ty<field.rows;ty++) for (let tx=0;tx<field.side;tx++) {
    if(field.hasEarth(tx,ty)) continue
    for(let y=0;y<=32;y+=4) for(let x=0;x<=32;x+=4) {
      const m=field.sample(tx*32+x,ty*32+y)
      if(m.worn+m.soil+m.packed) throw Error('Missed earth at '+[tx,ty])
    }
  }
  const patch=field.paint(0,0,3)
  expect(field.hasEarth(1,1)).toBe(true)
  field.paint(0,0,patch.values)
  expect(field.hasEarth(1,1)).toBe(false)
})
