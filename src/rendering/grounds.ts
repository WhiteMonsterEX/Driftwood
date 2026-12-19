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

// Distance to the union of connected spans, including the shoulders outside
// the occupied cells. Reuse the same field for sediment and individual stones.
export function walkDistance(x:number,y:number){
  let d=Infinity
  for(const p of walk){
    const dx=x-(p.x-46)*32-16,dy=y-(p.y-55)*32-16
    if(Math.abs(dx)>48||Math.abs(dy)>48)continue
    const a=dx>=0&&onWalk(p.x+1,p.y)?Math.max(0,dx-32):dx
    const b=dy>=0&&onWalk(p.x,p.y+1)?Math.max(0,dy-32):dy
    d=Math.min(d,a*a+dy*dy,dx*dx+b*b)
  }
  return Math.sqrt(d)
}

function samplePixels(atlas:HTMLImageElement,f:number[]){
  const swatch=document.createElement('canvas').getContext('2d')!
  swatch.drawImage(atlas,f[0]!,f[1]!,32,32,0,0,32,32)
  return swatch.getImageData(0,0,32,32).data
}

function stones(image:ImageData,atlas:HTMLImageElement,home:Home,seed:number){
  const stepping=home.surface===4,large=home.surface===1||stepping
  const sx=large?14:10,sy=large?11:8
  const tile=yardFrames['pave'+home.surface]!
  const [tx,ty]=home.surface===1?[22,17] as const:stepping?[22,6] as const:
    home.surface===6?[15,14] as const:[7,8] as const
  const material=samplePixels(atlas,tile)
  const data=image.data
  for(let row=Math.ceil(180/sy);row*sy<337;row++){
    const cy=row*sy
    for(let next=row%2*(sx/2);next<501;){
      // Stagger courses across the whole walk. Broken bonds and partially
      // buried stones persist through bends without a per-tile restart.
      const width=sx+Math.floor(noise(next,row,1,seed+124)*7)-2
      const cx=next+Math.floor(width/2)
      next+=width
      const d=walkDistance(cx,cy)
      const damp=noise(cx,cy,26,seed+14)
      const n=noise(cx,cy,1,seed+36)
      const edge=d+(damp-.5)*7+n*4-16
      const age=home.age
      const loose=edge>1
      const buried=Math.max(0,(76-cx)/66)
      if(edge>8||loose&&n>.047*age||n<age*(.013+.09*damp**3)+buried*.57)continue
      const jostle=1+age*.7+(loose?3:0)
      const x=cx+Math.round((noise(cx,cy,1,seed+12)-.5)*jostle)
      const y=cy+Math.round((noise(cx,cy,1,seed+8)-.5)*jostle+Math.sin(cx*.053)*age*.73)
      const w=width*.5-(loose?1.4:stepping?1.5:0)
      const h=sy*.5-(loose?1:stepping?1:0)
      const tint=(n-.5)*38-11*age*damp-6
      for(let v=-Math.ceil(h);v<=h+1;v++)for(let u=-Math.ceil(w);u<=w;u++){
        const a=x+u,b=y+v
        if(a<0)continue
        const grain=noise(a,b,1,seed)
        const du=Math.abs(u+(v*.32)*(n-.5)+(width%2?0:.5))/w
        const dv=Math.abs(v+(sy%2?0:.5))/h
        const radius=Math.max(du,dv,(du+dv)*(.54+.12*n))
        const rim=radius+grain*.13
        if(rim>1.071)continue
        const p=(b*image.width+a)*4
        const q=((ty+v)*32+tx+u)*4
        const moss=home.plants&&age>0&&damp+noise(a,b,4,seed+3)*.55+rim*.28>1.65-age*.165
        const crack=n<.17&&u===Math.round(n*12+v*.44+grain)&&v<2
        const shade=rim>.97||crack?-58:rim>.74?(v<-h*.56||u<-w*.74?24:-30):0
        const alpha=Math.max(.2,Math.min(1,1.09-buried*.69-(loose?.37:0)-age*(damp**4*.46+grain*.11)))
        for(let c=0;c<3;c++){
          const value=material[q+c]!*.63+[151,128,109][c]!*.37+shade+tint+(grain-.35)*28
          data[p+c]=moss?value*.43+[48,59,4][c]!:value
        }
        data[p+3]=alpha*255
      }
    }
  }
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
  const stone=[0,1,4,6].includes(home.surface)
  if(!stone)for(const {x,y} of walk)stamp(ctx,atlas,'pave'+home.surface,(x-46)*32+16,(y-55)*32+30)
  // Ignore the black registration strips around the source soil swatches.
  const f=yardFrames['soil'+soilId]!
  const earthPixels=samplePixels(atlas,f)
  const fold=(n:number)=>3+Math.abs((Math.round(n)+50)%50-25)
  const image=ctx.getImageData(0,0,base.width,base.height)
  const data=image.data
  function tile(tx:number,ty:number,bed:boolean){
    const links=bed?0:mask(tx,ty,onWalk)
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
      const wear=bed?(home.soil===0?1:0):home.age*.55
      const erosion=wear*(broad*.86+rough*.46+grain*.14+.12)
      const alpha=Math.min(1,1.08-erosion,(3-edge)*.29)
      data[p+3]=Math.max(0,alpha)*255
      if(alpha<=0)continue
      const rows=bed && (s.cultivation==='tilled'||s.cultivation==='idle')
      const idle=s.cultivation==='idle'
      const texel=bed?4*(fold(dx+rough*6+broad*21+dy*.3)+32*fold(dy+rough*3+broad*10)):0
      const phase=(dy+rough*2+broad*5+grain*1.8+Math.sin(x*.042)*1.6)*Math.PI/(idle?10:7)
      const light=rows?Math.cos(phase)*(idle?23:19)+Math.sin(phase*2)*8:0
      const fade=bed?s.moisture*28:wear*5
      for(let c=0;c<3;c++){
        const earth=[106,76,40][c]!
        const material=bed?earthPixels[texel+c]!:data[p+c]!
        const blend=bed?material*.48+earth*(idle?.67:.57):material*.75+earth*.25
        data[p+c]=blend+light-fade+grain*24+broad*23+
          (c===1 && home.plants?wear*6:0)
      }
    }
  }
  if(!stone)for(const p of walk)tile(p.x,p.y,false)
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
  if(s.cultivation==='idle'){
    // Eroded clods and volunteer grass interrupt the old furrows.
    for(let i=0;i<250;i++){
      const x=488+Math.floor(noise(i,0,1,seed)*142)
      const y=264+Math.floor(noise(i,2,1,seed)*77)
      const green=home.plants&&noise(x,y,15,seed+313)>.56
      const height=green?3+i%5:1
      for(let v=0;v<=height;v++)for(let j=-1;j<=1;j++){
        const p=((y-v)*base.width+x+j+(green?Math.round(j*v/3):0))*4
        const light=green?v*6+j*11:(v?28:-24)
        for(let c=0;c<3;c++)data[p+c]=(green?[82,94,23]:[121,79,42])[c]!+light
        data[p+3]=214
      }
    }
  }
  if(stone)stones(image,atlas,home,seed)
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
      if(home.stage===0&&!gate && (vertical?a===50&&b===61:b===67&&[54,55,61].includes(a)))continue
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

