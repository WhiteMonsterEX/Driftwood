import { noise } from './habitat'
import { Index,type Position } from './spatial'
import type { Woodland } from './woodland'

export const ridge={x:976,y:835}
export const bank={x:ridge.x,y:ridge.y+29}
export const landing={x:450,y:613}
export const width=2016,height=1600,north=736-height
export const defaults={ambient:.20,entrance:2,reach:.65,shadow:1.65,formation:1,
  dust:1.65,drift:1,clarity:1,depthTint:1.85,ripples:.85,drops:.80,
  bats:1.55,tremor:1.30,events:1.35,fade:450,band:.55,smoothing:180}
export const tuning={...defaults}

// Strike of the surface escarpment, relative to the old entrance.
export const shelves=[
  [-199,-60,108,44],[-106,-82,106,58],[6,-76,104,50],
  [135,-53,87,48],[234,-87,96,46],[316,-111,62,27],
  [195,-164,82,29],[-285,-91,56,21]
] as const
export function bedrock(x:number,y:number){
  const u=x-ridge.x,v=y-ridge.y
  return (Math.abs(u)<390&&v<0&&shelves.some(([a,b,w,h])=>((u-a)/w)**2+((v-b)/h)**2<1))||Math.abs(u)<111&&v>=-70+Math.abs(u)*.26&&v< (Math.abs(u)<21?-9:11-Math.abs(u)*.12)
}
export function expose(world:Woodland){
  for(const o of world.index.near(ridge.x,ridge.y,396)){
    if(bedrock(o.x,o.y)||Math.abs(o.x-ridge.x)<41&&Math.abs(o.y-ridge.y)<65)o.removed=true
  }
}

