import catalog from '../../assets/cottage/frames.json' with {type:'json'}
import { frames, species, stageOf, type Species } from '../data/woodland'
import { habitat } from './habitat'
import { randomStream } from './meadow'
import { shadeAt, type Item, type Woodland } from './woodland'
import type { Position } from './spatial'
import type { Terrain } from './terrain'

export const yardFrames:Record<string,number[]>=catalog
export const parts={
  support:'Structural supports',foundation:'Foundation',frame:'Wall framing',west:'Left siding',
  east:'Right siding',trim:'Trim',rafters:'Rafters',deck:'Roof boards',shingles:'Roof covering',
  chimney:'Chimney',door:'Front door',left:'Left window',right:'Right window',
  shutterL:'Left shutters',shutterR:'Right shutters',floor:'Porch floor',posts:'Porch posts',
  rail:'Railings',steps:'Steps',stains:'Surface wear',ivy:'Climbing vines',
}
export type Part=keyof typeof parts
export const order=Object.keys(parts) as Part[]
export const conditions=['Decayed','Damaged','Patched','Restored']
const paint=['Weathered','Warm white','Brick red','Forest']
const siding=['Cream boards','Rough timber','White batten','Painted red']
const masonry=['Brick','Stone']
const shutters=['Sage','Forest','Muted blue','Red']
export const finishes:Partial<Record<Part,string[]>>={
  trim:paint,rail:paint,foundation:masonry,chimney:masonry,west:siding,east:siding,
  door:['Timber','Sage','Muted blue','Red'],shingles:['Wood','Slate','Corrugated'],
  shutterL:shutters,shutterR:shutters,
}
export const variants=['Discovered','Recovered','Flourishing']
export const paving=['Cobble','Flagstone','Brick','Gravel','Stepping stones','Boardwalk','Patio']
export const boundaries=['Timber','Split rail','Pickets','Refined','Stone','Brick','Hedge']
export const gardens=['Abandoned','Compacted','Cleared','Tilled','Dry','Moist','Fertile']
export type Soil={cultivation:'idle'|'compacted'|'cleared'|'tilled',moisture:number,fertility:number}
export function soil(sample:number):Soil{
  const cultivation=sample===0?'idle':sample===1?'compacted':sample===2?'cleared':'tilled'
  return {cultivation,moisture:sample===5?.85:sample===4?.08:.4,fertility:sample===6?.9:.35}
}
export type Rect=[number,number,number,number]
export const limits:Rect=[50,55,18,13]
export const cottage={
  id:'meadow.cottage',orientation:'south',placement:[55,57,7,4] as Rect,
  collision:[55,57,7,3] as Rect,visual:[55,55.25,7,6] as Rect,
  entrance:[58,60,1,1] as Rect,clearance:[57,61,3,2] as Rect,scene:'CottageInterior',
  sockets:{west:[52,57,3,3],east:[62,57,3,3],rear:[56,55,5,2]} satisfies Record<string,Rect>,
}
export const shed:Rect=[63,55,3,3],well:Rect=[52,60,2,2],garden:Rect=[61,63,5,3]
export const occupied=[cottage.placement,shed,well,garden]
export const openings=[cottage.entrance,cottage.clearance,[64,58,1,1],[52,62,2,1]] as Rect[]
export const intersects=([x,y,w,h]:Rect,[a,b,c,d]:Rect)=>x<a+c&&x+w>a&&y<b+d&&y+h>b
export function snap(p:Position):Rect{return [Math.floor(p.x/32),Math.floor(p.y/32),2,2]}
export function checkSite(rect:Rect,obstacles:Item[]=[]){
  const [x,y,w,h]=rect,[a,b,c,d]=limits
  if(x<a||y<b||x+w>a+c||y+h>b+d)return 'Outside boundary'
  if(openings.some(o=>intersects(rect,o)))return 'Reserved access'
  if(occupied.some(o=>intersects(rect,o)))return 'Occupied'
  if(obstacles.some(o=>!o.removed && o.rx && intersects(rect,[(o.x-o.rx)/32,(o.y-o.ry)/32,o.rx/16,o.ry/16])))return 'Obstacle'
  return 'Clear'
}
export function preview(stage=0){
  const layers={} as Record<Part,{state:number,material:number,visible:boolean}>
  for(const id of order){
    const material=stage===2 && ['door','trim','rail','shingles'].includes(id)?1:0
    const state=stage===2?3:stage===0?0:['door','left','right','steps','posts'].includes(id)?3:
      ['ivy','stains'].includes(id)?1:2
    layers[id]={state,material,visible:true}
  }
  return {stage,layers,plants:true,plan:false,ghost:[62,60,2,2] as Rect,extension:false,
    fence:stage===2?2:1,surface:stage===2?1:0,age:[3,1,0][stage]!,gate:stage===0?1:0,
    soil:[0,2,6][stage]!,sample:'',solo:'' as Part|''}
}
export type Home=ReturnType<typeof preview>
export function component(id:Part,home:Home){
  const {state,material,visible}=home.layers[id]
  if(!visible || home.solo && home.solo!==id || (id==='ivy'&&!home.plants))return
  if((id==='ivy'||id==='stains')&&state===3)return
  return id+'_'+state+'_'+material
}
// Cardinal mask N E S W. The same vertex rule serves paving and boundary posts.
export const directions=[[0,-1],[1,0],[0,1],[-1,0]] as const
export function mask(x:number,y:number,has:(x:number,y:number)=>boolean){
  return directions.reduce((n,[a,b],i)=>n+(has(x+a,y+b)?1<<i:0),0)
}
export const walk:Position[]=[]
for(let x=46;x<=58;x++)walk.push({x,y:64})
walk.push({x:58,y:63},{x:58,y:62},{x:58,y:61},{x:53,y:63},{x:53,y:62},{x:59,y:64},{x:60,y:64})
export const onWalk=(x:number,y:number)=>walk.some(p=>p.x===x&&p.y===y)
export const anchor={x:58.5*32,y:61*32}
export const visit={x:anchor.x,y:anchor.y-55}

