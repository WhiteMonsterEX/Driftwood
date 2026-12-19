import { expect, test, type Page } from '@playwright/test'
import { generate, worldField } from '../../src/world/woodland'

const production = 'http://127.0.0.1:4173/Driftwood/'

async function openField(page: Page) {
  await page.goto(production+'?guide')
  await expect(page.locator('body')).toHaveAttribute('data-scene', 'grass')
  await expect(page.locator('canvas')).toHaveCSS('image-rendering', 'pixelated')
  await expect(page.locator('#opacity')).toHaveValue('7')
  await expect(page.locator('#percent')).toHaveText('7%')
}

async function frame(page: Page) {
  return page.locator('canvas').evaluate(async (canvas: HTMLCanvasElement) => {
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
    const data=canvas.getContext('2d')!.getImageData(0,0,canvas.width,canvas.height).data
    return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data.buffer))).join(',')
  })
}

async function verifyPixels(page: Page, zoom: number) {
  const ok = await page.locator('canvas').evaluate(async (c: HTMLCanvasElement, scale) => {
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
    const ctx = c.getContext('2d')!
    const [ox = 0, oy = 0] = c.dataset.origin!.split(',').map(Number)
    const left = ox + Math.ceil((-ox + c.width/2) / scale - 30) * scale
    const top = oy + Math.ceil((-oy + c.height/2) / scale - 30) * scale
    const w = 60 * scale
    const data = new Uint32Array(ctx.getImageData(left,top,w,w).data.buffer)
    if (new Set(data).size < 50) return false
    for (let i = 0; i < data.length; i++) {
      const x = i % w
      const y = Math.floor(i/w)
      if (data[i] !== data[i - x%scale - y%scale*w]) return false
    }
    return true
  }, zoom)
  expect(ok).toBe(true)
}

test('all zoom levels preserve native blocks and keyboard pans within bounds', async ({page}) => {
  await openField(page)
  for (const z of [1, 2, 3, 4]) {
    await page.click(`[data-zoom="${z}"]`)
    await verifyPixels(page, z)
  }
  const canvas = page.locator('canvas')
  const origin = await canvas.getAttribute('data-origin')
  await page.keyboard.press('ArrowRight')
  expect(await canvas.getAttribute('data-origin')).not.toBe(origin)
  await page.keyboard.press('Home')
  expect(await canvas.getAttribute('data-origin')).toBe(origin)
  await page.keyboard.press('-')
  await expect(page.locator('[data-zoom="3"]')).toHaveAttribute('aria-pressed','true')
})

test('grid affects only tile boundaries from 0 to 40 percent', async ({page}) => {
  await openField(page)
  await page.click('#plants')
  await page.click('[data-zoom="1"]')
  const slider = page.locator('#opacity')
  await slider.focus()
  await page.keyboard.press('Home')
  await expect(page.locator('#percent')).toHaveText('0%')
  const check = async () => page.locator('canvas').evaluate(async (c: HTMLCanvasElement) => {
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
    const [x = 0,y = 0] = c.dataset.origin!.split(',').map(Number)
    const ctx = c.getContext('2d')!
    return Array.from(ctx.getImageData(x+1920,y+1293,2,1).data)
  })
  const clear = await check()
  await page.keyboard.press('End')
  await expect(page.locator('#percent')).toHaveText('40%')
  const dark = await check()
  expect(dark[1]!).toBeLessThan(clear[1]!)
  expect(dark.slice(4)).toEqual(clear.slice(4))
})

test('a plant can be replaced, removed and restored without changing the ground', async ({page}) => {
  await openField(page)
  const canvas = page.locator('canvas')
  const plant = generate(42,worldField()).items.find(p => p.layer==='plant' &&
    Math.abs(p.x-1920) < 142 && Math.abs(p.y-1280) < 110)!
  const [ox = 0, oy = 0] = (await canvas.getAttribute('data-origin'))!.split(',').map(Number)
  const position = { x: ox+plant.x*2, y: oy+(plant.y-7)*2 }
  await page.click('#plants')
  const ground = await frame(page)
  await page.click('#plants')
  const before = await frame(page)
  await canvas.click({position})
  await expect(page.locator('dialog')).toBeVisible()
  await expect(page.locator('.picker button')).toHaveCount(10)
  await page.locator('.picker button[aria-pressed=false]').last().click()
  const replaced = await frame(page)
  expect(replaced !== before).toBe(true)
  await canvas.click({position})
  await page.click('#remove')
  expect((await frame(page)) !== replaced).toBe(true)
  await page.click('#plants')
  expect((await frame(page)) === ground).toBe(true)
  await page.click('#plants')
  await page.click('#undo')
  expect((await frame(page)) === replaced).toBe(true)
  await page.click('#undo')
  expect((await frame(page)) === before).toBe(true)
  await expect(page.locator('#undo')).toBeDisabled()
})

