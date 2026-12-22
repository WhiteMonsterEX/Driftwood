import { nature,preferences } from '../data/living'
import { clamp } from '../world/habitat'
import { smooth } from '../world/coast'

export function hash(a:number,b:number){
  let h=Math.imul(a,374761393)^Math.imul(b,668265263)
  h=Math.imul(h^h>>>13,1274126177)
  return ((h^h>>>16)>>>0)/4294967296
}
export function activity(h:number,s:number[]){
  return smooth(s[0]!,s[1]!,h)*smooth(s[3]!,s[2]!,h)
}
export function lightAt(hours:number){
  const h=hours%24,keys=nature.light
  const i=keys.findIndex(row=>row[0]>h)
  const a=keys[i-1]!,b=keys[i]!,f=smooth(a[0],b[0],h)
  const mix=(n:number)=>a[n]!+(b[n]!-a[n]!)*f
  return {h,day:mix(1),gold:mix(2),east:mix(3),length:mix(4),shadow:mix(5)}
}
export function windAt(t:number,seed:number){
  const w=nature.wind,i=Math.floor(t/w.period),phase=t-i*w.period
  const start=(w.period-w.duration)*hash(i,seed)
  const gust=Math.sin(Math.PI*clamp((phase-start)/w.duration))**2
  const angle=w.direction+.65*Math.sin(t*.025+seed)+w.turbulence*Math.cos(t*.31)
  const speed=w.base*(.84+.16*Math.sin(t*.41))+w.strength*gust*(.63+.37*hash(i,seed+3))
  return {x:Math.cos(angle)*speed,y:Math.sin(angle)*speed,speed,gust}
}
export function climate(seed:number){
  return {seed,t:0,light:lightAt(8),wind:windAt(0,seed),settings:{...preferences},canopy:{...nature.canopy},
    layer:{grass:true,wildlife:true,air:true,water:true,lighting:true,shadows:true},
    stats:{insects:0,leaves:0,fish:0,motes:0,mist:0,shafts:0,spray:0,bends:0,tracks:0,buffer:0,flashes:0,jumps:0}}
}
export type Climate=ReturnType<typeof climate>
export const motion=(s:Climate)=>s.settings.strength*(s.settings.reduce?.16:1)
export function pulse(s:Climate,x:number,y:number){
  return .82+.29*Math.sin(s.t*1.9-x*.036-y*.019)+.16*Math.sin(s.t*3.1+y*.09)
}

export function region(v:{x:number,y:number,w:number,h:number},speed:number){
  const b=nature.buffer,p=Math.ceil(speed*b.lead)
  return [v.x-b.side-p,v.y-b.above-p,v.x+v.w+b.side+p,v.y+v.h+b.below+p] as const
}
export function clearCounts(s:Climate){
  for(const k of Object.keys(s.stats) as (keyof Climate['stats'])[])s.stats[k]=0
}
