import { frames } from '../data/woodland'
import { coast, smooth, type Site } from './coast'
import { WIDTH, HEIGHT, noise } from './habitat'
import { randomStream } from './meadow'
import type { Terrain } from './terrain'
import { generate, shadeAt, type Item } from './woodland'

export function marine(s:Site) {
  if(s.depth<.12 || s.depth>1.65 || s.clarity<.51 || s.exposure>.68 || s.salinity<.65)return
  if(s.rock>.5)return 'algae'
  if(s.marsh>.2 || s.basin>.18)return
  return s.depth>.64 && s.clarity>.72 && s.exposure<.54 ? 'turtle':'shoal'
}

function herb(s:Site,light:number,roll:number){
  if(s.marsh>.36 || s.flow>.35){
    if(s.exposure>.36 || s.depth>.18 || s.salinity<.22)return
    if(s.inundation>.56)return 'cord'
    if(s.moisture>.59)return roll<.58?'rush':'meadow'
    return roll<.52?'glass':'meadow'
  }
  if(s.depth || s.distance>-4.2 || s.basin>.15 || s.rock>.68)return
  if(s.sand<.64)return roll<.81?'saw':light>.46?'muhly':'saw'
  if(light<.38)return
  if(s.distance<-15)return roll<.36?'muhly':roll<.68?'elder':'panic'
  if(s.moisture>.64 || s.distance>-5.5)return 'purslane'
  if(s.dune>.18)return roll<.57?'oats':roll<.85?'panic':'elder'
  return roll<.52?'vine':roll<.72?'panic':'oats'
}

