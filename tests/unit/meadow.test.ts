import { describe, expect, it } from 'vitest'
import { BASES, PLANTS, EXTENT, makeTerrain, makePlants, cameraAxis } from '../../src/world/meadow'
import catalog from '../../assets/manifest.json'

describe('grass integration', () => {
  it('covers 1600 distinct cells with all four weighted variations', () => {
    const map = makeTerrain()
    expect(map).toHaveLength(1600)
    expect(map).toEqual(makeTerrain())
    expect(new Set(map.map(t => t.x + t.y * EXTENT)).size).toBe(1600)
    const counts = BASES.map((_, i) => map.filter(t => t.id === i).length)
    expect(counts).toEqual([...counts].sort((a,b) => b-a))
    expect(Math.min(...counts)).toBeGreaterThan(20)
    expect(new Set(map.map(t => [t.id,t.dx,t.dy].join())).size).toBeGreaterThan(330)
    for (const t of map) {
      expect(t.x % 32 + t.y % 32).toBe(0)
      expect(Math.max(t.x,t.y)).toBeLessThan(1280)
    }
  })
  it('separates plants and keeps their visible footprints inside the field', () => {
    const plants = makePlants()
    expect(new Set(plants.map(p => p.kind))).toEqual(new Set(PLANTS))
    expect(plants.every(p => p.x >= 8 && p.x <= 1272 && p.y >= 16 && p.y < 1280)).toBe(true)
    expect(plants.some(p => p.x % 32 !== 0)).toBe(true)
    const terrain = makeTerrain()
    plants.pop()
    expect(makeTerrain()).toEqual(terrain)
  })
  it('centers small maps and clamps both sides on odd displays', () => {
    expect(cameraAxis(0, 1641, 1)).toBe(181)
    expect(cameraAxis(2000, 391, 4)).toBe(391-5120)
    expect(cameraAxis(-3, 391, 4)).toBe(0)
    expect(cameraAxis(320, 391, 4)).toBe(-1084)
  })
  it('uses only the supplied grass recipes and anchors', () => {
    const recipes = catalog.processed.filter(r => r.name.startsWith("grass_"))
    expect(recipes.map(r => r.name)).toEqual([...BASES, ...PLANTS].map(k => k+'.png'))
    for (const r of recipes) {
      const ground = r.name.includes('base')
      expect(r.anchor).toEqual(ground ? [0,0] : [8,31])
      expect(r.size).toEqual(ground ? [32,32] : [16,32])
    }
  })
})
