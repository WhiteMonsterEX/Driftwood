import { ambient,halo,flicker,occlude } from '../effects/light'
import { motion } from '../effects/weather'
import { roomsAtlas as atlas } from '../../assets/interior/joinery'
import { furniture,rooms,lighting,type Piece,type Room } from '../data/interior'
import { condition,keyOf } from '../core/house'
import { contains,pixels,area,support } from '../world/interior'
import type { Progress } from '../core/progress'
import type { Rect } from '../world/homestead'
import { paintPlayer,type Actor } from './traveler'
import { cameraAxis } from '../world/meadow'
import type { createView } from './woodland'

export type Arrangement={list:Piece[],preview?:Piece,error:string,pose:string}
export function sprite(p:Piece){
  const key=furniture[p.id].frames[p.turn]??p.id
  return key+(p.rank<3?'_'+p.rank:p.on?'_lit':'')
}
export function offset(p:Piece,list:Piece[]){
  const {anchor,layer}=furniture[p.id]
  const parent=layer==='top'?support(p,list):undefined
  const y=p.y*32+anchor[1]-(parent?furniture[parent.id].surface:0)-(layer==='wall'||parent&&furniture[parent.id].layer==='wall'?8:0)
  const [,,w,h]=atlas[sprite(p)]!
  return [p.x*32+anchor[0]-Math.floor(w/2),y-h,w,h] as Rect
}
export function drawRoom(view:ReturnType<typeof createView>,canvas:HTMLCanvasElement,sheet:HTMLImageElement,
  d:Progress,r:Room,a:Arrangement,actor:Actor,z:number,grid:number){
  const plan=rooms[r],w=plan.w*32,h=plan.h*32,{point:p}=actor
  const {surface,image}=view,ctx=surface.context
  const seated=a.list.find(o=>o.uid===a.pose)
  const pivot=seated?{x:seated.x*32+furniture[seated.id].anchor[0],y:seated.y*32+furniture[seated.id].anchor[1]}:p
  const focus=a.preview?{x:a.preview.x*32+16,y:a.preview.y*32+16}:pivot
  const ox=cameraAxis(Math.round(focus.x)+15,canvas.width,z,w+30)+15*z
  const pad=Math.min(178,Math.round(canvas.height*.27))
  const oy=cameraAxis(Math.round(focus.y)+32,canvas.height-pad,z,h+62)+32*z+Math.round(pad*.34)
  const width=Math.ceil(canvas.width/z)+2,height=Math.ceil(canvas.height/z)+2
  surface.setSize(width,height)
  const left=Math.floor(-ox/z),top=Math.floor(-oy/z)
  image.setPosition(ox+left*z,oy+top*z).setScale(z).setSize(width,height)
  canvas.dataset.origin=ox+','+oy
  canvas.dataset.water='false'
  ctx.imageSmoothingEnabled=false
  function fill(x:number,y:number,w:number,h:number,c:string){
    ctx.fillStyle=c;ctx.fillRect(x,y,w,h)
  }
  function stamp(key:string,x:number,y:number){
    const [u,v,b,c]=atlas[key]!
    ctx.drawImage(sheet,u,v,b,c,x,y,b,c)
  }
  const sky=actor.gear!.sky
  const day=sky.layer.lighting?sky.light.day:1
  const blockers=plan.walls.map(pixels)
  const level=(key:string)=>condition(d,r,plan.surfaces.find(s=>s.key===key)!)
  fill(0,0,width,height,'#08090e')
  ctx.save();ctx.translate(-left,-top)
  const lights:number[][]=[]
  for(const s of plan.surfaces){
    const [x,y,b,c]=pixels(s.area),rank=condition(d,r,s)
    const mat=d.inside.materials[keyOf(r,s)]
    if(s.kind==='floor'||s.kind==='wall'){
      for(let i=x;i<x+b;i+=32)for(let j=y;j<y+c;j+=s.kind==='floor'?32:64){
        const hash=(Math.imul(i*37+j*173+71,0x45d9f3b)>>>15)%997
        if(s.kind==='floor'){
          stamp((mat??plan.floor)+hash%6,i,j)
          if(rank<3){
            fill(i,j,32,32,['#28253578','#2e263447','#2e253425'][rank]!)
            if(hash%12===0&&!(j>=h-64&&Math.abs(i-w/2)<=32))stamp(rank===2?'patch':rank||r==='shed'?'crack':'tear'+(hash%5)%3,i,j)
            if(hash%3===1&&rank===0)fill(i+3,j+5,18,3,'#25182944')
          }
        }else{
          stamp(mat??plan.wall,i,j)
          if(rank<3){
            fill(i,j,32,64,['#3b342e88','#49383350','#46302e28'][rank]!)
            if(hash%3===1)stamp(rank<2?'crack':'patch',i,11)
            if(!rank)for(let m=0;m<10;m++)fill(i+m*3,10,3,4+(m*hash)%19,'#48241d37')
          }
        }
      }
    }
  }
  for(const [x,y,b,c] of [[0,64,w,28],[0,64,24,h-64],[w,64,-24,h-64],[0,h,w,-16]] as Rect[])
    for(let i=0;i<6;i++)fill(x,y,b===w?b:Math.trunc(b*(6-i)/6),b===w?Math.trunc(c*(6-i)/6):c,'#26192712')
  for(let i=0;i<=w;i+=r==='shed'?80:160)stamp('upright',i-6,0)
  if(r==='shed')for(const side of [0,1]){
    ctx.save()
    if(side){ctx.translate(w,0);ctx.scale(-1,1)}
    stamp('brace',0,-6);ctx.restore()
  }
  const list=a.list.filter(o=>o.uid!==a.preview?.uid)
  function drawPiece(o:Piece){
    const [x,y,b,c]=offset(o,list)
    const spec=furniture[o.id]
    if(spec.layer!=='floor'){
      fill(x+2,y+c-6,b,8,'#170f1a4a');fill(x+4,y+c-4,b-7,5,'#1c0e1e65')
    }
    stamp(sprite(o),x,y)
    if(o.on&&o.rank===3&&spec.light)lights.push([x+b/2|0,y+c-13,spec.light,o.id==='hearth'?1:0])
    if(c>41&&!spec.light&&spec.layer==='solid')blockers.push([x,y+c-20,b,20])
  }
  for(const o of list)if(furniture[o.id].layer==='floor')drawPiece(o)
  const cuts:{y:number,draw:()=>void}[]=[]
  for(const [i,j,b,c] of plan.walls){
    const x=i*32,y=j*32
    // Thick plaster-and-timber partitions. The physical footprint stays
    // registered; a cutaway reveals a traveler directly behind the wall.
    const rank=d.parts.support??0
    const bottom=y+32*c,top=y-30,width=32*b
    cuts.push({y:bottom,draw(){
      ctx.save()
      if(pivot.y<bottom&&pivot.y>top-8&&pivot.x>=x-9&&pivot.x<=x+width+9)ctx.globalAlpha=.46
      fill(x+3,y+4,width+4,32*c,'#261c1780')
      for(let k=0;k<c;k++)for(let n=0;n<b;n++){
        const u=x+n*32,v=y+k*32-30
        fill(u,v,32,32,rank<2?'#8c765e':'#c4ad80')
        for(let j=0;j<10;j++){
          const tone=(u*13+v*17+j*37)%5
          fill(u+(j*11)%30,v+(j*7)%29,2,1,['#ab9671','#bd9e72','#8a7155','#a78f6c','#c7b28a'][tone]!)
        }
        fill(u,v+24,32,8,'#705238')
        fill(u,v+24,32,1,'#b59666')
        fill(u,v+31,32,1,'#3b2b23')
        if(rank<2)stamp('crack',u,v)
      }
      fill(x,top,width,5,'#543926')
      fill(x+1,top+1,width-2,2,'#c3a278')
      fill(x,top+5,3,bottom-top-3,'#59402c')
      fill(x+width-4,top+5,4,bottom-top-3,'#4b3426')
      ctx.restore()
    }})
  }
  for(let i=64;i<h;i+=32)for(const x of [-7,w-5])stamp('edge',x,i-10)
  for(let i=0;i<w;i+=32)if(i<w/2-32||i>=w/2+32)stamp('rail',i,h-5)
  for(const x of [-7,w-6]){
    stamp('upright',x,0)
    for(let y=124;y<=h;y+=128)stamp('pillar',x,y-25)
    stamp('pillar',x,h-16)
  }
  for(const s of plan.surfaces)if(s.kind==='pane'){
    const [x,y]=pixels(s.area),rank=condition(d,r,s),front=y>0
    if(front){
      fill(x+4,h-4,56,10,'#251e27')
      for(let i=0;i<4;i++)fill(x+6+i*13,h-3,11,7,i<3-rank?'#53443c':'#a6ccba')
    }else{
      stamp('pane'+(rank===3?'':'_'+rank),x+12,10)
      ctx.save()
      ctx.globalAlpha=day*(.22+rank*.26)
      ctx.fillStyle='#ffe9a820'
      const dir=sky.light.east*47
      ctx.beginPath();ctx.moveTo(x+16,65);ctx.lineTo(x+47,65);ctx.lineTo(x+59+dir,139);ctx.lineTo(x+18+dir,139);ctx.fill()
      if(sky.layer.air&&day>.48&&rank>0){
        for(let i=0;i<4*sky.settings.density;i++){
          const t=sky.t*motion(sky)+i*18+x,f=(t*.04)%1
          ctx.globalAlpha=day*.6*Math.sin(f*Math.PI)**2*Math.max(0,Math.sin(t*.27))
          fill(Math.round(x+33+dir*f+12*Math.sin(t*.51)),Math.round(68+65*f),1,1,'#ffedbc')
        }
      }
      ctx.restore()
    }
    ctx.save();ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip()
    halo(ctx,x+32,front?h:58,lighting.window,'255,241,174',day*(lighting.day+rank*.03))
    ctx.restore()
  }
  if(r==='cottage')stamp('sprig',195,9)
  for(const o of plan.debris)if(!d.inside.cleared.includes(keyOf(r,o)))
    stamp(o.id==='box'?'crate_0':o.id,o.x*32,o.y*32)
  for(const o of list){
    const spec=furniture[o.id]
    if(spec.layer==='floor')continue
    const [x,y,b,c]=offset(o,list)
    const order=(o.y+spec.h)*32-3
    cuts.push({y:order+(spec.layer==='top'?1:0),draw(){
      if(o!==seated&&order>pivot.y&&contains([x-7,y,b+14,c],{x:pivot.x,y:pivot.y-18}))
        ctx.globalAlpha=seated?.20:.46
      drawPiece(o);ctx.globalAlpha=1
    }})
  }
  cuts.push({y:seated?(seated.y+furniture[seated.id].h)*32+2:p.y,draw(){
    if(!seated)return paintPlayer(ctx,actor,0)
    const spec=furniture[seated.id],look=actor.look
    const x=seated.x*32+spec.anchor[0],y=seated.y*32+spec.anchor[1]
    const row=seated.turn?look.rows.north:look.rows.south
    for(const [i,layer] of look.layers.entries()){
      const len=look.height-(spec.rest?22:6)
      ctx.drawImage(actor.images[i]!,look.width*look.idle,row*look.height,look.width,len,
        x-look.anchor.x+layer.x,y-(spec.rest||spec.seat)-(seated.turn?10:0)-len+layer.y,look.width,len)
    }
    if(seated.turn) {
      const [u,v,b]=atlas[sprite(seated)]!
      ctx.drawImage(sheet,u,v+13,b,24,x-13,y-33,b,24)
    }
  }})
  cuts.sort((a,b)=>a.y-b.y).forEach(c=>c.draw())
  const burst=actor.gear?.work.burst
  if(burst){
    const t=burst.age/270
    ctx.save()
    ctx.globalAlpha=Math.max(0,1-t)*.7
    for(let k=0;k<7;k++)fill(Math.round(burst.x+Math.cos(k*2.4)*t*15),Math.round(burst.y+Math.sin(k*2.4)*t*10-t*7),2,2,burst.color)
    ctx.restore()
  }
  stamp('step',w/2-32,h-3)
  for(const x of [w/2-43,w/2+30]){
    stamp('jamb',x,h-27)
    if(level('door')<3)stamp(level('door')===2?'patch':'crack',x-9,h-27)
    if(!level('door'))fill(x,h-27,13,38,'#3c252a6b')
  }
  if(level('posts')<3)for(const x of [0,w-11]){
    fill(x-4,0,13,63,level('posts')?'#24192833':'#24192888')
    stamp(level('posts')===2?'patch':'crack',x-8,16)
  }
  fill(0,0,w,h,'#22152a19')
  ambient(ctx,{x:0,y:0,w,h},sky)
  for(const [x=0,y=0,size=0,heat=0] of lights){
    ctx.save();ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip()
    occlude(ctx,x,y,size,blockers)
    const strength=heat?flicker(sky):1
    halo(ctx,x,y,size,'255,162,51',(lighting.warmth+.11-.25*day)*strength)
    halo(ctx,x,y,14,'255,226,119',.48*strength)
    ctx.restore()
  }
  if(grid||a.preview){
    ctx.globalAlpha=a.preview?.15:grid
    for(let i=0;i<w;i+=32)fill(i,0,1,h,'#fff3dc')
    for(let i=0;i<h;i+=32)fill(0,i,w,1,'#fff3dc')
    ctx.globalAlpha=1
  }
  if(a.preview){
    const [x,y,b,c]=pixels(area(a.preview))
    ctx.globalAlpha=.76;drawPiece(a.preview);ctx.globalAlpha=1
    const color=a.error?'#ff7763':'#b3f78c'
    fill(x,y,b,c,color+'4a')
    ctx.strokeStyle=color;ctx.lineWidth=2;ctx.strokeRect(x+1,y+1,b-2,c-2)
  }
  ctx.restore()
  surface.refresh()
}
