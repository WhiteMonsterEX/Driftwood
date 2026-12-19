import { mask, onWalk, soil, walk, yardFrames, type Home } from '../world/homestead'
import { noise } from '../world/habitat'

type Ctx=CanvasRenderingContext2D
export const origin={x:46*32,y:55*32}

export function stamp(ctx:Ctx,atlas:HTMLImageElement,key:string,x:number,y:number){
  const f=yardFrames[key]!
  ctx.drawImage(atlas,f[0]!,f[1]!,f[2]!,f[3]!,x-f[4]!,y-f[5]!,f[2]!,f[3]!)
}

export function connections(x:number,y:number,links:number){
  const dx=x-15.5,dy=y-15.5
  let d=Math.hypot(dx,dy)
  if((dy<0 && links&1)||(dy>0 && links&4))d=Math.min(d,Math.abs(dx))
  if((dx>0 && links&2)||(dx<0 && links&8))d=Math.min(d,Math.abs(dy))
  return d
}

// Build only after a surface or condition change. Coordinates cross cell boundaries.
export function ground(atlas:HTMLImageElement,home:Home,seed:number){
  const base=document.createElement('canvas')
  base.width=22*32
  base.height=14*32
  const ctx=base.getContext('2d')!
  const s=soil(home.soil)
  const soilId=s.cultivation==='compacted'?0:s.cultivation==='cleared'?1:
    s.fertility>.65?4:s.moisture>.6?3:2
  for(const {x,y} of walk)stamp(ctx,atlas,'pave'+home.surface,(x-46)*32+16,(y-55)*32+30)
  for(let y=8;y<11;y++)for(let x=15;x<20;x++)
    stamp(ctx,atlas,'soil'+soilId,x*32+16,y*32+30)
  const image=ctx.getImageData(0,0,base.width,base.height)
  const data=image.data
  function tile(tx:number,ty:number,bed:boolean){
    const links=mask(tx,ty,onWalk)
    for(let j=0;j<32;j++)for(let i=0;i<32;i++){
      const x=(tx-46)*32+i,y=(ty-55)*32+j
      const p=(x+y*base.width)*4
      const grain=noise(x,y,1,seed)-.5
      const rough=noise(x,y,4,seed+1)-.5
      const broad=noise(x,y,15,seed+5)-.5
      const dx=x-480,dy=y-256
      const dist=bed?Math.max(Math.abs(dx-80)-73,Math.abs(dy-48)-41):
        connections(i,j,links)-14+home.age*1.4
      const edge=dist+rough*4+grain*3+broad*4
      const wear=bed?(home.soil===0?3:0):home.age
      const erosion=wear*(broad*.86+rough*.46+grain*.14+.12)
      const alpha=Math.min(1,1.08-erosion,(3-edge)*.29)
      data[p+3]=Math.max(0,alpha)*255
      if(alpha<=0)continue
      const rows=bed && (s.cultivation==='tilled'||s.cultivation==='idle')
      const light=rows?Math.cos((dy+rough*1.3)*Math.PI/6)*17:0
      const fade=bed?s.moisture*28:wear*5
      for(let c=0;c<3;c++){
        const earth=[106,76,40][c]!
        data[p+c]=data[p+c]!*.75+earth*.25+light-fade+grain*14+broad*19+
          (c===1 && home.plants?wear*6:0)
      }
    }
  }
  for(const p of walk)tile(p.x,p.y,false)
  for(let y=63;y<66;y++)for(let x=61;x<66;x++)tile(x,y,true)
  // Soil exposed by traffic and runoff. Feather before layering loose stones.
  for(const [cx,cy,rx,ry] of [[398,183,127,39],[222,201,54,53],[594,108,76,45],
    [558,301,88,56],[220,302,239,20],[396,230,20,52]] as const){
    for(let y=cy-ry;y<cy+ry;y++)for(let x=Math.max(0,cx-rx);x<cx+rx;x++){
      const i=(y*base.width+x)*4
      if(data[i+3]!>100)continue
      const n=noise(x,y,5,seed)
      const fleck=noise(x,y,1,seed+2)
      const amount=1-((x-cx)/rx)**2-((y-cy)/ry)**2+.5*(n-.5)+.6*(fleck-.5)
      if(amount<=0)continue
      const tone=n*25+fleck*36
      data[i]=117+tone
      data[i+1]=68+tone
      data[i+2]=24+tone
      data[i+3]=Math.max(data[i+3]!,amount*160)
    }
  }
  ctx.putImageData(image,0,0)
  return base
}

