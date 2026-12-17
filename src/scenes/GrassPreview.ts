import Phaser from 'phaser'
import { BASES, EXTENT, PLANTS, cameraAxis, makePlants } from '../world/meadow'
import { paintTerrain, drawGrid } from '../rendering/meadow'
import { bindMeadow } from '../input/meadow'
import { mountMeadow } from '../ui/meadow'

const images = import.meta.glob('../../assets/processed/grass_*.png', {
  import: 'default', eager: true, query: '?url',
}) as Record<string, string>
const asset = (key: string) => images[`../../assets/processed/${key}.png`]!

export class GrassPreview extends Phaser.Scene {
  preload() {
    for (const key of [...BASES, ...PLANTS]) this.load.image(key, asset(key))
  }

  create() {
    if (![...BASES, ...PLANTS].every(key => this.textures.exists(key))) {
      document.querySelector('#status')!.textContent = 'Missing grass assets'
      return
    }
    const controller = new AbortController()
    const camera = this.cameras.main.setOrigin(0).setBackgroundColor('#192622')
    // Phaser 3.90 Canvas adds half a pixel to each sprite when rounding.
    // Positions are already integers, so keep the exact native frame extent.
    camera.roundPixels = false
    const ground = paintTerrain(this)
    const grid = drawGrid(this).setAlpha(.07)
    const plants = makePlants()
    const sprites = plants.map(p => this.add.image(p.x, p.y, p.kind)
      .setOrigin(8 / 16, 31 / 32).setDepth(p.y))
    const layer = this.add.container(0, 0, [ground, grid, ...sprites.sort((a,b) => a.depth-b.depth)])

    const undo: { sprite: Phaser.GameObjects.Image, key: string, visible: boolean }[] = []
    let zoom = this.scale.width > 1280 ? 3 : 2
    let showPlants = true
    const canvas = this.game.canvas
    const move = (x: number, y: number) => {
      layer.setPosition(cameraAxis(x, camera.width, zoom), cameraAxis(y, camera.height, zoom))
      layer.setScale(zoom)
      canvas.dataset.origin = `${layer.x},${layer.y}`
    }
    const center = () => move(EXTENT / 2, EXTENT / 2)
    const pan = (dx: number, dy: number) =>
      move((camera.width / 2 - layer.x + dx) / zoom, (camera.height / 2 - layer.y + dy) / zoom)
    const changeZoom = (value: number) => {
      const x = (camera.width / 2 - layer.x) / zoom
      const y = (camera.height / 2 - layer.y) / zoom
      zoom = Phaser.Math.Clamp(value, 1, 4)
      move(x, y)
      ui.sync(zoom, showPlants, undo.length)
    }
    const ui = mountMeadow(asset, controller.signal, {
      zoom: changeZoom, center,
      grid: value => grid.setAlpha(value / 100),
      toggle: () => {
        showPlants = !showPlants
        sprites.forEach(s => s.setAlpha(showPlants ? 1 : 0))
        ui.sync(zoom, showPlants, undo.length)
      },
      undo: () => {
        const last = undo.pop()
        if (last) last.sprite.setTexture(last.key).setVisible(last.visible)
        ui.sync(zoom, showPlants, undo.length)
      },
    })
    bindMeadow(canvas, {
      pan, center, zoom: step => changeZoom(zoom + step),
      select: (x,y) => {
        if (!showPlants) return
        let best = Math.max(12 * zoom, 20)
        let hit: Phaser.GameObjects.Image | undefined
        for (const sprite of sprites) {
          if (!sprite.visible) continue
          const d = Math.hypot(x-layer.x-sprite.x*zoom, y-layer.y-(sprite.y-7)*zoom)
          if (d < best) { hit = sprite; best = d }
        }
        if (!hit) return
        const selected = hit
        ui.edit(selected.texture.key, key => {
          if (key === selected.texture.key) return
          undo.push({ sprite: selected, key: selected.texture.key, visible: selected.visible })
          if (key) selected.setTexture(key)
          else selected.setVisible(false)
          ui.sync(zoom, showPlants, undo.length)
        })
      },
    }, controller.signal)
    // Keep the viewed position when the browser rotates or changes size.
    let width = camera.width
    let height = camera.height
    const resize = () => {
      move((width / 2 - layer.x) / zoom, (height / 2 - layer.y) / zoom)
      width = camera.width
      height = camera.height
    }
    this.scale.on('resize', resize)
    this.events.once('shutdown', () => {
      controller.abort()
      this.scale.off('resize', resize)
    })
    center()
    ui.sync(zoom, showPlants, 0)
    canvas.dataset.plants = String(sprites.length)
    document.body.dataset.scene = 'grass'
  }
}
