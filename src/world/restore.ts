import { anchor,order,parts,type Home,type Part } from './homestead'
import { bench,items,plans,reach,type Id } from '../data/reclaim'
import { count,pay } from '../entities/inventory'
import { selected,type Progress } from '../core/progress'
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
  const rank=data.parts[id]??0,plan=plans[id],tool=id==='ivy'?'sickle':'hammer'
  if(rank===3)return 'Complete'
  const site=worksite(id)
  if(!atHouse(p)||Math.hypot(p.x-site.x,p.y-site.y)>reach.work)
    return 'Move to the front '+(site.x<anchor.x-20?'left':site.x>anchor.x+20?'right':'steps')
  if(selected(data)!==tool)return 'Equip '+items[tool].name.toLowerCase()
  if(plan.requires&&(data.parts[plan.requires]??0)<1)return 'Stabilize '+parts[plan.requires].toLowerCase()+' first'
  if(Object.entries(plan.cost).some(([key,n])=>count(data.pack,key as Id)<n))return 'More materials needed'
  return ''
}
export function repair(data:Progress,home:Home,p:Position,id:Part,expected:number){
  if((data.parts[id]??0)!==expected||checkRepair(data,p,id)||!pay(data.pack,plans[id].cost))return false
  data.parts[id]=home.layers[id].state=expected+1
  return true
}
