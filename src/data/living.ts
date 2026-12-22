// Real seconds, world hours, native pixels. Camera-independent except for budgets.
export const nature={
  clock:{day:1200,start:8,wake:6,sleep:8,farmDays:1,step:.25,saveEvery:5,maxGap:250,minimumEfficiency:.45},
  // hour, daylight, amber, east/west cast, shadow length, shadow opacity
  light:[[0,0,0,-.2,.76,.12],[4.6,.01,0,-.65,.94,.12],[5.4,.19,.08,0,1,.09],
    [6.2,.52,.8,1,1.58,.16],[7.3,.79,.52,.85,1.4,.22],[9.5,.96,.1,.56,1,.26],
    [12.5,1,0,0,.56,.28],[15.5,.97,.1,-.55,.94,.26],[17.7,.82,.74,-.85,1.32,.25],
    [18.7,.56,1,-1,1.5,.18],[19.45,.26,.34,-.53,1.14,.12],[20.4,.035,0,.5,.86,.1],
    [22,0,0,.31,.73,.12],[24,0,0,-.2,.76,.12]] as const,
  wind:{direction:.23,base:.24,strength:.73,duration:6,period:19,turbulence:.18,forest:.46,coast:1.18},
  canopy:{branch:1.30,foliage:1.50,flutter:1.25,gustBoost:.70},
  flex:{oak:1.6,magnolia:2.1,loblolly:2.7,longleaf:3.2,sabal:4.3},
  grass:{radius:19,recovery:1.05,walk:4,run:7,maxTracks:30,growthDays:180,patchLimit:300},
  buffer:{side:125,above:115,below:198,lead:.35,refresh:25},
  steps:{limit:34,dust:.55,sand:10,wet:6,splash:1.1,drip:.5},
  life:{flash:[18.7,19.5,22.6,24],day:[7.4,9,16.6,18.3],fog:[4.7,5.6,6.65,8.2],
    edgeMoisture:.43,edgeCover:[.13,.97],fishDepth:[.27,3.6],clarity:.17,
    beetlePeriod:5,beetleRange:2,pulse:.82,leafFall:4.6,litter:43,leafCycle:93,
    flowerChance:.16,dragonChance:.021,flashChance:.29,fishCell:118,fishChance:.29,
    budgets:{insects:20,leaves:30,fish:12,motes:18,mist:8,shafts:3,spray:8}},
}
export const preferences={strength:1,density:1,brightness:.4,reduce:false}
export type Options=typeof preferences
