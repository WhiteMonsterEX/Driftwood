import { expect,it } from 'vitest'
import { fresh,read } from '../../src/core/progress'
import { nature } from '../../src/data/living'
import { originals } from '../../src/data/interior'
import { label,sleep,tickWorld } from '../../src/world/clock'
import { plot } from '../../src/world/farm'
import { expandedField } from '../../src/world/coast'
import { Terrain } from '../../src/world/terrain'
import { depthAt } from '../../src/world/traversal'
import { player } from '../../src/entities/player'
import { climate,lightAt,windAt,region,activity } from '../../src/effects/weather'
import { Wake,bendSprite } from '../../src/effects/grass'
import { bladeHeight,grassSite } from '../../src/effects/meadow'
import { dampEdge,firefly,signalSite } from '../../src/effects/life'
import { sources } from '../../src/effects/light'
import { hotspot,Prints } from '../../src/effects/water'

const point={x:1470,y:1498}
it('keeps every v3 field including partial growth, moisture, storage and repair state through repeated migration',()=>{
  const d=fresh(42,point)
  d.parts.steps=3;d.pack[0]={id:'hoe',n:1}
  d.inside.edits['shed-stock']={...originals['shed-stock']!,rank:3}
  d.inside.stores['shed-stock']=[{id:'wood',n:11},...Array(11).fill(null)]
  d.farm.next=2
  d.farm.tiles['64,64']={...plot(0),wet:31.26,plant:{id:'carrot',serial:1,progress:.69,dry:0,dead:false,repeat:false}}
  const upgraded=read(JSON.stringify({...d,version:3,clock:undefined}),42)
  const expected={...d,restoration:{found:['exterior/steps'],finishes:{}}}
  expect(upgraded).toEqual(expected)
  expect(read(JSON.stringify(upgraded),42)).toEqual(expected)
  for(const hours of [null,-1,'10'])expect(read(JSON.stringify({...d,clock:{...d.clock,hours}}),42)).toBeNull()
})
it('rolls over with no forced bedtime or offline progress',()=>{
  const d=fresh(42,point)
  d.clock.hours=6
  tickWorld(d,900)
  expect(label(d.clock.hours)).toBe('Day 2 · 12:00 am')
  tickWorld(d,1200)
  expect(d.clock.awake).toBe(42)
  expect(read(JSON.stringify(d),42)).toEqual(d)
  expect(d.position).toEqual(point)
})
it('advances distant crops once for bed rest and active minutes on either side of midnight',()=>{
  const d=fresh(42,point)
  d.scene='shed';d.position={x:160,y:226};d.clock.hours=20
  const tile=plot(0);tile.wet=60;d.farm.tiles['64,64']=tile
  tile.plant={id:'lettuce',serial:1,progress:0,dry:0,dead:false,repeat:false}
  d.farm.next=2
  tickWorld(d,100);sleep(d);tickWorld(d,100)
  expect(tile.wet).toBe(30)
  expect(tile.plant.progress).toBeCloseTo(.5)
  expect(d.clock).toEqual({hours:32,awake:2,slept:8})
  expect(read(JSON.stringify(d),42)).toEqual(d)
})
it('only fully restored switched-on sources power the corresponding exterior',()=>{
  const d=fresh(42,point),id='cottage-lamp'
  const lamp={...originals[id]!,on:true,rank:2}
  d.inside.edits[id]=lamp
  expect(sources(d,'cottage')).toEqual([])
  lamp.rank=3;expect(sources(d,'cottage')).toEqual([lamp])
  expect(sources(d,'shed')).toEqual([])
  lamp.on=false;expect(sources(d,'cottage')).toEqual([])
})
it('wraps moonlight, reverses shadows and varies bounded wind continuously across gusts',()=>{
  expect(lightAt(24)).toEqual(lightAt(0))
  expect(lightAt(7).east*lightAt(18).east).toBeLessThan(0)
  expect(lightAt(12).length).toBeLessThan(lightAt(7).length)
  const t=nature.wind.period
  expect(windAt(t,42).x).toBeCloseTo(windAt(t-.00001,42).x,4)
  expect(windAt(11,42)).not.toEqual(windAt(11,7))
})
it('retains crown, shadow and motion margins on every viewport edge',()=>{
  const v={x:200,y:200,w:330,h:131},a=region(v,0),b=region(v,146)
  expect(a[0]).toBeLessThan(100);expect(a[1]).toBeLessThan(100)
  expect(a[2]).toBeGreaterThan(630);expect(a[3]).toBeGreaterThan(510)
  expect(b[0]).toBeLessThan(a[0]);expect(b[3]).toBeGreaterThan(a[3])
})
it('roots contact locally, responds more to running and recovers completely',()=>{
  const sample=(speed:number)=>{
    const p=player(point),w=new Wake()
    w.follow(p,0);p.speed=speed;p.x+=6;w.follow(p,.1)
    expect(w.bend(p.x+25,p.y,.15).fold).toBe(0)
    expect(w.bend(p.x,p.y,1.3).fold).toBe(0)
    return w.bend(p.x,p.y,.12).push
  }
  expect(sample(146)).toBeGreaterThan(sample(85))
})
it('anchors independent flashes to damp edges and retains phases across culling',()=>{
  expect(dampEdge(5170,1840,42)).toBe(false)
  expect(dampEdge(1872,1990,42)).toBe(false)
  expect(activity(12,nature.life.flash)).toBe(0)
  const flashes=(id:number)=>Array.from({length:450},(_,i)=>firefly(i/10,id,42))
  expect(flashes(15)).toEqual(flashes(15))
  expect(flashes(15)).not.toEqual(flashes(16))
  expect(flashes(15).filter(Boolean).length).toBeLessThan(65)
})
it('rejects dry hotspots and keeps repeatable fish paths below the surface',()=>{
  expect(hotspot(12,5,42)).toBeUndefined()
  const site=hotspot(45,15,42)!
  expect(site).toEqual(hotspot(45,15,42))
  for(let x=-32;x<=32;x+=2)for(let y=-16;y<=16;y+=2)expect(depthAt(site.x+x,site.y+y,42)).toBeGreaterThan(0)
})
it('bounds and retires the foot trail',()=>{
  const p=player({x:5120,y:1846}),s=climate(42),track=new Prints(),field=expandedField()
  for(let i=0;i<80;i++){p.speed=146;p.distance=i%2*16;track.track(p,s,field)}
  expect(track.marks.length).toBe(nature.steps.limit)
  s.t=11;track.draw({} as CanvasRenderingContext2D,s,11)
  expect(track.marks).toHaveLength(0)
})
it('moves the wind boundary between adjacent poses without moving the root or scaling rows',()=>{
  function draw(lean:number){
    const offsets:number[]=[]
    const ctx={drawImage(...args:number[]){
      const [,u,v,w,h,x,y,dw,dh]=args as [number,number,number,number,number,number,number,number,number]
      expect([u,v,w,h]).toEqual([0,y,dw,dh])
      offsets.push(...Array(h).fill(x))
    }} as unknown as CanvasRenderingContext2D
    bendSprite(ctx,{} as CanvasImageSource,0,0,32,96,0,0,lean)
    expect(offsets).toHaveLength(96)
    expect(offsets[95]).toBe(0)
    return offsets
  }
  expect(draw(.8)).not.toEqual(draw(1.2))
  expect(draw(-2.2)[0]).toBe(-2)
  expect(draw(0).every(x=>x===0)).toBe(true)
})
it('keeps the shortest grass low and slowly matures untouched patches over 180 days',()=>{
  const h=(patch:number,d:number)=>bladeHeight(patch,8+d*24)
  expect(h(.4,180)).toBe(5)
  expect(h(.73,1)).toBe(h(.73,0))
  expect(h(.73,90)).toBeGreaterThan(h(.73,1))
  expect(h(.73,180)).toBeGreaterThan(h(.73,90))
  expect(h(.73,180)).toBe(h(.73,300))
  expect(h(1,300)).toBe(20)
})
it('keeps blades off homestead access, bare soil and coastal terrain',()=>{
  const f=expandedField()
  expect(grassSite(1446,1902,f)).toBe(true)
  expect(grassSite(1872,1990,f)).toBe(false)
  expect(grassSite(5170,1840,f)).toBe(false)
  expect(grassSite(2032,2064,f)).toBe(false)
  for(const kind of [1,2,3] as const)expect(grassSite(45,45,new Terrain(3,()=>kind))).toBe(false)
})
it('allows evening signals under cover and leaves the shore and midnight quiet',()=>{
  expect(signalSite(618,1338,42)).toBe(true)
  expect(signalSite(1872,1990,42)).toBe(false)
  expect(signalSite(5298,1848,42)).toBe(false)
  expect(activity(23,nature.life.flash)).toBeGreaterThan(0)
  expect(activity(0,nature.life.flash)).toBe(0)
})
