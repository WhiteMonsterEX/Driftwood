import type { Climate } from '../effects/weather'
import { lightAt } from '../effects/weather'

export function natureLab(s:Climate,signal:AbortSignal,canvas:HTMLCanvasElement,instrument:boolean,change:()=>void){
  let hour:number|undefined,direction=0,speed:number|undefined,pause=false,rate=1
  window.addEventListener('climate',event=>{
    const e=(event as CustomEvent).detail
    if(e.hour===null||Number.isFinite(e.hour))hour=e.hour??undefined
    if(Number.isFinite(e.t))s.t=e.t
    if(e.gust)speed=.95
    if(e.speed===null||Number.isFinite(e.speed))speed=e.speed??undefined
    if(Number.isFinite(e.direction))direction=e.direction
    if(typeof e.pause==='boolean')pause=e.pause
    if(Number.isFinite(e.rate))rate=e.rate
    Object.assign(s.layer,e.layers)
    change()
  },{signal})
  let output:HTMLElement|undefined
  if(instrument){
    const box=document.createElement('details')
    box.style.cssText='position:absolute;z-index:12;top:80px;right:8px;background:#16251fef;padding:8px;max-width:255px;font:13px system-ui'
    box.innerHTML='<summary>Weather station</summary>'
    const set=(detail:object)=>window.dispatchEvent(new CustomEvent('climate',{detail}))
    const control=(title:string,type:string,fn:(n:number)=>void,value:number,max=24)=>{
      const input=document.createElement('input')
      input.type=type;input.min='0';input.max=String(max);input.step='.01';input.value=String(value);input.checked=!!value
      input.oninput=()=>fn(type==='checkbox'?Number(input.checked):input.valueAsNumber)
      box.append(document.createElement('br'),title,input)
    }
    control('Light hour','range',hour=>set({hour}),8)
    control('Pause','checkbox',pause=>set({pause:!!pause}),0)
    control('Clock rate','range',rate=>set({rate}),1,100)
    control('Wind rad','range',direction=>set({direction}),0,6.29)
    control('Force','range',speed=>set({speed}),.24,1)
    for(const k of Object.keys(s.layer))control(k,'checkbox',n=>set({layers:{[k]:!!n}}),1)
    const reset=document.createElement('button')
    reset.textContent='Follow clock and wind'
    reset.onclick=()=>set({hour:null,speed:null})
    output=document.createElement('div')
    box.append(document.createElement('br'),reset,output);document.body.append(box)
    signal.addEventListener('abort',()=>box.remove(),{once:true})
  }
  return {
    rate:()=>pause?0:rate,
    apply(){
      if(hour!==undefined)s.light=lightAt(hour)
      if(speed!==undefined)s.wind={speed,gust:speed,x:speed*Math.cos(direction),y:speed*Math.sin(direction)}
      if(output)output.textContent=s.light.h.toFixed(2)+' h · '+canvas.dataset.tickMs+' ms · '+canvas.dataset.fx
    },
  }
}
