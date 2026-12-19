import './lab.css'
import type { Action } from '../input/lab'

export const toggles = {
  grid: true, anchors: true, bounds: false, animate: false, light: false, near: false,
}
const labels: Record<Action, string> = {
  grid: 'Grid', anchors: 'Anchors', bounds: 'Bounds', animate: 'Animate',
  light: 'Dusk', near: 'Swap depth', out: '−', in: '+',
}

export function mountLab() {
  document.title = 'Driftwood · Asset lab'
  const app = document.querySelector<HTMLElement>('#app')!
  app.className = 'lab'
  document.querySelector('#title')!.remove()
  document.querySelector('footer')!.remove()
  app.insertAdjacentHTML('afterbegin', `
    <header><strong>Driftwood <i>/</i> Asset lab</strong><output id="fps"></output></header>
    <div class="legend">Temporary fixtures · 32 × 32 <a href="?home&amp;study">Cottage lab</a></div>`)
  app.insertAdjacentHTML('beforeend', `
    <nav aria-label="Inspection tools">
      <div id="tools"></div>
      <div id="zoom"><button data-action="out" aria-label="Zoom out">−</button>
        <output id="level"></output><button data-action="in" aria-label="Zoom in">+</button>
      </div>
    </nav>`)
  const panel = app.querySelector('nav')!
  for (const key of Object.keys(toggles) as Array<keyof typeof toggles>) {
    const button = document.createElement('button')
    button.dataset.action = key
    button.textContent = labels[key]
    panel.querySelector('#tools')!.append(button)
  }
  return {
    panel,
    fps: app.querySelector<HTMLOutputElement>('#fps')!,
    sync(settings: typeof toggles, zoom: number) {
      for (const [name, enabled] of Object.entries(settings)) {
        panel.querySelector(`[data-action="${name}"]`)!.setAttribute('aria-pressed', String(enabled))
      }
      panel.querySelector('#level')!.textContent = zoom + '×'
    },
  }
}
