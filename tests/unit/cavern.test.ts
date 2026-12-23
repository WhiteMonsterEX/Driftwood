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
it('connects each side chamber, spring and exit without crossing pools',()=>{
  for(const [x,y] of basins)expect(cavern.free(x,y)).toBe(false)
  const queue=[[450,613]],seen=new Set<string>()
  for(const [x=0,y=0] of queue){
    for(const pt of [[x-4,y],[x+4,y],[x,y+4],[x,y-4]]){
      const id=pt.join()
      if(!seen.has(id)&&cavern.free(pt[0]!,pt[1]!)){seen.add(id);queue.push(pt)}
    }
  }
  for(const id of ['450,653','426,333','762,269','202,409','694,481'])expect(seen.has(id),id).toBe(true)
})