export type Edge={x:number,y:number,vertical:boolean,gate:boolean,links:number}
export function fencePlan(home:Home){
  const edges:Edge[]=[]
  function run(x:number,y:number,n:number,vertical:boolean){
    for(let i=0;i<n;i++){
      const a=x+(vertical?0:i),b=y+(vertical?i:0)
      const gate=vertical?a===50&&(b===64||home.gate>=2&&b===63):b===67&&(a===57||home.gate>=2&&a===58)
      if(home.stage===0&&!gate&&[1,4,5,9,11,12,16].includes(i))continue
      edges.push({x:a,y:b,vertical,gate,links:0})
    }
  }
  run(50,59,8,true)
  run(50,67,16,false)
  run(66,62,5,true)
  run(61,62,5,false)
  if(home.stage!==0)run(63,61,1,true)
  for(const e of edges)e.links=mask(e.x,e.y,(x,y)=>edges.some(o=>
    o.x===Math.min(x,e.x)&&o.y===Math.min(y,e.y)&&o.vertical===(x===e.x)))
  return edges
}

export function fence(ctx:Ctx,e:Edge,home:Home){
  const x=e.x*32,y=e.y*32
  const style=e.gate?0:home.fence
  const broken=!e.gate&&home.age>=2
  const fall=broken && (e.x+e.y)%4===1
  const wood=['#96623b','#826240','#e4c690','#975538','#857766','#a05c43','#536527'][style]!
  const high=['#d39d59','#c5a267','#fff2c2','#d9995e','#baa47d','#eda878','#8c9a43'][style]!
  function rect(a:number,b:number,w:number,h:number,c:string){
    ctx.fillStyle=c
    ctx.fillRect(a,b,w,h)
  }
  for(let i=0;i<32;i++){
    const open=e.gate && home.gate%2===1
    const a=x+(e.vertical?0:i),b=y+(e.vertical?i:0)
    const reverse=home.gate>=2 && (e.vertical?e.y===64:e.x===58)
    const dx=e.vertical&&open?i:0,dy=!e.vertical&&open?i:0
    const u=a+dx-(open&&!e.vertical?i-(reverse?32:0):0)
    const v=b+dy-(open&&e.vertical?i-(reverse?32:0):0)
    if(broken && i>12 && i<22 && !fall)continue
    const drop=fall?Math.floor(i*.46):broken?Math.round(Math.sin(i/10)*3):0
    const k=v+drop
    if(style>=4){
      const h=style===6?18+Math.round(2*Math.sin(i))+i%3:15
      if(e.vertical){
        rect(u-3,v-h,7,h,wood)
        rect(u-3,v-h,6,1,i%9?high:'#4d4237')
      }
      rect(u,k-h,1,h,'#393128')
      for(let j=0;j<h-1;j++){
        const cut=style===6?(i*71+j*31)%13<4:(i+Math.floor(j/5)*4)%10>0&&j%5!==4
        if(cut)rect(u,k-h+j,1,1,j%5===0?high:wood)
      }
    }else{
      if((style===2||style===3||e.gate) && i%6<4){
        rect(u-2,k-18,5,18,'#433020')
        rect(u-1,k-19,3,17,wood)
        rect(u-1,k-19,1,16,high)
      }
      if(style===0&&!e.gate)rect(u,k-18+Math.floor(i/3),2,4,wood)
      for(const h of [7,16]){
        rect(u-1,k-h,3,5,'#433020')
        rect(u-1,k-h,2,3,wood)
        rect(u-1,k-h,2,1,high)
        if((i+h)%8<2)rect(u,k-h+2,1,1,'#634a33')
        if(home.age>0 && (i+h)%7<2)rect(u,k-h,1,1,'#887349')
      }
      if(e.gate)rect(u-1,k-17+Math.floor(i/3),3,3,'#d29c62')
    }
  }
  function post(a:number,b:number){
    rect(a-3,b-21,7,23,'#392a20')
    rect(a-2,b-20,4,20,wood)
    rect(a-2,b-20,1,18,high)
    rect(a-3,b-22,6,3,high)
    rect(a,b-15,1,1,'#493b2b')
    rect(a-1,b-7,1,7,'#634a33')
    if(home.age>0){
      rect(a-2,b-4,4,4,'#60502c')
      rect(a+1,b-2,3,3,'#6a7131')
    }
  }
  if(style!==6){
    post(x,y)
    post(x+(e.vertical?0:32),y+(e.vertical?32:0))
    if(e.links===15)rect(x-3,y-23,7,2,high)
  }
}
