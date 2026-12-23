import { expect,it } from 'vitest'
import { frames,SPECIES,type Species } from '../../src/data/woodland'
import { climate } from '../../src/effects/weather'
import { crownPlan } from '../../src/rendering/boughs'
import type { Item } from '../../src/world/woodland'

// A high contrast striped crown over a narrow trunk. Fixed rows make
// horizontal locking easy to detect without a browser or a PNG decoder.
function fixture(species:Species='oak',variant=7){
  const key=species+'_'+variant
  const tree:Item={key,species,id:29,stage:variant===0?0:4,x:78,y:202,layer:'tree',
    rx:8,ry:4,radius:50,shade:.7,removed:false}
  const f=frames[key]!,c=frames[key+'_crown']??f
  const [,,width=0,height=0,ax=0]=f
  const stride=Math.max(f[0]!,c[0]!)+width
  const pixels=new Uint32Array(stride*(Math.max(f[1]!,c[1]!)+height))
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    if(y<height*.45)pixels[(c[1]!+y)*stride+c[0]!+x]=x%2?0xff203c52:0xff79c084
    else if(Math.abs(x-ax)<2)pixels[(f[1]!+y)*stride+f[0]!+x]=0xff294053
  }
  const plan=crownPlan(tree,new Uint8ClampedArray(pixels.buffer),stride)
  const sky=climate(42)
  sky.wind={x:.78,y:.18,speed:.8,gust:.9}
  function pose(t:number,opacity=1,o=tree){
    const out=new Uint32Array(plan.w*plan.h)
    sky.t=t
    plan.draw(out,o,sky,opacity)
    return out
  }
  return {pose,sky,tree,w:plan.w,pad:plan.ax-ax,root:(plan.ay-1)*plan.w+plan.ax}
}

it('anchors all species from seedling to old growth and restores exact still colours',()=>{
  for(const name of [...SPECIES,'sabal'] as const)for(const stage of [0,7]){
    const {pose,root,sky,w,pad}=fixture(name,stage)
    const wind=pose(1)
    sky.settings.strength=0
    const rest=pose(2)
    expect(rest[pad*w+pad]).toBe(0xff79c084)
    expect(wind[root]).toBe(0xff294053)
    expect(wind.some((p,i)=>rest[i]!==p)).toBe(true)
    expect(pose(7).every((p,i)=>rest[i]===p)).toBe(true)
  }
})

it('moves neighbouring sprays independently with small continuous changes',()=>{
  const {pose,w}=fixture()
  const a=pose(4),b=pose(4.025)
  const changes=new Set<number>()
  for(let x=4;x<w-4;x+=2){
    const i=16*w+x
    const red=(p:number)=>(p&255)*(p>>>24)/255
    changes.add(Math.round(red(b[i]!)-red(a[i]!)))
  }
  expect(changes.size).toBeGreaterThan(4)
  expect(Math.max(...[...changes].map(Math.abs))).toBeLessThan(32)
})

it('returns to the exact current pose after culling with independent instance phases',()=>{
  const {pose,tree}=fixture('sabal')
  const a=pose(297)
  expect(pose(297,1,{...tree,id:30}).some((p,i)=>p!==a[i])).toBe(true)
  pose(17)
  expect(pose(297).every((p,i)=>a[i]===p)).toBe(true)
})

it('applies one opacity ramp to the moving crown while keeping the foot solid',()=>{
  const {pose,w,root}=fixture('magnolia')
  const full=pose(17),faded=pose(17,.4)
  expect(faded[root]).toBe(full[root])
  expect(faded.every((p,i)=>(p&0xffffff)===(full[i]!&0xffffff))).toBe(true)
  expect(faded[w*12+12]!>>>24).toBe(102)
  expect(faded[root-w*12]!>>>24).toBeGreaterThan(102)
})

it('attenuates the wind with the existing reduced motion preference',()=>{
  const {sky,pose}=fixture('longleaf')
  const normal=pose(4)
  sky.settings.reduce=true
  const quiet=pose(4)
  sky.settings.strength=0
  const base=pose(4)
  // Ignore invisible RGB in clear pixels and account for partial coverage.
  const red=(c:number)=>(c&255)*(c>>>24)/255
  const energy=(p:Uint32Array)=>p.reduce((v,c,i)=>v+Math.abs(red(c)-red(base[i]!)),0)
  expect(energy(quiet)).toBeLessThan(.4*energy(normal))
})
