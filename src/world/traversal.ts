import { bedrock } from './cavern'
import { movement as rules, propertyBounds } from '../data/player'
import { TILE } from '../data/metrics'
import { anchor, preview, type Home } from './homestead'
import { fencePlan, fencePosts, damage, spanGeometry } from './boundary'
import { coast, WORLD_WIDTH } from './coast'
import { HEIGHT, WIDTH } from './habitat'
import { Index, type Position } from './spatial'
import type { Woodland } from './woodland'

type Solid=Position & {rx:number,ry:number,key?:string}
export const depthAt=(x:number,y:number,seed:number)=>x<WIDTH?0:coast(x/TILE,y/TILE,seed).depth
export function rate(depth:number){
  const w=rules.water
  return depth<=0?1:depth<=w.ankle?w.ankleRate:depth<=w.limit?w.shallowRate:0
}

export function boundaries(home:Home){
  const solids=new Index<Solid>()
  for(const [key,[x,y,rx,ry]] of Object.entries(propertyBounds))
    solids.add({x:x+anchor.x,y:y+anchor.y,rx,ry,key})
  const edges=fencePlan(home)
  for(const e of fencePosts(edges,home.gate))solids.add({x:e.x*TILE,y:e.y*TILE,rx:4,ry:3})
  for(const e of edges){
    const {x,y,vertical}=spanGeometry(e,home.gate)
    const half=damage(e,home.age)===3?12:16
    solids.add({x:e.x*TILE+x+(vertical?0:half),y:e.y*TILE+y+(vertical?half:0),
      rx:vertical?4:half,ry:vertical?half:2})
  }
  return solids
}

export function traversal(world:Woodland,home=preview()){
  const fixed=boundaries(home)
  const {x:fx,y:fy}=rules.feet
  const depth=(x:number,y:number)=>depthAt(x,y,world.seed)
  const dismantled=new Set<string>()
  const farm:{blocks:(x:number,y:number)=>boolean}={blocks:()=>false}
  function free(x:number,y:number,except?:number|string){
    if(bedrock(x,y)||farm.blocks(x,y)||x<fx||y<fy||x>WORLD_WIDTH-fx||y>HEIGHT-fy)return false
    for(const o of fixed.near(x,y,128))
      if(!(o.key&&(o.key===except||dismantled.has(o.key)))&&Math.abs(o.x-x)<o.rx+fx&&Math.abs(o.y-y)<o.ry+fy)return false
    for(const o of world.index.near(x,y,rules.searchRadius)){
      if(o.removed||!o.rx||o.id===except)continue
      if(((x-o.x)/(o.rx+fx))**2+((y-o.y)/(o.ry+fy))**2<1)return false
    }
    if(x<WIDTH)return true
    return [depth(x,y),depth(x-fx,y),depth(x+fx,y),depth(x,y-fy),depth(x,y+fy)]
      .every(d=>d<=rules.water.limit)
  }
  // Scan landward from the sea. Require an open westward corridor and
  // a dry pixel at the foot pivot. Try the neighboring banks on busy seeds.
  function spawn(){
    const {row,setback,inland}=rules.spawn
    for(let i=0;i<80;i++){
      const y=Math.round((row+Math.ceil(i/2)*(i%2?-1:1)*.25)*TILE)
      for(let x=171*TILE;x>149*TILE;x-=4){
        const s=coast(x/TILE,y/TILE,world.seed)
        if(s.distance>-setback||s.distance<-setback-1||s.depth>0||s.basin>.32)continue
        let clear=true
        for(let j=0;j<=inland*TILE;j+=2)if(!free(x-j,y)||depth(x-j,y)>0){clear=false;break}
        if(clear)return {x,y}
        break
      }
    }
    throw new Error('No open beach on this seed')
  }
  return {free,depth,spawn,dismantled,farm}
}
export type Traversal=Pick<ReturnType<typeof traversal>,'free'|'depth'|'spawn'> & {skimEdges?:boolean}
