import { supplies } from './agriculture'
import type { Cost,Tool } from './reclaim'
import type { Part,Rect } from '../world/homestead'
import type { Position } from '../world/spatial'

export type Room='cottage'|'shed'
export const buildings:Room[]=['cottage','shed']
export type Layer='floor'|'solid'|'wall'|'top'
type Spec={layer:Layer,capacity:number,surface:number,seat:number,rest:number,light:number,frames:string[],foot:Rect}
function design(name:string,w=1,h=1,options:Partial<Spec>={}){
  return {name,w,h,anchor:[w*16,h*32-3] as const,layer:'solid' as Layer,capacity:0,
    surface:0,seat:0,rest:0,light:0,frames:[] as string[],foot:[2,5,w*32-4,h*32-7] as Rect,...options}
}
export const furniture={
  bed:design('Patchwork bed',2,2,{rest:48}),
  chair:design('Dining chair',1,1,{seat:4,frames:['chair','chair1']}),
  stool:design('Low stool',1,1,{seat:4}),
  settee:design('Harbor settee',2,1,{seat:5}),
  table:design('Oak table',2,1,{surface:32}),
  counter:design('Washstand',2,1,{surface:31}),
  workbench:design('Joiner’s bench',3),
  bookcase:design('Library shelves',2),
  cabinet:design('Linen cupboard',2,1,{capacity:16}),
  chest:design('Brass-bound chest',2,1,{capacity:12}),
  crate:design('Packing crate',1,1,{capacity:6,surface:25}),
  barrel:design('Coopered barrel',1,1,{capacity:8}),
  hearth:design('Stone hearth',2,1,{light:104}),
  fern:design('Bracken'),
  rug:design('Madder rug',3,2,{layer:'floor'}),
  runner:design('Sea glass rug',3,2,{layer:'floor'}),
  curtains:design('Russet drapes',2,1,{layer:'wall'}),
  shelf:design('Crockery shelf',2,1,{layer:'wall',surface:19}),
  portrait:design('Sunset landscape',1,1,{layer:'wall'}),
  rack:design('Tool rail',2,1,{layer:'wall'}),
  lamp:design('Storm lamp',1,1,{layer:'top',light:73}),
  posy:design('Wildflowers',1,1,{layer:'top'}),
  jug:design('Glazed jugs',1,1,{layer:'top'}),
}
export type Furnishing=keyof typeof furniture
export const isFurniture=(k:string):k is Furnishing=>Object.hasOwn(furniture,k)
export type Piece=Position & {uid:string,id:Furnishing,room:Room|'pack',turn:number,rank:number,on:boolean}
export type Surface={key:string,title:string,area:Rect,kind:'floor'|'wall'|'pane'|'frame'|'door',shared?:Part}
const refuse={
  web:{name:'Cobweb',tool:null,loot:{fiber:1}},
  vine:{name:'Creeper',tool:'sickle',loot:{fiber:4}},
  boards:{name:'Split boards',tool:'axe',loot:{wood:5}},
  scraps:{name:'Loose debris',tool:null,loot:{wood:2}},
  rubble:{name:'Rubble',tool:'pick',loot:{stone:4}},
  box:{name:'Crushed crate',tool:'hammer',loot:{wood:3,salvage:1}},
} satisfies Record<string,{name:string,tool:Tool|null,loot:Cost}>
type Waste=keyof typeof refuse
export const waste:Record<Waste,{name:string,tool:Tool|null,loot:Cost}>=refuse
export type Litter={key:string,id:Waste,x:number,y:number}
type Site=[string,Furnishing,number,number,number?]
type Plan={title:string,w:number,h:number,door:Position,arrival:Position,entry:Rect,exit:Rect,
  walls:Rect[],surfaces:Surface[],initial:Site[],debris:Litter[],floor:string,wall:string,expansion:Position}
const section=(key:string,title:string,area:Rect,kind:Surface['kind']='floor',shared?:Part):Surface=>
  ({key,title,area,kind,...shared?{shared}:{}})
