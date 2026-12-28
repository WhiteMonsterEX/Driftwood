import { construction } from '../data/restoration'
import { rooms,type Room,type Surface } from '../data/interior'
import { items,type Cost,type Tool } from '../data/reclaim'
import { finishes,parts,order,type Part,type Home } from '../world/homestead'
import type { Progress } from './progress'

export const restoration=()=>({found:[] as string[],finishes:{} as Partial<Record<Part,number>>})
const surfaceKey=(room:Room,s:Surface)=>s.shared?'exterior/'+s.shared:room+'/'+s.key
const keys=new Set([...order.map(id=>'exterior/'+id),...Object.entries(rooms).flatMap(([room,plan])=>plan.surfaces.map(s=>surfaceKey(room as Room,s)))])
export function validRestoration(r:ReturnType<typeof restoration>,ranks:Progress['parts']){
  return !!r&&Array.isArray(r.found)&&r.found.length<=keys.size&&new Set(r.found).size===r.found.length&&
    r.found.every(k=>keys.has(k))&&!!r.finishes&&Object.getPrototypeOf(r.finishes)===Object.prototype&&
    Object.entries(r.finishes).every(([id,n])=>ranks[id as Part]===3&&Number.isInteger(n)&&n>=0&&n<(finishes[id as Part]?.length??0))
}
function discover(d:Progress,key:string){
  if(!d.restoration.found.includes(key))d.restoration.found.push(key)
}
export function discoverExterior(d:Progress,id:Part){discover(d,'exterior/'+id)}
export function discoverSurface(d:Progress,room:Room,s:Surface){discover(d,surfaceKey(room,s))}
export function migrateProjects(d:Progress){
  for(const id of order)if(d.parts[id])discoverExterior(d,id)
  for(const room of ['cottage','shed'] as const)for(const s of rooms[room].surfaces)
    if(d.inside.repairs[room+'.'+s.key]||s.shared&&d.parts[s.shared])discoverSurface(d,room,s)
}
export function customize(d:Progress,home:Home,id:Part,n:number){
  if(d.parts[id]!==3||!Number.isInteger(n)||n<0||n>=(finishes[id]?.length??0))return false
  d.restoration.finishes[id]=home.layers[id].material=n
  return true
}
export type Project={key:string,title:string,rank:number,steps:{label:string,tool:Tool,cost:Cost}[],observation:string}
export function projects(d:Progress):Project[]{
  const list:Project[]=[]
  for(const id of order){
    const key='exterior/'+id
    if(d.restoration.found.includes(key))list.push({key,title:parts[id],rank:d.parts[id]??0,steps:construction[id],
      observation:'I need to '+construction[id][0]!.label.toLowerCase()+' before finishing this part of the cottage.'})
  }
  for(const room of ['cottage','shed'] as const)for(const s of rooms[room].surfaces){
    if(s.shared)continue
    const key=surfaceKey(room,s)
    if(d.restoration.found.includes(key))list.push({key,title:rooms[room].title+' · '+s.title,rank:d.inside.repairs[room+'.'+s.key]??0,
      steps:interiorSteps(s),observation:'I noticed damage to the '+s.title.toLowerCase()+'. It needs attention.'})
  }
  return list
}
export function interiorSteps(s:Surface){
  if(s.shared)return construction[s.shared]
  const labels:Record<Surface['kind'],[string,string,string]>={floor:['Lift damaged flooring','Repair the subfloor','Lay new flooring'],wall:['Strip damaged finish','Patch and brace wall','Refinish wall'],pane:['Clear broken pane','Repair window frame','Fit glass'],frame:['Clear rotten timber','Brace structure','Install timber'],door:['Remove loose fittings','Repair doorway','Hang door']}
  const bills:Record<Surface['kind'],[Cost,Cost,Cost]>={floor:[{},{wood:2},{wood:2}],wall:[{},{wood:1},{fiber:1,wood:1}],pane:[{},{wood:2},{wood:1}],frame:[{},{wood:3},{wood:3}],door:[{},{wood:2},{wood:2}]}
  return labels[s.kind].map((label,i)=>({label,tool:'hammer' as const,cost:bills[s.kind][i]!}))
}
export function billText(cost:Cost){return Object.entries(cost).map(([id,n])=>n+' '+items[id as keyof Cost].name.toLowerCase()).join(', ')||'No materials'}
