import type Phaser from 'phaser'
import { LAB_ZOOMS } from '../data/metrics'

export function stepZoom(zoom: number, direction: number) {
  const index = LAB_ZOOMS.findIndex(level => level === zoom)
  return LAB_ZOOMS[index + Math.sign(direction)] ?? zoom
}

export function position(camera: Phaser.Cameras.Scene2D.Camera, zoom: number) {
  camera.setZoom(zoom).setRoundPixels(true).centerOn(0, 0)
}
