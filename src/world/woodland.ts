import { frames, species, SPECIES, stageOf, type Species } from '../data/woodland'
import { PLANTS, randomStream } from './meadow'
import { habitat, COLS, ROWS, WIDTH, HEIGHT, clamp } from './habitat'
import { Index } from './spatial'
import { landscape } from './pathways'
import { Terrain } from './terrain'

export type Layer = 'tree'|'plant'|'detail'|'wood'|'floor'
export type Item = {
  id: number, x: number, y: number, key: string, layer: Layer, removed: boolean
  rx: number, ry: number, radius: number, shade: number, stage: number
  species?: Species, host?: number
  coastal?: 'tree'|'debris'|'herb'|'rock'|'bed'
  cover?: number, energy?: number
}
export const depth = (a: Item,b: Item) => a.y-b.y || a.id-b.id
export const worldField = () => new Terrain(COLS,(x,y)=>landscape(x-40,y-20),ROWS)
export const blocks = (o: Item,x: number,y: number) => !o.removed && o.rx>0 &&
  ((o.x-x)/o.rx)**2+((o.y-y)/o.ry)**2 <= 1

// Conservatively include a buffer around each obstacle. Thin abandoned spurs
// can be overgrown by herbs but still have no mandatory blockage.
export function onRoute(field: Terrain,x: number,y: number,rx: number,ry: number) {
  for (let j=y-ry-8;j<=y+ry+8;j+=6)
    for (let i=x-rx-8;i<=x+rx+8;i+=6) {
      const mix=field.sample(i,j)
      if (mix.worn+mix.packed>.22) return true
    }
  return false
}

type Site = ReturnType<typeof habitat>
function choose(s: Site,light: number,regen: boolean,roll: number) {
  const weights = [
    (.18+1.9*s.west+.45*s.north)*(1-s.sand),
    (.12+1.8*s.north+.42*s.east)*s.moisture*(.7+s.disturbance)*(1-s.sand),
    s.sand>.42 && s.drainage>.59 ? s.sand**3*8 : 0,
    s.moisture>.42 && s.drainage>.31 ? (.18+s.west*1.1+s.north*.47)*s.moisture : 0,
  ].map((w,i)=>regen && light<species[SPECIES[i]!].light ? 0 : w)
  let pick = roll*weights.reduce((a,b)=>a+b,0)
  for (let i=0;i<weights.length;i++) if ((pick-=weights[i]!)<0) return SPECIES[i]
}

export function shadeAt(trees: Index<Item>,x: number,y: number) {
  let transmission=1
  for (const tree of trees.near(x,y,105)) {
    const distance=Math.hypot(tree.x-x,(tree.y-y)*1.14)
    transmission *= 1-tree.shade*clamp(1.32-distance/tree.radius)
  }
  return 1-transmission
}

