import { anchor, component, cottage, occupied, openings, limits, checkSite, order,
  preview, yardFrames, type Rect } from '../world/homestead'
import { frames } from '../data/woodland'
import type { Woodland } from '../world/woodland'
import { randomStream } from '../world/meadow'
import type { View } from './meadow'
import { stamp, fencePlan, fence, ground, origin } from './grounds'

type Ctx=CanvasRenderingContext2D
type Layers={shadows:boolean,plants:boolean,trees:boolean,details:boolean,terrain:boolean}
export function property(atlas:HTMLImageElement,woods:HTMLCanvasElement){
  const home=preview()
  let paving:HTMLCanvasElement|undefined,signature=''
  const house=document.createElement('canvas')
  house.width=224
  house.height=192
  let last=''
  function draw(ctx:Ctx,v:View,world:Woodland,layers:Layers){
    if(v.x>69*32||v.y>70*32||v.x+v.w<45*32||v.y+v.h<52*32)return
    const green=home.plants&&layers.plants
    const cache=[world.seed,home.age,home.surface,home.soil,home.plants].join()
    if(signature!==cache){
      paving=ground(atlas,home,world.seed)
      signature=cache
    }
    if(layers.terrain)ctx.drawImage(paving!,origin.x,origin.y)
    const parts=order.filter(k=>k!=='ivy'||green).map(k=>component(k,home)).filter(Boolean) as string[]
    if(parts.join()!==last){
      const c=house.getContext('2d')!
      c.clearRect(0,0,224,192)
      for(const k of parts)stamp(c,atlas,k,112,184)
      last=parts.join()
    }
    const stack:{y:number,draw:()=>void}[]=[]
    function queue(x:number,y:number,w:number,h:number,paint:()=>void){
      if(x+w<v.x||x-w>v.x+v.w||y+32<v.y||y-h>v.y+v.h)return
      stack.push({y,draw:paint})
    }
    function shadow(x:number,y:number,w:number,h:number){
      if(!layers.shadows)return
      ctx.save()
      ctx.translate(x,y)
      ctx.fillStyle='#151e184d'
      ctx.beginPath()
      ctx.moveTo(-w/2,0)
      ctx.lineTo(w/2,-h*.42)
      ctx.lineTo(w/2+h*.22,h*.04)
      ctx.lineTo(w/2+h*.11,h*.17)
      ctx.lineTo(-w/2+9,h*.06)
      ctx.fill()
      ctx.fillStyle='#171d1566'
      ctx.fillRect(-Math.floor(w/2),-3,w,6)
      ctx.restore()
    }
    const {x,y}=anchor
    const old=home.stage===0,rich=home.stage===2
    shadow(x-4,y-10,188,165)
    if(home.extension){
      shadow(x+135,y-14,74,72)
      queue(x+132,y-12,55,92,()=>stamp(ctx,atlas,'wing',x+132,y-12))
    }
    queue(x,y,118,192,()=>ctx.drawImage(house,x-112,y-184))
    function prop(k:string,dx:number,dy:number,solid=false){
      const a=x+dx,b=y+dy,f=yardFrames[k]!
      if(solid)shadow(a,b,f[2]!-6,f[3]!)
      if(layers.details||solid)queue(a,b,f[2]!,f[3]!,()=>stamp(ctx,atlas,k,a,b))
    }
    function growth(k:string,a:number,b:number){
      if(!green)return
      const f=frames[k]!
      queue(a,b,f[2]!,f[3]!,()=>ctx.drawImage(woods,f[0]!,f[1]!,f[2]!,f[3]!,a-f[4]!,b-f[5]!,f[2]!,f[3]!))
    }
    prop(old?'old_shed':'shed',192,-97,true)
    prop(old?'old_well':'well',-176,23,true)
    prop(old?'old_barrel':'barrel',151,-78,true)
    prop(old?'old_bench':'bench',222,-65,true)
    prop(old?'old_rocker':'rocker',-62,2)
    prop('pot',-42,6)
    prop('bucket',-150,28)
    if(old){
      prop('boards',-98,22)
      prop('shingles',52,5)
      prop('scatter',79,14)
      prop('shards',63,18)
      prop('hinges',28,7)
      prop('leaves',-55,26)
      prop('chair',184,-56)
      prop('basin',-205,36)
      prop('toolbox',222,-48)
    }else{
      prop('lamp',26,0)
      prop('flowers',-50,6)
      prop('planter',63,7)
      prop('sign',-206,102)
      if(rich){
        prop('arch',-271,126,true)
        prop('seat',-113,69)
        prop('potting',110,61)
        prop('birdhouse',99,-4)
        prop('flowers',101,9)
      }
    }
    if(home.soil===0){
      prop('trellis',113,95)
      prop('stakes',200,106)
      prop('border',118,133)
      prop('dead',165,119)
      prop('wood_ditch',196,156)
      prop('barrow',77,164)
      prop('tools',232,143)
      prop('marker',100,148)
    }else{
      prop('raised',126,98)
      prop('raised',205,98)
      prop('ditch',165,156)
      prop('crates',237,171)
    }
    prop('can',77,98)
    if(home.sample)prop(home.sample,100,58,true)
    const rng=randomStream(world.seed+331)
    function clump(dx:number,dy:number,n:number,bank:string[]){
      for(let i=0;i<n;i++){
        const a=x+dx+Math.round((rng()+rng()-1)*46)
        const b=y+dy+Math.round((rng()+rng()-1)*18)
        if(Math.abs(a-x)<25&&b-y<43)continue
        growth(bank[Math.floor(rng()*bank.length)]!,a,b)
      }
    }
    const verge=['grass','frond','goldenrod','clover','wild','spike']
    const shade=['fern','frond','frond','herb','grass','fern_full','clover']
    const flowers=['purple','bloom','wild','gold','berry']
    for(const [a,b] of [[-107,12],[103,9],[146,-95],[233,-91],[-202,16],[-145,15]] as const)
      clump(a,b,old?7:4,old?shade:flowers)
    if(old){
      for(const [a,b] of [[-95,7],[98,0],[-187,17],[165,-93]] as const)
        growth(a===-187?'frond':'bush',x+a,y+b)
      growth('vine',x-72,y+6)
      growth('fern',x+43,y+9)
      growth('frond',x-30,y+6)
    }
    if(home.soil===0)for(const [a,b] of [[106,116],[195,138],[225,87],[143,80]] as const)clump(a,b,6,verge)
    if(home.age===3)for(let i=0;i<6;i++)clump(-248+i*52,103+Math.round(rng()*27),4,verge)
    for(const e of fencePlan(home)){
      const a=e.x*32,b=e.y*32+(e.vertical?32:0)
      if(layers.shadows && !e.gate){
        ctx.fillStyle='#231f1642'
        ctx.fillRect(a-2,b-1,9,5)
        ctx.fillRect(a+1,b-(e.vertical?32:0),e.vertical?5:32,e.vertical?32:4)
      }
      queue(a,b,43,58,()=>fence(ctx,e,home))
      if(!e.gate && (home.age===3||rich) && rng()<.77)
        clump(a-x+11,b-y+3,old?6:3,old?verge:flowers)
    }
    stack.sort((a,b)=>a.y-b.y)
    let index=0
    function through(y:number){
      while(index<stack.length && stack[index]!.y<=y)stack[index++]!.draw()
    }
    return through
  }
  function overlay(ctx:Ctx,world:Woodland){
    if(!home.plan)return
    const rect=([a,b,w,h]:Rect,color:string,fill=true)=>{
      ctx.strokeStyle=color
      ctx.lineWidth=2
      ctx.strokeRect(32*a+1,32*b+1,w*32-2,h*32-2)
      if(fill){ctx.fillStyle=color+'48';ctx.fillRect(a*32,b*32,w*32,h*32)}
    }
    rect(limits,'#ffefc1',false)
    for(const area of occupied)rect(area,'#eac467')
    rect(cottage.collision,'#ff795a')
    rect(cottage.visual,'#f9f1df',false)
    for(const area of openings)rect(area,'#5cdfff')
    for(const socket of Object.values(cottage.sockets))rect(socket,'#c89aff')
    rect(home.ghost,checkSite(home.ghost,world.items)==='Clear'?'#88ff64':'#ff394d')
  }
  return {draw,overlay,home}
}
