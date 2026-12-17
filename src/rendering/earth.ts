import { TILE } from '../data/metrics'
import type { Terrain } from '../world/terrain'

// Hash by world pixel so repainting a tile never shuffles its neighbours.
function noise(x: number, y: number) {
  let n = Math.imul(x, 1597334677) ^ Math.imul(y, 3812015801)
  n = Math.imul(n ^ (n >>> 16), 2246822519)
  return ((n ^ (n >>> 13)) >>> 0) / 4294967296
}

function grain(x: number, y: number, size: number) {
  const i = Math.floor(x/size), j = Math.floor(y/size)
  const u = x/size-i, v = y/size-j
  return (noise(i,j)*(1-u)+noise(i+1,j)*u)*(1-v) + (noise(i,j+1)*(1-u)+noise(i+1,j+1)*u)*v
}

const clamp = (x: number) => Math.min(1,Math.max(0,x))
const offset = (frame: number, x: number, y: number) =>
  4 * (((frame >> 2)*32 + (y & 31))*128 + (frame & 3)*32 + (x & 31))

// Only the material coverage is interpolated. All texture reads are native
// integer samples, including edge grains from the six supplied transitions.
export function shade(field: Terrain, atlas: Uint8ClampedArray, pixels: Uint8ClampedArray,
                      i: number, x: number, y: number) {
  const {packed,worn,soil} = field.sample(x+.5,y+.5)
  const amount = packed+worn+soil
  if (amount < .04) return
  const speck = noise(x,y)
  const patch = grain(x+34,y+9,9)
  const fine = grain(x,y,3)
  const border = amount + (patch-.5)*.36 + (fine-.5)*.28 + (speck-.5)*.24
  const blades = grain(x,Math.floor(y/2),2)
  const coverage = clamp((border-.40+(blades-.5)*.25)*8)
  const edge = clamp(1-Math.abs(border-.415)*4.3)
  if (coverage === 0 && edge === 0) return

  // Offset each irregular cluster within a crop instead of repeating an
  // entire frame on a geometric grid.
  const seed = noise(Math.floor((x+fine*7)/13),Math.floor((y+patch*7)/11))
  const u = x + Math.floor(seed*231), v = y + Math.floor(seed*879)
  const variant = Math.floor(seed*4)
  const dirt = offset(variant,u,v)
  const track = offset(4+variant,u,v)
  const dark = offset(8+(variant%2),u,v)
  const fringe = offset(10+Math.floor(seed*6),u,v)
  const wear = grain(x+77,y+60,17)
  const light = worn/amount * clamp((border-.58)*2.5) * (.35 + wear*.75)
  const depth = soil/amount
  const shade = (grain(x+7,y,25)-.5)*18 + (patch-.5)*11 - edge*34
  const leaf = atlas[fringe+1]! > atlas[fringe]!
  for (let c = 0; c < 3; c++) {
    const earth = atlas[dirt+c]!*(1-light-depth)+atlas[track+c]!*light+atlas[dark+c]!*depth + shade
    const ground = pixels[i+c]!
    const rim = leaf ? atlas[fringe+c]! : ground*(.66+blades*.43)
    const grass = ground + (rim-ground)*edge*.94
    pixels[i+c] = grass + (earth-grass)*coverage
  }
}

export function painter(field: Terrain, ctx: CanvasRenderingContext2D, image: HTMLImageElement) {
  const sheet = document.createElement('canvas')
  sheet.width = image.width
  sheet.height = image.height
  const source = sheet.getContext('2d')!
  source.drawImage(image,0,0)
  const atlas = source.getImageData(0,0,image.width,image.height).data
  const size = field.side*TILE
  const base = ctx.getImageData(0,0,size,size)
  return (tx?: number, ty?: number) => {
    const left = tx === undefined ? 0 : Math.max(0,(tx-1)*TILE)
    const top = ty === undefined ? 0 : Math.max(0,(ty-1)*TILE)
    const right = tx === undefined ? size : Math.min(size,(tx+2)*TILE)
    const bottom = ty === undefined ? size : Math.min(size,(ty+2)*TILE)
    const region = ctx.createImageData(right-left,bottom-top)
    for (let y = top; y < bottom; y++) {
      const row = (y-top)*region.width*4
      region.data.set(base.data.subarray((y*size+left)*4,(y*size+right)*4),row)
      for (let x = left; x < right; x++)
        shade(field,atlas,region.data,row+(x-left)*4,x,y)
    }
    ctx.putImageData(region,left,top)
  }
}
