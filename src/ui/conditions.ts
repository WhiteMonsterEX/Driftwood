import { nature } from '../data/living'
import { clamp } from '../world/habitat'
import type { Climate } from '../effects/weather'

export function conditions(s:Climate,signal:AbortSignal,changed:()=>void){
  const key='driftwood.nature',settings=s.settings
  settings.reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
  try{
    const saved=JSON.parse(localStorage.getItem(key)??'{}')
    for(const k of ['strength','brightness','density'] as const)
      if(Number.isFinite(saved[k]))settings[k]=clamp(saved[k])
    if(typeof saved.reduce==='boolean')settings.reduce=saved.reduce
  }catch{ /* Use defaults if the browser denies storage. */ }
  const menu=document.getElementById('panel')!
  const display=document.createElement('time')
  display.id='clock'
  document.getElementById('menu')!.append(display)
  const group=document.createElement('details')
  group.innerHTML='<summary>Environment</summary>'
  for(const [k,title] of [['brightness','Night brightness'],['strength','Motion'],['density','Particles'],['reduce','Reduce motion']] as const){
    const label=document.createElement('label'),el=document.createElement('input')
    label.textContent=title
    el.id='nature-'+k
    if(k==='reduce'){el.type='checkbox';el.checked=settings[k]}
    else{el.type='range';el.min='0';el.max='100';el.value=String(settings[k]*100)}
    el.addEventListener('input',()=>{
      if(k==='reduce')settings.reduce=el.checked
      else settings[k]=el.valueAsNumber/100
      try{localStorage.setItem(key,JSON.stringify(settings))}catch{ /* memory only */ }
      changed()
    },{signal})
    label.append(el);group.append(label)
  }
  menu.querySelector('a')!.before(group)
  treeControls(s,group,signal,changed)
  return display
}

function treeControls(s:Climate,group:HTMLElement,signal:AbortSignal,changed:()=>void){
  const key='driftwood.canopy',values=s.canopy
  const fields=[['branch','Branches',6],['foliage','Foliage',7],['flutter','Flutter',4],['gustBoost','Gust boost',3]] as const
  const open=document.createElement('button')
  open.textContent='Tune tree wind'
  group.append(open)
  const box=document.createElement('section')
  box.id='tree-wind'
  box.innerHTML='<strong>Tree wind</strong><button>Done</button>'
  const done=box.querySelector('button')!
  const menu=document.getElementById('menu')!
  box.hidden=true
  menu.after(box)
  open.onclick=()=>{menu.click();box.hidden=false}
  done.onclick=()=>{box.hidden=true}
  menu.addEventListener('click',()=>{box.hidden=true},{signal})
  signal.addEventListener('abort',()=>box.remove(),{once:true})
  try{
    const saved=JSON.parse(localStorage.getItem(key)??'{}')
    for(const [k,,max] of fields)
      if(Number.isFinite(saved[k])&&saved[k]>=0&&saved[k]<=max)values[k]=saved[k]
  }catch{ /* Defaults remain available without storage. */ }
  const save=()=>{
    try{localStorage.setItem(key,JSON.stringify(values))}catch{ /* memory only */ }
    changed()
  }
  const updates=fields.map(([k,name,max])=>{
    const label=document.createElement('label'),range=document.createElement('input'),value=document.createElement('span')
    range.type='range';range.id='tree-'+k;range.min='0';range.max=String(max);range.step='.01'
    const refresh=()=>{
      range.value=String(values[k])
      value.textContent=k==='gustBoost'?Math.round(values[k]*100)+'%':values[k].toFixed(2)+'×'
      range.setAttribute('aria-valuetext',value.textContent)
    }
    range.oninput=()=>{values[k]=range.valueAsNumber;refresh();save()}
    label.append(name,range,value);box.append(label)
    refresh()
    return refresh
  })
  const reset=document.createElement('button')
  reset.textContent='Reset tree wind'
  reset.onclick=()=>{Object.assign(values,nature.canopy);updates.forEach(update=>update());save()}
  box.append(reset)
}