export function generate(seed: number,field: Terrain) {
  const random = randomStream(seed)
  const pick = <T>(list: T[]) => list[Math.floor(random()*list.length)]!
  const items: Item[] = [], index=new Index<Item>(), trees=new Index<Item>()
  const at = (n: number) => 24+Math.floor(random()*(n-48))
  function add(x: number,y: number,key: string,layer: Layer,rx=0,ry=0) {
    const item: Item={id:items.length,x,y,key,layer,rx,ry,removed:false,radius:0,shade:0,stage:0}
    items.push(item)
    index.add(item)
    return item
  }
  function plant(x: number,y: number,regen: boolean,landmark=false) {
    const s=habitat(x,y,seed)
    if (s.reserve || (!landmark && random() > s.density**1.6)) return
    if (field.sample(x,y).worn>.1) return
    const light=s.sun*(1-shadeAt(trees,x,y))
    const kind = landmark ? 'oak' : choose(s,light,regen,random())
    if (!kind) return
    if (kind==='longleaf' && random()>.48) return
    const near = trees.near(x,y,140)
    if (regen && !near.some(o=>o.species===kind && o.stage>=3) && random()>.25) return
    const variant = regen ? pick([0,0,1,1,2,3]) : landmark ? pick([4,7,8])
      : random()<.12 ? pick([7,8]) : s.density>.7 ? pick([4,5,5,6]) : pick([4,4,5,6])
    const stage = stageOf(variant)
    const flowering=kind==='magnolia' && [3,5,6,7].includes(variant) && random()<.19
    const key=kind+'_'+variant+(flowering?'_flower':'')
    const radius=frames[key]![2]!*.52
    const rx=stage===0 ? 0 : Math.ceil(species[kind].trunk*[0,.24,.52,1,1.36][stage]!)
    if (onRoute(field,x,y,rx,Math.ceil(rx*.64))) return
    const space = (kind==='longleaf'?1.32:.89)-.33*s.density+random()*.18
    if (near.some(t=>Math.hypot(x-t.x,(y-t.y)*1.14) <
      Math.max(t.rx+rx+10,(radius+t.radius)*space))) return
    const tree = add(x,y,key,'tree',rx,Math.ceil(rx*.64))
    tree.stage=stage
    tree.species=kind
    tree.radius=radius
    tree.shade=species[kind].shade*[.03,.14,.56,1,1][stage]!
    trees.add(tree)
  }
  for (const [x,y] of [[57,39],[64,43],[69,52],[47,59],[74,30],[32,57]] as const)
    plant(x*32,y*32,false,true)
  for (let i=0;i<6400;i++) plant(at(WIDTH),at(HEIGHT),false)
  for (let i=0;i<8400;i++) plant(at(WIDTH),at(HEIGHT),true)

  // Deadwood uses the local overstory, bank disturbance and moisture.
  function obstacle(x: number,y: number,cut=false) {
    const site=habitat(x,y,seed)
    if (site.reserve || (!cut && random()>site.density+.12)) return
    const neighbors=trees.near(x,y,140)
    if (!neighbors.length && !cut) return
    const host=pick(neighbors)
    const pine=host?.species==='longleaf' || host?.species==='loblolly'
    const damp=site.moisture>.46
    const roll=random()
    const key=cut?'cut':roll<.07 && site.sand<.4 ? pick(damp?['boulder','moss_rock']:['stone','rock'])
      : roll<.24 ? pick(damp?['snag_old','snag_hollow']:['snag'])
      : roll<.52 ? pick(damp?['aged','hollow','broken']:['broken','branch','sticks'])
      : roll<.77 ? pick(['branch','sticks','bough'])
      : pine ? pick(damp?['pine_old','pine_rot']:['pine_log','pine_old'])
      : pick(damp?['rotten','weathered']:['hardwood','weathered'])
    const log=frames[key]![2]!>60
    const rx=['branch','sticks','bough'].includes(key)?0:Math.round(frames[key]![2]!*(key.startsWith('snag')?.14:.42))
    const ry=log?9:Math.ceil(rx*.62)
    if (onRoute(field,x,y,rx,ry)) return
    if (index.near(x,y,95).some(o=>o.layer==='wood' || Math.hypot(x-o.x,y-o.y)<rx+o.rx+8)) return
    const wood=add(x,y,key,'wood',rx,ry)
    if (damp && ['pine_rot','rotten','weathered','pine_old'].includes(key)) {
      add(x+6,y+1,'shelf','floor').host=wood.id
      add(x-21,y+6,'moss','detail').host=wood.id
    }
  }
  for (const [x,y] of [[50,57],[56,55],[67,60],[63,69]] as const) obstacle(x*32,y*32,true)
  for (let i=0;i<650;i++) obstacle(at(WIDTH),at(HEIGHT))

  // A common cluster center links density and cover. Ground fruiting bodies
  // prefer living root zones. Brackets are attached to decaying logs above.
  for (let i=0;i<1320;i++) {
    const cx=at(WIDTH),cy=at(HEIGHT)
    const site=habitat(cx,cy,seed)
    const count=2+Math.floor(random()**2*13)
    for (let n=0;n<count;n++) {
      const x=cx+Math.round((random()-.5)*114), y=cy+Math.round((random()-.5)*87)
      if (x<18 || y<32 || x>WIDTH-18 || y>HEIGHT-12) continue
      const ground=field.sample(x,y)
      if (ground.worn>.32 || ground.packed>.56 || ground.soil>.4) continue
      const shade=shadeAt(trees,x,y)
      const sheltered=shade>.26
      const damp=site.moisture>.43
      const near=index.near(x,y,34)
      if (near.some(o=>Math.hypot(x-o.x,y-o.y)<Math.max(14,o.rx+8))) continue
      if (sheltered && damp) {
        const key=pick(['frond','fern','fern','fern_full','herb','vine','moss','fungi','caps','gold'])
        add(x,y,key,key==='moss'?'detail':'floor')
      } else if (site.density>.19 && !site.reserve && random()<.34) {
        const key=site.sand>.55 ? pick(['grass','reeds','grass','spike'])
          : sheltered ? pick(['shrub','bush','fern_old','herb','clover'])
          : pick(['shrub','bush','berry','bloom','wild','goldenrod','purple','thicket'])
        add(x,y,key,'floor')
      } else if (!sheltered || random()<.37) {
        add(x,y,PLANTS[Math.floor(random()*5)+(random()<(sheltered?.02:.19)?5:0)]!,'plant')
      }
    }
  }
  const shedding=randomStream(seed+583)
  for (const tree of items.slice()) {
    if (!tree.species || tree.stage<2) continue
    const pine=tree.species==='longleaf'||tree.species==='loblolly'
    const litter=species[tree.species].season.ground!
    for (let i=0;i<3;i++) {
      const x=tree.x+Math.floor((random()-.5)*tree.radius*1.7)
      const y=tree.y+Math.floor((random()-.35)*tree.radius)
      if (x<14 || y<14 || x>WIDTH-14 || y>HEIGHT-14 || field.sample(x,y).worn>.42) continue
      // Leave quiet ground between occasional pockets of litter.
      if (shedding()>(i<2?.27:.23) || index.near(x,y,23).some(o=>o.layer==='detail')) continue
      const key=i<2?litter:pine?'cones':tree.species==='oak'?'acorns':'twigs'
      add(x,y,key,'detail').host=tree.id
    }
  }
  // Earth details are their own editable layer.
  for (let i=0;i<2300;i++) {
    const x=at(WIDTH),y=at(HEIGHT),m=field.sample(x,y)
    if (m.packed+m.worn+m.soil<.1 && random()>.018) continue
    if (index.near(x,y,34).some(o=>o.layer==='detail')) continue
    add(x,y,'earth'+(m.worn>.75?0:pick([0,1,2,3])),'detail')
  }
  return {items,index,trees,seed}
}
export type Woodland = ReturnType<typeof generate>
