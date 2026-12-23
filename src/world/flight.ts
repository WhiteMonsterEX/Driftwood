import { clamp } from './habitat'

// One bat crosses the terraces, banks into the side chamber and climbs
// into a fissure. The path tracks the ground beneath its wings.
const route=[
  [160,279],[217,264],[300,251],[390,226],[476,266],[545,314],
  [592,396],[651,472],[756,443],[753,340],[752,260],[778,217],[804,161],[807,84],[797,13],
  [755,-48],[689,-118],[671,-185],[685,-254],[734,-324],[759,-372],
] as const
const points=route.slice(1).flatMap((b,i)=>{
  const a=route[i]!,c=route[i+2]??b
  const interpolate=(k:0|1,t:number)=>b[k]+.5*((a[k]-b[k])*(1-t)**2+(c[k]-b[k])*t*t)
  return Array.from({length:24},(_,n)=>({x:interpolate(0,n/24),y:interpolate(1,n/24)}))
})
export const flightDuration=points.length/26
export function flight(time:number,frequency:number){
  if(!frequency)return
  const u=time%(103/frequency)
  if(u>=flightDuration)return
  const index=u*26,i=Math.floor(index),f=index-i
  const a=points[i]!,b=points[i+1]??a
  const cover=clamp(Math.min(u,flightDuration-u)/1.3)
  const x=a.x+(b.x-a.x)*f+Math.sin(u*2.6)*4
  const y=a.y+(b.y-a.y)*f+Math.sin(u*2.1)*6
  return {x,y,altitude:29+Math.sin(u*3)*5+68*(1-cover),alpha:cover*cover*(3-2*cover)}
}
