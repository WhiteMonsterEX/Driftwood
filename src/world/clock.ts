import { nature } from '../data/living'
import { rules } from '../data/agriculture'
import { advanceFarm } from './farm'
import type { Progress } from '../core/progress'
const config=nature.clock
export const clock=()=>({hours:config.start,awake:0,slept:0})
export type Clock=ReturnType<typeof clock>
export function validClock(c:Clock){
  return !!c&&[c.hours,c.awake,c.slept].every(x=>Number.isFinite(x)&&x>=0&&x<1e10)
}
export function label(hours:number){
  const min=Math.floor(hours*60)%1440,h=Math.floor(min/60)
  return 'Day '+(Math.floor(hours/24)+1)+' · '+(h%12||12)+':'+String(min%60).padStart(2,'0')+(h<12?' am':' pm')
}
function progress(d:Progress,hours:number,asleep:boolean){
  const c=d.clock
  c.hours+=hours
  if(asleep){c.slept+=hours;c.awake=0}
  else c.awake+=hours
  if(!d.farm.found&&d.farm.next===1&&!Object.keys(d.farm.tiles).length)return false
  return advanceFarm(d.farm,hours/24*rules.day*config.farmDays)
}
export function sleep(d:Progress){
  progress(d,config.sleep,true)
}
export function tickWorld(d:Progress,seconds:number){
  if(!Number.isFinite(seconds)||seconds<=0)return false
  return progress(d,seconds*24/config.day,false)
}
