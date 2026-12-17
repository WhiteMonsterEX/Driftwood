import { Terrain, type Material } from './terrain'

// Waypoints are in tiles. The width column is a radius, interpolated along
// the center line so short narrow segments can disappear under grass.
type Point = [number, number, number]
type Route = { material: Material, points: Point[] }
const routes: Route[] = [
  { material: 2, points: [
    [-5,62,1.36],[-2,55,1.17],[3,51,1.24],[6,47,1.32],[7,42,1.45],[8,38,1.3],[10.6,34.8,1.2],[15,32.8,1.4],[18,30,1.25],
    [19.4,26,1.38],[19.2,23.7,1.45],[19.7,21.4,1.24],[21,19.6,1.26],
    [24.2,17.5,1.37],[26.5,14.5,1.46],[27,12,1.3],[26.2,8,1.18],
    [26.6,5.5,1.3],[28.6,2.5,1.42],[31,-2,1.26],[34,-6,1.24],[38,-9,1.41],[40,-13,1.28],[40,-18,1.22],[42,-22,1.2],
  ]},
  { material: 1, points: [
    [19.3,25.1,.85],[16.5,23.7,.75],[13,23.6,.62],[10.6,22.7,.78],
    [8.4,20.3,.72],[6,18.8,.6],[2.7,18.1,.56],[-2,15.9,.69],[-6,12,.6],[-12,11,.51],[-16,9,.14],
  ]},
  { material: 1, points: [
    [26,15,.82],[29,15.7,.78],[31,17.5,.69],[32.4,20.8,.63],
    [34.6,23,.7],[37,23.7,.56],[41,24,.64],[47,22,.67],[51,18,.55],[54,17,.31],[57,17,0],
  ]},
  { material: 1, points: [
    [11.4,23,.45],[11.1,21.3,.37],[12,19.2,.31],[13.9,17.5,.29],
    [14.8,15.9,.18],[14.9,15.1,0],[15.2,14.3,.24],[16,13,.07],
  ]},
]
const patches = [[5,7,1.8,1.1],[6.4,7.6,1,.72],[16.4,17.2,.9,.63],
  [23.5,25,1.35,.85],[24.4,24.5,.86,.65],[32,33,2,1.2],[30.5,32,.92,.8],
  [8,30,1.3,.74],[33,6,.98,.74]] as const

export function landscape(x: number, y: number): Material {
  const bend = .13*Math.sin(x*1.52+y*.37) + .085*Math.sin(y*2.67-x*.66)
  for (const {material, points} of routes) {
    for (let i = 1; i < points.length; i++) {
      const [ax,ay,ar] = points[i-1]!, [bx,by,br] = points[i]!
      const dx = bx-ax, dy = by-ay
      const t = Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)))
      const u = x-ax-t*dx, v = y-ay-t*dy
      const radius = Math.max(0,ar+(br-ar)*t+bend)
      if (u*u+v*v < radius*radius) return material
    }
  }
  for (const [cx,cy,rx,ry] of patches)
    if (((x-cx)/rx)**2 + ((y-cy)/ry)**2 < 1+bend) return 3
  return 0
}

export const makeField = (side: number) => new Terrain(side, landscape)
