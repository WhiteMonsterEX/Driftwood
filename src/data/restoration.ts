// Construction stages retain the legacy zero–three rank for every component.
// All bills use existing inventory IDs; empty preparation stages still require a tool.
import { plans,type Cost,type Tool } from './reclaim'
import type { Part } from '../world/homestead'
export type Step={label:string,tool:Tool,cost:Cost}
const sequence=(labels:[string,string,string],bills:[Cost,Cost,Cost],tool:Tool='hammer'):Step[] =>
  labels.map((label,i)=>({label,tool,cost:bills[i]!}))
const timber=(id:Part,labels:[string,string,string])=>sequence(labels,[{},plans[id].cost,plans[id].cost])
const window=()=>sequence(['Remove broken glass','Rebuild window frame','Glaze window'],[{},{wood:2},{glass:1}])
export const construction:Record<Part,Step[]>={
  support:timber('support',['Remove rotten blocks','Brace the frame','Fit sound supports']),
  foundation:sequence(['Clear crumbling joints','Replace loose masonry','Point the foundation'],[{},{stone:6},{stone:3,clay:1}]),
  frame:timber('frame',['Strip rotten studs','Brace wall frame','Fit replacement timber']),
  west:timber('west',['Strip rotten siding','Fit replacement boards','Refinish left siding']),
  east:timber('east',['Strip rotten siding','Fit replacement boards','Refinish right siding']),
  trim:timber('trim',['Lift broken trim','Cut sound trim','Fit and finish trim']),
  rafters:timber('rafters',['Remove split rafters','Brace roof timbers','Fit new rafters']),
  deck:timber('deck',['Lift rotten roof boards','Fit roof decking','Close the remaining gaps']),
  shingles:sequence(['Strip loose roofing','Lay replacement shakes','Secure roof covering'],[{},{wood:6},{wood:4,salvage:2}]),
  chimney:sequence(['Clear loose masonry','Rebuild damaged courses','Point the joints'],[{},{stone:3},{stone:3,clay:1}]),
  door:sequence(['Remove broken fittings','Repair door frame','Hang sound door'],[{},{wood:3},{wood:3,salvage:1}]),
  left:window(),right:window(),
  shutterL:timber('shutterL',['Remove rotten slats','Rebuild shutters','Hang shutters']),
  shutterR:timber('shutterR',['Remove rotten slats','Rebuild shutters','Hang shutters']),
  floor:timber('floor',['Lift rotten porch boards','Reinforce floor joists','Lay sound flooring']),
  posts:timber('posts',['Remove rotten sections','Brace porch roof','Install new posts']),
  rail:timber('rail',['Remove loose rails','Fit posts and rails','Finish handrails']),
  steps:sequence(['Lift rotten steps','Reinforce stringers','Fit new treads'],[{},{wood:3},{wood:3}]),
  stains:sequence(['Scrub surface wear','Seal exposed timber','Finish surface'],[{},{fiber:2},{fiber:1}]),
  ivy:sequence(['Cut trailing vines','Clear climbing stems','Remove remaining roots'],[{},{},{}],'sickle'),
}
export function dependency(id:Part,rank:number):{part:Part,rank:number}|undefined{
  const part=plans[id].requires
  return part&&rank>0&&rank<3?{part,rank:rank===2?3:1}:undefined
}
