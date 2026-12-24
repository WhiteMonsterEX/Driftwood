// Stable seam IDs index a small bank of surveyed floor exposures.
// Append sites, never reorder them. No ID is derived from a sprite or tile.
export const minerals=['stone','clay','iron','quartz'] as const
export type Mineral=typeof minerals[number]
export const isMineral=(k:string):k is Mineral=>minerals.some(m=>m===k)
export const miningDefaults={density:1,recovery:1,yield:1,impact:1}
export const balance={...miningDefaults}
export const picks=[
  {name:'Pickaxe',force:1,precision:.25,extract:['stone','clay']},
  {name:'Fitted pickaxe',force:1.7,precision:.74,extract:[...minerals]},
] as const
export const refit={wood:3,stone:4,fiber:2}
export const strata={
  stone:{name:'Limestone',cue:'Pitted stone',feature:'Tiny shell casts run through the pale beds.',use:'The blocks fit the cottage foundation and chimney as ordinary stone.',
    hardness:3,difficulty:1,fragility:.12,yield:6,hours:6,density:7,habitat:'broken ledges',
    sites:[[401,572],[205,403],[881,465],[410,-151],[1463,355],[1284,-312],[1829,430],[269,239],[762,-490],[714,-111],[1100,51],[152,-330],[679,-371],[1703,294]]},
  clay:{name:'Clay',cue:'Russet clod',feature:'A damp thumb leaves a smooth groove in the fine sediment.',use:'I can bed a hearth in this clay with four blocks of stone. Two clods will do.',
    hardness:2,difficulty:2,fragility:.1,yield:3,hours:9,density:5,habitat:'silt shelves',
    sites:[[335,478],[499,344],[615,-451],[1137,-283],[178,330],[1686,105],[816,260],[238,-75],[1337,-79],[215,146]]},
  iron:{name:'Iron ore',cue:'Rust-streaked rock',feature:'The heavy brown crust leaves a streak like red earth.',use:'One piece ground to ochre gives me sunset pigment. I’ll need two wood and a bundle of fiber for a framed landscape.',
    hardness:6,difficulty:3,fragility:.28,yield:2,hours:16,density:4,habitat:'oxidized seams',
    sites:[[509,503],[370,-363],[1777,323],[203,-255],[908,-453],[239,-153],[1711,25],[952,-559]]},
  quartz:{name:'Quartz',cue:'Glassy nodule',feature:'Small glassy points line the hollow stone. Their edges scratch glass.',use:'A pocket of hard grit helps me dress three lengths of lumber from two wood.',
    hardness:7,difficulty:3,fragility:.64,yield:1,hours:21,density:4,habitat:'dry cavities',
    sites:[[599,463],[761,363],[1189,357],[567,286],[1157,-459],[1659,232],[1515,-429],[558,-516]]},
} as const
