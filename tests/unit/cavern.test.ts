import { sight } from '../../src/world/sight'
import { flight,flightDuration } from '../../src/world/flight'
import { player,advance } from '../../src/entities/player'
import { rate } from '../../src/world/traversal'
import { expect,it } from 'vitest'
import { bank,bedrock,cavernSpace,cross,landing,ridge,basins,towers,relief,width,height,north } from '../../src/world/cavern'
import { fresh,read } from '../../src/core/progress'

const cavern=cavernSpace()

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

it('conceals a single pixel wall and its corners even after visiting the other side',()=>{
  const blocked=new Uint8Array(width*height)
  for(let y=0;y<height;y++)blocked[y*width+510]=1
  const v=sight(blocked)
  v.update(580,0)
  expect(v.sample(580,0)).toBe(1)
  v.update(450,0)
  expect(v.update(450,0)).toBe(false)
  for(let y=-160;y<=160;y+=2)expect(v.sample(582,y)).toBe(0)
  for(let y=-45;y<=45;y++)blocked[(y-north)*width+510]=0
  v.update(451,0)
  expect(v.sample(582,0)).toBeGreaterThan(.8)
  expect(v.sample(582,153)).toBe(0)
})

it('reveals the east branch from the bend, never across its limestone rib',()=>{
  const map=new Uint8Array(width*height)
  for(let y=0;y<736;y++)for(let x=210;x<1120;x++)map[(y-north)*width+x]=Number(relief(x,y)<0)
  const v=sight(map)
  for(const x of [622,630,635,639]){
    v.update(x,415)
    expect(v.sample(740,415)).toBe(0)
  }
  v.update(638,462)
  expect(v.sample(740,415)).toBeGreaterThan(.8)
  v.update(741,417)
  expect(v.sample(622,415)).toBe(0)
})

it('allows step-over aprons and slides around a shallow lip without ignoring depth',()=>{
  for(const [x,y] of towers)expect(cavern.free(x,y)).toBe(false)
  expect(cavern.free(516,290)).toBe(true)
  const p=player({x:400,y:267})
  p.depth=cavern.depth(p.x,p.y)
  for(let i=0;i<23;i++){
    advance(p,{x:1,y:0,run:false},16,cavern)
    expect(p.depth).toBeLessThanOrEqual(1.35)
  }
  expect(p.x).toBeGreaterThan(415)
  expect(p.y).toBeLessThan(270)
})

it('keeps a single continuous flight over open geology until the bat retreats',()=>{
  let last=flight(0,1)!
  for(let i=1;i<flightDuration*60;i++){
    const next=flight(i/60,1.55)!
    if(relief(next.x,next.y)<5)throw Error('wing path crosses stone')
    if(Math.hypot(next.x-last.x,next.y-last.y)>3)throw Error('flight jumps')
    last=next
  }
  expect(last.alpha).toBeLessThan(.005)
  expect(flight(4,1.55)!.alpha).toBe(1)
  expect(flight(flightDuration+1,1.55)).toBeUndefined()
  expect(flight(3,0)).toBeUndefined()
})

it('keeps substantial boulder bases solid without closing previously saved ground',()=>{
  const local=cavernSpace()
  expect(local.free(398,616)).toBe(true)
  local.bases.add({x:395,y:616,radius:17})
  expect(local.free(398,616)).toBe(false)
  expect(local.free(400,616)).toBe(true)
})
