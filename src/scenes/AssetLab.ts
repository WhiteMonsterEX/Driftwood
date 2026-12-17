import Phaser from 'phaser'
import marker from '../../assets/processed/test_marker.png'
import meta from '../../assets/processed/test_marker.json'
import { TILE } from '../data/metrics'
import { bindControls } from '../input/lab'
import { position, stepZoom } from '../rendering/camera'
import { mountLab, toggles } from '../ui/lab'
import { groundDepth } from '../world/coordinates'

export class AssetLab extends Phaser.Scene {
  preload() {
    this.load.spritesheet('test_marker', marker, { frameWidth: TILE, frameHeight: TILE })
  }

  create() {
    if (!this.textures.exists('test_marker')) throw new Error('Missing test marker')
    const ui = mountLab()
    const camera = this.cameras.main
    const settings = { ...toggles }
    const initialZoom = () => this.scale.width < 450 ? 2 : this.scale.width < 600 ? 3 : 4
    let zoom = initialZoom()
    const grid = this.add.graphics().setDepth(-100)
    const guides = this.add.graphics().setDepth(100)
    const lighting = this.add.graphics().setDepth(200)
    const sample = (x: number, frame: number) => this.add.sprite(x, 0, 'test_marker', frame)
      .setOrigin(meta.anchor[0]! / TILE, meta.anchor[1]! / TILE)
    const a = sample(-TILE, 0)
    const b = sample(TILE, 1)
    const overlap = sample(TILE + 10, 0)
    this.anims.create({
      key: 'blink', frames: this.anims.generateFrameNumbers('test_marker', { start: 0, end: 1 }),
      frameRate: 2, repeat: -1,
    })
    const refresh = () => {
      position(camera, zoom)
      // Keep the primary sample visible at inspection magnifications.
      if (camera.width < 112 * zoom) camera.centerOn(a.x, a.y - 12)
      const x = Math.ceil(camera.width / (2 * zoom * TILE)) * TILE
      const y = Math.ceil(camera.height / (2 * zoom * TILE)) * TILE
      grid.clear().fillStyle(0x577d76, .48)
      if (settings.grid) {
        for (let n = -x; n <= x; n += TILE) grid.fillRect(n, -y, 1, y * 2)
        for (let n = -y; n <= y; n += TILE) grid.fillRect(-x, n, x * 2, 1)
      }
      overlap.y = settings.near ? 5 : -5
      guides.clear()
      for (const sprite of [a, b, overlap]) {
        sprite.setDepth(groundDepth(sprite.y))
        if (settings.bounds) {
          guides.lineStyle(1, 0xff9966).strokeRect(sprite.x - 6, sprite.y - 4, 12, 5)
        }
        if (settings.anchors) {
          guides.fillStyle(0x89ffe0).fillRect(sprite.x-3, sprite.y, 7, 1)
            .fillRect(sprite.x, sprite.y-3, 1, 7)
        }
      }
      lighting.clear()
      if (settings.light) lighting.fillStyle(0x352451, .42).fillRect(-x, -y, 2*x, 2*y)
      ui.sync(settings, zoom)
    }
    const cleanup = bindControls(ui.panel, action => {
      if (action === 'in' || action === 'out') zoom = stepZoom(zoom, action === 'in' ? 1 : -1)
      else settings[action] = !settings[action]
      if (action === 'animate') {
        if (settings.animate) a.play('blink')
        else a.stop().setFrame(0)
      }
      refresh()
    })
    const resize = () => {
      zoom = Math.min(zoom, initialZoom())
      refresh()
    }
    this.scale.on('resize', resize)
    this.events.once('shutdown', () => {
      cleanup()
      this.scale.off('resize', resize)
    })
    this.time.addEvent({ delay: 500, loop: true, callback: () => {
      ui.fps.textContent = Math.round(this.game.loop.actualFps) + ' FPS'
    } })
    refresh()
    document.body.dataset.scene = 'lab'
  }
}
