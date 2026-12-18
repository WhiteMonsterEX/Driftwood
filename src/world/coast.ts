import { clamp, COLS, ROWS, noise } from './habitat'
import { Terrain } from './terrain'
import { landscape } from './pathways'

export const TOTAL_COLS=200, WORLD_WIDTH=TOTAL_COLS*32
export const WATER_LEVEL=0
export const smooth=(a:number,b:number,x:number)=>{
  const t=clamp((x-a)/(b-a))
  return t*t*(3-2*t)
}
const bell=(x:number)=>Math.exp(-x*x)
const easeMax=(a:number,b:number,k:number)=>{
  const h=clamp(.5+.5*(a-b)/k)
  return a*h+b*(1-h)+k*h*(1-h)
}

// Tile coordinates. Preserve every inland sample and resume the eastern
// trail's bearing after the unmarked pine belt. Trail ends behind the dunes.
export function coastTrail(x:number,y:number) {
  const t=x-COLS
  return t>=0 && t<24 && Math.abs(y-37-.18*t-1.4*Math.sin(t*.39)) <
    .49*Math.sin(t*Math.PI/24)+.09*Math.sin(t*2.4)
}
export const expandedField=()=>new Terrain(TOTAL_COLS,(x,y)=>
  x<COLS ? landscape(x-40,y-20) : coastTrail(x,y)?1:0,ROWS)

export function coast(x:number,y:number,seed:number) {
  const wide=noise(x,y,8,seed+32)-.5
  const fine=noise(x,y,1.7,seed+71)-.5
  const detail=noise(x,y,.48,seed)-.5
  const wobble=wide*2.6+fine*.84+detail*.24
  const cove=bell((y-15)/9)
  const point=bell((y-64)/6)
  const shore=162+3.4*Math.sin(y*.18)+1.9*Math.sin(y*.39+seed*.09)
    -8*cove+4*point+1.8*(noise(162,y,6,seed)-.5)
  const distance=x-shore+wobble
  const sea=Math.max(0,distance)
  const dune=(bell((distance+8+wide*2)/1.6)*(.85+wide*.45)
    +bell((distance+14+fine)/2.6)*(.67-wide*.54))*(.32+.87*smooth(-.36,.14,noise(x,y,5,seed+5)-.5))
  const estuary=bell((y-14+wobble*1.5)/10)*bell((x-148)/11)
  const marsh=smooth(.16,.54,estuary)*smooth(2,-3,distance)
  const creek=Math.abs(y-15-1.55*Math.sin(x*.64)-.65*Math.sin(x*1.4)+fine)
  const fork=Math.abs(y-13-(x-148)*.6-Math.sin(x*.9)+fine)
  const flow=Math.max(bell(creek/(.55+smooth(138,158,x)*1.3)),
    bell(fork/.6)*bell((x-146)/6))*smooth(134,141,x)*smooth(161,155,x)
  const basin=bell((x-158+fine*.8)/2.65)*bell((y-60+.5*Math.sin(x*1.2)+wide)/1.45)
    +bell((x-159+fine)/1.4)*bell((y-65+.54*Math.sin(x*1.6))/1.02)
  const strand=-distance*.205+.09*wide
  const upland=Math.min(1.12, strand)+dune*1.45
  const backwater=.17+.52*wide+.32*fine+detail*.13
  const land=upland*(1-marsh)+marsh*backwater-1.08*flow
  const shelf=x-183+4*Math.sin(.13*y)+wide*5
  const axis=171+2.4*Math.sin(y*.2+seed*.021)+wobble*.62
  const ridge=bell((x-axis)/(3.65+wide*1.6))*(bell((y-16)/11)+.74*bell((y-41)/10))
  const trough=bell((x-axis+6)/2.3)*smooth(1,6,sea)
  const bed=-sea*.135-.65*trough-3.1*smooth(-3,5,shelf)-.85*smooth(4,17,shelf)
    +(.85*wide+.23*fine)*smooth(0,7,sea)
  const seaFloor=easeMax(bed, -3.6+4.34*ridge+fine*.35,.65)
    -smooth(3,7,shelf)*3.3
  const offshore=smooth(0,4,sea)
  const height=land*(1-offshore)+seaFloor*offshore
  const elevation=height-(height+easeMax(-height,1.9*basin-.99,.24))*smooth(.06,.4,basin)
  const depth=Math.max(0,WATER_LEVEL-elevation)
  const lee=bell((y-16)/15)*smooth(174,168,x)+.66*bell((y-41)/10)*smooth(175,168,x)
  const exposure=clamp((.92-.7*lee-.36*point+.18*wide)*(1-.92*marsh)
    *(1-.89*smooth(.12,.48,basin))*smooth(-17,-1,distance))
  const salinity=clamp(smooth(-19,-1,distance)+marsh*(.73-.24*flow)-.28*flow)
  const moisture=clamp(.13+.73*smooth(1.04,-.1,elevation)+.22*wide+.32*marsh)
  const rock=clamp((point+.55*bell((y-27)/3))*smooth(-9,-2,distance)*smooth(6,1,distance)
    +basin*.95+wide*.34)
  const inundation=smooth(.52,-.25,elevation)
  const sand=smooth(120,150,x+wide*6+fine*1.5)*smooth(120,124,x)
  const clarity=clamp(.97-.68*marsh-.35*flow-.29*exposure+wide*.13)
  const zone=basin>.4?'Tidal pool':flow>.36?'Tidal creek':marsh>.43?'Salt marsh':
    ridge>.5?'Sandbar':depth>4?'Deep ocean':depth>1.35?'Channel & shelf':
    depth>0?'Shallows':rock>.55?'Rocky shore':distance>-5?'Beach':
    distance>-17?'Dunes':sand>.48?'Coastal scrub':'Maritime wood'
  return {elevation,depth,exposure,moisture,salinity,inundation,clarity,marsh,flow,
    basin,dune,sand,rock,ridge,distance,zone,wide,fine}
}
export type Site=ReturnType<typeof coast>
