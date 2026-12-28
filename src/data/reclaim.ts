import { crops,kits,varieties,type FarmItem } from './agriculture'
import { furniture,type Furnishing } from './interior'
import type { Part } from '../world/homestead'
import type { Facing } from './player'

export const bag={slots:24,bar:8,stack:99}
export const tools=['axe','pick','sickle','hammer','hoe','can'] as const
export type Tool=typeof tools[number]
export type Material='clay'|'iron'|'quartz'|'wood'|'stone'|'fiber'|'salvage'|'glass'|'lumber'
export type Id=Tool|Material|Furnishing|FarmItem
export type Cost=Partial<Record<Material,number>>
export const isTool=(id?:Id):id is Tool=>tools.some(k=>k===id)
function entry(name:string,description:string,index:number,action=''){
  return {name,description,category:action?'tool':'resource',limit:action?1:bag.stack,
    icon:index,pickup:index,equipped:action?index:null,action}
}
const furnishingItems=Object.fromEntries(Object.entries(furniture).map(([key,s])=>
  [key,{...entry(s.name,'Place indoors · '+s.layer+' · '+s.w+' × '+s.h,0),category:'furniture',limit:1}]
)) as Record<Furnishing,ReturnType<typeof entry>>
const farmItems=Object.fromEntries([
  ...Object.entries(kits).map(([k,name])=>[k,{...entry(name,'Use on tilled earth. Hammer to recover fittings.',0),category:'garden'}]),
  ...varieties.flatMap(k=>{
    const c=crops[k]
    const seed=k==='potato'?'Seed potato':k==='strawberry'?'Strawberry crown':c.name+' seeds'
    return [[k,{...entry(c.name,'Fresh garden produce.',0),category:'produce'}],
      [c.seed,{...entry(seed,c.support?'Requires a '+c.support:c.span>1?'Needs two tilled tiles side by side.':'Plant in tilled soil.',0),category:'seed'}]]
  })
]) as Record<FarmItem,ReturnType<typeof entry>>
export const items={
  ...farmItems,
  hoe:entry('Garden hoe','Prepare cleared ground for planting.',0,'Till'),
  can:entry('Watering can','Refill at the well. Water one cultivated tile.',0,'Water'),
  ...furnishingItems,
  lumber:entry('Dressed lumber','Planed stock for the joiner’s bench.',0),
  axe:entry('Worn axe','Fell trees and split deadwood or stumps.',0,'Chop'),
  pick:entry('Pickaxe','Crack loose inland rocks for stone.',1,'Break'),
  sickle:entry('Sickle','Cut weeds, brush and climbing vines.',2,'Cut'),
  hammer:entry('Claw hammer','Repair the cottage or take broken furniture apart.',3,'Dismantle'),
  wood:entry('Wood','Sound timber for boards, beams and steps.',4),
  clay:entry('Russet clod','Study a sample in the shed.',5),
  iron:entry('Rust-streaked rock','Study a sample in the shed.',5),
  quartz:entry('Glassy nodule','Study a sample in the shed.',5),
  stone:entry('Stone','For the foundation and chimney.',5),
  fiber:entry('Plant fiber','Pack openings and patch worn surfaces.',6),
  salvage:entry('Salvage','Reusable fittings for the roof and door.',7),
  glass:entry('Glass fragments','Fit salvaged glass into window frames.',8),
}
export const reach={hand:44,collect:38,work:65,inspect:86,aim:13,cone:-.25,
  sweep:{hoe:42,can:42,axe:45,pick:44,sickle:40,hammer:40},lineStep:2}
