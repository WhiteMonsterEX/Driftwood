import { expect,test } from '@playwright/test'
import { originals } from '../../src/data/interior'
import { fresh,type Progress } from '../../src/core/progress'
import { plot } from '../../src/world/farm'
const db='driftwood.walk.42'
test('upgrade once, sleep voluntarily and resume at the saved time with the garden offscreen',async({page:p})=>{
  const d=fresh(42,{x:370,y:117})
  d.scene='cottage'
  d.inside.edits['cottage-bed']={...originals['cottage-bed']!,rank:3}
  d.farm.tiles['64,64']={...plot(0),wet:60}
  const raw=JSON.stringify({...d,clock:undefined,version:3})
  await p.addInitScript(({db,raw})=>{localStorage[db]??=raw},{db,raw})
  const save=():Promise<Progress>=>p.evaluate(db=>{
    dispatchEvent(new Event('pagehide'))
    return JSON.parse(localStorage[db])
  },db)
  await p.goto('./?playtest')
  await p.locator('canvas[data-station]').waitFor()
  await p.click('#house')
  await p.click('[data-room="cottage-bed"]')
  const before=await save()
  expect(before.version).toBe(4)
  await p.waitForTimeout(500)
  expect(await save()).toEqual(before)
  await p.click('[data-room="sleep"]')
  const after=await save()
  expect(after.clock.slept).toBe(8)
  expect(after.clock.hours-before.clock.hours).toBeCloseTo(8,1)
  expect(after.farm.tiles['64,64']!.wet).toBeCloseTo(60-after.farm.time,5)
  expect(after.farm.time-before.farm.time).toBeCloseTo(20,0)
  await p.reload()
  await expect(p.locator('#clock')).toContainText('pm')
  expect((await save()).clock.slept).toBe(8)
  expect(await p.evaluate(db=>localStorage[db+'.pre-clock'],db)).toBe(raw)
})
test('weather controls stay local to the development scene and never write the live walk',async({page:p})=>{
  await p.goto('./?nature')
  await p.locator('canvas[data-station]').waitFor()
  await p.evaluate(()=>dispatchEvent(new CustomEvent('climate',{detail:{hour:21,pause:true}})))
  await expect(p.locator('#clock')).toContainText('9:00 pm')
  await p.evaluate(()=>dispatchEvent(new Event('pagehide')))
  expect(await p.evaluate(db=>!!sessionStorage[db]&&!localStorage[db],db)).toBe(true)
})
test('public build excludes overrides and remembers reduced motion and brightness on touch',async({browser})=>{
  const p=await browser.newPage({viewport:{width:375,height:812},isMobile:true,hasTouch:true})
  await p.goto('http://127.0.0.1:4173/Driftwood/?nature&playtest')
  await p.locator('canvas[data-player]').waitFor()
  await p.evaluate(()=>dispatchEvent(new CustomEvent('climate',{detail:{hour:21}})))
  await expect(p.locator('canvas[data-station]')).toHaveCount(0)
  await expect(p.getByText('Weather station')).toHaveCount(0)
  await expect(p.locator('#clock')).toContainText('am')
  await p.tap('#menu');await p.tap('#panel summary')
  await p.locator('#nature-reduce').check()
  await p.locator('#nature-brightness').fill('81')
  await p.reload()
  await p.tap('#menu');await p.tap('#panel summary')
  await expect(p.locator('#nature-reduce')).toBeChecked()
  await expect(p.locator('#nature-brightness')).toHaveValue('81')
  await p.close()
})

test('live tree tuning persists independently and resets',async({page:p})=>{
  await p.goto('http://127.0.0.1:5173/Driftwood/')
  const open=async()=>{
    await p.locator("canvas[data-player]").waitFor()
    await p.click('#menu')
    await p.click('#panel summary')
    await p.getByText('Tune tree wind').click()
    await expect(p.locator('#panel')).toBeHidden()
  }
  await open()
  await p.locator('#tree-foliage').fill('4.5')
  await p.locator('#tree-branch').fill('3.64')
  await p.reload()
  await open()
  await expect(p.locator('#tree-foliage')).toHaveValue('4.5')
  await expect(p.locator('#tree-branch')).toHaveValue('3.64')
  await p.getByText('Reset tree wind').click()
  await expect(p.locator('#tree-foliage')).toHaveValue('2.25')
  await expect(p.locator('#tree-branch')).toHaveValue('1.82')
  await p.click('#tree-wind button:first-of-type')
  await expect(p.locator('#tree-wind')).toBeHidden()
})
