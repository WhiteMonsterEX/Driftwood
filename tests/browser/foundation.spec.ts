import { expect, test, type Page } from '@playwright/test'

const production = 'http://127.0.0.1:4173/Driftwood/'

async function checkCanvas(page: Page) {
  const canvas = page.locator('canvas')
  await expect(canvas).toBeVisible()
  await expect(canvas).toHaveCSS('image-rendering', 'pixelated')
  await expect.poll(() => canvas.evaluate((el: HTMLCanvasElement) => {
    const ctx = el.getContext('2d')!
    const pixels = ctx.getImageData(0, 0, el.width, el.height).data
    let gold = 0
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i]! > 230 && pixels[i+1]! > 145 && pixels[i+2]! < 200) gold++
    }
    return gold
  })).toBeGreaterThan(20)
}

test('development lab renders real pixels and responds to keyboard and pointer', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  await page.goto('./?lab')
  await expect(page.locator('body')).toHaveAttribute('data-scene', 'lab')
  await expect(page.getByText(/temporary fixtures/i)).toBeVisible()
  await checkCanvas(page)
  await expect(page.locator('#fps')).toHaveText(/\d+ FPS/)
  const pixels = () => page.locator('canvas').evaluate((el: HTMLCanvasElement) => el.toDataURL())
  for (const name of ['Grid', 'Anchors', 'Bounds', 'Swap depth', 'Dusk', 'Animate']) {
    const before = await pixels()
    await page.getByRole('button', { name, exact: true }).click()
    await expect.poll(async () => (await pixels()) !== before, { intervals: [100], message: name }).toBe(true)
  }
  await page.keyboard.press('p')
  await expect(page.getByText('Animate')).toHaveAttribute('aria-pressed', 'false')
  await page.keyboard.press('-')
  await expect(page.locator('#level')).toHaveText('3×')
  await page.setViewportSize({width: 375, height: 740})
  await expect(page.locator('#level')).toHaveText('2×')
  expect(errors).toEqual([])
})

test.describe('phone', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: {width: 375, height: 740} })
  test('touch controls change magnification and overlays', async ({ page }) => {
    await page.goto('./?lab')
    await checkCanvas(page)
    await page.getByRole('button', {name: 'Zoom in'}).tap()
    await expect(page.locator('#level')).toHaveText('3×')
    await page.getByText('Grid', {exact:true}).tap()
    await expect(page.getByText('Grid', {exact:true})).toHaveAttribute('aria-pressed', 'false')
    await expect(page.locator('nav')).toBeInViewport({ratio: .99})
  })
  test('archived foundation respects reduced motion and orientation changes', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('./?foundation')
    await checkCanvas(page)
    await page.getByText('Resume motion').tap()
    await expect(page.getByText('Pause motion')).toBeVisible()
    await page.setViewportSize({ width: 740, height: 375 })
    await expect(page.locator('canvas')).toHaveAttribute('width','740')
    await checkCanvas(page)
  })
})

test('Pages build loads from the subdirectory and excludes the lab', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('response', response => {
    if (!response.ok() || !response.url().startsWith(production)) errors.push(response.url())
  })
  await page.goto(production + '?lab')
  await expect(page.locator('body')).toHaveAttribute('data-scene', 'grass')
  await expect(page.locator('canvas')).toBeVisible()
  await expect(page.locator('nav')).toHaveCount(0)
  await page.locator('#plants').click()
  await expect(page.locator('#plants')).toHaveAttribute('aria-pressed','false')
  expect(errors).toEqual([])
})
