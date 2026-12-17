type Controls = {
  pan: (dx: number, dy: number) => void
  zoom: (change: number) => void
  select: (x: number, y: number) => void
  center: () => void
}

export function bindMeadow(canvas: HTMLCanvasElement, controls: Controls, signal: AbortSignal) {
  const options = { signal }
  let drag: { x: number, y: number, id: number, moved: boolean } | undefined
  canvas.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false }
  }, options)
  canvas.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) return
    const dx = e.clientX - drag.x
    const dy = e.clientY - drag.y
    if (!drag.moved && Math.hypot(dx, dy) < 5) return
    drag.moved = true
    controls.pan(-dx, -dy)
    drag.x = e.clientX
    drag.y = e.clientY
  }, options)
  canvas.addEventListener('pointerup', e => {
    if (!drag || drag.id !== e.pointerId) return
    if (!drag.moved) controls.select(e.offsetX, e.offsetY)
    drag = undefined
  }, options)
  canvas.addEventListener('lostpointercapture', () => { drag = undefined }, options)
  const directions: Record<string, [number, number]> = {
    arrowup: [0,-1], arrowdown: [0,1], arrowleft: [-1,0], arrowright: [1,0],
    w: [0,-1], s: [0,1], a: [-1,0], d: [1,0],
  }
  window.addEventListener('keydown', e => {
    if (e.ctrlKey || e.altKey || e.metaKey || document.querySelector('dialog[open]')) return
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return
    const dir = directions[e.key.toLowerCase()]
    if (dir) controls.pan(dir[0]*32, dir[1]*32)
    else if (e.key === '+' || e.key === '=') controls.zoom(1)
    else if (e.key === '-') controls.zoom(-1)
    else if (e.key === 'Home') controls.center()
    else return
    e.preventDefault()
  }, options)
}
