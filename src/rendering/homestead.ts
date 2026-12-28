import { anchor, cottage, occupied, openings, limits, checkSite, order,
  preview, yardFrames, type Rect } from '../world/homestead'
import architectureFrames from '../../assets/cottage/architecture.json' with {type:'json'}
import { frames } from '../data/woodland'
import type { Woodland } from '../world/woodland'
import { randomStream } from '../world/meadow'
import type { Actor } from './traveler'
import { frame } from '../entities/player'
import type { View } from './meadow'
import { stamp, fencePlan, fencePosts, fenceSprite, ground, origin } from './grounds'

type Ctx=CanvasRenderingContext2D
type Layers={shadows:boolean,plants:boolean,trees:boolean,details:boolean,terrain:boolean}
export function property(atlas:HTMLImageElement,woods:HTMLCanvasElement,architecture:HTMLImageElement){
  const home=preview()
  let paving:HTMLCanvasElement|undefined,signature=''
  const house=document.createElement('canvas')
  house.width=224
  house.height=192
  let last='',boundary=''
  let spans:{x:number,y:number,depth:number,image:HTMLCanvasElement,gate:boolean,post:boolean}[]=[]
  const cutout=document.createElement('canvas')
  cutout.width=house.width
  cutout.height=house.height
  function draw(ctx:Ctx,v:View,world:Woodland,layers:Layers,actor?:Actor){
    const sky=actor?.gear?.sky,light=sky?.layer.shadows?sky.light:undefined
    const feet=actor?.point
    const work=actor?.gear?.work
    let growthId=0
    if(work)work.growth=[]
    // Only tall utility props reveal a player. Buildings stay opaque.
    function utility(a:number,b:number,w:number,h:number,paint:(c:Ctx)=>void){
      if(!actor||!feet||feet.y>=b||feet.y<b-h||Math.abs(feet.x-a)>w/2+12){
        paint(ctx)
        return
      }
      const c=cutout.getContext('2d')!
      c.clearRect(0,0,cutout.width,cutout.height)
      c.save()
      c.translate(112-a,184-b)
      paint(c)
      c.globalCompositeOperation='destination-out'
      c.globalAlpha=.62
      const {look,images}=actor
      for(const [i,layer] of look.layers.entries())
        c.drawImage(images[i]!,frame(feet,look)*look.width,look.rows[feet.facing]*look.height,
          look.width,look.height,Math.round(feet.x)-look.anchor.x+layer.x,
          Math.round(feet.y)-look.anchor.y+layer.y,look.width,look.height)
      c.restore()
      ctx.drawImage(cutout,a-112,b-184)
    }
    if(v.x>69*32||v.y>70*32||v.x+v.w<45*32||v.y+v.h<52*32)return
    const green=home.plants&&layers.plants
    const cache=[world.seed,home.age,home.surface,home.soil,green].join()
    if(signature!==cache){
      paving=ground(atlas,{...home,plants:green},world.seed,!work)
      signature=cache
    }
    if(layers.terrain)ctx.drawImage(paving!,origin.x,origin.y)
    const catalog:Record<string,number[]>=architectureFrames
    function frameFor(id:typeof order[number]){
      const layer=home.layers[id]
      if(!layer.visible||home.solo&&home.solo!==id)return
      const rank=id==='ivy'&&!green?3:layer.state
      return id+'_'+rank+'_'+layer.material
    }
    function architectural(c:Ctx,key:string,x:number,y:number){
      const f=catalog[key]!
      c.drawImage(architecture,f[0]!,f[1]!,f[2]!,f[3]!,x-f[4]!,y-f[5]!,f[2]!,f[3]!)
    }
    const parts=order.map(frameFor).filter(Boolean) as string[]
    if(parts.join()!==last){
      const c=house.getContext('2d')!
      c.clearRect(0,0,224,192)
      for(const k of parts)architectural(c,k,112,184)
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
      if(light){
        ctx.scale(light.east<0?-1:1,light.length)
        ctx.globalAlpha=light.shadow
      }
      ctx.fillStyle=light?'#151e18':'#151e184d'
      ctx.beginPath()
      ctx.moveTo(-w/2,0)
      ctx.lineTo(w/2,-h*.42)
      ctx.lineTo(w/2+h*.22*Math.abs(light?.east??1),h*.04)
      ctx.lineTo(w/2+h*.11*Math.abs(light?.east??1),h*.17)
      ctx.lineTo(-w/2+9,h*.06)
      ctx.fill()
      ctx.restore()
      ctx.save()
      ctx.translate(x,y)
      ctx.fillStyle='#171d1566'
      ctx.fillRect(-Math.floor(w/2),-3,w,6)
      ctx.restore()
    }
    const {x,y}=anchor
    const old=home.stage===0,rich=home.stage===2
    shadow(x-2,y-10,194,165)
    if(layers.shadows){
      ctx.fillStyle='#1d191660'
      ctx.fillRect(x-26,y-2,53,7)
      ctx.fillRect(x+89,y-39,16,27)
    }
    if(home.extension){
      shadow(x+135,y-14,74,72)
      queue(x+132,y-12,55,92,()=>stamp(ctx,atlas,'wing',x+132,y-12))
    }
    // Keep the registered floor and steps beneath feet on the porch.
    // Posts and handrails still stand between the gallery and the viewer.
    const onPorch=feet&&Math.abs(feet.x-x)<100&&feet.y>=y-38
    queue(x,onPorch?y-38:y,118,192,()=>ctx.drawImage(house,x-112,y-184))
    if(onPorch&&feet.y<y-20)queue(x,y-20,118,92,()=>{
      for(const part of ['posts','rail'] as const){
        const key=frameFor(part)
        if(key)architectural(ctx,key,x,y)
      }
    })
    function prop(k:string,dx:number,dy:number,solid=false){
      if(work?.data.changes[k])return
      const a=x+dx,b=y+dy,f=yardFrames[k]!
      if(solid)shadow(a,b,f[2]!-6,f[3]!)
      else if(layers.details&&layers.shadows&&dy>60){
        ctx.fillStyle='#26190f56'
        ctx.fillRect(a-Math.floor(f[2]!*.42),b-2,Math.floor(f[2]!*.89),5)
        ctx.fillStyle='#26190f36'
        ctx.fillRect(a-Math.floor(f[2]!*.29),b+2,Math.floor(f[2]!*.83),3)
      }
      if(layers.details||solid)queue(a,b,f[2]!,f[3]!,()=>{
        if(solid&&f[3]!>40&&!k.endsWith('shed'))utility(a,b,f[2]!,f[3]!,c=>stamp(c,atlas,k,a,b))
        else stamp(ctx,atlas,k,a,b)
      })
    }
    function growth(k:string,a:number,b:number){
      if(!green)return
      if(work){
        const key='g'+growthId++
        if(work.data.changes[key]||work.data.farm.tiles[Math.floor(a/32)+','+Math.floor(b/32)])return
        work.growth.push({x:a,y:b,key,tool:'sickle',hits:k==='bush'?2:1,name:k==='vine'?'Vine':'Weeds',yield:{fiber:1}})
      }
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
    if(work){
      prop('dead',165,105)
      prop('barrow',52,157)
    }else if(home.soil===0){
      prop('trellis',111,88)
      prop('stakes',206,86)
      prop('border',120,137)
      prop('dead',165,105)
      prop('wood_ditch',184,137)
      prop('barrow',52,157)
      prop('tools',55,78)
      prop('marker',91,144)
      prop('can',81,77)
    }else{
      prop('raised',121,89)
      prop('raised',202,89)
      prop('ditch',143,152)
      prop('crates',216,133)
      prop('can',70,83)
    }
    if(home.sample)prop(home.sample,100,58,true)
    const rng=randomStream(world.seed+331)
    function clump(dx:number,dy:number,n:number,bank:string[],width=46){
      for(let i=0;i<n;i++){
        const a=x+dx+Math.round((rng()+rng()-1)*width)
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
    if(home.soil===0){
      for(const [a,b,n] of [[88,89,3],[224,114,4],[142,76,2],[155,148,4],[77,141,3]] as const)
        clump(a,b,n,verge,17)
    }
    if(home.age===3){
      for(const [a,b,n,w] of [[-239,72,12,37],[-104,58,10,41],[-64,80,6,21],
        [43,48,13,26],[-137,164,13,41],[-107,172,9,29],[-29,149,6,27],
        [131,-45,10,31],[-217,134,4,28],[31,126,3,12]] as const)
        clump(a,b,n,verge,w)
      prop('leaves',-126,42)
      prop('leaves',22,83)
      prop('leaves',-182,169)
    }
    const id=[home.stage,home.gate,home.fence,home.age].join()
    if(boundary!==id){
      const edges=fencePlan(home)
      spans=[edges,fencePosts(edges,home.gate)].flatMap((group,i)=>group.map(e=>{
        const post=i===1
        const open=e.gate&&home.gate%2===1
        const depth=e.y*32+(!post&&(e.vertical||open)?32:0)
        return {x:e.x*32,y:e.y*32,depth,image:fenceSprite(e,home,post),gate:e.gate,post}
      }))
      boundary=id
    }
    for(const {x:a,y:b,depth,image,gate,post} of spans){
      if(layers.shadows&&!post){
        ctx.globalAlpha=light?light.shadow*3:1;ctx.fillStyle='#251b123d'
        const vertical=depth>b
        if(!gate)ctx.fillRect(a+Math.round(4*(light?.east??1)),b+2,vertical?5:32,vertical?32:Math.round(4*(light?.length??1)))
        ctx.globalAlpha=1
      }
      if(layers.shadows&&post){
        ctx.fillStyle='#231f165c'
        ctx.fillRect(a-3,b-1,11,5)
        ctx.fillRect(a,b+2,Math.round(10*(light?.east??1)),Math.round(3*(light?.length??1)))
      }
      queue(a,depth,44,60,()=>ctx.drawImage(image,a-6,b-26))
      if(!post&&!gate&&(home.age===3||rich)&&rng()<.68)
        clump(a-x+11,depth-y+3,old?5:3,old?verge:flowers,29)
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
