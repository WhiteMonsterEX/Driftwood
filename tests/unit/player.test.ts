import { expect,it } from 'vitest'
import { advance, frame, player } from '../../src/entities/player'
import { movement, appearance } from '../../src/data/player'
import { traversal, rate, type Traversal } from '../../src/world/traversal'
import { coast, expandedField, WORLD_WIDTH } from '../../src/world/coast'
import { integrate,preview,anchor } from '../../src/world/homestead'
import { populate } from '../../src/world/littoral'
import { HEIGHT } from '../../src/world/habitat'

const field=expandedField()
const world=integrate(populate(42,field),field)
const space=traversal(world)
const origin={x:0,y:0}
const clear:Traversal={free:()=>true,depth:()=>0,spawn:()=>origin}
const east={x:1,y:0,run:true}
it('normalizes all eight headings across frame rates and stops on the facing pose',()=>{
  const lengths:number[]=[]
  for(const fps of [15,30,60,120])for(const x of [-1,0,1])for(const y of [-1,0,1]){
    if(!x&&!y)continue
    const p=player(origin)
    const steps=new Set<number>()
    for(let i=0;i<fps;i++){
      advance(p,{x,y,run:false},1000/fps,clear)
      steps.add(frame(p))
    }
    lengths.push(Math.hypot(p.x,p.y))
    expect(steps).toEqual(new Set([0,1,2]))
    const facing=p.facing
    const end={...p}
    advance(p,{...origin,run:false},25,clear)
    expect([p.x,p.y,p.speed,p.facing,frame(p)]).toEqual([end.x,end.y,0,facing,appearance.idle])
  }
  expect(Math.max(...lengths)-Math.min(...lengths)).toBeLessThan(.001)
  const p=player(origin)
  for(let i=0;i<60;i++)advance(p,east,1000/60,clear)
  expect(p.speed).toBe(movement.run)
  expect(p.x).toBeGreaterThan(lengths[0]!*1.5)
})

it('uses dry shore with a clear inland route on different seeds',()=>{
  for(const seed of [42,1,17,91,999999]){
    const s=seed===42?space:traversal(integrate(populate(seed,field),field))
    const {x,y}=s.spawn()
    expect(coast(x/32,y/32,seed).distance).toBeGreaterThan(-2)
    for(let i=0;i<=192;i+=2){
      expect(s.free(x-i,y)).toBe(true)
      expect(s.depth(x-i,y)).toBe(0)
    }
  }
},30000)

it('uses solid feet, dry paths, porch and both gate orientations',()=>{
  const {x,y}=anchor
  for(const [a,b] of [[0,-64],[192,-118],[-176,14],[151,-85],[222,-69],
    [52,151],[111,85],[-272,32],[-144,192]] as const)expect(space.free(x+a,y+b)).toBe(false)
  const p=player({x,y:y+80})
  for(let i=0;i<15;i++)advance(p,{x:0,y:-1,run:true},1000,space)
  expect(space.free(x,p.y)).toBe(true)
  expect(space.free(x,p.y-movement.step)).toBe(false)
  expect(p.y-y).toBeLessThan(-34)
  const home=preview()
  for(const gate of [0,1,2,3]){
    home.gate=gate
    const s=traversal(world,home)
    for(const [a,b] of [[1600,2064],[1840,2144]] as const)
      expect(s.free(a,b)).toBe(gate%2===1)
    expect(s.free(1616,2048)).toBe(gate!==1)
    expect(s.free(1824,2160)).toBe(gate%2===0)
  }
  expect(space.free(0,200)).toBe(false)
  expect(space.free(WORLD_WIDTH,300)).toBe(false)
  expect(space.free(500,HEIGHT)).toBe(false)
  for(const o of world.items)if(!o.removed&&o.rx)expect(space.free(o.x,o.y)).toBe(false)
  expect(space.free(57*32,39*32-52)).toBe(true)
})

it('blocks tunneling and slides diagonally along narrow barriers',()=>{
  const s={...clear,free:(x:number)=>x<6||x>8}
  const p=player(origin)
  advance(p,{x:1,y:1,run:true},5000,s)
  expect(p.x).toBeLessThan(6)
  expect(p.y).toBeGreaterThan(p.x)
  const x=p.x
  advance(p,east,2000,s)
  expect(p.x).toBe(x)
  expect(frame(p)).toBe(appearance.idle)
})

it('wades to connected sand, slows with depth and cannot run through a channel',()=>{
  expect([0,.12,.8,1.351].map(rate)).toEqual([1,.93,.63,0])
  const p=player({x:150*32,y:10.5*32})
  let deepest=0
  for(let i=0;i<200&&p.x<172*32;i++){
    advance(p,east,100,space)
    deepest=Math.max(deepest,p.depth)
  }
  expect(deepest).toBeGreaterThan(1)
  expect(p.x).toBeGreaterThanOrEqual(172*32)
  advance(p,{x:0,y:1,run:true},100,space)
  expect(coast(p.x/32,p.y/32,42).ridge).toBeGreaterThan(.7)
  for(const y of [-.1,0,.1]){
    const swimmer=player({x:165*32,y:48*32})
    for(let i=0;i<80;i++){
      advance(swimmer,{x:1,y,run:true},1500,space)
      expect(swimmer.depth).toBeLessThanOrEqual(movement.water.limit)
    }
    expect(swimmer.x).toBeLessThan(182*32)
  }
})
