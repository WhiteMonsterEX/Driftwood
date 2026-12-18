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