const litter=(...list:[string,Waste,number,number][]):Litter[]=>list.map(([key,id,x,y])=>({key,id,x,y}))
export const rooms:Record<Room,Plan>={
  cottage:{title:'Cottage',w:18,h:12,door:{x:1872,y:1941},arrival:{x:288,y:354},
    entry:[1854,1917,36,34],exit:[252,335,72,49],expansion:{x:9,y:1},
    walls:[[11,2,1,3],[11,7,1,3],[12,7,3,1],[17,7,1,1]],floor:'honey',wall:'cedar',
    surfaces:[
      section('kitchen','Kitchen boards',[0,2,7,5]),section('hall','Hearth and hall',[7,2,5,5]),
      section('parlor','Sitting room',[0,7,7,5]),section('entry','Entry floor',[7,7,5,5]),
      section('sleep','Bedroom floor',[12,2,6,5]),section('store','Study and stores',[12,7,6,5]),
      section('range','Kitchen timber wall',[0,0,7,2],'wall'),section('north','Hearth wall',[7,0,5,2],'wall'),
      section('bedwall','Bedroom wall',[12,0,6,2],'wall'),
      section('bay','Kitchen window',[2,0,2,2],'pane'),section('sky','Bedroom window',[13,0,2,2],'pane'),
      section('left','West porch window',[2,11,2,1],'pane','left'),
      section('right','East porch window',[14,11,2,1],'pane','right'),
      section('posts','Structural supports',[11,2,1,3],'frame','support'),
      section('door','Front doorway',[8,11,2,1],'door','door')],
    initial:[
      ['range','hearth',9,2],['sink','counter',2,2],['pot','fern',0,2],['dishes','shelf',0,1],
      ['art','portrait',7,1],['bouquet','posy',4,4],['eat','table',4,4],['jug','jug',5,4],['north','chair',4,3],['south','chair',5,5,1],
      ['pots','shelf',9,1],['flowers','posy',9,1],['books','bookcase',0,6],['weave','rug',3,7],['couch','settee',2,8],
      ['stand','crate',1,9],['light','lamp',1,9],['green','fern',0,10],
      ['bed','bed',13,2],['drape','curtains',13,1],['side','crate',16,2],['lamp','lamp',16,2],
      ['plant','fern',17,5],['mat','runner',13,4],['press','cabinet',12,8],['box','chest',14,8],['cask','barrel',17,10]],
    debris:litter(['silk','web',0,0],['ivy','vine',17,1],['dust','scraps',8,10],['heap','rubble',7,3],
      ['planks','boards',2,10],['trash','box',12,10],['twigs','scraps',12,5],['leaves','scraps',1,4],
      ['web','web',11,0],['vine','vine',0,7],['shards','scraps',6,9])},
  shed:{title:'Shed',w:10,h:8,door:{x:2064,y:1861},arrival:{x:160,y:226},
    entry:[2043,1856,42,33],exit:[124,205,72,51],expansion:{x:9,y:4},walls:[],floor:'slate',wall:'walnut',
    surfaces:[section('west','West paving',[0,2,5,6]),section('east','East paving',[5,2,5,6]),
      section('back','Tool wall',[0,0,5,2],'wall'),section('north','Stock wall',[5,0,5,2],'wall'),
      section('light','Bench window',[4,0,2,2],'pane'),section('posts','Timber braces',[0,2,1,1],'frame'),
      section('door','Workshop doorway',[4,7,2,1],'door')],
    initial:[['bench','workbench',3,2],['tools','rack',1,1],['dishes','shelf',7,1],
      ['cabinet','cabinet',0,2],['crate','crate',6,2],['lamp','lamp',6,2],['stock','chest',8,3],
      ['rug','runner',3,4],['barrel','barrel',0,6],['stock2','barrel',9,6],['seat','stool',1,4],['lumber','crate',8,6]],
    debris:litter(['silk','web',0,0],['heap','rubble',2,6],['laths','boards',7,5],['moss','vine',9,1],
      ['discard','box',0,5],['chips','scraps',4,3],['floor','scraps',5,6])},
}
export const originals:Record<string,Piece>={}
for(const room of buildings)for(const [key,id,x,y,turn=0] of rooms[room].initial){
  const uid=room+'-'+key
  originals[uid]={room,uid,id,x,y,turn,rank:0,on:false}
}
export const finishes={floor:['honey','chestnut','slate','limestone'],wall:['lime','sage','cedar','walnut']}
export const costs:Record<Surface['kind']|'piece'|'workbench',Cost>={
  floor:{wood:2},wall:{fiber:1,wood:1},pane:{wood:2},frame:{wood:3},door:{wood:2},piece:{wood:1},workbench:{wood:2}}
export const lighting={day:0.20,window:98,warmth:0.36,dust:26}
export const well={x:1696,y:1966,range:38}
export const reachInside=78
function recipe(id:Furnishing|'lumber',cost:Cost,n=1){
  return {id:'joinery-'+id,station:'workbench',output:id,n,cost,requires:[],duration:0}
}
export const mineralRecipes=[
  {...recipe('hearth',{clay:2,stone:4}),sample:'clay'},
  {...recipe('portrait',{iron:1,wood:2,fiber:1}),sample:'iron'},
  {...recipe('lumber',{quartz:1,wood:2},3),id:'grit-lumber',sample:'quartz'},
] as const
export const recipes=[
  ...mineralRecipes,
  ...supplies,
  recipe('lumber',{wood:3},2),recipe('chest',{lumber:3}),recipe('shelf',{lumber:2}),
  recipe('table',{lumber:3}),recipe('chair',{lumber:1}),recipe('stool',{wood:2}),
  recipe('crate',{wood:4}),recipe('lamp',{wood:2,stone:2}),recipe('jug',{stone:3}),
  recipe('posy',{stone:1,fiber:3}),recipe('fern',{fiber:3}),recipe('runner',{fiber:5}),
  recipe('curtains',{fiber:4}),recipe('settee',{fiber:4,lumber:3}),recipe('bookcase',{lumber:4}),
]