// Overlapping erosion lobes. Positive relief is walkable floor before pool cuts.
const lobes=[
  [450,640,52,51],[449,572,94,70],[397,501,99,79],[334,421,92,94],
  [222,432,117,69],[151,358,75,92],[185,279,99,70],[286,254,104,51],
  [405,260,120,120],[456,169,93,54],[519,309,120,70],[593,421,89,116],
  [680,488,124,80],[774,425,98,81],[753,322,58,96],[761,237,124,85],
  [634,213,94,48],[541,497,77,51],

  // A meandering dry feeder and the red silt gallery.
  [171,191,49,80],[222,133,80,49],[291,64,64,82],[238,-4,83,52],
  [185,-99,86,106],[286,-198,166,125],[400,-146,127,102],
  [458,-239,106,118],[220,-335,93,89],[185,-432,63,72],
  [346,-401,64,106],[420,-473,103,52],[518,-506,73,60],
  // Pillars on a cross joint and a collapsed side branch.
  [636,-531,112,109],[794,-507,166,132],[873,-583,118,101],
  [926,-429,131,119],[745,-352,100,98],[675,-237,64,82],
  [694,-130,54,82],[766,-65,89,59],[804,44,46,96],[783,129,61,67],
  [1042,-530,77,47],[1147,-553,81,68],[1188,-458,55,78],
  // Flooded eastern trough and side pools.
  [1098,-377,123,63],[1236,-284,136,123],[1390,-361,174,144],
  [1510,-251,143,130],[1398,-156,166,119],[1260,-130,116,94],
  [1157,-54,67,71],[1091,16,77,52],[1015,102,65,80],[924,175,84,49],
  [1470,-525,65,78],[1552,-608,104,75],[1675,-530,69,96],
  // Far fault and ochre fingers.
  [1651,-174,81,56],[1739,-114,80,80],[1711,-12,59,87],
  [1752,106,106,103],[1666,184,143,96],[1775,260,115,92],
  [1546,277,86,92],[1479,371,77,63],[1345,377,107,44],
  [1219,321,76,81],[1136,358,80,56],[1044,444,83,92],[915,459,95,47],
  [1756,390,51,77],[1809,472,97,72]
] as const
const islands=[[326,-195,57,49],[824,-444,56,48],[1353,-254,55,38],[1714,203,35,24]] as const
// Positions are persistent native world coordinates. Keep the first spring
// near the old approach and leave shallow crossing sills between basins.
export const basins=[
  [407,212,76,36],[436,260,97,40],[451,307,68,25],
  [764,211,58,32],[148,373,42,24],[656,-507,58,37],
  [1372,-376,122,63],[1463,-323,105,66],[1497,-253,96,52],
  [1435,-195,95,45],[1357,-147,103,47],[1247,-181,64,57],
  [1233,-269,76,43],[1549,-609,70,40],[1778,111,48,37]
] as const
type Oval=readonly [number,number,number,number]
function buckets(shapes:readonly Oval[],pad:number){
  const cells:Oval[][]=[]
  for(const shape of shapes){
    const [a,b,w,h]=shape
    for(let i=(a-w-pad)>>7;i<=(a+w+pad)>>7;i++)
      for(let j=(b-h-pad)>>7;j<=(b+h+pad)>>7;j++)
        (cells[i+3+(j+10)*24]??=[]).push(shape)
  }
  const empty:Oval[]=[]
  return (x:number,y:number)=>cells[(x>>7)+3+((y>>7)+10)*24]??empty
}
const chambers=buckets(lobes,56),wet=buckets(basins,54)
export function relief(x:number,y:number){
  let d=-500
  for(const [a,b,w,h] of chambers(x,y)){
    d=Math.max(d,(1-Math.sqrt(((x-a)/w)**2+((y-b)/h)**2))*Math.min(w,h))
  }
  if(d<-38)return -38
  for(const [a,b,w,h] of islands)if(Math.abs(x-a)<w+100&&Math.abs(y-b)<h+100)
    d=Math.min(d,(Math.sqrt(((x-a)/w)**2+((y-b)/h)**2)-1)*h)
  return d+31*(noise(x,y,44,17)-.5)+14*(noise(x,y,15,9)-.5)+5*(noise(x,y,5,8)-.5)
}
// Signed distance proxy for dry stains, overflow and water depth.
export function waterline(x:number,y:number){
  const local=wet(x,y)
  if(!local.length)return -38
  const u=x+20*(noise(x,y,42,47)-.5),v=y+19*(noise(x,y,35,12)-.5)
  let d=-48
  for(const [a,b,w,h] of local)
    d=Math.max(d,(1-Math.sqrt(((u-a)/w)**2+((v-b)/h)**2))*Math.min(w,h))
  // Rimstone dams slow the water without sealing off the overflow.
  if(d>0&&x>318&&x<542&&y>206&&y<316){
    const lip=terrace(x,y)
    d=Math.min(d,Math.abs(lip)*1.32+1+9*noise(x,y,17,20))
  }
  return d+7*(noise(x,y,12,13)-.5)+2*(noise(x,y,4,32)-.5)
}
export function terrace(x:number,y:number){
  const a=y-240+.004*(x-409)**2+11*(noise(x,0,19,17)-.5)
  const b=y-285+.004*(x-438)**2+11*(noise(x,9,19,17)-.5)
  return Math.abs(a)<Math.abs(b)?a:b
}
export const depthFrom=(d:number)=>Math.max(0,d*.055)
export const towers=[
  [246,419,14,47],[354,233,11,38],[516,298,16,70],[706,464,18,107],
  [251,-239,21,119],[405,-108,12,47],[187,-359,16,73],
  [758,-548,29,164],[899,-528,16,80],[719,-416,21,131],[960,-382,24,149],
  [1159,-324,14,65],[1388,-447,18,90],[1537,-167,16,89],[1276,-90,22,106],
  [1659,142,16,69],[1791,241,23,136],[1591,243,17,88],[1812,480,16,61],
  [1016,468,13,52]
] as const
// The pool shader keeps the continuous depth field. Feet only need the
// wet state, using the existing shallow-water speed band.
const depth=(x:number,y:number)=>waterline(x,y)>0?1:0
export type Boulder=Position & {radius:number}
export function cavernSpace(impassableWater?:(x:number,y:number)=>boolean){
  // Only the large wall-foot boulders keep their original six-pixel
  // setback. Loose rubble and submerged gravel never enter this index.
  const bases=new Index<Boulder>(48)
  function free(x:number,y:number){
    const d=relief(x,y)
    if(d<=3||impassableWater?.(x,y)&&depth(x,y)>0)return false
    if(d<=6)for(const b of bases.near(x,y,22)){
      if(((x-b.x)/b.radius)**2+((y-b.y)/(b.radius*.36))**2<1)return false
    }
    return !towers.some(([a,b,w])=>Math.abs(x-a)<w+4&&
      ((x-a)/(w*.82+4))**2+((y-b)/(w*.27+3))**2<1)
  }
  return {skimEdges:true,depth,spawn:()=>({...landing}),free,bases}
}
export function cross(p:Position,inside:boolean,dy:number){
  return inside?dy>0&&p.y>=652&&Math.abs(p.x-450)<41:
    dy<0&&Math.abs(p.x-ridge.x)<20&&p.y>=ridge.y-10&&p.y<ridge.y+6
}
