import Phaser from 'phaser'
import { drawPlate, drawRipples } from '../effects/horizon'

export class Foundation extends Phaser.Scene {
  create() {
    this.cameras.main.setOrigin(0, 0)
    const plate = this.add.graphics()
    const ripples = this.add.graphics().setDepth(1)
    const button = document.querySelector<HTMLButtonElement>('#motion')!
    let paused = matchMedia('(prefers-reduced-motion: reduce)').matches
    let elapsed = 0
    let w = 0
    let h = 0
    const label = () => { button.textContent = paused ? 'Resume motion' : 'Pause motion' }
    button.hidden = false
    label()
    button.onclick = () => { paused = !paused; label() }
    const resize = () => {
      const scale = Math.max(1, Math.round(Math.min(this.scale.width, this.scale.height) / 340))
      w = Math.ceil(this.scale.width / scale)
      h = Math.ceil(this.scale.height / scale)
      drawPlate(plate.setScale(scale), w, h)
      drawRipples(ripples.setScale(scale), w, h, elapsed)
    }
    resize()
    this.scale.on('resize', resize)
    this.events.once('shutdown', () => {
      this.scale.off('resize', resize)
      button.onclick = null
    })
    this.time.addEvent({ delay: 100, loop: true, callback: () => {
      if (!paused) drawRipples(ripples, w, h, elapsed += 100)
    } })
    document.querySelector('#status')!.textContent = 'Development preview'
    document.body.dataset.scene = 'foundation'
  }
}
