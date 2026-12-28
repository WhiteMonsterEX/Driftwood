import { anchor,order,parts,type Home,type Part } from './homestead'
import { bench,items,plans,reach,type Id } from '../data/reclaim'
import { count,pay } from '../entities/inventory'
import { selected,type Progress } from '../core/progress'
import { construction,dependency } from '../data/restoration'
import type { Position } from './spatial'

export function section(at:Position){
  const u=at.x-anchor.x,v=at.y-anchor.y
  return order.find(id=>{
    const [x,y,w,h]=plans[id].area
    return u>=x&&u<=x+w&&v>=y&&v<=y+h
  })??(Math.abs(u)<104&&v>=-168&&v<=0?'door':undefined)
}
export function atHouse(p:Position){
  const y=p.y-anchor.y
  return y>=bench.front&&y<=bench.back&&Math.abs(p.x-anchor.x)<=bench.side
}
export function worksite(id:Part){
  const [x,,w]=plans[id].area
  return {x:anchor.x+Math.round((x+w/2)*.72),y:anchor.y+6}
}
export function checkRepair(data:Progress,p:Position,id:Part){
  const rank=data.parts[id]??0,step=construction[id][rank]
  if(!step)return 'Complete'
  const site=worksite(id)
  if(!atHouse(p)||Math.hypot(p.x-site.x,p.y-site.y)>reach.work)
    return 'Move to the front '+(site.x<anchor.x-20?'left':site.x>anchor.x+20?'right':'steps')
  if(selected(data)!==step.tool)return 'Equip '+items[step.tool].name.toLowerCase()
  const needs=dependency(id,rank)
  if(needs&&(data.parts[needs.part]??0)<needs.rank)return (needs.rank===3?'Restore ':'Stabilize ')+parts[needs.part].toLowerCase()+' first'
  if(Object.entries(step.cost).some(([key,n])=>count(data.pack,key as Id)<n))return 'More materials needed'
  return ''
}
export function repair(data:Progress,home:Home,p:Position,id:Part,expected:number){
  if((data.parts[id]??0)!==expected||checkRepair(data,p,id)||!pay(data.pack,construction[id][expected]!.cost))return false
  data.parts[id]=home.layers[id].state=expected+1
  return true
}
