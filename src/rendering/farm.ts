import { bendSprite } from '../effects/grass'
import { pulse,motion } from '../effects/weather'
import { farmFrames } from '../../assets/farm/harvest'
import { rules,crops } from '../data/agriculture'
import { key,oldBed,soilColor,stage,wilting } from '../world/farm'
import type { Gear } from './work'
import type { View } from './meadow'
type Ctx=CanvasRenderingContext2D
const edges=new Map<string,HTMLCanvasElement>()
export function stampFarm(ctx:Ctx,image:HTMLImageElement,id:string,x:number,y:number,size?:number){
  const [u,v,w,h]=farmFrames[id]!
  if(size){
    const scale=size/Math.max(w,h)
    const a=Math.round(w*scale),b=Math.round(h*scale)
    ctx.drawImage(image,u,v,w,h,x+Math.floor((size-a)/2),y+size-b,a,b)
  }else ctx.drawImage(image,u,v,w,h,x,y,w,h)
}
function patch(sheet:HTMLImageElement,id:string,mask:number){
  const tag=id+'-'+mask
  const prior=edges.get(tag)
  if(prior)return prior
  const c=document.createElement('canvas')
  c.width=c.height=32
  const ctx=c.getContext('2d')!
  stampFarm(ctx,sheet,id,0,0)
  const pixels=ctx.getImageData(0,0,32,32),d=pixels.data
  for(let j=0;j<32;j++)for(let i=0;i<32;i++){
    const k=4*(32*j+i)
    const x=Math.min(i,31-i),y=Math.min(j,31-j)
    const ew=mask&(i<16?8:2),ns=mask&(j<16?1:4)
    const diagonal=mask&(j<16?(i<16?128:16):(i<16?64:32))
    const dist=ew&&ns?(diagonal?10:Math.hypot(x,y)+2):ew?y:ns?x:Math.min(x,y,x+y-5)
    const rough=2+((i*7^j*13)%5)+Math.sin((i+j)*.66)
    if(dist<rough)d[k+3]=0
    else if(dist<rough+1.5)for(let n=0;n<3;n++)d[k+n]=d[k+n]!*.62
    else if(dist<rough+3)d[k]=d[k]!+15
  }
  ctx.putImageData(pixels,0,0)
  if(edges.size>=384)edges.delete(edges.keys().next().value!)
  edges.set(tag,c)
  return c
}
const links=[[0,-1],[1,0],[0,1],[-1,0],[1,-1],[1,1],[-1,1],[-1,-1]] as const
export function gardens(ctx:Ctx,{farm:sheet,work,sky}:Gear,v:View){
  const {data,p}=work,f=data.farm
  const layers:{y:number,draw:()=>void}[]=[]
  const stamp=(id:string,x:number,y:number)=>stampFarm(ctx,sheet,id,x,y)
  const [l=0,t=0,r=0,b=0]=rules.bounds
  const x0=Math.max(l,Math.floor(v.x/32)-2),x1=Math.min(r,Math.ceil((v.x+v.w)/32)+1)
  const y0=Math.max(t,Math.floor(v.y/32)-1),y1=Math.min(b,Math.ceil((v.y+v.h)/32)+3)
  const has=(x:number,y:number)=>!!f.tiles[key(x,y)]||oldBed(x,y)
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
    const u=x*32,j=y*32,tile=f.tiles[key(x,y)]
    if(!tile&&!oldBed(x,y))continue
    const mask=links.reduce((bits,[dx,dy],i)=>has(x+dx,y+dy)?bits|1<<i:bits,0)
    const variant=(x*173+y*71+x*y*3)%5
    const color=tile?soilColor(tile,f.time):'fallow'
    ctx.drawImage(patch(sheet,color+variant,mask),u,j)
    if(tile?.compost){
      ctx.fillStyle='#f5c278';ctx.fillRect(u+5,j+20,2,1);ctx.fillRect(u+10,j+23,1,2)
    }
    const framed=(a:number,b:number)=>f.tiles[key(a,b)]?.rim??oldBed(a,b)
    if(framed(x,y)){
      if(!tile)ctx.globalAlpha=.69
      if(!framed(x-1,y))stamp('peg',u,j)
      if(!framed(x+1,y))stamp('peg',u+26,j)
      if(!framed(x,y-1))stamp('rail',u,j)
      if(!framed(x,y+1))stamp('rail',u,j+26)
      ctx.globalAlpha=1
    }
    if(!tile)continue
    const o=tile.plant
    if(tile.support||o){
      layers.push({y:j+rules.anchor[1]!,draw(){
        const support=tile.support
        const span=o?crops[o.id].span:1
        if(p.x>=u-5&&p.x<=u+span*32+5&&p.y<j+26&&p.y>=j-38)ctx.globalAlpha=.45
        if(support)stamp(support,u,j+25-farmFrames[support]![3])
        if(o){
          const n=stage(o)
          const id=o.id+(n===5?5+o.serial%2:n)+(n>=1&&n<=5&&wilting(o)?'_w':'')
          const [a,b,w,h]=farmFrames[id]!
          const flex=!sky.layer.grass||n<2||n>5?0:support?.62:h>36?1.95:.81
          const lean=flex*motion(sky)*sky.wind.x*pulse(sky,u,j)
          bendSprite(ctx,sheet,a,b,w,h,u+rules.anchor[0]!-16,j+rules.anchor[1]!+7-h,lean)
        }
        ctx.globalAlpha=1
      }})
    }
  }
  if(x0<=65&&x1>61&&y0<=65&&y1>63){
    if(!data.changes.lattice)stamp('remains',1952,2011)
    if(!data.changes.gravel)stamp('gravel',2064,2037)
  }
  let i=0
  return (y:number)=>{while(i<layers.length&&layers[i]!.y<=y)layers[i++]!.draw()}
}
export function gardenHand(ctx:Ctx,{farm,work}:Gear,behind:boolean){
  const m=work.garden.motion
  if(!m||behind!==(work.p.facing==='north'))return
  const {p}=work,u=m.elapsed/rules.action
  const {x,y,kind}=m.act,tx=x*32+16,ty=y*32+16
  const facing=p.facing,side=facing==='east'||facing==='north'?1:-1
  const arc=Math.sin(u*Math.PI),a=Math.round(p.x+side*rules.grip),b=Math.round(p.y)-rules.hand
  const pour=kind==='Water',hoe=kind==='Till'
  const reach=Math.min(1,(hoe?4:7)/Math.max(1,Math.hypot(tx-a,ty-b)))*arc
  const ex=Math.round(a+(tx-a)*reach),ey=Math.round(b+(ty-b)*reach)
  // Draw the sleeve from the shoulder through the wrist, including diagonal reaches.
  const shoulder=Math.round(p.x)+side*5
  for(const [size,color] of [[6,'#401f1c'],[4,'#985321'],[2,'#ec9837']] as const){
    ctx.fillStyle=color
    for(let i=0;i<=14;i++){
      const x=Math.round(shoulder+(ex-shoulder)*i/14),y=Math.round(b-1+(ey-b+1)*i/14)
      ctx.fillRect(x-size/2,y-3,size,size)
    }
  }
  if(hoe||pour){
    ctx.save()
    ctx.translate(ex,ey)
    if(pour){
      ctx.rotate(side*arc*.38)
      stampFarm(ctx,farm,'can_'+facing,-14+side*6,-17+Math.round(arc*4),28)
    }else{
      const angle=Math.atan2(ty-ey,side*(tx-ex))
      ctx.rotate(side*(.83+angle-(1-arc)*1.42))
      stampFarm(ctx,farm,'hoe_'+facing,side>0?-4:-28,-26,32)
    }
    ctx.restore()
    if(pour&&u>.22&&u<.9){
      for(let i=0;i<13;i++){
        const t=(i/13+u*2)%1
        ctx.fillStyle=i%2?'#a4d9da':'#def5dc'
        const lip=a+side*18
        ctx.fillRect(Math.round(lip+(tx-lip)*t),Math.round(b+(ty-b)*t*t-4*t),2,2)
      }
    }
  }else if(kind==='Plant'&&!m.applied){
    const t=Math.min(1,u/rules.impact)
    for(let i=-1;i<2;i++){
      ctx.fillStyle='#ffe8ac'
      ctx.fillRect(Math.round(ex+(tx-ex+4*i)*t),Math.round(ey+(ty-ey)*t-32*t*(1-t)),2,2)
    }
  }else if(kind==='Harvest'&&m.success&&m.crop){
    const t=(u-rules.impact)/(1-rules.impact)
    stampFarm(ctx,farm,m.crop,Math.round(tx+(ex-tx)*t)-8,Math.round(ty+(ey-ty)*t-48*t*(1-t))-14,16)
  }
  ctx.fillStyle='#58301c';ctx.fillRect(ex-3,ey-2,6,6)
  ctx.fillStyle='#f6c279';ctx.fillRect(ex-2,ey-2,4,3)
  if(m.success){
    const t=(u-rules.impact)/(1-rules.impact)
    for(let i=0;i<9;i++){
      ctx.fillStyle=kind==='Water'?'#b2dfe1':kind==='Harvest'?'#f3db7e':'#b77a42'
      ctx.fillRect(Math.round(tx+(i-4)*4*t),Math.round(ty-36*t*(1-t)-i%3),2,2)
    }
  }
}
