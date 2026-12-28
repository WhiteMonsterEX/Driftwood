import { expose } from '../world/cavern'
import harvest from '../../assets/farm/harvest.png?no-inline'
import joinery from '../../assets/interior/joinery.png?no-inline'
import fieldIcons from '../../assets/items/field.svg?no-inline'
import { explore } from '../core/explore'
import { inspection, seed } from '../core/mode'
import { publicSheet } from '../rendering/traveler'
import Phaser from 'phaser'
import architecture from '../../assets/cottage/architecture.png'
import cottageRoom from '../../assets/interior/cottage_room.png?no-inline'
import yard from '../../assets/cottage/yard.png'
import { integrate, snap, visit, checkSite } from '../world/homestead'
import { mountProperty } from '../ui/property'
import earth from '../../assets/approved/earth_ground_v003.png'
import details from '../../assets/approved/earth_details_v003.png'
import shore from '../../assets/coast/shore.png'
import sediment from '../../assets/coast/sediment.png'
import atlas from '../../assets/woodland/woodland.png'
import { TILE } from '../data/metrics'
import { species, STAGES } from '../data/woodland'
import type { Material } from '../world/terrain'
import type { Position } from '../world/spatial'
import { BASES, PLANTS, cameraAxis } from '../world/meadow'
import { WIDTH, HEIGHT, ROWS } from '../world/habitat'
import { expandedField, coast, TOTAL_COLS as COLS, WORLD_WIDTH } from '../world/coast'
import { populate } from '../world/littoral'
import type { Item } from '../world/woodland'
import { createView } from '../rendering/woodland'
import { bindMeadow } from '../input/meadow'
import { mountMeadow } from '../ui/meadow'
import { mountGuide } from '../ui/guide'

const images = import.meta.glob('../../assets/approved/grass_*_v002.png', {
  import: 'default', eager: true, query: '?url',
}) as Record<string, string>
const asset = (key: string) => images[`../../assets/approved/${key}_v002.png`]!

export class GrassPreview extends Phaser.Scene {
  private refresh?: (delta: number) => void
  preload() {
    this.load.imageLoadType = 'HTMLImageElement'
    if(!inspection){this.load.image('harvest',harvest);this.load.image('joinery',joinery);this.load.image('cottageRoom',cottageRoom);this.load.image('traveler',publicSheet);this.load.image('items',fieldIcons)}
    this.load.image('yard',yard);this.load.image('architecture',architecture)
    this.load.image('shore',shore)
    this.load.image('sediment',sediment)
    this.load.image('earth', earth)
    this.load.image('details',details)
    this.load.image('woodland',atlas)
    for (const key of [...BASES, ...PLANTS]) this.load.image(key, asset(key))
  }

  update(_time: number, delta: number) { this.refresh?.(delta) }

