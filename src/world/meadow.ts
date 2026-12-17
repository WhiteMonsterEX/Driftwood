import { makeField } from './pathways'
import { TILE } from '../data/metrics'

export const SIDE = 40
export const EXTENT = SIDE * TILE
export const BASES = ['grass_base_01', 'grass_base_02', 'grass_base_03', 'grass_base_04']
export const PLANTS = ['tuft', 'flower'].flatMap(kind =>
  Array.from({ length: 5 }, (_, i) => `grass_${kind}_0${i + 1}`))

export function randomStream(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export function makeTerrain(columns = SIDE, rows = SIDE) {
  const random = randomStream(1478)
  return Array.from({ length: columns * rows }, (_, i) => {
    const roll = random()
    const id = roll < .4 ? 0 : roll < .7 ? 1 : roll < .88 ? 2 : 3
    return {
      x: (i % columns) * TILE, y: Math.floor(i / columns) * TILE, id,
      dx: Math.floor(random() * TILE), dy: Math.floor(random() * TILE),
    }
  })
}

export type Plant = { x: number, y: number, kind: string }

export function makePlants(field = makeField(SIDE)) {
  const random = randomStream(9327)
  const plants: Plant[] = []
  // Scatter loose groups off the tile lattice, leaving irregular gaps.
  for (let group = 0; group < 285; group++) {
    const cx = random() * EXTENT
    const cy = random() * EXTENT
    const dense = random() < .25
    const count = dense ? 17 : 2 + Math.floor(random() * 6)
    const flowers = random() < .39
    // Leave occasional clearings. Give grassy banks extra clusters.
    const bank = field.sample(cx,cy)
    if (bank.worn > .72 || bank.packed > .76) continue
    if (bank.packed + bank.worn < .04 && random() < .25) continue
    for (let i = 0; i < count; i++) {
      const x = Math.round(cx + (random() - .5) * 103)
      const y = Math.round(cy + (random() - .5) * 74)
      if (x < 9 || y < 17 || x > EXTENT - 9 || y > EXTENT - 2) continue
      const ground = field.sample(x,y)
      if (ground.worn > .32 || ground.soil > .45 || ground.packed > .6) continue
      if (ground.packed > .3 && random() > .38) continue
      if (plants.some(p => Math.hypot(p.x - x, (p.y - y) * 1.1) < (dense ? 14 : 19))) continue
      const flower = flowers && random() < .48
      const pool = PLANTS.slice(flower ? 5 : 0, flower ? 10 : 5)
      const choices = pool.filter(key => !plants.some(p =>
        p.kind === key && Math.hypot(p.x - x, p.y - y) < 50))
      const options = choices.length ? choices : pool
      plants.push({ x, y, kind: options[Math.floor(random() * options.length)]! })
    }
  }
  // Short clumps break up the verge without filling the middle of tracks.
  for (let i = 0; i < 4400; i++) {
    const x = Math.floor(10+random()*(EXTENT-20)), y = Math.floor(20+random()*(EXTENT-24))
    const mix = field.sample(x,y)
    const cover = mix.worn + mix.packed + mix.soil
    if (cover < .03 || cover > .39 || plants.some(p => Math.hypot(p.x-x,p.y-y)<16)) continue
    const index = Math.floor(random()*5) + (random()<.13 ? 5 : 0)
    plants.push({x,y,kind: PLANTS[index]!})
  }
  return plants
}

export function makeDetails(field: ReturnType<typeof makeField>) {
  const random = randomStream(4507)
  const details: {x: number, y: number, frame: number}[] = []
  for (let i = 0; i < 460; i++) {
    const x = Math.floor(15+random()*(EXTENT-30)), y = Math.floor(15+random()*(EXTENT-30))
    const {packed,worn,soil} = field.sample(x,y)
    const coverage = packed+worn+soil
    if (coverage < .07 && random() > .026) continue
    if (worn > .8 && random() > .39) continue
    if (details.some(d => Math.hypot(x-d.x,y-d.y) < 57)) continue
    const roll = random()
    const frame = worn > .8 || roll < .34 ? 0 : roll < .51 ? 1 : roll < .83 ? 2 : 3
    if (frame >= 2 && details.some(d => d.frame === frame && Math.hypot(x-d.x,y-d.y) < 165)) continue
    details.push({x,y,frame})
  }
  return details
}

export function cameraAxis(center: number, pixels: number, zoom: number, extent = EXTENT) {
  const span = extent * zoom
  if (pixels >= span) return Math.round((pixels - span) / 2)
  return Math.min(0, Math.max(pixels - span, Math.round(pixels / 2 - center * zoom)))
}
