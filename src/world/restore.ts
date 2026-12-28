import { anchor,parts,type Home,type Part } from './homestead'
import { bench,items,plans,reach,type Id } from '../data/reclaim'
import { count,pay } from '../entities/inventory'
import { selected,type Progress } from '../core/progress'
import hit from '../../assets/cottage/hit.json' with {type:'json'}
import { construction,dependency } from '../data/restoration'
import type { Position } from './spatial'

export function section(at:Position){
  const x=Math.floor(at.x-anchor.x+112),y=Math.floor(at.y-anchor.y+184)
  if(x<0||x>=224||y<0||y>=192)return
  const spans=hit.rows[y]!
  let id=-1
  for(let i=0;i<spans.length&&spans[i]!<=x;i+=2)id=spans[i+1]!
  return id>=0?hit.parts[id] as Part:undefined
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
