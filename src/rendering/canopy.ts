import { frames } from '../data/woodland'
import type { Item } from '../world/woodland'
import type { Position } from '../world/spatial'
import type { View } from './meadow'

export function inside(o: Item,v: View) {
  const [,,w=32,h=32,ax=16,ay=31]=frames[o.key]??(o.layer==='detail'?[0,0,32,32,16,16]:[])
  return o.x-ax<v.x+v.w && o.y-ay<v.y+v.h && o.x-ax+w>v.x && o.y-ay+h>v.y
}

export function opaque(o: Item,key: string,point: Position,alpha: Uint8ClampedArray,width: number) {
  const f=frames[key]
  if (!f) return false
  const u=Math.floor(point.x-o.x+f[4]!),v=Math.floor(point.y-o.y+f[5]!)
  if (u<0 || v<0 || u>=f[2]! || v>=f[3]!) return false
  return alpha[4*((v+f[1]!)*width+u+f[0]!)+3]!==0
}

export function obstructs(o: Item,p: Position,alpha: Uint8ClampedArray,width: number) {
  if (o.y<p.y || o.stage<2 || !o.species) return false
  for (let y=2;y<18;y++) for (let x=-3;x<=3;x++)
    if (opaque(o,o.key+'_crown',{x:p.x+x,y:p.y-y},alpha,width)) return true
  return false
}

export function fade(current: number,blocked: boolean,ms: number) {
  const step=Math.min(50,ms)/310
  return blocked ? Math.max(.38,current-step) : Math.min(1,current+step)
}
