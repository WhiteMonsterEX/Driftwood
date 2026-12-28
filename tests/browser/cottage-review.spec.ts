import { test,expect } from '@playwright/test'
import { fresh } from '../../src/core/progress'
import { order,anchor } from '../../src/world/homestead'
import { originals,rooms } from '../../src/data/interior'
import { give,count } from '../../src/entities/inventory'
import { worksite } from '../../src/world/restore'

for(const mobile of [false,true])test('cottage direct journey and registered visual states · '+(mobile?'touch':'desktop'),async({browser})=>{
  test.setTimeout(110000)
  const p=await browser.newPage({isMobile:mobile,hasTouch:mobile,viewport:mobile?{width:390,height:844}:{width:1365,height:900}})
  const canvas=p.locator('canvas[data-player]'),click=(s:string)=>mobile?p.tap(s):p.click(s)
  const key='driftwood.walk.42'
  const d=fresh(42,worksite('steps'))
  d.clock.hours=12
  give(d.pack,'hammer',1);give(d.pack,'wood',15)
  await p.addInitScript(({key,raw})=>{if(!localStorage[key])localStorage[key]=raw},{key,raw:JSON.stringify(d)})
  await p.goto('./?playtest');await canvas.waitFor()
  const data=()=>p.evaluate(key=>JSON.parse(localStorage[key]),key) as Promise<typeof d>
  const take=async(name:string)=>{
    if(process.env.COTTAGE_REVIEW){await p.waitForTimeout(100);await p.screenshot({path:'../private-cottage/'+(mobile?'touch-':'desktop-')+name+'.png'})}
  }
  for(const zoom of [1,2,3,4]){await click('[data-zoom="'+zoom+'"]');await take('exterior-abandoned-'+zoom)}
  await click('[data-zoom="2"]')
  await click('#inspect')
  for(let rank=1;rank<=3;rank++){
    await click('#repair')
    await expect.poll(async()=>(await data()).parts.steps).toBe(rank)
    await expect(canvas).toHaveAttribute('data-working','false')
  }
  expect(count((await data()).pack,'wood')).toBe(9)
  expect((await data()).parts).toEqual({steps:3})
  await expect(p.locator('#sheet')).toBeHidden()
  await take('exterior-steps-repaired')
  // Compare complete registered states without changing production saves.
  for(const rank of [1,3]){
    const sample=await data()
    sample.parts=Object.fromEntries(order.map(id=>[id,rank]))
    sample.position={x:anchor.x,y:anchor.y+50};sample.clock.hours=12
    await p.evaluate(({key,raw})=>localStorage[key]=raw,{key,raw:JSON.stringify(sample)})
    await p.reload();await canvas.waitFor()
    for(const zoom of [1,2,3,4]){await click('[data-zoom="'+zoom+'"]');await take('exterior-rank'+rank+'-'+zoom)}
  }
  for(const rank of [0,1,3]){
    const sample=await data();sample.scene='cottage';sample.position=rooms.cottage.arrival;sample.clock.hours=12
    sample.parts=Object.fromEntries(order.map(id=>[id,rank]))
    sample.inside.repairs=Object.fromEntries(rooms.cottage.surfaces.filter(s=>!s.shared).map(s=>['cottage.'+s.key,rank]))
    sample.inside.edits=Object.fromEntries(Object.values(originals).filter(q=>q.room==='cottage').map(q=>[q.uid,{...q,rank,on:rank===3&&['hearth','lamp'].includes(q.id)}]))
    sample.inside.cleared=rank===3?rooms.cottage.debris.map(o=>'cottage.'+o.key):[]
    await p.evaluate(({key,raw})=>localStorage[key]=raw,{key,raw:JSON.stringify(sample)})
    await p.reload();await expect(canvas).toHaveAttribute('data-room','cottage')
    for(const zoom of [1,2,3,4]){await click('[data-zoom="'+zoom+'"]');await take('interior-rank'+rank+'-'+zoom)}
  }
  await p.close()
})
