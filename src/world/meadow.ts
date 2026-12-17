import { TILE } from '../data/metrics'

export const SIDE = 20
export const EXTENT = SIDE * TILE
export const BASES = ['grass_base_01', 'grass_base_02', 'grass_base_03', 'grass_base_04']
export const PLANTS = ['tuft', 'flower'].flatMap(kind =>
  Array.from({ length: 5 }, (_, i) => `grass_${kind}_0${i + 1}`))

function randomStream(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export function makeTerrain() {
  const random = randomStream(1478)
  return Array.from({ length: SIDE ** 2 }, (_, i) => {
    const roll = random()
    const id = roll < .4 ? 0 : roll < .7 ? 1 : roll < .88 ? 2 : 3
    return {
      x: (i % SIDE) * TILE, y: Math.floor(i / SIDE) * TILE, id,
      dx: Math.floor(random() * TILE), dy: Math.floor(random() * TILE),
    }
  })
}

export type Plant = { x: number, y: number, kind: string }

export function makePlants() {
  const random = randomStream(9327)
  const plants: Plant[] = []
  // Scatter loose groups off the tile lattice, leaving irregular gaps.
  for (let group = 0; group < 96; group++) {
    const cx = random() * EXTENT
    const cy = random() * EXTENT
    const count = 2 + Math.floor(random() * 6)
    const flowers = random() < .42
    for (let i = 0; i < count; i++) {
      const x = Math.round(cx + (random() - .5) * 103)
      const y = Math.round(cy + (random() - .5) * 74)
      if (x < 9 || y < 17 || x > EXTENT - 9 || y > EXTENT - 2) continue
      if (plants.some(p => Math.hypot(p.x - x, (p.y - y) * 1.1) < 19)) continue
      const flower = flowers && random() < .48
      const pool = PLANTS.slice(flower ? 5 : 0, flower ? 10 : 5)
      const choices = pool.filter(key => !plants.some(p =>
        p.kind === key && Math.hypot(p.x - x, p.y - y) < 50))
      const options = choices.length ? choices : pool
      plants.push({ x, y, kind: options[Math.floor(random() * options.length)]! })
    }
  }
  return plants
}

export function cameraAxis(center: number, pixels: number, zoom: number) {
  const span = EXTENT * zoom
  if (pixels >= span) return Math.round((pixels - span) / 2)
  return Math.min(0, Math.max(pixels - span, Math.round(pixels / 2 - center * zoom)))
}
