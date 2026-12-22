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
  return display
}
