import { test,expect } from '@playwright/test'
import { fresh,type Progress } from '../../src/core/progress'
import { give,count } from '../../src/entities/inventory'
import { anchor } from '../../src/world/homestead'
import { worksite } from '../../src/world/restore'

for(const mobile of [false,true])test('direct restoration and read-only planner · '+(mobile?'touch':'desktop'),async({browser})=>{
  test.setTimeout(90000)
  const p=await browser.newPage(mobile?{isMobile:true,hasTouch:true,viewport:{width:390,height:844}}:{viewport:{width:1280,height:800}})
  const canvas=p.locator('canvas[data-player]')
  const d=fresh(42,worksite('steps'))
  give(d.pack,'hammer',1);give(d.pack,'wood',12)
  await p.addInitScript(({raw})=>{if(!localStorage['driftwood.walk.42'])localStorage['driftwood.walk.42']=raw},{raw:JSON.stringify(d)})
  const data=():Promise<Progress>=>p.evaluate(()=>JSON.parse(localStorage['driftwood.walk.42']))
  const click=(s:string)=>mobile?p.tap(s):p.click(s)
  await p.goto('./?playtest')
  await canvas.waitFor()
  await click('#inspect')
  await expect(p.locator('#repair')).toBeVisible()
  for(let rank=1;rank<=3;rank++){
    await click('#repair')
    await expect.poll(async()=>(await data()).parts.steps).toBe(rank)
    await expect(canvas).toHaveAttribute('data-working','false')
    await expect(p.locator('#sheet')).toBeHidden()
  }
  expect(count((await data()).pack,'wood')).toBe(6)
  expect((await data()).parts).toEqual({steps:3})
  if(mobile){await click('#menu');await click('#notes')}else await p.keyboard.press('j')
  await click('.folio nav button:nth-child(5)')
  await expect(p.locator('.spread')).toContainText('3 / 3 stages complete')
  await expect(p.locator('.spread')).toContainText('Fit new treads')
  await expect(p.locator('.spread button')).toHaveCount(0)
  await click('#close')
  for(const z of [1,2,3,4]){
    await click('[data-zoom="'+z+'"]')
    await expect(p.locator('[data-zoom="'+z+'"]')).toHaveAttribute('aria-pressed','true')
    if(process.env.ROOM_REVIEW)await p.screenshot({path:'../home14-'+(mobile?'touch':'desktop')+'-'+z+'.png'})
  }
  await p.reload();await canvas.waitFor()
  expect((await data()).parts.steps).toBe(3)
  await p.evaluate(detail=>dispatchEvent(new CustomEvent('playtest',{detail})),{x:anchor.x,y:1941})
  await expect(canvas).toHaveAttribute('data-player',/^1872[.]000,1941[.]000,/)
  await click('#door')
  await expect(canvas).toHaveAttribute('data-room','cottage')
  await p.waitForTimeout(600)
  // Click a piece of the entry floor clear of the furnishing footprints.
  await click('[data-zoom="2"]')
  const loc=await canvas.evaluate(c=>{
    const [ox=0,oy=0]=c.dataset.origin!.split(',').map(Number)
    return {x:ox+210*2,y:oy+350*2}
  })
  if(mobile)await canvas.tap({position:loc})
  else await canvas.click({position:loc})
  await expect.poll(async()=>(await data()).inside.repairs['cottage.entry']).toBe(1)
  await expect(canvas).toHaveAttribute('data-working','false')
  await click('#roomRepair')
  await expect.poll(async()=>(await data()).inside.repairs['cottage.entry']).toBe(2)
  await expect(p.locator('#sheet')).toBeHidden()
  if(process.env.ROOM_REVIEW)await p.screenshot({path:'../interior14-'+(mobile?'touch':'desktop')+'.png'})
  await p.close()
})
