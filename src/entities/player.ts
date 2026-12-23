import { appearance, movement, type Facing, type Look } from '../data/player'
import { rate, type Traversal } from '../world/traversal'
import type { Position } from '../world/spatial'

export type Direction=Position & {run:boolean}
export function player(start:Position){
  return {...start,facing:'south' as Facing,speed:0,distance:0,depth:0}
}
export type Player=ReturnType<typeof player>
export function frame(p:Player,look:Look=appearance){
  const cycle=Math.floor(p.distance*look.steps.length/look.stride)
  return p.speed?look.steps[cycle%look.steps.length]!:look.idle
}
export function stop(p:Player){p.speed=0;p.distance=0}

// Resolve in short real-distance increments. Test the combined direction
// first so a clear diagonal never receives an axis preference.
export function advance(p:Player,input:Direction,ms:number,space:Traversal){
  const len=Math.hypot(input.x,input.y)
  if(!len){stop(p);return}
  const dx=input.x/len,dy=input.y/len
  const horizontal=dx<0?'west':'east',vertical=dy<0?'north':'south'
  if(Math.abs(dx)===Math.abs(dy)){
    if(p.facing!==horizontal&&p.facing!==vertical)p.facing=vertical
  }else p.facing=Math.abs(dx)>Math.abs(dy)?horizontal:vertical
  const dt=Math.min(movement.maxSeconds,ms/1000)
  const target=input.run?movement.run:movement.walk
  const ramp=Math.min(dt,Math.abs(target-p.speed)/movement.acceleration)
  const next=p.speed+Math.sign(target-p.speed)*movement.acceleration*ramp
  const length=next*dt+(p.speed-next)*ramp/2
  const steps=Math.ceil(length/movement.step)
  let traveled=0
  for(let i=0;i<steps;i++){
    const step=length/steps*rate(p.depth)
    let x=p.x+dx*step,y=p.y+dy*step
    if(!space.free(x,y)){
      if(dx&&dy&&space.free(x,p.y))y=p.y
      else if(dx&&dy&&space.free(p.x,y))x=p.x
      else if(space.skimEdges&&(!dx||!dy)){
        // Graze a sloping bank or a rounded base without climbing a
        // head-on barrier. Both candidate steps stay inside the speed cap.
        const a=step*.8,b=step*.6
        x=p.x+dx*a+dy*b;y=p.y+dy*a-dx*b
        if(!space.free(x,y)){
          x=p.x+dx*a-dy*b;y=p.y+dy*a+dx*b
          if(!space.free(x,y))break
        }
      }else break
    }
    traveled+=Math.hypot(x-p.x,y-p.y)
    p.x=x;p.y=y;p.depth=space.depth(x,y)
  }
  if(!traveled)return stop(p)
  p.speed=next
  p.distance=(p.distance+traveled)%appearance.stride
}
