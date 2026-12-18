import {createHash} from 'node:crypto'
import {expect,it} from 'vitest'
import {coast,expandedField,TOTAL_COLS,WATER_LEVEL} from '../../src/world/coast'
import {generate} from '../../src/world/woodland'

const field=expandedField()
const seeds=[17,42,91]
it('retains every inland sample and placed item from v0.0.4.1',()=>{
  expect([field.side,field.rows]).toEqual([200,80])
  const hashes=['afed54739aafbfe300ab96ae6af5472d3752a4c6f19d102ab701a06fc3416c7d',
    '2e15b39b59c416b19b1cd059394cbf1b2f0672a18261bdad1dee1a6705e32532',
    '737a7a71a3aff32a170f44cbd3e2a1455d845e858afeecbaad225970c4e73057']
  seeds.forEach((seed,i)=>{
    const hash=createHash('sha256')
    for(let y=0;y<320;y++)hash.update(field.values.subarray(y*field.width,y*field.width+480))
    expect(hash.update(JSON.stringify(generate(seed,field).items)).digest('hex')).toBe(hashes[i])
  })
})
it('supports continuous bed slopes, dry and submerged bars, pools and a connected ocean',()=>{
  for(const seed of seeds){
    const zones=new Set<string>()
    let wet=0,dry=0,pools=0
    for(let y=.25;y<80;y+=.5)for(let x=120;x<TOTAL_COLS;x+=.5){
      const s=coast(x,y,seed)
      if(s.depth!==Math.max(0,WATER_LEVEL-s.elevation)) throw Error('depth')
      if(x>=196 && s.depth<4) throw Error('shallow margin')
      if(x%8===0 || Math.abs(s.elevation)<.1){
        const a=coast(x-.001,y,seed),b=coast(x+.001,y,seed)
        if(Math.abs(a.elevation-b.elevation)>.026)throw Error('height jump')
      }
      zones.add(s.zone)
      if(s.ridge>.58) { if(s.depth) wet++
        else dry++ }
      if(s.basin>.5 && s.depth)pools++
    }
    expect(zones.size).toBeGreaterThanOrEqual(11)
    expect(Math.min(wet,dry,pools)).toBeGreaterThan(4)
  }
})

import {surge} from '../../src/rendering/surf'
it('keeps the shared swash continuous across tile and chunk boundaries',()=>{
  for(const x of [32,256,5120])for(const t of [0,1,7,51]){
    expect(surge(x-.001,256,t)).toBeCloseTo(surge(x+.001,256,t),3)
    expect(surge(x,256,t)).not.toBe(surge(x,256,t+.25))
  }
})

import {populate,marine} from '../../src/world/littoral'
import {frames} from '../../src/data/woodland'

it('replays coastal stands, root zones, attachment hosts and seabed colonies',()=>{
  for(const seed of seeds){
    const world=populate(seed,field)
    const coastItems=world.items.filter(o=>o.coastal)
    const palms=coastItems.filter(o=>o.species==='sabal')
    expect(new Set(palms.map(o=>o.stage)).size).toBe(5)
    expect(coastItems.every(o=>frames[o.key] && o.x>=3840)).toBe(true)
    expect(coastItems.filter(o=>o.host!==undefined).every(o=>world.items[o.host!]!.coastal==='rock')).toBe(true)
    for(const o of coastItems){
      const s=coast(o.x/32,o.y/32,seed)
      if(o.species && (s.depth||s.moisture>.54||s.salinity>.14||s.elevation<.8||field.sample(o.x,o.y).packed>.05))
        throw Error('Tree in unsuitable substrate')
      if(o.coastal==='bed' && o.key.slice(0,-1)!==marine(s))throw Error('Unsuitable bed')
      if(o.key.startsWith('oats') && (s.depth>0||s.distance>-4))throw Error('Exposed oats')
      if(o.key.startsWith('cord') && s.inundation<=.56)throw Error('Dry cordgrass')
    }
    expect(coastItems.some(o=>o.coastal==='rock' && o.cover===1)).toBe(true)
    expect(coastItems.some(o=>o.key==='oyster')).toBe(true)
    if(seed===42){
      expect(JSON.stringify(populate(seed,field).items)===JSON.stringify(world.items)).toBe(true)
      expect(world.items.slice(0,7292)).toEqual(generate(seed,field).items)
    }
  }
})
