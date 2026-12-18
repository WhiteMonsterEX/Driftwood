import { TILE } from '../data/metrics'
export const COLS = 120, ROWS = 80, WIDTH = COLS*TILE, HEIGHT = ROWS*TILE
export const clamp = (x: number) => Math.max(0,Math.min(1,x))

// Interpolated lattice values vary smoothly across tiles and stop at no parcel boundary.
export function noise(x: number, y: number, scale: number, seed: number) {
  const i = Math.floor(x/scale), j = Math.floor(y/scale)
  const u = x/scale-i, v = y/scale-j
  function value(a: number,b: number) {
    let h = Math.imul(a,709607) ^ Math.imul(b,883433) ^ Math.imul(seed,1777771)
    h = Math.imul(h ^ h>>>16,2246822519)
    return ((h ^ h>>>13)>>>0)/4294967296
  }
  return (value(i,j)*(1-u)+value(i+1,j)*u)*(1-v)+(value(i,j+1)*(1-u)+value(i+1,j+1)*u)*v
}

export function habitat(px: number,py: number,seed: number) {
  const x = px/TILE, y = py/TILE
  const broad = noise(x,y,10,seed)-.5, local = noise(x,y,3,seed+5)-.5
  const drift = 7*broad+3*local+Math.sin(y*.41)*1.8
  const west = clamp((44-x+drift)/15)
  const north = clamp((32-y+drift)/17)
  const east = clamp((x-71+drift)/18)
  const sand = clamp(.18+.66*east*clamp((y-26+drift)/19)+.32*broad+.26*local)
  const moisture = clamp(.49+.22*west+.12*north-.42*sand+.36*(noise(x,y,8,seed+19)-.44))
  const drainage = clamp(.53+.54*sand-.22*moisture-.23*local)
  const disturbance = clamp(.14+.36*east*north+.29*noise(x,y,6,seed+2)+.26*local)
  const reserve = x>51 && x<66 && y>56 && y<68
  const opening = Math.min(Math.hypot(x-24,(y-22)*1.32),Math.hypot(x-92,y-11),
    Math.hypot(x-46,y-13)*1.45)
  const gap = clamp((opening-3.6+1.7*local+broad)/3.9)
  const edge = Math.max(west,north,east*.88,clamp((y-62+drift)/15)*.68)
  const spur = clamp((11-Math.hypot(x-53,y-37)+drift*.65)/7)
  const density = reserve ? 0 : clamp((Math.max(edge,spur*.73)+.66*broad+.34*local-.09)*gap)
  const sun = clamp(.87-density*.33+.18*disturbance+sand*.15)
  return {moisture,drainage,sand,disturbance,density,sun,west,east,north,reserve,gap}
}
