import { expect, test, type Page } from '@playwright/test'
import { makePlants } from '../../src/world/meadow'

const production = 'http://127.0.0.1:4173/Driftwood/'

async function openField(page: Page) {
  await page.goto(production)
  await expect(page.locator('body')).toHaveAttribute('data-scene', 'grass')
  await expect(page.locator('canvas')).toHaveCSS('image-rendering', 'pixelated')
  await expect(page.locator('#opacity')).toHaveValue('7')
  await expect(page.locator('#percent')).toHaveText('7%')
}

async function frame(page: Page) {
  return page.locator('canvas').evaluate(async (canvas: HTMLCanvasElement) => {
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
    return canvas.toDataURL()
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
    return Array.from(ctx.getImageData(x+32,y+45,2,1).data)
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
  const plant = makePlants().find(p => Math.abs(p.x-320) < 75 && Math.abs(p.y-320) < 75)!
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