test.describe('phone field', () => {
  test.use({ viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true })
  test('touch pans the field, zooms and rotates without scrolling', async ({ page }) => {
    await openField(page)
    const canvas = page.locator('canvas')
    const origin = await canvas.getAttribute('data-origin')
    const cdp = await page.context().newCDPSession(page)
    for (const [type, x] of [['touchStart',240], ['touchMove',150], ['touchEnd',0]] as const) {
      await cdp.send('Input.dispatchTouchEvent', {type, touchPoints: x ? [{x,y:360}] : []})
    }
    await expect(canvas).not.toHaveAttribute('data-origin',origin!)
    await expect(page.locator('dialog')).not.toBeVisible()
    await page.tap('#center')
    await expect(canvas).toHaveAttribute('data-origin',origin!)
    for (const z of [1,2,3,4]) {
      await page.tap(`[data-zoom="${z}"]`)
      await verifyPixels(page,z)
    }
    await page.setViewportSize({ width:844, height:390 })
    await expect(canvas).toHaveAttribute('width','844')
    await verifyPixels(page,4)
    await expect(page.locator('#opacity')).toBeInViewport({ratio:.99})
    expect(await page.evaluate(() => document.body.scrollWidth <= innerWidth)).toBe(true)
  })
})

test('tile painting refreshes adjacent joins, preserves distant ground and undoes exactly', async ({page}) => {
  await openField(page)
  await page.click('#plants')
  await page.click('#terrain')
  const canvas = page.locator('canvas')
  const [ox = 0,oy = 0] = (await canvas.getAttribute('data-origin'))!.split(',').map(Number)
  const x = ox + 60*64, y = oy + 40*64
  const sample = async () => canvas.evaluate(async (el: HTMLCanvasElement, {x,y}) => {
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
    const ctx = el.getContext('2d')!
    const patch = (dx: number, width: number) =>
      Array.from(ctx.getImageData(x+dx,y,width,64).data).join(',')
    return [patch(-16,16),patch(0,64),patch(64,16),patch(140,64)]
  },{x,y})
  const before = await sample()
  const position = {x:x+32,y:y+32}
  for (const k of [3,0,1,2]) {
    await page.click('[data-brush="'+k+'"]')
    const last = await sample()
    await canvas.click({position})
    const next = await sample()
    expect(next[1] !== last[1]).toBe(true)
    expect(next[0] !== last[0] || next[2] !== last[2]).toBe(true)
    expect(next[3] === before[3]).toBe(true)
    await verifyPixels(page,2)
  }
  await page.keyboard.press('Escape')
  await expect(page.locator('#brushes')).toBeHidden()
  for (let i = 0; i < 4; i++) await page.click('#undo')
  await expect(page.locator('#undo')).toBeDisabled()
  expect(JSON.stringify(await sample()) === JSON.stringify(before)).toBe(true)
})

test.describe('touch terrain tools', () => {
  test.use({ viewport: {width: 375, height: 740}, isMobile: true, hasTouch: true })
  test('tap paints one tile and undo restores the original frame', async ({page}) => {
    await openField(page)
    await page.tap('#terrain')
    await page.tap('[data-brush="3"]')
    const original = await frame(page)
    await page.locator('canvas').tap({position:{x:120,y:180}})
    await expect(page.locator('#undo')).toBeEnabled()
    expect(await frame(page) !== original).toBe(true)
    await page.tap('#undo')
    expect(await frame(page) === original).toBe(true)
    await page.tap('#terrain')
    await expect(page.locator('#brushes')).toBeHidden()
  })
})

test('tree inspection, marker fade and restoration, layers and reproducible plots', async ({page})=>{
  await openField(page)
  const c=page.locator('canvas')
  const [ox=0,oy=0]=(await c.getAttribute('data-origin'))!.split(',').map(Number)
  const position={x:ox+57*64,y:oy+39*64-104}
  const before=await frame(page)
  await c.click({position})
  await expect(page.locator('#readout')).toContainText('Southern live oak')
  await page.click('#open-guide')
  await page.click('#marker')
  await c.click({position})
  await expect(c).toHaveAttribute('data-blocked','0')
  await expect(c).toHaveAttribute('data-fading','1')
  await page.waitForTimeout(330)
  expect(await frame(page)!==before).toBe(true)
  await page.click('#stop-marker')
  await expect(c).toHaveAttribute('data-fading','0')
  expect(await frame(page)===before).toBe(true)
  await page.click('#open-guide')
  for (const id of ['terrain','trees','details','plants','density','shadows']) {
    await page.click('#show-'+id)
    expect(await frame(page)!==before).toBe(true)
    await page.click('#show-'+id)
  }
  await page.selectOption('#plot','1')
  await expect(page.locator('#readout')).toHaveText('Oak hammock')
  await page.keyboard.press('Home')
  for (const n of [17,42]) {
    await page.click('#open-guide')
    await page.fill('#seed',String(n))
    await page.click('#options form button')
    await expect(c).toHaveAttribute('data-seed',String(n))
    expect(await frame(page)===before).toBe(n===42)
  }
})

