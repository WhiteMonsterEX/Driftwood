import { frames } from '../data/woodland'
import type { Item } from '../world/woodland'
import { nature } from '../data/living'
import { hash, motion, type Climate } from '../effects/weather'
import { branchLine } from './canopy'

const {sin,cos,floor,round,abs,max,min,hypot}=Math
const bound=(v:number)=>max(0,min(1,v))
const pad=4

// Interpolate two channel pairs at once. The input is straight RGBA.
// A transparent endpoint inherits the visible endpoint's colour below.
const rb=0xff00ff
function mix(a:number,b:number,t:number){
  if(!a)return b?(b&0xffffff)|(t<<24):0
  const low=((a&rb)<<8)+Math.imul((b&rb)-(a&rb),t)
  const high=(a&0xff00ff00)+Math.imul(((b>>>8)&rb)-((a>>>8)&rb),t)
  return ((low>>>8)&rb)|(high&0xff00ff00)
}

// One compact plan per design. Each point stores its output index and
// five source samples (rest and two steps each way). No pose atlas or
// per-instance frame history. Canvas ImageData uses RGBA byte order.
export function crownPlan(tree:Item,pixels:Uint8ClampedArray,stride:number){
  const key=tree.key,f=frames[key]!,c=frames[key+'_crown']
  const [,,width=0,height=0,ax=0,ay=0]=f
  const w=width+2*pad,h=height+2*pad
  const rgba=new Uint32Array(pixels.buffer,pixels.byteOffset,pixels.byteLength/4)
  const art=new Uint32Array(w*h),fade=new Uint8Array(w*h),leaves=new Uint8Array(w*h)
  const line=c?branchLine(key,pixels,stride):0
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const a=(y+pad)*w+x+pad
    const wood=rgba[(f[1]!+y)*stride+f[0]!+x]!
    const leaf=c?rgba[(c[1]!+y)*stride+c[0]!+x]!:0
    art[a]=leaf||wood
    leaves[a]=leaf||(!c&&wood&&y<height*.62)?1:0
    fade[a]=leaves[a]?255:round(255*bound((.94*height-y)/max(1,.94*height-line)))
  }
  const palm=tree.species==='sabal',pine=tree.species==='loblolly'||tree.species==='longleaf'
  // Group points along branch tiers or fan rays. Stagger the boundaries
  // between nearby sprays so a single straight seam never separates them.
  const groups=new Map<number,{
    x:number,y:number,fork:number,phase:number,flex:number,
    vertical:number,lag:number,points:number[][],starts:number[]
  }>()

  for(let y=-2;y<=height+1;y++)for(let x=-2;x<=width+1;x++){
    const i=(y+pad)*w+x+pad
    const u=(x-ax)/(width*.5),v=y/height
    if(v>.85)continue
    const leaf=leaves[i],wood=art[i]&&!leaf
    const dx=x-ax
    const near=leaves[i+1]!+leaves[i-1]!+leaves[i+w]!+leaves[i-w]!
    if(!leaf&&!near&&!wood&&!leaves[i-2]&&!leaves[i+2]&&!leaves[i-2*w]&&!leaves[i+2*w]
      &&!leaves[i-2*w-2]&&!leaves[i-2*w+2]&&!leaves[i+2*w-2]&&!leaves[i+2*w+2])continue

    if(wood&&(abs(dx)<width*.09||v>.62))continue
    const noise=hash(x,y)
    const edge=!art[i]||!art[i-1]||!art[i+1]||!art[i-w]||!art[i+w]
    if(!edge&&noise<(wood?.74:.59))continue
    const spread=palm?Math.atan2(v-.28,u*.37):pine?Math.sign(dx)*1.3+v*8:u*2.7+v*1.4
    const a=palm?floor(spread*2.7):floor((dx+sin(y*.29)*2)/10)
    const b=floor((palm?hypot(v*height-height*.28,dx):y+sin(x*.35)*2)/9)
    const tip=wood?0:edge||noise>.85?2:1
    const id=1000*a+b
    let g=groups.get(id)
    if(!g){
      const seed=hash(a,b)
      const r=bound(hypot(u,(v-(palm?.28:.43))*2))
      const edgeFlex=palm?r*r:pine?.47*abs(u)+.53*(1-v):r*.77+.23
      const vertical=palm&&abs(u)>.38?Math.sign(dx):seed<.22?-1:seed>.83?1:0
      const lag=palm?r*.92:pine?.68*abs(u):.56*r
      const flex=bound((.85-v)/.23)*(.21+.79*edgeFlex)
      g={x:dx,y,vertical,lag,fork:palm?a/2.7:spread,phase:seed*6.28,flex,points:[[],[],[]],starts:[]}
      groups.set(id,g)
    }
    const direction=(palm&&g.vertical?0:1)+g.vertical*w
    const base=art[i]!
    // Keep woody supports solid and never carry bark into open sky.
    const sample=(j:number)=>!base&&!leaves[j]?0:art[j]||(wood?base:0)
    const left=sample(i-direction),right=sample(i+direction)
    const farLeft=sample(i-2*direction),farRight=sample(i+2*direction)
    if(left===base&&right===base&&farLeft===base&&farRight===base)continue
    if(!base)fade[i]=255
    g.points[tip]!.push(i,base,left,right,farLeft,farRight)
  }
  // Share wind calculations across bark, interior leaves and exposed tips.
  // Pack the sparse samples once. The per-frame loop allocates no buffers.
  const clusters=[...groups.values()].filter(g=>g.points.some(row=>row.length))
  const data=new Uint32Array(clusters.reduce((n,g)=>g.points.reduce((m,row)=>m+row.length,n),0))
  let n=0
  for(const g of clusters){
    for(const row of g.points){
      g.starts.push(n)
      data.set(row,n)
      n+=row.length
    }
    g.starts.push(n)
    g.points.length=0
  }
  // All poses depend only on world time, exposure and a stable instance
  // phase. Nothing advances per draw or needs to catch up after culling.
  const strength=Math.sqrt(nature.flex[tree.species!]/1.6)*(tree.stage<2?.6:tree.stage===2?.82:1)
  function draw(out:Uint32Array,o:Item,s:Climate,opacity:number){
    const t=s.t,wind=s.wind,phase=o.id*.73
    const turn=t*2.07-o.x*.031-o.y*.013
    const gain=motion(s)*strength*(o.coastal?nature.wind.coast:1)
    const tuning=s.canopy
    const pressure=gain*Math.sqrt(wind.speed)*(1+tuning.gustBoost*wind.gust)
    const main=t*(pine?1.62:1.31)+phase+.53*sin(turn)
    const stem=.24*cos(main)+.32*wind.x+.13*sin(turn)
    out.set(art)
    const carrier=t*(palm?2.84:2.56)+phase
    for(const g of clusters){
      const surge=sin(turn-g.x*.052-g.y*.022)
      const bend=sin(main+g.fork*.63+.73*surge-g.lag)
      const flick=tuning.flutter*sin(t*(4.3+g.phase*.45)+phase+g.phase+surge)
      const arc=stem+.15*wind.y*g.vertical+.41*bend+.18*surge+
        (palm?.47:.25)*sin(carrier+g.fork-g.lag*1.6)
      const weight=pressure*g.flex
      for(let tier=0;tier<3;tier++){
        const start=g.starts[tier]!,end=g.starts[tier+1]!
        if(start===end)continue
        const sway=arc*(tier===0?tuning.branch:tuning.foliage)
        const d=weight*(tier===0?.37*sway:tier===1?.81*(sway+.22*flick):1.52*(sway+.37*flick))
        // Approach two native pixels smoothly. Both segments share
        // the same middle sample, including where a tip crosses clear air.
        const distance=round(512*abs(d)/Math.sqrt(4+d*d))
        if(!distance)continue
        const side=d<0?2:1
        const second=distance>256
        const from=second?side:0,to=second?side+2:side
        const frac=second?distance-256:distance
        for(let j=start;j<end;j+=6){
          const a=data[j+1+from]!,b=data[j+1+to]!
          out[data[j]!]=frac===256?b:mix(a,b||(a&0xffffff),frac)
        }
      }
    }
    // Fade the completed pose once. Two independently composited layers
    // would darken overlapping edges and expose the branch skeleton.
    if(opacity<1)for(let i=0;i<out.length;i++){
      const p=out[i]!
      if(p)out[i]=(p&0xffffff)|(round((p>>>24)*(1-(1-opacity)*fade[i]!/255))<<24)
    }
  }
  return {w,h,ax:ax+pad,ay:ay+pad,draw}
}

