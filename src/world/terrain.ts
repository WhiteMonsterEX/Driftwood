import { TILE } from '../data/metrics'

export const MATERIALS = ['Grass', 'Packed dirt', 'Worn path', 'Dark soil'] as const
export type Material = 0 | 1 | 2 | 3
export const STEP = 8
const CELLS = TILE / STEP
export type Patch = { x: number, y: number, values: Uint8Array }
export type Mix = { packed: number, worn: number, soil: number }

// Four samples per tile axis preserve narrow trails. Shared weights on both
// sides of a seam give arbitrary brush layouts the same joins as the study.
export class Terrain {
  readonly width: number
  readonly height: number
  readonly values: Uint8Array
  private readonly weights: Float32Array

  constructor(readonly side: number, seed: (x: number, y: number) => Material, readonly rows = side) {
    this.width = side * CELLS
    this.height = rows * CELLS
    this.values = Uint8Array.from({length: this.width * this.height}, (_, i) =>
      seed((i % this.width + .5) / CELLS, (Math.floor(i / this.width) + .5) / CELLS))
    this.weights = new Float32Array(this.values.length * 3)
    this.smooth(0, 0, Math.max(this.width,this.height))
  }

  private index(x: number, y: number) {
    const clamp = (n: number) => Math.min(this.width - 1, Math.max(0, n))
    return Math.min(this.height-1, Math.max(0,y)) * this.width + clamp(x)
  }

  private smooth(left: number, top: number, size: number) {
    for (let y = Math.max(0,top); y < Math.min(this.height, top + size); y++) {
      for (let x = Math.max(0,left); x < Math.min(this.width, left + size); x++) {
        const i = 3 * this.index(x,y)
        this.weights.fill(0,i,i+3)
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const kind = this.values[this.index(x+dx,y+dy)]!
            if (kind === 0) continue
            const slot = i + kind - 1
            const weight = (3 - Math.abs(dx)) * (3 - Math.abs(dy)) / 81
            this.weights[slot] = this.weights[slot]! + weight
          }
        }
      }
    }
  }

  // Two cells for the kernel, one for interpolation. No earth sample in
  // this halo means every pixel is unmodified grass, including after undo.
  hasEarth(tx: number,ty: number) {
    const right=Math.min(this.width,(tx+1)*CELLS+3)
    const bottom=Math.min(this.height,(ty+1)*CELLS+3)
    const left=Math.max(0,tx*CELLS-3)
    for (let y=Math.max(0,ty*CELLS-3);y<bottom;y++)
      for (let x=left;x<right;x++) if (this.values[y*this.width+x]) return true
    return false
  }

  sample(x: number, y: number): Mix {
    const px = x / STEP - .5, py = y / STEP - .5
    const ix = Math.floor(px), iy = Math.floor(py)
    const u = px - ix, v = py - iy
    const a = this.index(ix,iy)*3, b = this.index(ix+1,iy)*3
    const c = this.index(ix,iy+1)*3, d = this.index(ix+1,iy+1)*3
    const w = this.weights
    const channel = (k: number) =>
      (w[a+k]! * (1-u) + w[b+k]! * u) * (1-v) + (w[c+k]! * (1-u) + w[d+k]! * u) * v
    return { packed: channel(0), worn: channel(1), soil: channel(2) }
  }

  // Return the complete prior patch so undo can restore a partial trail.
  paint(x: number, y: number, brush: Material | Uint8Array): Patch {
    if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x >= this.side || y >= this.rows)
      throw new RangeError('Tile outside field')
    const values = new Uint8Array(CELLS ** 2)
    for (let i = 0; i < values.length; i++) {
      const index = this.index(x*CELLS + i%CELLS, y*CELLS + Math.floor(i/CELLS))
      values[i] = this.values[index]!
      this.values[index] = typeof brush === 'number' ? brush : brush[i]!
    }
    this.smooth(x*CELLS-2, y*CELLS-2, CELLS+4)
    return { x, y, values }
  }
}