export const swing={
  hoe:{duration:400,impact:.55,cooldown:40,arc:90},
  can:{duration:440,impact:.5,cooldown:40,arc:40},
  axe:{duration:430,impact:.61,cooldown:65,arc:115},
  pick:{duration:410,impact:.62,cooldown:60,arc:124},
  sickle:{duration:310,impact:.5,cooldown:50,arc:109},
  hammer:{duration:380,impact:.59,cooldown:65,arc:93},
}
export const toolPivot={x:4,y:17}
export const grip:Record<Facing,{x:number,y:number,angle:number,flip:number,behind:boolean}>={
  north:{x:7,y:-23,angle:-12,flip:1,behind:true},
  south:{x:-7,y:-16,angle:73,flip:-1,behind:false},
  west:{x:-7,y:-18,angle:35,flip:-1,behind:false},
  east:{x:7,y:-18,angle:35,flip:1,behind:false},
}
export const balance={
  treeHits:[2,3,5,7,10],treeWood:[2,3,6,10,15],stumpHits:3,stumpWood:4,
  rockHits:4,rockStone:9,largeRockHits:6,largeStone:13,logHits:4,logWood:6,
  shrubHits:2,weedHits:1,fall:730,
  rocks:['rock','stone','moss_rock','boulder'],loose:['branch','twigs','sticks','bough','earth3'],
  bushes:['thicket','shrub','bush','berry'],pebbles:['earth0','earth1'],
}
export const finds:Record<Tool,[number,number]>={
  hoe:[108,57],can:[176,57],axe:[-115,24],pick:[-182,53],sickle:[64,97],hammer:[216,-35],
}
// Only these existing derelict props have a harvest interaction.
export const remnants:Record<string,{x:number,y:number,name:string,tool:Tool|null,hits:number,yield:Cost,bound?:string}>={
  lattice:{x:96,y:87,name:'Split trellis',tool:'axe',hits:2,yield:{wood:4}},
  gravel:{x:208,y:103,name:'Field stones',tool:'pick',hits:2,yield:{stone:3}},
  chair:{x:184,y:-56,name:'Broken chair',tool:'hammer',hits:2,yield:{salvage:4,wood:3},bound:'chair'},
  barrow:{x:52,y:157,name:'Rusted cart',tool:'hammer',hits:4,yield:{salvage:6,wood:5},bound:'cart'},
  old_rocker:{x:-62,y:2,name:'Split rocker',tool:'hammer',hits:3,yield:{salvage:3,wood:5}},
  boards:{x:-98,y:22,name:'Loose boards',tool:null,hits:1,yield:{wood:6}},
  shards:{x:63,y:18,name:'Broken pane',tool:null,hits:1,yield:{glass:6}},
  hinges:{x:28,y:7,name:'Old hinges',tool:null,hits:1,yield:{salvage:4}},
  scatter:{x:79,y:14,name:'Rubble',tool:null,hits:1,yield:{stone:6}},
  shingles:{x:52,y:5,name:'Loose shingles',tool:null,hits:1,yield:{wood:4}},
  dead:{x:165,y:105,name:'Dry weeds',tool:'sickle',hits:1,yield:{fiber:3}},
}
export const states=['Deteriorated','Damaged','Rough repair','Restored']
type Plan={area:[number,number,number,number],cost:Cost,requires?:Part}
export const plans:Record<Part,Plan>={
  support:{area:[-98,-15,70,15],cost:{wood:6}},
  foundation:{area:[28,-15,70,15],cost:{stone:6}},
  frame:{area:[-22,-76,44,45],cost:{wood:4},requires:'support'},
  west:{area:[-88,-75,21,38],cost:{wood:5}},
  east:{area:[82,-75,19,38],cost:{wood:5}},
  trim:{area:[-44,-143,88,48],cost:{wood:2}},
  rafters:{area:[-91,-144,55,55],cost:{wood:5},requires:'frame'},
  deck:{area:[33,-125,60,36],cost:{wood:4},requires:'rafters'},
  shingles:{area:[-40,-155,100,55],cost:{wood:6,salvage:2},requires:'deck'},
  chimney:{area:[60,-177,26,50],cost:{stone:3}},
  door:{area:[-18,-73,35,47],cost:{wood:3,salvage:1}},
  left:{area:[-69,-70,24,29],cost:{glass:1,wood:2}},
  right:{area:[46,-70,24,29],cost:{glass:1,wood:2}},
  shutterL:{area:[-81,-71,14,28],cost:{wood:2}},
  shutterR:{area:[72,-71,10,28],cost:{wood:2}},
  floor:{area:[-84,-24,55,9],cost:{wood:4}},
  posts:{area:[25,-75,10,58],cost:{wood:4}},
  rail:{area:[-82,-42,49,18],cost:{wood:4}},
  steps:{area:[-27,-26,53,29],cost:{wood:3}},
  stains:{area:[33,-82,68,4],cost:{fiber:2}},
  ivy:{area:[-105,-152,27,64],cost:{}},
}
export const bench={front:-34,back:66,side:124}