export function populate(seed:number,field:Terrain){
  const world=generate(seed,field)
  const {items,index,trees}=world
  const random=randomStream(seed+4307)
  const pick=(keys:string[])=>keys[Math.floor(random()*keys.length)]!
  const vary=(n:number)=>Math.round((random()-.5)*n)
  const atX=(start:number,end:number)=>Math.floor(32*(start+(end-start)*random()))
  const atY=()=>Math.floor(40+random()*(HEIGHT-56))
  const site=(x:number,y:number)=>coast(x/32,y/32,seed)
  const room=(x:number,y:number,r:number)=>x>WIDTH+16 && y>14 && y<HEIGHT-6 &&
    !index.near(x,y,r+17).some(o=>Math.hypot(x-o.x,y-o.y)<r+o.rx)
  function place(x:number,y:number,key:string,coastal:NonNullable<Item['coastal']>,rx=0){
    const o:Item={id:items.length,x,y,key,coastal,rx,ry:Math.ceil(rx*.57),radius:0,shade:0,
      layer:coastal==='tree'?'tree':coastal==='herb'?'floor':'wood',stage:0,removed:false}
    index.add(o)
    items.push(o)
    return o
  }
  for(let i=0;i<1470;i++){
    const x=atX(120.8,150),y=atY(),s=site(x,y)
    const density=smooth(-14,-24,s.distance)*(.32+.76*noise(x,y,170,seed))*(1-s.sand*.78)
    if(s.marsh>.09 || s.moisture>.54 || s.salinity>.14 || s.elevation<.8 ||
      random()>density || field.sample(x,y).packed>.02)continue
    const r=random()
    const key=r<.025?'dead_palm':r<.07?'weathered_palm':r<.42?pick(['windswept_0','windswept_1']):
      r<.82 && s.sand<.56?pick(['longleaf_4','longleaf_6','oak_5','oak_4','loblolly_4']):pick(['sabal_3','sabal_4','sabal_5','sabal_6','sabal_7'])
    const radius=frames[key]![2]!*.5
    if(field.hasEarth(Math.floor(x/32),Math.floor(y/32)) || !room(x,y,26) || trees.near(x,y,140).some(t=>Math.hypot(t.x-x,t.y-y)<(radius+t.radius)*.79))continue
    if(key==='dead_palm'){place(x,y,key,'debris',8);continue}
    const oak=key.startsWith('wind')||key.startsWith('oak')
    const tree=place(x,y,key,'tree',oak?12:7)
    tree.species=oak?'oak':key.startsWith('longleaf')?'longleaf':key.startsWith('loblolly')?'loblolly':'sabal'
    tree.stage=['sabal_4','sabal_7','weathered_palm'].includes(key)?4:3
    tree.shade=oak?.78:.44
    tree.radius=radius
    trees.add(tree)
    if(tree.species!=='sabal'||random()>.46)continue
    for(let k=0;k<4;k++){
      const px=x+vary(186),py=y+vary(150),a=site(px,py)
      if(field.hasEarth(Math.floor(px/32),Math.floor(py/32)) || !room(px,py,27) || a.distance>-16 || a.salinity>.14 || a.moisture>.54 ||
        a.marsh>.09 || a.elevation<.8 || field.sample(px,py).packed>.03)continue
      const stage=Math.floor(random()*3)
      const recruit=place(px,py,'sabal_'+stage,'tree',stage*2)
      recruit.species='sabal'
      recruit.stage=stage
      recruit.shade=.04+stage*.11
      recruit.radius=frames[recruit.key]![2]!*.5
      trees.add(recruit)
    }
  }

  // Colony centers and members both pass the local habitat filter.
  for(let i=0;i<1970;i++){
    const cx=atX(120.5,169),cy=atY(),center=site(cx,cy),roll=random()
    const kind=herb(center,1-shadeAt(trees,cx,cy),roll)
    if(!kind)continue
    const tidal=center.marsh>.36
    // Wind-scoured gaps separate clumps. Keep large swathes of sand clear.
    const patch=noise(cx,cy,138,seed+8)
    if(!tidal && (patch<.39 || random()>.31+center.dune*.28+center.wide*.36))continue
    const count=tidal?19:kind==='saw'?5:7
    const runner=kind==='vine'||kind==='purslane'
    for(let j=0;j<count;j++){
      const x=cx+vary(runner?39:96),y=cy+vary(94)
      if(!room(x,y,tidal?8:kind==='saw'?22:13) || field.sample(x,y).packed>.26)continue
      const s=site(x,y)
      if(herb(s,1-shadeAt(trees,x,y),roll)===kind)place(x,y,kind+Math.floor(random()*3),'herb')
    }
  }
  for(let i=0;i<980;i++){
    const cx=atX(151,182),cy=atY(),s=site(cx,cy)
    if(!marine(s) || noise(cx,cy,165,seed+83)<.47)continue
    for(let k=0;k<21;k++){
      const x=cx+vary(105),y=cy+vary(129)
      if(!room(x,y,7))continue
      const kind=marine(site(x,y))
      if(kind)place(x,y,kind+Math.floor(random()*3),'bed')
    }
  }

  // Exposed surfaces host encrusting organisms. Only the dry portion
  // projects above the water tint. Rock concentrations mark headlands.
  for(let i=0;i<1250;i++){
    const cx=atX(146,174),cy=atY(),s=site(cx,cy)
    const creek=s.flow>.26 && s.marsh>.28
    if(!creek && s.rock<.49)continue
    if(random()>(creek?.19:.34))continue
    for(let j=0;j<5;j++){
      const x=cx+vary(84),y=cy+vary(72),a=site(x,y)
      if(!room(x,y,15) || a.depth>1.18 || a.elevation>.8)continue
      if(creek && (a.flow<.16 || a.depth>.25))continue
      if(!creek && a.rock<.36)continue
      const key=creek?pick(['oyster','reef']):a.elevation>.32?pick(['lichen','round','pebbles']):
        a.depth>.22?pick(['mossy','tide','reef']):pick(['barnacle','crag','tide'])
      const cover=Math.min(1,a.depth/(frames[key]![3]!*.015))
      const rock=place(x,y,key,'rock',cover===1?0:Math.round(frames[key]![2]!*.31))
      rock.cover=cover
      rock.energy=a.exposure
      if(key==='barnacle' || key==='crag'){
        const host=place(x+3,y+1,'cluster','rock')
        host.cover=rock.cover
        host.host=rock.id
      }
    }
  }
  // Creek shell banks require exposed, firm substrate on a tidal margin.
  for(let i=0;i<780;i++){
    const x=atX(139,155),y=atX(7,22),a=site(x,y)
    if(a.marsh<.45 || a.flow<.13 || a.depth>.19 || a.elevation>.1 || !room(x,y,13))continue
    const host=place(x,y,'reef','rock',5)
    host.cover=Math.min(.7,a.depth*3)
    const oyster=place(x-4,y-1,'oyster','rock')
    oyster.host=host.id
    oyster.cover=host.cover
  }
  for(let i=0;i<3400;i++){
    const x=atX(147,173),y=atY(),a=site(x,y)
    if(a.depth || a.marsh>.16 || a.rock>.53 || a.distance<-6 || !room(x,y,24))continue
    const strand=Math.abs(a.elevation-.41-a.fine*.33)<.15
    if(random()>(strand?.46-.26*a.exposure:.042))continue
    let key=a.elevation>.75?pick(['bleached','salt_stump','sticks_salt']):
      strand?pick(['wrack','weed','tangle','drift','worn','branch_salt','sprig','shells']):
        pick(['fragments','dollar','shell','shells','conch','pebbles'])
    const near=index.near(x,y,244)
    if(frames[key]![2]!>38 && near.some(o=>o.coastal==='debris'&&frames[o.key]![2]!>38))
      key=['weed','fragments','tangle','shells','shell','wrack','dollar'][x%7]!
    if(near.some(o=>o.key===key && Math.abs(o.y-y)<130))continue
    place(x,y,key,'debris',key==='salt_stump'?10:0)
  }
  return world
}
