import type { Cost } from './reclaim'

export const rules={
  day:60,moisture:60,capacity:12,coverage:[[0,0]] as const,charge:1,refresh:2,step:.25,maxDelta:250,
  dryRates:[.67,.33,.33],death:3,stress:1,
  durations:{poor:1.2,normal:1,rich:.85,fertilized:.75},
  range:62,lead:30,action:360,impact:.54,grip:8,hand:17,
  bounds:[32,39,85,76],starterCount:3,resupply:120,
  supportBase:{x:16,y:5,rx:8,ry:6},anchor:[16,26],post:3,thresholds:[0,.12,.3,.56,.8,1],
}
export type Fertility=keyof typeof rules.durations
export const kits={stake:'Wooden stake',trellis:'Bean trellis',rim:'Cedar edging',compost:'Leaf compost'}
export type Kit=keyof typeof kits
export type FarmTool='hoe'|'can'
export type Support='stake'|'trellis'
type Access='starter'|'basic'|'experienced'|'advanced'
function crop(name:string,botanical:string,seconds:number,access:Access,yieldCount=1,regrow=0,
  support:Support|null=null,span=1,height=32){
  return {name,botanical,seconds,access,yieldCount,regrow,support,span,height,
    moisture:1,fertility:1,neglect:rules.death,post:regrow?rules.post:0,seasons:[],requires:[],
    stages:regrow||span>1?['Planted','Sprout','Leafing','Flowering','Setting fruit','Ripe']:
      ['Planted','Sprout','Leafing','Developing','Filling out','Ready']}
}
const definitions={
  radish:crop('Radish','Raphanus sativus',45,'starter'),
  carrot:crop('Carrot','Daucus carota',90,'starter'),
  lettuce:crop('Lettuce','Lactuca sativa',60,'starter'),
  potato:crop('Potato','Solanum tuberosum',120,'starter',3),
  onion:crop('Onion','Allium cepa',120,'basic'),
  beet:crop('Beet','Beta vulgaris',90,'basic'),
  spinach:crop('Spinach','Spinacia oleracea',60,'basic',2),
  cabbage:crop('Cabbage','Brassica oleracea',120,'basic'),
  strawberry:crop('Strawberry','Fragaria × ananassa',150,'experienced',2,45),
  bean:crop('Green bean','Phaseolus vulgaris',150,'experienced',3,45,'trellis',1,58),
  pepper:crop('Pepper','Capsicum annuum',150,'experienced',2,60,null,1,44),
  tomato:crop('Tomato','Solanum lycopersicum',180,'experienced',3,60,'stake',1,56),
  cucumber:crop('Cucumber','Cucumis sativus',180,'experienced',2,60,'trellis',1,55),
  corn:crop('Sweet corn','Zea mays',180,'advanced',2,0,null,1,68),
  squash:crop('Summer squash','Cucurbita pepo',180,'advanced',2,60),
  pumpkin:crop('Pumpkin','Cucurbita pepo',240,'advanced',1,0,null,2),
  watermelon:crop('Watermelon','Citrullus lanatus',240,'advanced',1,0,null,2),
}
export type Species=keyof typeof definitions
export type Planting=`sow_${Species}`
export type FarmItem=Species|Planting|Kit
export const varieties=Object.keys(definitions) as Species[]
export const crops=Object.fromEntries(varieties.map(id=>[id,{...definitions[id],id,seed:'sow_'+id,produce:id,
  frames:rules.thresholds.map((_,i)=>id+i),mature:[id+'5',id+'6']}])) as Record<Species,ReturnType<typeof crop>&
  {id:Species,seed:Planting,produce:Species,frames:string[],mature:string[]}>
export const planting=(id?:string)=>id?.startsWith('sow_')&&Object.hasOwn(crops,id.slice(4))?id.slice(4) as Species:undefined
export const isKit=(k:string):k is Kit=>Object.hasOwn(kits,k)
export const cropItem=(k:string)=>isKit(k)||!!planting(k)||Object.hasOwn(crops,k)||k==='hoe'||k==='can'
export const stock=varieties.filter(id=>crops[id].access==='starter')
export function farmRecipe(output:Kit,cost:Cost,n=1){
  return {id:'garden-'+output,station:'workbench',output,n,cost,requires:[],duration:0}
}
export const supplies=[farmRecipe('stake',{wood:1}),farmRecipe('trellis',{wood:3,fiber:1}),
  farmRecipe('rim',{wood:2},2),farmRecipe('compost',{fiber:2},2)]
