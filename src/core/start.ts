import Phaser from 'phaser'

export function start(scene: new () => Phaser.Scene) {
  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    parent: 'viewport',
    backgroundColor: '#102c32',
    pixelArt: true,
    roundPixels: true,
    scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
    audio: { noAudio: true },
    scene,
  })
  // Mobile rotation and lab panel reflow can change the parent between Phaser polls.
  const viewport = document.querySelector<HTMLElement>('#viewport')!
  const observer = new ResizeObserver(() => {
    const { clientWidth, clientHeight } = viewport
    if (game.canvas.width !== clientWidth || game.canvas.height !== clientHeight) {
      game.scale.setParentSize(clientWidth, clientHeight)
    }
  })
  observer.observe(viewport)
  game.events.once(Phaser.Core.Events.DESTROY, () => observer.disconnect())
}