// 0 sound, 1 bowed, 2 split upper rail, 3 collapsed rail and lower stump.
export function damage(e:Edge,age:number){
  if(e.gate||age<2)return 0
  const n=(17*e.x+13*e.y)%11
  if(age===3&&n===2)return 3
  return n<3?2:n<6?1:0
}

export function fencePosts(edges:Edge[],gate:number){
  const posts=new Map<string,Edge>()
  for(const e of edges)for(const i of [0,1]){
    const x=e.x+(e.vertical?0:i),y=e.y+(e.vertical?i:0)
    if(e.gate&&gate>=2&&(e.vertical?y===64:x===58))continue
    const id=x+','+y
    if(!posts.has(id)||e.gate)posts.set(id,{...e,x,y})
  }
  return [...posts.values()]
}

// Cache each small span independently so neighboring plants still sort by foot.
export function fenceSprite(e:Edge,home:Home,post:boolean){
  const canvas=document.createElement('canvas')
  canvas.width=46
  canvas.height=64
  const ctx=canvas.getContext('2d')!
  ctx.translate(6,26)
  const style=e.gate?0:home.fence
  const wear=damage(e,home.age)
  const wood=['#a47042','#91613b','#e4c690','#975538','#857766','#a05c43','#536527'][style]!
  const high=['#d39d59','#d3a363','#fff2c2','#d9995e','#baa47d','#eda878','#8c9a43'][style]!
  const dark='#3a2a1e'
  function rect(x:number,y:number,w:number,h:number,c:string){
    ctx.fillStyle=c
    ctx.fillRect(x,y,w,h)
  }
  if(post){
    if(style===6)return canvas
    rect(-3,-21,8,23,dark)
    rect(-2,-20,5,20,wood)
    rect(-2,-20,1,17,high)
    rect(2,-19,1,18,'#533b29')
    rect(-3,-22,7,3,high)
    rect(-2,-22,6,1,'#f2ce89')
    rect(0,-16,1,2,dark)
    rect(0,-8,1,1,dark)
    if(home.age>0){
      rect(1,-19,1,5,'#755234')
      rect(-2,-10,1,3,wood)
      rect(-1,-15,1,1,high)
    }
    rect(0,-7,1,4,'#74512e')
    if(home.age>0){
      rect(-2,-4,4,4,'#60502c')
      rect(1,-2,3,3,'#6a7131')
    }
    return canvas
  }
  const open=e.gate&&home.gate%2===1
  const reverse=home.gate>=2&&(e.vertical?e.y===64:e.x===58)
  const vertical=open?!e.vertical:e.vertical
  const x=open&&reverse&&!e.vertical?32:0,y=open&&reverse&&e.vertical?32:0
  if(style>=4){
    for(let i=0;i<32;i++){
      const hedge=style===6
      const h=hedge?18+Math.round(2*Math.sin(i))+i%3:15
      const a=vertical?-4:i,b=vertical?i:0
      if(hedge){
        const x=vertical?-4:i,y=vertical?i-17:-h
        rect(x,y,vertical?10:1,vertical?18:h,'#34411c')
        for(let j=0;j<(vertical?9:h);j++){
          const k=noise(i,j,3,12)+noise(i,j,1,33)*.35
          const light=vertical?j<5:j<6
          rect(x+(vertical?j:0),y+(vertical?0:j),1,1,
            k>.76&&light?high:k>.5||light?wood:'#3a4d1d')
        }
      }else if(vertical){
        rect(a,b-h,9,h+1,dark)
        rect(a,b-h,7,h,wood)
        rect(a,b-h,7,1,i%9?wood:dark)
        rect(a,b-h,2,1,high)
        if(i%9===7)rect(a+2,b-h,4,1,high)
      }else{
        rect(a,b-h,1,h,dark)
        for(let j=0;j<h-1;j++){
          if((i+Math.floor(j/5)*4)%10>0&&j%5!==4)
            rect(a,b-h+j,1,1,j%5===0?high:wood)
        }
      }
    }
    return canvas
  }
  if(style>=2||e.gate)for(let i=1;i<32;i+=6){
    if(wear===3&&i>8)continue
    const a=x+(vertical?-2:i),b=y+(vertical?i:0)
    rect(a-2,b-18,5,18,dark)
    rect(a-1,b-19,3,17,wood)
    rect(a-1,b-19,1,16,high)
  }
  for(const rail of [7,16]){
    for(let i=0;i<32;i++){
      const fallen=wear===3&&rail===16
      const split=wear===2&&rail===16||wear===3&&rail===7
      const end=fallen?24:wear===3?8:17
      if((split||fallen)&&i>end&&i<(fallen?32:26))continue
      const drop=fallen?Math.floor(i*.69):wear===1?Math.round(Math.sin(i*.1)*2):
        split&&i<=end?Math.floor(i*.32):0
      // Parallel rails project to different lateral offsets in the north run.
      const a=x+(vertical?(rail===7?2:-4):i),b=y+(vertical?i:0)-rail+drop
      if(vertical){
        rect(a-1,b,5,3,dark)
        rect(a,b,3,2,wood)
        rect(a,b,1,1,high)
      }else{
        const tip=(split||fallen)&&(i===end||i===26)
        rect(a,b,1,tip?2:5,dark)
        rect(a,b,1,tip?1:3,wood)
        rect(a,b,1,1,(i+rail)%11?high:wood)
        if((i+rail)%8<2&&!tip)rect(a,b+2,1,1,'#704326')
        if(tip){
          rect(i===26?a-2:a,b+1,3,1,wood)
          rect(a-1,b+3,2,1,high)
        }
      }
    }
  }
  if(style===0&&wear<2)for(let i=0;i<32;i++){
    const a=x+(vertical?0:i),b=y+(vertical?i:0)-16+Math.floor((reverse?31-i:i)/3)
    rect(a-1,b,3,3,wood)
    rect(a-1,b,2,1,high)
  }
  return canvas
}
