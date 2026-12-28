import { test,expect,type Page } from '@playwright/test'
import type { Progress } from '../../src/core/progress'

const game='canvas[data-player]'
async function progress(p:Page):Promise<Progress>{
  return p.evaluate(()=>JSON.parse(localStorage['driftwood.walk.42']??'null'))
}
async function place(p:Page,x:number,y:number){
  await p.locator(game).waitFor()
  await p.evaluate(detail=>window.dispatchEvent(new CustomEvent('playtest',{detail})),{x,y})
  await expect(p.locator(game)).toHaveAttribute('data-player',new RegExp('^'+x+'[.]000,'+y+'[.]000,'))
}
async function point(p:Page,x:number,y:number){
  return p.locator(game).evaluate((canvas,{x,y})=>{
    const [ox=0,oy=0]=canvas.dataset.origin!.split(',').map(Number)
    return {x:ox+x*2,y:oy+y*2}
  },{x,y})
}
async function hold(p:Page,x:number,y:number,key:string,until='gone'){
  const at=await point(p,x,y)
  await p.mouse.move(at.x,at.y)
  await p.mouse.down()
  try{
    await expect.poll(async()=>(await progress(p)).changes[key],{timeout:10000}).toBe(until)
  }finally{await p.mouse.up()}
  await expect.poll(async()=>(await progress(p)).drops.length).toBe(0)
}

test('empty shore to restored steps, felling, clearing and reloading',async({page:p})=>{
  test.setTimeout(75000)
  await p.goto('./?playtest')
  await expect(p.locator('#hotbar i')).toHaveCount(0)
  await place(p,1757,2001)
  await p.keyboard.press('e')
  await expect(p.locator('#hotbar i')).toHaveCount(1)
  await p.locator(game).click({position:await point(p,1774,1969)})
  await expect.poll(async()=>(await progress(p)).pack[1]?.n).toBe(6)
  for(const [x,y] of [[1690,2030],[1936,2074],[2088,1942]] as const){
    await place(p,x,y)
    await p.keyboard.press('e')
  }
  await expect(p.locator('#hotbar i')).toHaveCount(5)
  await place(p,1872,1992)
  await p.keyboard.press('r')
  await expect(p.locator('#repair')).toBeEnabled()
  await p.click('#repair')
  await expect.poll(async()=>(await progress(p)).parts.steps).toBe(1)
  expect((await progress(p)).pack[1]?.n).toBe(6)
  await expect(p.locator(game)).toHaveAttribute('data-working','false')
  await p.click('#repair')
  await expect.poll(async()=>(await progress(p)).parts.steps).toBe(2)
  expect((await progress(p)).pack[1]?.n).toBe(3)
  await p.keyboard.press('1')
  await expect(p.locator('#hotbar [data-slot="0"]')).toHaveAttribute('aria-pressed','true')
  await expect(p.locator(game)).toHaveAttribute('data-working','false')
  await place(p,1824,1273)
  await hold(p,1824,1240,'w0','stump')
  await hold(p,1824,1240,'w0')
  await p.keyboard.press('3')
  await place(p,2396,2512)
  await hold(p,2396,2478,'w2229')
  await p.keyboard.press('4')
  await place(p,2027,2087)
  await hold(p,2037,2051,'dead')
  await p.keyboard.press('5')
  await place(p,2056,1921)
  await hold(p,2056,1890,'chair')
  const saved=await progress(p)
  expect(saved.pack.map(s=>s?.id)).toEqual(expect.arrayContaining(['stone','wood','fiber','salvage']))
  await p.reload()
  await p.locator(game).waitFor()
  const restored=await progress(p)
  const gap=restored.clock.hours-saved.clock.hours
  expect(gap).toBeGreaterThanOrEqual(0)
  expect(gap).toBeLessThan(.1)
  expect(restored.clock.awake-saved.clock.awake).toBeCloseTo(gap,7)
  expect(restored).toEqual({...saved,clock:{...saved.clock,hours:restored.clock.hours,awake:restored.clock.awake}})
  await place(p,1824,1248)
  await place(p,2056,1896)
  await place(p,1872,1992)
  await p.keyboard.press('r')
  await expect(p.locator('#repair')).toContainText('Fit new treads')
})
test('touch collection, stack management, canceled reset and a fresh start',async({browser})=>{
  const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844}})
  await p.goto('http://127.0.0.1:5173/Driftwood/?playtest')
  await place(p,1757,2001)
  await p.tap('#use')
  await expect(p.locator('#hotbar i')).toHaveCount(1)
  // Release after the last pickup has moved Inspect underneath the finger.
  const touch=await p.context().newCDPSession(p)
  const box=(await p.locator('#use').boundingBox())!
  await touch.send('Input.dispatchTouchEvent',{type:'touchStart',
    touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2,id:1}]})
  await expect(p.locator('#use')).toBeHidden()
  await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await expect.poll(async()=>(await progress(p)).pack[1]?.n).toBe(6)
  await expect(p.locator('#sheet')).toBeHidden()
  await p.tap('#bag')
  const slot=(i:number)=>p.tap('#inventory [data-slot="'+i+'"]')
  await slot(1);await p.tap('#split');await slot(10)
  expect((await progress(p)).pack[10]?.n).toBe(3)
  await slot(10);await slot(1)
  expect((await progress(p)).pack[1]?.n).toBe(6)
  await slot(0);await slot(4)
  await p.tap('#close');await p.tap('#hotbar [data-slot="4"]')
  expect((await progress(p)).slot).toBe(4)
  await place(p,2088,1942)
  await p.tap('#use')
  await place(p,1872,1992)
  await p.tap('#inspect')
  await p.tap('#repair')
  await expect.poll(async()=>(await progress(p)).parts.steps).toBe(1)
  await expect(p.locator(game)).toHaveAttribute('data-working','false')
  await p.tap('#menu')
  p.once('dialog',d=>d.dismiss())
  await p.tap('#reset')
  expect((await progress(p)).pack[4]?.id).toBe('axe')
  p.once('dialog',d=>d.accept())
  await p.tap('#reset')
  await expect(p.locator('#hotbar i')).toHaveCount(0)
  await expect(p.locator(game)).toHaveAttribute('data-player',/^5156/)
  await p.close()
})
