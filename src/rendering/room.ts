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
  const cottage=r==='cottage'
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
          if(cottage&&rank<3){
            // Uneven areas of missing, newly braced, and replacement boards.
            fill(i,j,32,32,['#30231c48','#30251e24','#5a412314'][rank]!)
            const n=hash%100
            if(n<(rank===0?27:rank===1?14:5)&&!(j>=h-64&&Math.abs(i-w/2)<=32)){
              const a=3+hash%6,b=5+(hash%3)*8
              if(rank===0){
                fill(i+a,j+b,19,6,'#1b1818');fill(i+a+1,j+b+1,17,2,'#46382b')
                fill(i+a+5,j+b,2,7,'#725334');fill(i+a+15,j+b,2,7,'#725334')
              }else if(rank===1){fill(i+a,j+b,19,6,'#372a22');fill(i+a,j+b+2,19,2,'#987044')}
              else{fill(i+a,j+b,19,6,'#97764d');fill(i+a,j+b,19,1,'#b18b5c')}
            }
          }else if(rank<3){
            fill(i,j,32,32,['#28253578','#2e263447','#2e253425'][rank]!)
            if(hash%12===0&&!(j>=h-64&&Math.abs(i-w/2)<=32))stamp(rank===2?'patch':rank||r==='shed'?'crack':'tear'+(hash%5)%3,i,j)
            if(hash%3===1&&rank===0)fill(i+3,j+5,18,3,'#25182944')
          }
        }else{
          stamp(mat??plan.wall,i,j)
          if(cottage&&rank<3){
            fill(i,j,32,64,['#221c1b5e','#30291f2c','#513c2114'][rank]!)
            if(hash%3===1){
              if(rank===0){fill(i+3,j+12,24,7,'#241c18');fill(i+5,j+13,4,5,'#926844');fill(i+20,j+13,4,5,'#926844')}
              else if(rank===1){fill(i+3,j+12,24,7,'#8e6d47');fill(i+6,j+13,1,4,'#3d2d21')}
              else fill(i+3,j+12,24,7,'#967650')
            }
          }else if(rank<3){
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
  if(cottage){
    fill(0,0,w,5,'#b18a60');fill(0,5,w,6,'#493323')
    // Hand-height wainscot, inset board joints, and continuous sill.
    fill(0,45,w,18,'#60462f')
    for(let x=0;x<w;x+=16){
      fill(x+2,47,13,13,'#8d6948');fill(x+2,47,1,13,'#b28c60')
      fill(x+15,47,1,14,'#3c3025')
    }
    fill(0,43,w,3,'#bc9564');fill(0,46,w,1,'#4d3828')
    fill(0,59,w,4,'#b18a60');fill(0,63,w,5,'#493323')
  }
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
    if(cottage){
      // A continuous timber partition: narrow cutaway cap and a raised,
      // paneled side. Tile footprints remain the collision authority.
      const vertical=c>b,hard=level('posts')
      for(let k=0;k<c;k++)for(let n=0;n<b;n++){
        const px=x+n*32,py=y+k*32,last=k===c-1
        cuts.push({y:py+32,draw(){
          const cap=hard===0?'#78654c':hard===1?'#96734e':'#b48c60'
          const wood=hard===0?'#564638':'#755438'
          fill(px-2,py+18,36,17,'#21190d45')
          if(vertical){
            fill(px+3,py-9,27,41,wood)
            fill(px+7,py-9,19,41,'#886745')
            fill(px+9,py-9,3,41,'#a07a50')
            fill(px+15,py-9,1,41,'#5c422e')
            fill(px+23,py-9,5,41,'#4a3325')
            if(k===0){fill(px+2,py-12,26,8,cap);fill(px+2,py-5,26,2,'#533a29')}
            fill(px+2,py-12,2,44,'#c49b6c')
            if(last){fill(px+2,py+26,26,6,'#3f2c23');fill(px+3,py+24,24,2,'#ac8155')}
          }else{
            fill(px,py-13,32,43,wood)
            fill(px+3,py-2,26,25,'#583f2e')
            fill(px+5,py,22,20,'#8f6947')
            for(let col=8;col<29;col+=7)fill(px+col,py+1,1,18,'#674830')
            fill(px,py-13,32,7,cap);fill(px,py-6,32,3,'#503628')
            fill(px,py+23,32,6,'#3f2c23');fill(px,py+22,32,1,'#a57c50')
            fill(px,py-13,3,43,'#6a4a33')
          }
          if(hard<2){
            fill(px+7,py+6,2,10,'#3e3029');fill(px+9,py+14,5,2,'#3e3029')
            if(hard===0)fill(px+15,py+19,6,5,'#362a24')
          }
        }})
      }
      continue
    }
    fill(x,y,32*b,32*c,'#3b2224')
    for(let k=0;k<c;k++)for(let n=0;n<b;n++){
      stamp('walnut',x+n*32,y+k*32-32)
      stamp('rail',x+n*32,y+k*32-32)
    }
    for(const dx of [0,b*32-13])stamp('upright',x+dx,y+c*32-65)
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
  if(cottage&&level('north')===0)stamp('sprig',246,9)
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
  if(cottage&&actor.gear?.work?.burst){
    const {x,y,age}=actor.gear.work.burst
    ctx.globalAlpha=Math.max(0,1-age/270)*.65
    for(let i=0;i<7;i++)fill(Math.round(x+Math.cos(i*2.4)*age*.055),Math.round(y+Math.sin(i*2.4)*age*.035),2,1,'#c6a474')
    ctx.globalAlpha=1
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
