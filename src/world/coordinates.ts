import { TILE } from '../data/metrics'

export function snap(value: number) {
  return Math.round(value / TILE) * TILE || 0
}

// The sort point is the base of the sprite, independent of the frame height.
export function groundDepth(y: number) {
  return Math.round(y)
}
