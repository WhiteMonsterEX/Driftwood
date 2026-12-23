import { player,advance } from '../../src/entities/player'
import { rate } from '../../src/world/traversal'
import { expect,it } from 'vitest'
import { bank,bedrock,cavern,cross,landing,ridge,basins } from '../../src/world/cavern'
import { fresh,read } from '../../src/core/progress'

it('uses directional thresholds and keeps both landings clear',()=>{
  expect(bedrock(bank.x,bank.y)).toBe(false)
  expect(cross(ridge,false,-1)).toBe(true)
  expect(cross(bank,false,-1)).toBe(false)
  expect(cross(landing,true,1)).toBe(false)
  const save=fresh(42,bank)
  save.cave=landing
  expect(read(JSON.stringify(save),42)?.cave).toEqual(landing)
})
it('connects each side chamber, spring and exit without crossing deep water',()=>{
  for(const [x,y] of basins)expect(cavern.free(x,y)).toBe(y===307)
  const queue=[[450,613]],seen=new Set<string>()
  for(const [x=0,y=0] of queue){
    for(const pt of [[x-4,y],[x+4,y],[x,y+4],[x,y-4]]){
      const id=pt.join()
      if(!seen.has(id)&&cavern.free(pt[0]!,pt[1]!)){seen.add(id);queue.push(pt)}
    }
  }
  for(const id of ['450,653','426,333','762,269','202,409','694,481','294,-107','834,-511','1418,-247','1746,265','1550,-555','1814,509'])expect(seen.has(id),id).toBe(true)
})

it('slows in spring shallows and stops before deep water even during a long frame',()=>{
  const p=player({x:450,y:345})
  expect(cavern.depth(450,345)).toBe(0)
  expect(cavern.depth(450,319)).toBeGreaterThan(0)
  expect(rate(cavern.depth(450,319))).toBeLessThan(1)
  for(let i=0;i<12;i++){
    advance(p,{x:0,y:-1,run:true},900,cavern)
    expect(p.depth).toBeLessThanOrEqual(1.35)
  }
  expect(p.y).toBeGreaterThan(260)
  expect(p.y).toBeLessThan(290)
  expect(p.speed).toBe(0)
})
