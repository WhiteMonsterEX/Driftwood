import { expect, test, type Page } from '@playwright/test'

const production='http://127.0.0.1:4173/Driftwood/'
const canvas=(p:Page)=>p.locator('canvas[data-player]')
async function state(p:Page){
  return canvas(p).evaluate((c:HTMLCanvasElement)=>{
    const [x=0,y=0,depth=0,speed=0]=c.dataset.player!.split(',').map(Number)
    const [ox=0,oy=0]=c.dataset.origin!.split(',').map(Number)
    return {x,y,depth,speed,ox,oy,w:c.width,h:c.height}
  })
}
async function idle(p:Page){
  await expect.poll(async()=>(await state(p)).speed).toBe(0)
  await expect(canvas(p)).toHaveAttribute('data-frame','0')
}
async function place(page:Page,x:number,y:number){
  await page.evaluate(detail=>window.dispatchEvent(new CustomEvent('playtest',{detail})),{x,y})
  await expect.poll(async()=>(await state(page)).x).toBe(x)
}

test('begins on shore, follows at every zoom and remembers zoom, position and grid',async({page})=>{
  await page.goto(production)
  await expect(canvas(page)).toHaveAttribute('data-grid','0')
  await expect(page.locator('[data-zoom="2"]')).toHaveAttribute('aria-pressed','true')
  const start=await state(page)
  expect(start.depth).toBe(0)
  await page.keyboard.down('a')
  await expect.poll(async()=>(await state(page)).speed).toBe(85)
  await page.keyboard.down('Shift')
  await expect.poll(async()=>(await state(page)).speed).toBe(146)
  await page.click('[data-zoom="3"]')
  await page.keyboard.up('a')
  await page.keyboard.up('Shift')
  await idle(page)
  const end=await state(page)
  expect(end.x).toBeLessThan(start.x)
  await expect(canvas(page)).toHaveAttribute('data-facing','west')
  for(const z of [1,2,4,3]){
    await page.click('[data-zoom="'+z+'"]')
    await expect.poll(async()=>{
      const {x,y,w,h,ox,oy}=await state(page)
      return Math.max(Math.abs(Math.round(x)*z+ox-w/2),Math.abs(Math.round(y)*z+oy-h/2))
    }).toBeLessThanOrEqual(.5)
    expect((await state(page)).x).toBe(end.x)
  }
  await page.click('#menu')
  await page.locator('#opacity').fill('21')
  await expect(canvas(page)).toHaveAttribute('data-grid','21')
  await page.reload()
  await expect(page.locator('[data-zoom="3"]')).toHaveAttribute('aria-pressed','true')
  expect((await state(page)).x).toBe(end.x)
  await expect(canvas(page)).toHaveAttribute('data-grid','21')
  await page.click('#menu')
  await page.click('#panel a')
  await expect(page.locator('#open-guide')).toBeVisible()
})

test('eight headings animate, stop and clear held keys on focus loss',async({page})=>{
  await page.goto(production)
  await canvas(page).waitFor()
  for(const [a,b] of [['ArrowLeft',''],['ArrowRight',''],['ArrowDown',''],['ArrowUp',''],
    ['a','w'],['d','s'],['a','s'],['d','w']] as const){
    const before=await state(page)
    await page.keyboard.down(a)
    if(b)await page.keyboard.down(b)
    await expect.poll(async()=>{
      const {x,y}=await state(page)
      if(b)return Math.sign(x-before.x)===(a==='a'?-1:1)&&Math.sign(y-before.y)===(b==='w'?-1:1)
      return x!==before.x||y!==before.y
    }).toBe(true)
    await page.keyboard.up(a)
    if(b)await page.keyboard.up(b)
    await idle(page)
  }
  await page.keyboard.down('a')
  await expect.poll(async()=>(await state(page)).speed).toBeGreaterThan(0)
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
  await idle(page)
  await page.keyboard.up('a')
  expect(await page.evaluate(()=>scrollY)).toBe(0)
})

test('actual player occludes a crown, clears the canopy, climbs stairs and stops in water',async({page})=>{
  await page.goto('./?playtest')
  await canvas(page).waitFor()
  await place(page,1824,1196)
  await expect(canvas(page)).toHaveAttribute('data-blocked',/\b0\b/)
  // Climb beside the automatic doorway to test the solid wall at the top.
  await place(page,1855,1974)
  await expect(canvas(page)).toHaveAttribute('data-fading','0')
  await page.keyboard.down('w')
  await expect.poll(async()=>(await state(page)).y).toBeLessThan(1919)
  await idle(page)
  await page.keyboard.up('w')
  expect((await state(page)).y).toBeGreaterThanOrEqual(1917)
  await place(page,5424,336)
  expect((await state(page)).depth).toBeGreaterThan(.8)
  await page.keyboard.down('Shift')
  await page.keyboard.down('d')
  await expect.poll(async()=>(await state(page)).x).toBeGreaterThan(5566)
  await idle(page)
  const end=await state(page)
  expect(end.depth).toBeLessThanOrEqual(1.35)
  expect(end.x).toBeLessThan(5570)
  await page.keyboard.up('d')
  await page.keyboard.up('Shift')
})

test.describe('touch gameplay',()=>{
  test.use({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  test('two fingers run diagonally, cancel, rotate and leave no stuck input',async({page})=>{
    await page.goto(production)
    await canvas(page).waitFor()
    const start=await state(page)
    const cdp=await page.context().newCDPSession(page)
    const point=async(selector:string,id:number,dx=0,dy=0)=>{
      const b=(await page.locator(selector).boundingBox())!
      return {x:b.x+b.width/2+dx,y:b.y+b.height/2+dy,id}
    }
    await expect(page.locator('body')).toHaveCSS('touch-action','manipulation')
    await page.touchscreen.tap(185,310)
    await page.touchscreen.tap(185,310)
    await expect(page.locator('[data-zoom="2"]')).toHaveAttribute('aria-pressed','true')
    expect(await page.evaluate(()=>visualViewport?.scale)).toBe(1)
    const steer=await point('#stick',1,-28,-28),run=await point('#run',2)
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[steer]})
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[steer,run]})
    await expect.poll(async()=>(await state(page)).speed).toBe(146)
    await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]})
    await idle(page)
    const after=await state(page)
    expect(after.x).toBeLessThan(start.x)
    expect(after.y).toBeLessThan(start.y)
    await expect(page.locator('#run')).toHaveAttribute('aria-pressed','false')
    await page.setViewportSize({width:844,height:390})
    await expect(canvas(page)).toHaveAttribute('width','844')
    await page.tap('[data-zoom="4"]')
    await expect(page.locator('[data-zoom="4"]')).toHaveAttribute('aria-pressed','true')
    expect((await state(page)).x).toBe(after.x)
    expect(await page.evaluate(()=>scrollY===0&&document.body.scrollWidth<=innerWidth)).toBe(true)
  })
})