test('ground details are editable independently and restore exactly',async ({page})=>{
  await openField(page)
  const c=page.locator('canvas')
  const [ox=0,oy=0]=(await c.getAttribute('data-origin'))!.split(',').map(Number)
  const detail=generate(42,worldField()).items.find(o=>o.key.startsWith('earth')
    && Math.abs(o.x-1920)<210 && Math.abs(o.y-1280)<120)!
  await page.click('#open-guide')
  await page.click('#show-plants')
  await page.click('#show-trees')
  await page.click('#open-guide')
  const before=await frame(page)
  await c.click({position:{x:ox+detail.x*2,y:oy+detail.y*2}})
  await expect(page.locator('#editor-title')).toContainText('earth')
  await page.click('#remove')
  expect(await frame(page)!==before).toBe(true)
  await page.click('#undo')
  expect(await frame(page)===before).toBe(true)
})

test.describe('touch guide',()=>{
  test.use({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  test('visits regions in portrait and landscape with bounded cache',async({page})=>{
    await openField(page)
    const c=page.locator('canvas')
    await page.tap('[data-zoom="1"]')
    await page.tap('#open-guide')
    await page.selectOption('#plot','3')
    await expect(page.locator('#readout')).toHaveText('Longleaf ridge')
    await page.setViewportSize({width:844,height:390})
    await page.tap('#open-guide')
    await page.tap('#marker')
    await c.tap({position:{x:321,y:149}})
    await page.tap('#stop-marker')
    await page.tap('#open-guide')
    await page.selectOption('#plot','1')
    await expect(page.locator('#readout')).toHaveText('Oak hammock')
    expect(Number(await c.getAttribute('data-chunks'))).toBeLessThanOrEqual(64)
    expect(Number(await c.getAttribute('data-visible'))).toBeLessThan(Number(await c.getAttribute('data-total'))/3)
  })
})

async function visit(page:Page,plot:number) {
  await page.click('#open-guide')
  await page.selectOption('#plot',String(plot))
}
test('shared surf advances, freezes, and reveals independent seabed and shoreline layers',async({page})=>{
  await openField(page)
  await visit(page,14)
  const c=page.locator('canvas')
  await expect(c).toHaveAttribute('data-water','true')
  const first=await frame(page)
  await expect.poll(async()=>await frame(page)!==first).toBe(true)
  await page.click('#open-guide')
  await page.click('#options summary')
  await page.click('#show-paused')
  const still=await frame(page)
  await page.waitForTimeout(180)
  expect(await frame(page)===still).toBe(true)
  for(const layer of ['submerged','tint','bed','ripples','foam','wet']){
    await page.click('#show-'+layer)
    expect(await frame(page)!==still,layer).toBe(true)
    await page.click('#show-'+layer)
    expect(await frame(page)===still).toBe(true)
  }
  await page.click('#show-probe')
  await page.click('#open-guide')
  await c.click({position:{x:640,y:300}})
  await expect(page.locator('#readout')).toContainText('depth')
  await page.click('#open-guide')
  await page.click('#show-probe')
  await page.click('#open-guide')
  await visit(page,12)
  const pool=await frame(page)
  await page.click('#open-guide')
  await page.click('#show-debris')
  expect(await frame(page)!==pool).toBe(true)
})

test('maritime palms use the existing marker fade and restore exactly',async({page})=>{
  await openField(page)
  await page.click('[data-zoom="1"]')
  await visit(page,8)
  const c=page.locator('canvas')
  const [x=0,y=0]=(await c.getAttribute('data-origin'))!.split(',').map(Number)
  const before=await frame(page)
  await page.click('#open-guide')
  await page.click('#marker')
  await c.click({position:{x:x+4412,y:y+1111-96}})
  await expect(c).toHaveAttribute('data-blocked',/7437/)
  await page.click('#stop-marker')
  await expect(c).toHaveAttribute('data-fading','0')
  expect(await frame(page)===before).toBe(true)
})

test.describe('coast phone',()=>{
  test.use({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  test('touch can reach open water, pause and use every zoom',async({page})=>{
    await openField(page)
    await page.tap('#open-guide')
    await page.selectOption('#plot','15')
    await page.tap('#open-guide')
    await page.tap('#options summary')
    await page.tap('#show-paused')
    await page.tap('#open-guide')
    for(const z of [1,2,3,4]){
      await page.tap('[data-zoom="'+z+'"]')
      await verifyPixels(page,z)
    }
    await page.tap('#center')
    await expect(page.locator('canvas')).toHaveAttribute('data-water','false')
  })
})

test('cottage lab isolates components, resets the view and restores preferred grid opacity',async({page})=>{
  await page.goto(production+'?home')
  await expect(page.locator('body')).toHaveAttribute('data-scene','grass')
  const c=page.locator('canvas')
  const start=await frame(page)
  await page.click('#open-guide')
  await page.click('#home-lab')
  await page.selectOption('#home-part',{label:'Left window'})
  await page.selectOption('#home-state','3')
  expect(await frame(page)===start).toBe(false)
  await page.selectOption('#home-part',{label:'Right window'})
  await expect(page.locator('#home-state')).toHaveValue('0')
  await page.click('#home-green')
  const clear=await frame(page)
  await page.click('#home-green')
  expect(await frame(page)===clear).toBe(false)
  await page.click('#home-reset')
  expect(await frame(page)===start).toBe(true)
  await page.click('#home-plan')
  await expect(c).toHaveAttribute('data-grid','23')
  await page.click('#home-view')
  const [x=0,y=0]=(await c.getAttribute('data-origin'))!.split(',').map(Number)
  await c.click({position:{x:x+58*64+4,y:y+61*64+5}})
  await expect(page.locator('#readout')).toContainText('Reserved access')
  await c.click({position:{x:x+62*64+4,y:y+60*64+5}})
  await expect(page.locator('#readout')).toContainText('Clear')
  await page.click('#open-guide')
  await page.click('#home-plan')
  await expect(c).toHaveAttribute('data-grid','7')
  expect(await frame(page)===start).toBe(true)
  for(const z of [1,2,3,4]){
    await page.click('[data-zoom="'+z+'"]')
    await verifyPixels(page,z)
  }
})

test('mixed materials, connection samples and soil stay out of canonical discovery',async({page})=>{
  await page.goto(production+'?home&study')
  await expect(page.locator('#home-stage')).toBeVisible()
  const start=await frame(page)
  await page.selectOption('#home-stage','2')
  const clean=await frame(page)
  await page.selectOption('#home-finish','2')
  expect(await frame(page)===clean).toBe(false)
  await page.selectOption('#home-part',{label:'Right siding'})
  await page.selectOption('#home-finish','2')
  await page.click('#home-solo')
  const isolated=await frame(page)
  await page.click('#home-solo')
  expect(await frame(page)===isolated).toBe(false)
  await page.click('#home-wing')
  await page.click('[data-zoom="1"]')
  for(const [control,n] of [['fence','5'],['path','2'],['soil','0'],['gate','3']] as const){
    const before=await frame(page)
    await page.selectOption('#home-'+control,n)
    expect(await frame(page)===before).toBe(false)
  }
  await page.selectOption('#home-sample',{label:'kiln'})
  await expect(page.locator('#study')).toContainText('Firing')
  await page.reload()
  await expect(page.locator('#home-stage')).toHaveValue('0')
  expect(await frame(page)===start).toBe(true)
})

test.describe('portable cottage preview',()=>{
  test.use({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  test('touch visits, compares, zooms and leaves the lab',async({page})=>{
    await openField(page)
    await page.tap('#open-guide')
    await page.selectOption('#plot','17')
    await page.tap('#open-guide')
    await page.tap('#home-lab')
    const a=await frame(page)
    await page.selectOption('#home-stage','1')
    const b=await frame(page)
    await page.selectOption('#home-stage','2')
    expect(new Set([a,b,await frame(page)]).size).toBe(3)
    await page.tap('#home-view')
    for(const z of [1,2,3,4]){
      await page.tap('[data-zoom="'+z+'"]')
      await verifyPixels(page,z)
    }
    await page.setViewportSize({width:844,height:390})
    await page.tap('#open-guide')
    await page.tap('#home-reset')
    await expect(page.locator('#home-stage')).toHaveValue('0')
    await page.tap('#home-view')
    expect(await page.evaluate(()=>document.body.scrollWidth<=innerWidth)).toBe(true)
  })
})

test('restores the same paving, fence and planting after changing wear and gates',async({page})=>{
  await page.goto(production+'?home&study')
  await expect(page.locator('#home-stage')).toBeVisible()
  await page.click('[data-zoom="1"]')
  const start=await frame(page)
  const choose=(control:string,value:string)=>page.selectOption('#home-'+control,value)
  const gates=new Set<string>()
  for(const n of ['0','1','2','3']){
    await choose('gate',n)
    gates.add(await frame(page))
  }
  expect(gates.size).toBe(4)
  await choose('gate','1')
  await choose('age','0')
  expect(await frame(page)).not.toBe(start)
  await choose('age','3')
  await choose('path','4')
  expect(await frame(page)).not.toBe(start)
  await choose('path','0')
  expect(await frame(page)).toBe(start)
})
