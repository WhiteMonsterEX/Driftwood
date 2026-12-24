import { defaults,tuning } from '../world/cavern'

export function caveControls(signal:AbortSignal,dirty:()=>void){
  const box=document.createElement('section')
  box.id='geology'
  box.hidden=true
  const menu=document.getElementById('menu')!,open=document.createElement('button')
  open.textContent='Tune cavern'
  document.getElementById('panel')!.prepend(open)
  menu.after(box)
  const button=(title:string,action:()=>void)=>{
    const b=document.createElement('button')
    b.textContent=title;b.onclick=action;box.append(b)
  }
  button('Done',()=>{box.hidden=true})
  open.onclick=()=>{menu.click();box.hidden=false}
  const updates=(Object.keys(tuning) as (keyof typeof tuning)[]).map(k=>{
    const label=document.createElement('label'),slider=document.createElement('input'),value=document.createElement('span')
    slider.type='range'
    if(k==='band'||k==='smoothing')label.style.height='58px'
    const fade=k==='fade'
    slider.min=fade?'80':k==='reach'?'.4':'0'
    slider.max=fade?'650':'2';slider.step=fade?'10':'.05'
    if(k==='smoothing'){slider.max='400';slider.step='10'}
    if(k==='band')slider.max='1'
    const caption=k==='band'?'Mineral band brightness':k==='smoothing'?'Visibility smoothing (ms)':k==='formation'?'Formation brightness':fade?'Fade (ms)':k.replace('depthTint','Depth tint').replace(/^./,a=>a.toUpperCase())
    slider.setAttribute('aria-label',caption)
    label.append(caption,slider,value);box.append(label)
    const refresh=()=>{slider.value=value.textContent=String(tuning[k])}
    slider.oninput=()=>{tuning[k]=slider.valueAsNumber;refresh();dirty()}
    slider.onchange=()=>slider.blur()
    refresh()
    return refresh
  })
  button('Reset',()=>{Object.assign(tuning,defaults);updates.forEach(f=>f());dirty()})
  button('Copy settings',async()=>{
    const text=JSON.stringify(tuning)
    try{await navigator.clipboard.writeText(text)}catch{prompt('Copy settings',text)}
  })
  signal.addEventListener('abort',()=>{box.remove();open.remove()},{once:true})
}

import { balance,miningDefaults } from '../data/minerals'
export function mineControls(signal:AbortSignal){
  const panel=document.getElementById('panel')!,box=document.createElement('details')
  box.innerHTML='<summary>Mining trials</summary><p>Multipliers. Density sets the recruitment cap. Recovery affects future breaks.</p>'
  panel.append(box)
  const reset=document.createElement('button'),copy=document.createElement('button')
  const sliders=(Object.keys(balance) as (keyof typeof balance)[]).map(k=>{
    const row=document.createElement('label'),slider=document.createElement('input'),out=document.createElement('span')
    slider.type='range';slider.min='.25';slider.max=k==='density'?'1.75':'3';slider.step='.05'
    const refresh=()=>slider.value=out.textContent=String(balance[k])
    slider.oninput=()=>{balance[k]=slider.valueAsNumber;refresh()}
    row.append(k,slider,out);box.append(row);refresh()
    return refresh
  })
  reset.textContent='Reset mining'
  reset.onclick=()=>{Object.assign(balance,miningDefaults);sliders.forEach(fn=>fn())}
  copy.textContent='Copy mining'
  copy.onclick=async()=>{
    const text=JSON.stringify(balance)
    try{await navigator.clipboard.writeText(text)}catch{prompt('Copy mining',text)}
  }
  box.append(reset,copy)
  signal.addEventListener('abort',()=>box.remove(),{once:true})
}
