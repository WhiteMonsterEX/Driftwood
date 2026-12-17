import Phaser from 'phaser'
import earth from '../../assets/processed/earth_ground.png'
import details from '../../assets/processed/earth_details.png'
import { makeField } from '../world/pathways'
import { TILE } from '../data/metrics'
import type { Material } from '../world/terrain'
import { BASES, EXTENT, PLANTS, SIDE, makeDetails, cameraAxis, makePlants } from '../world/meadow'
import { paintTerrain, drawGrid } from '../rendering/meadow'
import { bindMeadow } from '../input/meadow'
import { mountMeadow } from '../ui/meadow'

const images = import.meta.glob('../../assets/approved/grass_*_v002.png', {
  import: 'default', eager: true, query: '?url',
}) as Record<string, string>
const asset = (key: string) => images[`../../assets/approved/${key}_v002.png`]!

export class GrassPreview extends Phaser.Scene {
  preload() {
    // Resolve the atlas directly from the same Pages URL used by the toolbar.
    this.load.imageLoadType = 'HTMLImageElement'
    this.load.image('earth', earth)
    this.load.spritesheet('details',details,{frameWidth: TILE,frameHeight: TILE})
    for (const key of [...BASES, ...PLANTS]) this.load.image(key, asset(key))
  }

  create() {
    if (!['earth','details',...BASES, ...PLANTS].every(key => this.textures.exists(key))) {
      document.querySelector('#status')!.textContent = 'Missing terrain assets'
      return
    }
    const controller = new AbortController()
    const camera = this.cameras.main.setOrigin(0).setBackgroundColor('#192622')
    // Phaser 3.90 Canvas adds half a pixel to each sprite when rounding.
    // Positions are already integers, so keep the exact native frame extent.
    camera.roundPixels = false
    const field = makeField(SIDE)
    const {ground, redraw} = paintTerrain(this,field)
    const decorations = makeDetails(field).map(d => this.add.image(d.x,d.y,'details',d.frame))
    const grid = drawGrid(this).setAlpha(.07)
    const plants = makePlants(field)
    const sprites = plants.map(p => this.add.image(p.x, p.y, p.kind)
      .setOrigin(8 / 16, 31 / 32).setDepth(p.y))
    const layer = this.add.container(0, 0, [ground, grid, ...decorations, ...sprites.sort((a,b) => a.depth-b.depth)])

    const undo: (() => void)[] = []
    let brush: Material | null = null
    let zoom = 2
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
      brush: value => { brush = value },
      grid: value => grid.setAlpha(value / 100),
      toggle: () => {
        showPlants = !showPlants
        sprites.forEach(s => s.setAlpha(showPlants ? 1 : 0))
        ui.sync(zoom, showPlants, undo.length)
      },
      undo: () => {
        const last = undo.pop()
        last?.()
        ui.sync(zoom, showPlants, undo.length)
      },
    })
    bindMeadow(canvas, {
      pan, center, zoom: step => changeZoom(zoom + step),
      select: (x,y) => {
        if (brush !== null) {
          const tx = Math.floor((x-layer.x)/(zoom*TILE))
          const ty = Math.floor((y-layer.y)/(zoom*TILE))
          if (tx < 0 || ty < 0 || tx >= SIDE || ty >= SIDE) return
          const patch = field.paint(tx,ty,brush)
          if (patch.values.every(v => v === brush)) return
          redraw(tx,ty)
          undo.push(() => {
            field.paint(tx,ty,patch.values)
            redraw(tx,ty)
          })
          ui.sync(zoom,showPlants,undo.length)
          return
        }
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
          const oldKey = selected.texture.key
          undo.push(() => { selected.setTexture(oldKey).setVisible(true) })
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
