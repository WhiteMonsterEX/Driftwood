import { test, expect } from 'vitest'
import { frames } from '../../src/data/woodland'
import { branchLine, fade, inside, obstructs } from '../../src/rendering/canopy'
import { depth, type Item } from '../../src/world/woodland'

const oak:Item={id:1,x:450,y:220,layer:'tree',species:'oak',key:'oak_4',rx:12,ry:8,
  radius:60,stage:3,removed:false,shade:.84}
test('ground depth is stable and visible crowns survive offscreen base culling',()=>{
  const v={x:400,y:150,w:100,h:20}
  expect(inside(oak,v)).toBe(true)
  expect(inside({...oak,x:630},v)).toBe(false)
  expect([oak,{...oak,id:2,y:218},{...oak,id:0}].sort(depth).map(o=>o.id)).toEqual([2,0,1])
})
test('only intersecting opaque crowns in front of a marker fade, including overlap',()=>{
  const f=frames.oak_4_crown!
  const mask=new Uint8ClampedArray(2048*2048*4)
  const p={x:450,y:180}
  expect(obstructs(oak,p,mask,2048)).toBe(false)
  mask[4*((f[1]!+f[5]!-50)*2048+f[0]!+f[4]!)+3]=255
  const trees=[oak,{...oak,x:452},{...oak,x:470},{...oak,y:175}]
  expect(trees.map(t=>obstructs(t,p,mask,2048))).toEqual([true,true,false,false])
  let a=fade(1,true,16)
  expect(a).toBeGreaterThan(.4)
  expect(a).toBeLessThan(1)
  for(let i=0;i<20;i++) a=fade(a,true,16)
  expect(a).toBe(.4)
  for(let i=0;i<20;i++) a=fade(a,false,16)
  expect(a).toBe(1)
})

test('the wood ramp tracks low and high crowns and ignores isolated tips',()=>{
  const f=frames.oak_4_crown!
  const mask=new Uint8ClampedArray(1024*1024*4)
  const row=(y:number,n:number)=>{
    for(let i=0;i<n;i++) mask[4*((f[1]!+y)*1024+f[0]!+i)+3]=255
  }
  row(40,60)
  row(60,2)
  expect(branchLine('oak_4',mask,1024)).toBe(40)
  row(60,60)
  expect(branchLine('oak_4',mask,1024)).toBe(60)
})