  create() {
    if (!['yard','architecture','shore','sediment','earth','details','woodland',...BASES,...PLANTS].every(key=>this.textures.exists(key))) {
      document.querySelector('#status')!.textContent='Missing woodland assets'
      return
    }
    const controller = new AbortController()
    const camera = this.cameras.main.setOrigin(0).setBackgroundColor('#192622')
    camera.roundPixels = false
    const canvas=this.game.canvas
    const field=expandedField()
    const view=createView(this,field)
    let world=integrate(populate(seed,field),field)
    expose(world)
    if(!inspection){
      this.refresh=explore(this,world,view,controller.signal)
      this.events.once('shutdown',()=>controller.abort())
      return
    }
    let marker: Position|null=null
    let testing=false
    let dirty=true
    let ox=0,oy=0,zoom=2,opacity=.07
    const undo: (()=>void)[]=[]
    let brush: Material|null=null
    const invalidate=()=>{ dirty=true }
    let time=0,elapsed=0
    this.refresh=delta=>{
      if (!view.layers.paused && canvas.dataset.water==='true'){
        elapsed+=Math.min(80,delta)
        if(elapsed>=50){
          time+=elapsed/1000
          elapsed=0
          dirty=true
        }
      }
      if (dirty){
        const grid=view.home.plan?Math.max(opacity,.23):opacity
        canvas.dataset.grid=String(Math.round(grid*100))
        dirty=view.draw(world,ox,oy,zoom,grid,marker,delta,time)
      }
    }
    const sync=()=>{
      ui.sync(zoom,view.layers.plants,undo.length)
      invalidate()
    }
    const move=(x:number,y:number)=>{
      ox=cameraAxis(x,camera.width,zoom,WORLD_WIDTH)
      oy=cameraAxis(y,camera.height,zoom,HEIGHT)
      canvas.dataset.origin=ox+','+oy
      invalidate()
    }
    const center=()=>move(WIDTH/2,HEIGHT/2)
    const pan=(dx:number,dy:number)=>move((camera.width/2-ox+dx)/zoom,(camera.height/2-oy+dy)/zoom)
    const changeZoom=(value:number)=>{
      const x=(camera.width/2-ox)/zoom, y=(camera.height/2-oy)/zoom
      zoom=Phaser.Math.Clamp(value,1,4)
      move(x,y)
      sync()
    }
    const ui=mountMeadow(asset,controller.signal,{
      zoom:changeZoom,center,
      brush:value=>{ brush=value },
      grid:value=>{ opacity=value/100; invalidate() },
      toggle:()=>{ view.layers.plants=!view.layers.plants; sync() },
      undo:()=>{ undo.pop()?.(); sync() },
    })
    const record=()=>{
      canvas.dataset.seed=String(world.seed)
      canvas.dataset.plants=String(world.items.filter(o=>o.layer==='plant').length)
      canvas.dataset.total=String(world.items.length)
    }
    const guide=mountGuide({
      layers:view.layers,invalidate,jump:move,
      seed:n=>{
        while (undo.length) undo.pop()!()
        world=integrate(populate(n,field),field)
        resetStudy()
        view.reset()
        record()
        sync()
        guide.note('Seed '+n)
      },
      marker:on=>{testing=on;marker=null;invalidate()},
    },controller.signal)

    const goHome=()=>move(visit.x,visit.y)
    const resetStudy=mountProperty(view.home,goHome,invalidate,controller.signal)

    function edit(selected: Item) {
      const original=selected.key
      ui.edit(original,key=>{
        if (key===original) return
        undo.push(()=>{selected.key=original; selected.removed=false})
        if (key) selected.key=key
        else selected.removed=true
        sync()
      },selected.layer)
    }

    bindMeadow(canvas,{
      pan,center,zoom:step=>changeZoom(zoom+step),
      select:(x,y)=>{
        guide.close()
        guide.note()
        const p={x:Math.floor((x-ox)/zoom),y:Math.floor((y-oy)/zoom)}
        const tx=Math.floor(p.x/TILE),ty=Math.floor(p.y/TILE)
        if (tx<0 || ty<0 || tx>=COLS || ty>=ROWS) return
        if (testing) {
          marker=p
          invalidate()
          return
        }
        if (brush!==null) {
          const patch=field.paint(tx,ty,brush)
          if (patch.values.every(v=>v===brush)) return
          view.redraw(tx,ty)
          undo.push(()=>{field.paint(tx,ty,patch.values);view.redraw(tx,ty)})
          sync()
          return
        }
        if(view.home.plan){
          view.home.ghost=snap(p)
          guide.note(checkSite(view.home.ghost,world.items)+' · '+tx+', '+ty)
          invalidate()
          return
        }
        if(view.layers.probe && p.x>=WIDTH){
          const a=coast(p.x/32,p.y/32,world.seed)
          guide.note(a.zone+' · depth '+a.depth.toFixed(2)+' · exposure '+Math.round(a.exposure*100)+'%')
          return
        }
        const tree=view.hit(p,true)
        if (tree?.species) {
          const stage=tree.species==='sabal' && tree.stage===1?'Juvenile':STAGES[tree.stage]
          guide.note(species[tree.species].name+' · '+stage+' · '+tree.key.split('_')[1])
          return
        }
        const hit=view.hit(p,false)
        if (hit?.coastal || hit?.layer==='wood') {
          guide.note(hit.key.replaceAll('_',' '))
          return
        }
        if (hit) return edit(hit)
        const nearby=world.index.near(p.x,p.y,30).filter(o=>!o.removed && !o.coastal && (
          ((o.layer==='plant'||o.layer==='floor') && view.layers.plants) ||
          (o.layer==='detail' && view.layers.details)))
        const dist=(o:Item)=>Math.hypot(o.x-p.x,o.y-(o.layer==='detail'?1:7)-p.y)
        const item=nearby.sort((a,b)=>dist(a)-dist(b))[0]
        if (item && dist(item)<Math.max(12,20/zoom)) edit(item)
      },
    },controller.signal)
    let width=camera.width,height=camera.height
    const resize=()=>{
      move((width/2-ox)/zoom,(height/2-oy)/zoom)
      width=camera.width
      height=camera.height
    }
    this.scale.on('resize',resize)
    this.events.once('shutdown',()=>{controller.abort();this.scale.off('resize',resize)})
    const params=new URLSearchParams(location.search)
    if(params.has('home')){
      if(camera.width<670)zoom=1
      goHome()
      if(params.has('study')){
        document.getElementById('open-guide')!.click()
        document.getElementById('home-lab')!.click()
      }
    }else if(params.has('coast'))move(161*32,61*32)
    else center()
    record()
    sync()
    document.body.dataset.scene='grass'
  }
}
