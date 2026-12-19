import atlas from '../../assets/woodland/woodland.png'
import details from '../../assets/approved/earth_details_v003.png'
import { frames } from '../data/woodland'
import type { Layer } from '../world/woodland'
import { PLANTS } from '../world/meadow'
import { MATERIALS, type Material } from '../world/terrain'
import './meadow.css'

const icon = (path: string) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`
const layers = icon('M2 7L12 2L22 7L12 12ZM2 12L12 17L22 12M2 17L12 22L22 17')
const eye = icon('M2 12Q12 -3 22 12Q12 27 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12')
const target = icon('M12 2V7M12 17V22M2 12H7M17 12H22M19 12A7 7 0 1 1 5 12A7 7 0 1 1 19 12')
const back = icon('M9 5L4 10L9 15M4 10H14A6 6 0 0 1 20 16V19')
const cells = icon('M3 3H21V21H3ZM9 3V21M15 3V21M3 9H21M3 15H21')
const label = (key: string) => key.replace('grass_', '').replace('_0', ' ')

export function prepareMeadow() {
  const root = document.querySelector('#app')!
  root.className = 'meadow'
  root.querySelector('#title')!.remove()
  root.querySelector('footer')!.remove()
  root.insertAdjacentHTML('afterbegin', `
    <header>
      <div class="brand">Driftwood</div>
      <h1>The Forgotten Cottage <span>200 × 80 tiles</span></h1>
      <small><a href="./" style="color:inherit">Play</a> · v0.0.7</small>
    </header>`)
  root.querySelector('#viewport')!.insertAdjacentHTML('afterend', `
    <div class="toolbox">
      <div id="brushes" role="group" aria-label="Paint one tile" hidden>
        ${MATERIALS.map((name,i) => `<button data-brush="${i}"><i></i>${name}</button>`).join('')}
      </div>
      <button id="terrain" aria-controls="brushes" aria-expanded="false">${layers} Terrain</button>
    </div>`)
  root.insertAdjacentHTML('beforeend', `
    <div class="bar">
      <p id="status" role="status">Loading woodland…</p>
      <div class="settings">
        <div class="levels" role="group" aria-label="Zoom">
          ${[1,2,3,4].map(n => `<button data-zoom="${n}">${n}×</button>`).join('')}
        </div>
        <label for="opacity">${cells} Grid <input type="range" id="opacity" min="0" max="40" value="7"
          aria-label="Grid opacity"><output id="percent" for="opacity">7%</output></label>
      </div>
      <div class="actions">
        <button id="plants" aria-label="Vegetation" title="Toggle vegetation">${eye}<span>Plants</span></button>
        <button id="center" title="Center camera (Home)" aria-label="Center camera">${target}</button>
        <button id="undo" title="Undo last change" aria-label="Undo" disabled>${back}</button>
      </div>
    </div>
    <dialog aria-labelledby="editor-title">
      <h2 id="editor-title">Replace plant</h2>
      <div class="picker"></div>
      <div class="dialog-actions"><button id="remove">Remove</button><button id="cancel">Cancel</button></div>
    </dialog>`)
}

type Actions = {
  zoom: (level: number) => void
  grid: (opacity: number) => void
  toggle: () => void
  brush: (value: Material | null) => void
  center: () => void
  undo: () => void
}

export function mountMeadow(asset: (key: string) => string, signal: AbortSignal, actions: Actions) {
  const button = (id: string) => document.querySelector<HTMLButtonElement>(id)!
  const zooms = document.querySelectorAll<HTMLButtonElement>('[data-zoom]')
  const dialog = document.querySelector('dialog')!
  const picker = dialog.querySelector('.picker')!
  const slider = document.querySelector<HTMLInputElement>('#opacity')!
  const status = document.querySelector('#status')!
  const options = { signal }
  const panel = document.querySelector<HTMLElement>('#brushes')!
  const brushes = panel.querySelectorAll<HTMLButtonElement>('button')
  const terrain = button('#terrain')
  let active: Material = 1
  const refresh = () => {
    const visible = button('#plants').getAttribute('aria-pressed') === 'true'
    status.textContent = panel.hidden
      ? (visible ? 'Drag to pan · Tap to inspect' : 'Drag to pan · Plants hidden')
      : 'Tap to paint · Drag to pan'
  }
  const select = (value: Material) => {
    active = value
    actions.brush(panel.hidden ? null : active)
    brushes.forEach((b,i) => b.setAttribute('aria-pressed',String(i === active)))
    terrain.innerHTML = panel.hidden ? layers + ' Terrain' : 'Done'
    terrain.setAttribute('aria-expanded',String(!panel.hidden))
    document.querySelector('#app')!.classList.toggle('painting', !panel.hidden)
    refresh()
  }
  brushes.forEach((b,i) => b.addEventListener('click', () => select(i as Material), options))
  terrain.addEventListener('click', () => {
    panel.hidden = !panel.hidden
    select(active)
  },options)
  window.addEventListener('keydown',e => {
    if (e.key === 'Escape' && !panel.hidden) terrain.click()
  },options)
  let choose: (key: string | null) => void
  for (const b of zooms) {
    b.addEventListener('click', () => actions.zoom(Number(b.dataset.zoom)), options)
  }
  slider.addEventListener('input', () => {
    document.querySelector('#percent')!.textContent = slider.value + '%'
    actions.grid(slider.valueAsNumber)
  }, options)
  button('#plants').addEventListener('click', actions.toggle, options)
  button('#center').addEventListener('click', actions.center, options)
  button('#undo').addEventListener('click', actions.undo, options)
  button('#cancel').addEventListener('click', () => dialog.close(), options)
  button('#remove').addEventListener('click', () => choose(null), options)
  return {
    sync(zoom: number, plants: boolean, changes: number) {
      for (const b of zooms) b.setAttribute('aria-pressed', String(Number(b.dataset.zoom) === zoom))
      button('#plants').setAttribute('aria-pressed', String(plants))
      button('#undo').disabled = changes === 0
      refresh()
    },
    edit(current: string, apply: (key: string | null) => void, layer: Layer) {
      choose = key => { apply(key); dialog.close() }
      document.querySelector('#editor-title')!.textContent = 'Replace ' + label(current)
      const keys=layer==='plant'?PLANTS:layer==='floor'
        ? ['shrub','fern','fern_full','grass','reeds','caps','herb','wild','berry','purple']
        : ['earth0','earth1','earth2','earth3','leaves','needles','twigs','moss','acorns','cones']
      picker.replaceChildren()
      for (const key of new Set([current,...keys])) {
        const b=document.createElement('button')
        b.title=label(key)
        b.setAttribute('aria-label',label(key))
        b.setAttribute('aria-pressed', String(key===current))
        if (layer==='plant') {
          const img=new Image()
          img.src=asset(key)
          img.alt=''
          b.append(img)
        } else {
          const f=frames[key]??[Number(key[5])*32,0,32,32]
          const icon=document.createElement('span')
          icon.style.cssText='image-rendering:pixelated;background:url('+(frames[key]?atlas:details)+') -'+f[0]+'px -'+f[1]+'px;width:'+f[2]+'px;height:'+f[3]+'px'
          b.append(icon)
        }
        b.onclick=()=>choose(key)
        picker.append(b)
      }
      dialog.showModal()
    },
  }
}
