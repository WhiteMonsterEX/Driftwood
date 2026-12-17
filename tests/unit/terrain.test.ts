import { expect, it } from 'vitest'
import { makeField } from '../../src/world/pathways'
import { Terrain, type Material } from '../../src/world/terrain'
import { makePlants, makeDetails, SIDE } from '../../src/world/meadow'

const kinds = [0,1,2,3] as const
function weights(field: Terrain, x: number, y: number) {
  const {packed,worn,soil} = field.sample(x,y)
  return [1-packed-worn-soil,packed,worn,soil]
}

it('mixes every ordered pair symmetrically across horizontal and vertical edges', () => {
  for (const a of kinds) for (const b of kinds) for (const horizontal of [true,false]) {
    const field = new Terrain(2,(x,y) => (horizontal ? x : y) < 1 ? a : b)
    const mid = weights(field,32,32)
    expect(mid[a]).toBeCloseTo(a === b ? 1 : .5)
    expect(mid[b]).toBeCloseTo(mid[a]!)
    const at = (p: number) => weights(field,horizontal ? p : 32,horizontal ? 32 : p)
    expect(at(8)[a]).toBeCloseTo(1)
    expect(at(56)[b]).toBeCloseTo(1)
    expect(Math.abs(at(31.5)[a]! - at(32.5)[a]!)).toBeLessThan(.05)
  }
})

it('rebuilds the same inner and outer corners as fresh terrain for every 2×2 material arrangement', () => {
  for (let mask = 0; mask < 256; mask++) {
    const mat = (i: number) => ((mask >> (2*i)) & 3) as Material
    const built = new Terrain(2,(x,y) => mat(Math.floor(x)+2*Math.floor(y)))
    const edited = new Terrain(2,() => 0)
    for (let i = 0; i < 4; i++) edited.paint(i%2,Math.floor(i/2),mat(i))
    const mix = weights(edited,32,32)
    for (const k of kinds)
      expect(mix[k]).toBeCloseTo(kinds.filter(i => mat(i) === k).length/4)
    for (const x of [16,31,32,37,48])
      expect(edited.sample(x,30)).toEqual(built.sample(x,30))
  }
})

it('restores partial cells exactly with local edits including clipped borders', () => {
  const field = makeField(SIDE)
  const before = field.values.slice()
  const patch = field.paint(20,20,3)
  const corner = field.paint(0,0,1)
  expect(field.sample(0,0).packed).toBeCloseTo(1)
  // Each axis retains eight of nine kernel weights at the center.
  expect(field.sample(656,656).soil).toBeCloseTo(64 / 81)
  field.paint(0,0,corner.values)
  field.paint(20,20,patch.values)
  expect(field.values).toEqual(before)
  expect(() => field.paint(-1,4,2)).toThrow()
})

it('keeps 85–90% of the field path-free and main traffic clear of vegetation', () => {
  const field = makeField(SIDE)
  const counts = kinds.map(k => field.values.filter(v => v === k).length)
  const free = (counts[0]! + counts[3]!) / field.values.length
  const plants = makePlants(field), details = makeDetails(field)
  expect(free).toBeGreaterThanOrEqual(.85)
  expect(free).toBeLessThanOrEqual(.90)
  expect(plants.every(p => field.sample(p.x,p.y).worn < .4)).toBe(true)
  expect(new Set(details.map(d => d.frame)).size).toBe(4)
})
