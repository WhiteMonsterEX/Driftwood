import type Phaser from 'phaser'
import { readPixels, shade } from './earth'
import type { Terrain } from '../world/terrain'
import { TILE } from '../data/metrics'
import { BASES, makeTerrain } from '../world/meadow'
import { COLS, ROWS, WIDTH, HEIGHT } from '../world/habitat'

export type View = { x: number, y: number, w: number, h: number }
const SIZE = 256
const key = (x: number,y: number) => y*1024+x

export function paintTerrain(scene: Phaser.Scene,field: Terrain) {
  const cache = new Map<number,HTMLCanvasElement>()
  const texture = (k: string) => readPixels(scene.textures.get(k).getSourceImage() as HTMLImageElement)
  const grass = BASES.map(k=>new Uint32Array(texture(k).buffer))
  const atlas = texture('earth')
  const tiles = makeTerrain(COLS,ROWS)

  function chunk(cx: number,cy: number) {
    const id=key(cx,cy)
    const hit=cache.get(id)
    if (hit) {
      cache.delete(id)
      cache.set(id,hit)
      return hit
    }
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=SIZE
    const ctx=canvas.getContext('2d')!
    const block=ctx.createImageData(SIZE,SIZE)
    const pixels=block.data
    const data=new Uint32Array(pixels.buffer)
    for (let j=0;j<SIZE;j+=TILE) for (let i=0;i<SIZE;i+=TILE) {
      const x=cx*SIZE+i, y=cy*SIZE+j
      const tile=tiles[y/TILE*COLS+x/TILE]!
      const src=grass[tile.id]!
      const earth=field.hasEarth(x/TILE,y/TILE)
      for (let v=0;v<TILE;v++) for (let u=0;u<TILE;u++) {
        const slot=(j+v)*SIZE+i+u
        data[slot]=src[((v-tile.dy)&31)*32+((u-tile.dx)&31)]!
        if (earth) shade(field,atlas,pixels,slot*4,x+u,y+v)
      }
    }
    ctx.putImageData(block,0,0)
    cache.set(id,canvas)
    if (cache.size>64) cache.delete(cache.keys().next().value!)
    return canvas
  }

  return {
    draw(ctx: CanvasRenderingContext2D,v: View) {
      for (let y=Math.max(0,Math.floor(v.y/SIZE));y*SIZE<Math.min(HEIGHT,v.y+v.h);y++)
        for (let x=Math.max(0,Math.floor(v.x/SIZE));x*SIZE<Math.min(WIDTH,v.x+v.w);x++)
          ctx.drawImage(chunk(x,y),x*SIZE,y*SIZE)
    },
    redraw(tx: number,ty: number) {
      for (let y=ty-1;y<=ty+1;y++) for (let x=tx-1;x<=tx+1;x++)
        cache.delete(key(Math.floor(x*TILE/SIZE),Math.floor(y*TILE/SIZE)))
    },
    count: () => cache.size,
  }
}

export function grid(ctx: CanvasRenderingContext2D,v: View,opacity: number) {
  ctx.fillStyle='#182713'
  ctx.globalAlpha=opacity
  ctx.beginPath()
  for (let x=Math.max(32,Math.ceil(v.x/32)*32);x<Math.min(WIDTH,v.x+v.w);x+=32)
    ctx.rect(x,0,1,HEIGHT)
  for (let y=Math.max(32,Math.ceil(v.y/32)*32);y<Math.min(HEIGHT,v.y+v.h);y+=32)
    ctx.rect(0,y,WIDTH,1)
  ctx.fill()
  ctx.globalAlpha=1
}
