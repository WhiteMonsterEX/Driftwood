import { bendSprite } from '../effects/grass'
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

export function obstructs(o: Item,p: Position,alpha: Uint8ClampedArray,width: number,height=18) {
  if (o.y<p.y || o.stage<2 || !o.species) return false
  const f=frames[o.key+'_crown']
  if(!f||p.x+3<o.x-f[4]!||p.x-3>=o.x-f[4]!+f[2]!||p.y<o.y-f[5]!)return false
  for (let y=2;y<height;y++) for (let x=-3;x<=3;x++)
    if (opaque(o,o.key+'_crown',{x:p.x+x,y:p.y-y},alpha,width)) return true
  return false
}

export const MIN_OPACITY=.4
export function fade(current: number,blocked: boolean,ms: number) {
  const step=Math.min(50,ms)/310
  return blocked ? Math.max(MIN_OPACITY,current-step) : Math.min(1,current+step)
}

// Find the lowest substantial foliage row, ignoring dangling moss and twigs.
// Broad crowns branch lower than the elevated crowns of older pines.
export function branchLine(key: string,pixels: Uint8ClampedArray,stride: number) {
  const f=frames[key+'_crown']!
  const w=f[2]!, h=f[3]!
  for (let y=Math.floor(h*.76);y>0;y--) {
    const start=4*((f[1]!+y)*stride+f[0]!)+3
    let covered=0
    for (let x=0;x<w;x++) if (pixels[start+x*4]) covered++
    if (covered>=w*.18) return y
  }
  return Math.floor(h*.5)
}

// One reusable scratch surface, only for trees actually transitioning or
// occluding. The atlas partitions wood and leaves into disjoint pixels.
export function branchPass(atlas: HTMLImageElement | HTMLCanvasElement,pixels: Uint8ClampedArray) {
  const lines=new Map<string,number>()
  const buffer=document.createElement('canvas')
  const wood=buffer.getContext('2d')!
  return (ctx: CanvasRenderingContext2D,o: Item,a: number,lean=0)=>{
    const f=frames[o.key]!
    const w=f[2]!,h=f[3]!
    if (buffer.width<w) buffer.width=w
    if (buffer.height<h) buffer.height=h
    if (!lines.has(o.key)) lines.set(o.key,branchLine(o.key,pixels,atlas.width))
    const ramp=wood.createLinearGradient(0,lines.get(o.key)!,0,h*.94)
    ramp.addColorStop(0,'rgba(0,0,0,'+a+')')
    ramp.addColorStop(1,'black')
    wood.clearRect(0,0,w,h)
    wood.drawImage(atlas,f[0]!,f[1]!,w,h,0,0,w,h)
    wood.globalCompositeOperation='destination-in'
    wood.fillStyle=ramp
    wood.fillRect(0,0,w,h)
    wood.globalCompositeOperation='source-over'
    bendSprite(ctx,buffer,0,0,w,h,o.x-f[4]!,o.y-f[5]!,lean)
  }
}
