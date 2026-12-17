import { describe, expect, it } from 'vitest'
import { stepZoom } from '../../src/rendering/camera'
import { groundDepth, snap } from '../../src/world/coordinates'
import { LAB_ZOOMS, TILE } from '../../src/data/metrics'
import meta from '../../assets/processed/test_marker.json'

describe('native coordinates', () => {
  it('snaps positions on both sides of the origin', () => {
    expect([-31, -5, 14, 17].map(snap)).toEqual([-32, 0, 0, 32])
  })
  it('puts lower contact points in front', () => {
    expect(groundDepth(5)).toBeGreaterThan(groundDepth(-5))
  })
  it('keeps the test frames on the tile grid', () => {
    expect(meta.status).toBe('temporary')
    expect(meta.frameSize).toEqual([TILE, TILE])
    expect(meta.sheetSize).toEqual([2*TILE, TILE])
  })
  it('only allows integer zoom steps and stops at both ends', () => {
    expect(stepZoom(1,-1)).toBe(1)
    expect(stepZoom(8,1)).toBe(8)
    for (const z of LAB_ZOOMS.slice(1)) expect(stepZoom(stepZoom(z,-1),1)).toBe(z)
  })
})
