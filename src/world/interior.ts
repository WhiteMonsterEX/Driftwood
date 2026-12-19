import { buildings,furniture,originals,rooms,type Room,type Piece } from '../data/interior'
import type { Position } from './spatial'
import type { Rect } from './homestead'
import type { Progress } from '../core/progress'
import { movement } from '../data/player'

export const contains=([x,y,w,h]:Rect,p:Position)=>p.x>=x&&p.x<x+w&&p.y>=y&&p.y<y+h
export const area=(p:Piece):Rect=>[p.x,p.y,furniture[p.id].w,furniture[p.id].h]
export const pixels=([x,y,w,h]:Rect):Rect=>[x*32,y*32,w*32,h*32]
export function gap(p:Position,[x,y,w,h]:Rect){
  return Math.hypot(Math.max(0,x-p.x,p.x-x-w),Math.max(0,y-p.y,p.y-y-h))
}
export const overlap=([x,y,w,h]:Rect,[a,b,c,d]:Rect)=>x<a+c&&a<x+w&&y<b+d&&b<y+h
export const entrance=(p:Position)=>buildings.find(room=>contains(rooms[room].entry,p))
export const getPiece=(d:Progress,key:string)=>d.inside.edits[key]??originals[key]
export const layout=(d:Progress,r:Room)=>Object.values({...originals,...d.inside.edits}).filter(p=>p.room===r)
export const support=(p:Piece,list:Piece[])=>list.find(q=>furniture[q.id].surface&&contains(area(q),p))
export function bounds(p:Piece):Rect{
  const [x,y,w,h]=furniture[p.id].foot
  return [x+32*p.x,y+32*p.y,w,h]
}
const feet=({x,y}:Position):Rect=>[x-movement.feet.x,y-movement.feet.y,2*movement.feet.x,2*movement.feet.y]
export function indoors(room:Room,list:Piece[]){
  const plan=rooms[room]
  const solids=[...plan.walls.map(pixels),...list.filter(p=>furniture[p.id].layer==='solid').map(bounds)]
  return {depth:()=>0,spawn:()=>({...plan.arrival}),free(x:number,y:number){
    const rect=feet({x,y})
    return x>=9&&x<=plan.w*32-9&&y>=68&&y<=plan.h*32-7&&!solids.some(s=>overlap(rect,s))
  }}
}
// Reserve an unbroken tile-wide route from every open cell to the south threshold.
function routes(room:Room,list:Piece[]){
  const plan=rooms[room],open=new Set<number>(),w=plan.w
  const blocked=[...plan.walls,...list.filter(p=>furniture[p.id].layer==='solid').map(area)]
  for(let y=2;y<plan.h;y++)for(let x=0;x<w;x++)if(!blocked.some(r=>contains(r,{x,y})))open.add(y*w+x)
  const queue=[(plan.h-1)*w+w/2]
  if(!open.delete(queue[0]!))return false
  for(const i of queue)for(const k of [i-w,i+w,...i%w?[i-1]:[],...i%w<w-1?[i+1]:[]])
    if(open.delete(k))queue.push(k)
  return !open.size
}
export function invalid(room:Room,list:Piece[],actor?:Position){
  const plan=rooms[room]
  for(const p of list){
    const spec=furniture[p.id],a=area(p),wall=spec.layer==='wall'
    if(p.x<0||p.x+spec.w>plan.w||p.y+spec.h>plan.h||(wall?p.y!==1:spec.layer==='top'?p.y<1:p.y<2))
      return wall?'Mount on the back wall':'Outside the room'
    if(plan.walls.some(w=>overlap(a,w)))return 'Partition in the way'
    if(overlap(pixels(a),plan.exit))return 'Keep the doorway clear'
    if(list.some(q=>q!==p&&furniture[q.id].layer===spec.layer&&overlap(a,area(q))))return 'Already occupied'
    if(spec.layer==='top'&&!support(p,list))return 'Needs a table, crate, counter or shelf'
    if(spec.layer==='solid'&&actor&&overlap(feet(actor),bounds(p)))return 'Step aside first'
    if(wall){
      const pane=plan.surfaces.find(s=>s.kind==='pane'&&overlap(a,s.area))
      if(p.id==='curtains'?p.x!==pane?.area[0]:!!pane)return 'Fit drapes to a window, leave glass clear'
    }
  }
  return routes(room,list)?'':'Leave a route to the door'
}