function prepare(pixels:Uint8ClampedArray,stride:number,tree:Item){
  const {w,h,ax,ay,draw}=crownPlan(tree,pixels,stride)
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  const brush=canvas.getContext('2d',{willReadFrequently:true})!
  const sheet=brush.createImageData(w,h),out=new Uint32Array(sheet.data.buffer)
  return (ctx:CanvasRenderingContext2D,o:Item,s:Climate,opacity:number)=>{
    draw(out,o,s,opacity)
    brush.putImageData(sheet,0,0)
    ctx.drawImage(canvas,o.x-ax,o.y-ay)
  }
}

export function boughPass(pixels:Uint8ClampedArray,stride:number){
  const cache=new Map<string,ReturnType<typeof prepare>>()
  // Prepare at most one uncached design ahead of a walking camera.
  // The spatial buffer belongs to the existing view and is already filtered.
  function warm(nearby:Item[]){
    for(const o of nearby)if(o.species&&!cache.has(o.key)){
      cache.set(o.key,prepare(pixels,stride,o))
      break
    }
  }
  function paintTree(ctx:CanvasRenderingContext2D,o:Item,s:Climate,opacity:number){
    let paint=cache.get(o.key)
    if(!paint){paint=prepare(pixels,stride,o);cache.set(o.key,paint)}
    paint(ctx,o,s,opacity)
  }
  return {animate:paintTree,warm}
}
