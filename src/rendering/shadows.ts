import { frames } from '../data/woodland'
import type { Item } from '../world/woodland'
import type { View } from './meadow'

// Project the actual silhouettes into one viewport mask. Even where several
// trees meet, the ground receives a single layer of dappled shade.
export function shadowPass(atlas: HTMLImageElement) {
  const mask=document.createElement('canvas')
  const shade=mask.getContext('2d')!
  return (ctx: CanvasRenderingContext2D,v: View,items: Item[])=>{
    if (mask.width!==v.w || mask.height!==v.h) {
      mask.width=v.w
      mask.height=v.h
      shade.imageSmoothingEnabled=false
    }
    shade.clearRect(0,0,v.w,v.h)
    ctx.beginPath()
    for (const o of items) {
      if (o.radius && o.stage>=1) {
        const f=frames[o.key]!
        const w=Math.round(f[2]!*.91),h=Math.round(w*.53)
        const x=o.x-v.x-Math.round(w*.32),y=o.y-v.y-Math.round(h*.18)
        for (const key of [o.key,o.key+'_crown']) {
          const src=frames[key]
          if (src) shade.drawImage(atlas,src[0]!,src[1]!,src[2]!,src[3]!,x,y,w,h)
        }
      }
      if (o.rx) {
        const r=o.rx*1.12
        ctx.moveTo(o.x+1+r,o.y-1)
        ctx.ellipse(o.x+1,o.y-1,r,o.ry*.8+1,0,0,Math.PI*2)
      }
    }
    shade.globalCompositeOperation='source-in'
    shade.fillStyle='#10231d'
    shade.fillRect(0,0,v.w,v.h)
    shade.globalCompositeOperation='source-over'
    ctx.globalAlpha=.26
    ctx.drawImage(mask,v.x,v.y)
    ctx.globalAlpha=1
    ctx.fillStyle='#151e1649'
    ctx.fill()
  }
}
