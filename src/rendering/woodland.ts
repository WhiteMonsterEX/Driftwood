import { gardens } from './farm'
import { fieldwork,timber } from './work'
import { paintPlayer, type Actor } from './traveler'
import { property } from './homestead'
import type { Environment } from './environment'
import { shadowPass } from './shadows'
import type Phaser from 'phaser'
import { frames, SHORE_Y } from '../data/woodland'
import { BASES, PLANTS } from '../world/meadow'
import { depth, type Item, type Woodland } from '../world/woodland'
import type { Position } from '../world/spatial'
import type { Terrain } from '../world/terrain'
import { habitat, HEIGHT } from '../world/habitat'
import { WORLD_WIDTH as WIDTH } from '../world/coast'
import { WATER_LAYERS } from './surf'
import { grid, paintTerrain, type View } from './meadow'
import { inside, obstructs, opaque, fade, MIN_OPACITY, branchPass } from './canopy'
import { readPixels } from './earth'

export const defaults = {...WATER_LAYERS,terrain:true,trees:true,shadows:true,plants:true,details:true,density:false}
export function createView(scene: Phaser.Scene,field: Terrain,environment?: Environment) {
  const terrain=paintTerrain(scene,field)
  const surface=scene.textures.createCanvas('field',2,2)!
  const image=scene.add.image(0,0,'field').setOrigin(0)
  const ctx=surface.context
  const sources=new Map([...BASES,...PLANTS,'woodland','details'].map(k=>
    [k,scene.textures.get(k).getSourceImage() as HTMLImageElement]))
  const shore=scene.textures.get('shore').getSourceImage() as HTMLImageElement
  const atlas=document.createElement('canvas')
  atlas.width=shore.width
  atlas.height=SHORE_Y+shore.height
  const sheets=atlas.getContext('2d')!
  sheets.drawImage(sources.get('woodland')!,0,0)
  sheets.drawImage(shore,0,SHORE_Y)
  const pixels=readPixels(atlas)
  const yard=property(scene.textures.get('yard').getSourceImage() as HTMLImageElement,atlas)
  const shadows=shadowPass(atlas)
  const branches=branchPass(atlas,pixels)
  const layers={...defaults}
  const fading=new Map<number,number>()
  let visible: Item[]=[]
  const enabled=(o: Item)=>!o.removed && (o.coastal==='bed'?layers.submerged:
    o.coastal==='rock'||o.coastal==='debris'?layers.debris:
    o.coastal==='herb'?layers.coastal && layers.plants:
    o.layer==='tree'?layers.trees && (!o.coastal||layers.coastal):
    o.layer==='plant'||o.layer==='floor'?layers.plants:layers.details)

  function sprite(o: Item,key: string) {
    const f=frames[key]
    if (f) ctx.drawImage(atlas,f[0]!,f[1]!,f[2]!,f[3]!,o.x-f[4]!,o.y-f[5]!,f[2]!,f[3]!)
    else if (o.layer==='plant') ctx.drawImage(sources.get(key)!,o.x-8,o.y-31)
    else ctx.drawImage(sources.get('details')!,Number(key[5])*32,0,32,32,o.x-16,o.y-16,32,32)
  }

  function draw(world: Woodland,ox: number,oy: number,z: number,opacity: number,
                marker: Position|null,delta: number,time:number,actor?:Actor) {
    const begin=performance.now()
    const canvas=scene.game.canvas
    const v: View={x:Math.floor(-ox/z),y:Math.floor(-oy/z),
      w:Math.ceil(canvas.width/z)+2,h:Math.ceil(canvas.height/z)+2}
    surface.setSize(v.w,v.h)
    image.setPosition(ox+v.x*z,oy+v.y*z).setScale(z).setSize(v.w,v.h)
    ctx.imageSmoothingEnabled=false
    ctx.fillStyle='#192622'
    ctx.fillRect(0,0,v.w,v.h)
    ctx.save()
    ctx.translate(-v.x,-v.y)
    ctx.beginPath()
    ctx.rect(0,0,WIDTH,HEIGHT)
    ctx.clip()
    visible=world.index.query(v.x-110,v.y-74,v.x+v.w+110,v.y+v.h+176)
      .filter(o=>enabled(o) && (inside(o,v) || o.radius>0)).sort(depth)
    const water=layers.terrain && terrain.draw(ctx,v,world.seed,layers,time,()=>{
      for(const o of visible)if(o.coastal==='bed' || (o.cover??0)>0)sprite(o,o.key)
    })
    canvas.dataset.water=String(water)
    const buildings=yard.draw(ctx,v,world,layers,actor)
    const plants=actor?.gear&&gardens(ctx,actor.gear,v)
    const through=(y:number)=>{buildings?.(y);plants?.(y)}
    if (opacity) grid(ctx,v,opacity)
    for (const id of fading.keys())
      if (!enabled(world.items[id]!) || !inside(world.items[id]!,v)) fading.delete(id)
    for (const o of visible) if (o.layer==='detail') {
      if (o.key==='leaves' || o.key==='needles') ctx.globalAlpha=.56
      sprite(o,o.key)
      ctx.globalAlpha=1
    }
    if (layers.plants && environment?.raisedGrass) {
      ctx.save()
      environment.raisedGrass(ctx,v,world,environment.wind)
      ctx.restore()
    }
    if (layers.shadows && visible.some(o=>!o.cover && (o.species || o.rx)))
      shadows(ctx,v,visible.filter(o=>!o.cover&&o!==actor?.gear?.work.falling?.target.object))
    let painted=false,changing=false
    function pin() {
      if (!marker) return
      painted=true
      if(actor){
        through?.(marker.y)
        if(actor.gear)fieldwork(ctx,actor.gear,v)
        paintPlayer(ctx,actor,time)
        return
      }
      ctx.fillStyle='#11262b'
      ctx.fillRect(marker.x-5,marker.y-19,11,19)
      ctx.fillStyle='#fff2c2'
      ctx.fillRect(marker.x-3,marker.y-17,7,16)
      ctx.fillStyle='#e58246'
      ctx.fillRect(marker.x-2,marker.y-16,5,5)
    }
    const blocked:number[]=[]
    for (const o of visible) {
      if(actor?.gear?.work.data.farm.tiles[Math.floor(o.x/32)+','+Math.floor(o.y/32)]&&o.layer==='floor')continue
      if (o.layer==='detail'||o.coastal==='bed'||o.cover===1) continue
      if(actor&&marker&&!painted&&o.y>marker.y)pin()
      through?.(o.y)
      if(o.coastal==='rock' && o.cover){
        const f=frames[o.key]!,r=Math.floor(f[2]!*.45)
        const line=o.y-Math.round(f[3]!*o.cover)
        ctx.save()
        ctx.beginPath()
        ctx.rect(o.x-r-5,o.y-f[3]!,2*r+10,line-o.y+f[3]!+1)
        ctx.clip()
        sprite(o,o.key)
        ctx.restore()
        if(layers.foam && layers.terrain && o.energy){
          const wave=Math.sin(time*1.58+o.y*.023+o.x*.016)
          ctx.fillStyle='rgba(237,246,219,'+o.energy*(.59+.28*wave)+')'
          for(let u=-r;u<=r;u++) {
            const v=Math.round(line+1+wave-u*u/(r*3))
            if(Math.sin(u*.86+time*2)>-.56)ctx.fillRect(o.x+u,v,1,2)
          }
        }
        continue
      }
      if (!actor && marker && !painted && o.y>=marker.y) pin()
      if(actor?.gear&&actor.gear.work.busy&&timber(ctx,o,actor.gear.work,()=>{
        sprite(o,o.key)
        if(o.species&&o.stage>=2)sprite(o,o.key+'_crown')
      }))continue
      if (!o.species || o.stage<2) {
        sprite(o,o.key)
        continue
      }
      const hit=!!marker && obstructs(o,marker,pixels,atlas.width,actor?.look.anchor.y)
      const a=fade(fading.get(o.id)??1,hit,delta)
      if (hit) blocked.push(o.id)
      if (a!==1) fading.set(o.id,a)
      else fading.delete(o.id)
      if (a!==(hit ? MIN_OPACITY : 1)) changing=true
      if (a===1) sprite(o,o.key)
      else branches(ctx,o,a)
      ctx.globalAlpha=a
      sprite(o,o.key+'_crown')
      ctx.globalAlpha=1
    }
    if (!painted) pin()
    through?.(Infinity)
    yard.overlay(ctx,world)
    if (environment?.atmosphere) {
      ctx.save()
      environment.atmosphere(ctx,v,world,environment.wind)
      ctx.restore()
    }
    if (layers.density) {
      for (let x=Math.floor(v.x/32)*32;x<v.x+v.w;x+=32)
        for (let y=Math.floor(v.y/32)*32;y<v.y+v.h;y+=32) {
          const d=habitat(x+16,y+16,world.seed).density
          ctx.fillStyle='rgba(32,59,89,'+d*.66+')'
          ctx.fillRect(x,y,32,32)
        }
    }
    ctx.restore()
    surface.refresh()
    canvas.dataset.visible=String(visible.length)
    canvas.dataset.chunks=String(terrain.count())
    canvas.dataset.blocked=blocked.join(',')
    canvas.dataset.fading=String(fading.size)
    canvas.dataset.drawMs=(performance.now()-begin).toFixed(2)
    const origin=ox+','+oy+','+z
    if(canvas.dataset.rendered!==origin)canvas.dataset.moveMs=canvas.dataset.drawMs
    canvas.dataset.rendered=origin
    return changing
  }
  function hit(p: Position,tree: boolean) {
    for (let i=visible.length-1;i>=0;i--) {
      const o=visible[i]!
      if (!!o.species!==tree) continue
      if (opaque(o,o.key,p,pixels,atlas.width) || opaque(o,o.key+'_crown',p,pixels,atlas.width)) return o
    }
  }
  return {field,surface,image,draw,layers,home:yard.home,hit,redraw:terrain.redraw,reset:()=>fading.clear()}
}
