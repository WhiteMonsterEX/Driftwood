import atlas from '../../assets/woodland/frames.json' with { type: 'json' }

import shore from '../../assets/coast/frames.json' with {type:'json'}

// Join the two immutable atlases in memory, leaving old frame origins intact.
export const SHORE_Y=938
export const frames: Record<string,number[]> = {...atlas.frames}
for(const [name,rect] of Object.entries(shore)){
  const f=rect.slice()
  f[1]=f[1]!+SHORE_Y
  frames[name]=f
}
export const STAGES = ['Seedling','Sapling','Young','Mature','Old growth']
export const SPECIES = ['oak','loblolly','longleaf','magnolia'] as const
export type Species = typeof SPECIES[number] | 'sabal'
export type SeasonalArt = Partial<Record<'spring'|'summer'|'fall'|'winter'|'flower'|'dormant'|'frost'|'snow'|'shed'|'ground',string>>
type Profile = {
  name: string, growth: string, foliage: string, season: SeasonalArt
  shade: number, light: number, trunk: number, evergreen: true
}
export const species: Record<Species,Profile> = {
  sabal:{name:'Cabbage palm',growth:'juvenile rosette, then vertical trunk',foliage:'evergreen fans',
    shade:.44,light:.56,trunk:7,evergreen:true,season:{}},
  oak: {name:'Southern live oak',growth:'moderate, spreading',foliage:'spring exchange',
    shade:.84,light:.43,trunk:12,evergreen:true,season:{ground:'leaves'}},
  loblolly: {name:'Loblolly pine',growth:'rapid early extension',foliage:'staggered needle loss',
    shade:.58,light:.64,trunk:7,evergreen:true,season:{ground:'needles'}},
  longleaf: {name:'Longleaf pine',growth:'grass, bottlebrush, rapid extension',foliage:'long needle cohorts',
    shade:.41,light:.76,trunk:6,evergreen:true,season:{ground:'needles'}},
  magnolia: {name:'Southern magnolia',growth:'moderate, shade tolerant',foliage:'evergreen with spring blooms',
    shade:.81,light:.22,trunk:9,evergreen:true,season:{ground:'leaves',flower:'magnolia_5_flower'}},
}
export const stageOf = (variant: number) => [0,1,2,2,3,3,3,4,4][variant]!
export const PLOTS = [
  ['Crossroads',60,40], ['Oak hammock',17,31], ['Pine stand',95,16],
  ['Longleaf ridge',102,61], ['Mixed woods',49,14], ['Woodland edge',40,34],
  ['Clearing',24,22], ['Meadow',58,61],
  ['Maritime woodland',131,37],['Coastal dunes',154,45],['Open beach',162,47],
  ['Salt marsh',148,14],['Tidal pools',158,60],['Sandbar',171,16],
  ['Seagrass beds',166,39],['Deep shelf',184,48],['Rocky cove',164,64],
  ['Forgotten cottage',58.5,59.28],
] as const
