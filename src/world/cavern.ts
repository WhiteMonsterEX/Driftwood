import { noise } from './habitat'
import type { Position } from './spatial'
import type { Woodland } from './woodland'

export const ridge={x:976,y:835}
export const bank={x:ridge.x,y:ridge.y+29}
export const landing={x:450,y:613}
export const width=960,height=736
export const defaults={ambient:1,entrance:1,reach:1,shadow:1,dust:1,drift:1,fade:150}
export const tuning={...defaults}

export function bedrock(x:number,y:number){
  const u=x-ridge.x,v=y-ridge.y
  return Math.abs(u)<111&&v>=-70+Math.abs(u)*.26&&v< (Math.abs(u)<21?-9:11-Math.abs(u)*.12)
}
export function expose(world:Woodland){
  for(const o of world.index.near(ridge.x,ridge.y,130)){
    if(bedrock(o.x,o.y)||Math.abs(o.x-ridge.x)<41&&Math.abs(o.y-ridge.y)<65)o.removed=true
  }
}

// Overlapping erosion lobes. Positive relief is walkable floor before pool cuts.
const lobes=[
  [450,640,52,51],[449,572,94,70],[397,501,99,79],[334,421,92,94],
  [222,432,117,69],[151,358,75,92],[185,279,99,70],[286,254,104,51],
  [405,260,120,120],[456,169,93,54],[519,309,120,70],[593,421,89,116],
  [680,488,124,80],[774,425,98,81],[753,322,58,96],[761,237,124,85],
  [634,213,94,48],[541,497,77,51]
] as const
export const basins=[
  [413,226,56,29],[432,253,78,33],[448,288,55,24],[765,217,45,21],[149,372,35,16]
] as const
export function relief(x:number,y:number){
  let d=-500
  for(const [a,b,w,h] of lobes){
    if(Math.abs(x-a)>w+60||Math.abs(y-b)>h+60)continue
    d=Math.max(d,(1-Math.sqrt(((x-a)/w)**2+((y-b)/h)**2))*Math.min(w,h))
  }
  return d+23*(noise(x,y,44,17)-.5)+11*(noise(x,y,15,9)-.5)+4*(noise(x,y,5,8)-.5)
}
export function rim(x:number,y:number,a:number,b:number,w:number,h:number){
  return (1-Math.sqrt(((x-a)/w)**2+((y-b)/h)**2))*h+6*(noise(x,y,13,12)-.5)+2*(noise(x,y,5,13)-.5)
}
export const cavern={
  depth:()=>0,spawn:()=>({...landing}),
  free(x:number,y:number){
    return relief(x,y)>6&&!basins.some(([a,b,w,h])=>rim(x,y,a,b,w,h)>-3)
  }
}
export function cross(p:Position,inside:boolean,dy:number){
  return inside?dy>0&&p.y>=652&&Math.abs(p.x-450)<41:
    dy<0&&Math.abs(p.x-ridge.x)<20&&p.y>=ridge.y-10&&p.y<ridge.y+6
}
