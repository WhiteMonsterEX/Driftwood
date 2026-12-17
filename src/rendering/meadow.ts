import type Phaser from 'phaser'
import { TILE } from '../data/metrics'
import { BASES, EXTENT, makeTerrain } from '../world/meadow'

// Copy four wrapped sections per tile at native resolution. No interpolation,
// rotation, extra art or per-frame texture edits.
export function paintTerrain(scene: Phaser.Scene) {
  const surface = scene.textures.createCanvas('meadow', EXTENT, EXTENT)!
  const ctx = surface.context
  ctx.imageSmoothingEnabled = false
  for (const { id, x, y, dx, dy } of makeTerrain()) {
    const image = scene.textures.get(BASES[id]!).getSourceImage() as HTMLImageElement
    ctx.save()
    ctx.beginPath()
    ctx.rect(x, y, TILE, TILE)
    ctx.clip()
    for (const ox of [dx, dx - TILE]) {
      for (const oy of [dy, dy - TILE]) ctx.drawImage(image, x + ox, y + oy)
    }
    ctx.restore()
  }
  surface.refresh()
  return scene.add.image(0, 0, 'meadow').setOrigin(0)
}

export function drawGrid(scene: Phaser.Scene) {
  const grid = scene.add.graphics().fillStyle(0x182713)
  for (let n = TILE; n < EXTENT; n += TILE) {
    grid.fillRect(n, 0, 1, EXTENT)
    // Avoid double opacity at intersections.
    for (let x = 0; x < EXTENT; x += TILE) {
      const inset = x === 0 ? 0 : 1
      grid.fillRect(x + inset, n, TILE - inset, 1)
    }
  }
  return grid
}
