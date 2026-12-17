import type Phaser from 'phaser'

// A procedural scale and motion check. No world textures or production art.
export function drawPlate(g: Phaser.GameObjects.Graphics, w: number, h: number) {
  g.clear()
  const line = Math.round(h * .61)
  const radius = Math.round(Math.min(w * .14, h * .115))
  const center = Math.round(w / 2)
  for (let y = 0; y < h; y++) {
    const t = y < line ? (y / line) ** 3 : (1 - (y - line) / (h - line)) ** 2
    const [r, green, b] = y < line ? [18 + t*119, 48 + t*108, 57 + t*80] : [9 + t*42, 30 + t*76, 36 + t*69]
    g.fillStyle((Math.round(r) << 16) + (Math.round(green) << 8) + Math.round(b))
      .fillRect(0, y, w, 1)
  }
  for (let i = 0; i < w / 3; i++) {
    const x = (i * 137) % w
    const y = Math.floor((Math.sin(i * 47) + 1) * line * .42)
    g.fillStyle(0xffedbf, .18 + (i % 4) * .11).fillRect(x, y, 1, 1)
  }
  for (let n = 4; n > 0; n--) {
    g.fillStyle(0xffd28a, .055).fillCircle(center, line, radius * (1 + n * .24))
  }
  for (let y = -radius; y <= 0; y++) {
    const half = Math.round(Math.sqrt(radius ** 2 - y ** 2))
    g.fillStyle(y < -radius * .35 ? 0xffdf9c : 0xffbe78).fillRect(center - half, line+y, half*2, 1)
  }
  // Nested height profiles exercise occlusion at the horizon.
  for (let layer = 0; layer < 3; layer++) {
    for (let x = 0; x < w; x++) {
      const distance = Math.abs(x - center) / w
      const slope = Math.max(0, distance - .095 - .089 * layer)
      const height = Math.round(h * slope * (.29 + .075*Math.sin(x*.046+layer*8) + .028*Math.sin(x*.17)))
      g.fillStyle([0x517976,0x345e5f,0x21474c][layer]!)
        .fillRect(x, line - height, 1, height + layer + 1)
    }
  }
}

export function drawRipples(g: Phaser.GameObjects.Graphics, w: number, h: number, time: number) {
  g.clear()
  const line = Math.round(h * .61)
  for (let i = 1; i <= w * .85; i++) {
    const t = (i * 0.61803399) % 1
    const y = Math.round(line + 3 + t * t * h * .38)
    const phase = time / 1300 + i
    const x = Math.round(((i * 113.21 + i * i * 1.87) % w) + Math.sin(phase) * 3)
    const bright = Math.abs(x - w/2) < Math.min(w*.16,h*.125) * (1 - t*.6 + Math.sin(phase)*.2)
    g.fillStyle(bright ? 0xffce8d : 0x98bfb0, (bright ? .88 : .34) * (1-t))
      .fillRect(x, y, (i%13)+1, 1)
  }
}
