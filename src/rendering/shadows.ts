import type { Climate } from '../effects/weather'
import { frames } from '../data/woodland'
import type { Item } from '../world/woodland'
import type { View } from './meadow'

// Flatten the tree from its ground pivot down and right. Cache each design
// once, so panning never has to shear or merge individual sprite layers.
function project(atlas: HTMLImageElement | HTMLCanvasElement,o: Item) {
  const f=frames[o.key]!
  const w=f[2]!,h=f[3]!
  const dx=Math.round(w*.09+h*.065),dy=Math.round(w*.22+h*.08)
  const anchor=Math.round(f[4]!*.84)
  const cast=document.createElement('canvas')
  cast.width=Math.ceil(w*.84)+dx+1
  cast.height=dy
  const ctx=cast.getContext('2d')!
  ctx.imageSmoothingEnabled=false
  ctx.setTransform(.84,0,-dx/h,-dy/h,anchor+dx-.84*f[4]!,dy)
  for (const key of [o.key,o.key+'_crown']) {
    const src=frames[key]
    if (src) ctx.drawImage(atlas,src[0]!,src[1]!,w,h,0,0,w,h)
  }
  // Keep thin pine boles connected even after nearest-neighbor compression.
  ctx.resetTransform()
  ctx.strokeStyle='black'
  ctx.lineWidth=Math.max(1,o.rx*.46)
  ctx.beginPath()
  ctx.moveTo(anchor,0)
  ctx.lineTo(anchor+dx*.55,dy*.55)
  ctx.stroke()
  return {cast,anchor}
}

// Project the actual silhouettes into one viewport mask. Even where several
// trees meet, the ground receives a single layer of dappled shade.
export function shadowPass(atlas: HTMLImageElement | HTMLCanvasElement) {
  const casts=new Map<string,ReturnType<typeof project>>()
  const mask=document.createElement('canvas')
  const shade=mask.getContext('2d')!
  return (ctx: CanvasRenderingContext2D,v: View,items: Item[],sky?:Climate)=>{
    if (mask.width!==v.w || mask.height!==v.h) {
      mask.width=v.w
      mask.height=v.h
      shade.imageSmoothingEnabled=false
    }
    shade.clearRect(0,0,v.w,v.h)
    ctx.beginPath()
    for (const o of items) {
      if (o.species) {
        if (!casts.has(o.key)) casts.set(o.key,project(atlas,o))
        const {cast,anchor}=casts.get(o.key)!
        shade.globalAlpha=.42+.62*o.shade
        if(sky){
          const l=sky.light
          shade.setTransform(1,0,l.east*.86-.51,l.length,o.x-v.x,o.y-v.y)
          shade.drawImage(cast,-anchor,0)
          shade.resetTransform()
        }else shade.drawImage(cast,o.x-v.x-anchor,o.y-v.y)
        const r=Math.max(2,o.rx*1.22)
        ctx.moveTo(o.x+r,o.y)
        ctx.ellipse(o.x,o.y,r,Math.max(1,r*.28),0,0,Math.PI*2)
      } else if (o.rx) {
        const r=o.rx*1.12
        ctx.moveTo(o.x+1+r,o.y-1)
        ctx.ellipse(o.x+1,o.y-1,r,o.ry*.8+1,0,0,Math.PI*2)
      }
    }
    shade.globalAlpha=1
    shade.globalCompositeOperation='source-in'
    shade.fillStyle='#10231d'
    shade.fillRect(0,0,v.w,v.h)
    shade.globalCompositeOperation='source-over'
    ctx.globalAlpha=sky?.light.shadow??.26
    ctx.drawImage(mask,v.x,v.y)
    ctx.globalAlpha=1
    ctx.fillStyle='#151e1649'
    ctx.fill()
    // A short core sits directly under the root flare, independent of fades.
    ctx.beginPath()
    for (const o of items) if (o.species && o.rx) {
      ctx.moveTo(o.x+o.rx,o.y)
      ctx.ellipse(o.x,o.y,o.rx,Math.max(1,o.ry*.36),0,0,Math.PI*2)
    }
    ctx.fillStyle='#10190954'
    ctx.fill()
  }
}
