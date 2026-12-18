import { PLOTS } from '../data/woodland'
import type { defaults } from '../rendering/woodland'

type Options = {
  layers: typeof defaults
  invalidate: () => void
  seed: (n: number) => void
  jump: (x: number,y: number) => void
  marker: (value: boolean) => void
}
export function mountGuide(actions: Options,signal: AbortSignal) {
  const layers = {terrain:'Terrain',trees:'Trees',shadows:'Shadows',details:'Details',density:'Density'}
  const water={bed:'Seabed',tint:'Water tint',ripples:'Ripples',foam:'Foam',wet:'Wet sand',
    coastal:'Coastal plants',submerged:'Seagrass',debris:'Debris & rocks',probe:'Probe depth',paused:'Pause water'}
  const root=document.querySelector('#app')!
  root.insertAdjacentHTML('beforeend',`
    <aside id="guide">
      <button id="open-guide" aria-expanded="false" aria-controls="options">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 5 12h3l-5 7h18l-5-7h3ZM12 19v4"/></svg>Field guide
      </button>
      <div id="options" hidden>
        <label>Visit<select id="plot"><option value="">Choose a region</option>
          ${PLOTS.map(([name],i)=>`<option value="${i}">${name}</option>`).join('')}</select></label>
        <form><label>Seed <input id="seed" type="number" min="1" max="999999" required value="42"></label>
          <button>Apply</button></form>
        <p>Applying a seed resets edits.</p>
        <div class="switches">${Object.entries(layers).map(([k,label])=>
          `<button id="show-${k}" aria-pressed="${actions.layers[k as keyof typeof layers]}">${label}</button>`).join('')}
          <button id="show-plants" aria-pressed="true">Plants</button>
        </div>
        <p>Density adds deeper blue to denser sites.</p>
        <button id="marker" aria-pressed="false">Test canopy fade</button>
        <p>Tap a tree to inspect it. Tap a plant or ground detail to edit it.</p>
        <details><summary>Coastal layers</summary>
          <div class="switches">${Object.entries(water).map(([k,label])=>
            `<button id="show-${k}" aria-pressed="${actions.layers[k as keyof typeof water]}">${label}</button>`).join('')}</div>
          <p>Enable Probe depth and tap the coast. Depth is in relative units.</p>
        </details>
      </div>
    </aside>
    <button id="stop-marker" hidden>Finish marker test</button>
    <output id="readout" aria-live="polite" hidden></output>`)
  const button=(id:string)=>document.getElementById(id) as HTMLButtonElement
  const options=button('options'), toggle=button('open-guide'), stop=button('stop-marker')
  const readout=button('readout')
  const note=(message='')=>{
    readout.hidden=!message
    readout.textContent=message
  }
  const close=()=>{ options.hidden=true; toggle.setAttribute('aria-expanded','false') }
  const click=(id:string,f:()=>void)=>button(id).addEventListener('click',f,{signal})
  click('open-guide',()=>{
    if (!options.hidden) return close()
    if (!button('brushes').hidden) button('terrain').click()
    note()
    options.hidden=false
    toggle.setAttribute('aria-expanded','true')
  })
  for (const k of Object.keys({...layers,...water}) as (keyof typeof layers|keyof typeof water)[]) click('show-'+k,()=>{
    actions.layers[k]=!actions.layers[k]
    button('show-'+k).setAttribute('aria-pressed',String(actions.layers[k]))
    actions.invalidate()
  })
  click('show-plants',()=>button('plants').click())
  click('plants',()=>button('show-plants').setAttribute('aria-pressed',String(actions.layers.plants)))
  const plot=document.querySelector<HTMLSelectElement>('#plot')!
  plot.addEventListener('change',()=>{
    if (!plot.value) return
    const [,x,y]=PLOTS[Number(plot.value)]!
    actions.jump(x*32,y*32)
    note(PLOTS[Number(plot.value)]![0])
    plot.value=''
    plot.blur()
    close()
  },{signal})
  const test=(on:boolean)=>{
    close()
    stop.hidden=!on
    button('marker').setAttribute('aria-pressed',String(on))
    note(on?'Tap a canopy to position the marker':'')
    actions.marker(on)
  }
  click('marker',()=>test(Boolean(stop.hidden)))
  click('stop-marker',()=>test(false))
  click('terrain',()=>test(false))
  options.querySelector('form')!.addEventListener('submit',e=>{
    e.preventDefault()
    test(false)
    actions.seed(document.querySelector<HTMLInputElement>('#seed')!.valueAsNumber)
  },{signal})
  window.addEventListener('keydown',e=>{ if (e.key==='Escape') test(false) },{signal})
  return {note,close}
}