// Preserve IDs and random streams in the approved population. The only
// suppression is local to occupied ground and the short access path.
export function integrate(world:Woodland,field:Terrain){
  const {items,index,trees,seed}=world
  const rand=randomStream(seed+889)
  for(const o of index.query(46*32,55*32,67*32,66*32)){
    const x=o.x/32,y=o.y/32
    if(occupied.some(b=>intersects([x-.1,y-.1,.2,.2],b))||onWalk(Math.floor(x),Math.floor(y)))
      o.removed=true
  }
  function add(x:number,y:number,key:string,kind?:Species,stage=0){
    const rx=kind?species[kind].trunk:0
    const o:Item={id:items.length,x,y,key,layer:kind?'tree':'floor',rx,ry:Math.ceil(.64*rx),
      shade:kind?species[kind].shade:0,radius:kind?frames[key]![2]!/2:0,stage,removed:false}
    if(kind){o.species=kind;trees.add(o)}
    index.add(o)
    items.push(o)
  }
  const fringe:[number,number,Species,number][]=[
    [51.9,56.2,'oak',6],[54,55.9,'magnolia',4],[55.6,54.9,'loblolly',6],
    [58.3,54.8,'oak',7],[61.5,55.3,'magnolia',5],[66.9,57.2,'oak',4],
    [50.2,60.4,'loblolly',4],[51.2,66.6,'oak',5],[66.9,66.2,'magnolia',4],
  ]
  for(const [a,b,kind,n] of fringe){
    const x=Math.round(32*a+rand()*10-5),y=Math.round(32*b+rand()*10-5)
    if(field.sample(x,y).worn>.1||trees.near(x,y,42).some(o=>!o.removed))continue
    add(x,y,kind+'_'+n,kind,stageOf(n))
  }
  // Perimeter thickets, with damp shade under trees and sunny seed heads at the margin.
  for(const [x0,y0] of [[52,57],[55,56],[59,55.4],[62,56],[66,58],[50,61],[51,66],[66.5,65],[64,67]] as const){
    for(let i=0;i<21;i++){
      const x=Math.floor(x0*32+(rand()+rand()-1)*83),y=Math.floor(y0*32+(rand()+rand()-1)*49)
      if(occupied.some(b=>intersects([x/32-.2,y/32-.2,.4,.4],b))||field.sample(x,y).worn>.05||
         index.near(x,y,8).some(o=>!o.removed))continue
      const s=habitat(x,y,seed),shade=shadeAt(trees,x,y)
      const bank=s.moisture+shade>.94?['fern','frond','thicket','moss']:['grass','shrub','purple','goldenrod','clover']
      add(x,y,bank[Math.floor(rand()*bank.length)]!)
    }
  }
  return world
}
