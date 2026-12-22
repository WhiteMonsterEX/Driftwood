import type { Climate } from '../effects/weather'
import { coast, smooth } from '../world/coast'
import { clamp } from '../world/habitat'

export const WATER_LAYERS={bed:true,tint:true,ripples:true,foam:true,wet:true,paused:false,
  coastal:true,submerged:true,debris:true,probe:false}
export type WaterLayers=typeof WATER_LAYERS
export const SIZE=256
const STEP=8
const {abs,max,round}=Math
const sine=Float32Array.from({length:8192},(_,i)=>Math.sin(i*Math.PI/4096))
const sin=(phase:number)=>sine[Math.round(phase*(4096/Math.PI))&8191]!
const cos=(phase:number)=>sin(phase+Math.PI/2)

function hash(x:number,y:number) {
  let n=Math.imul(x,374761393)+Math.imul(y,668265263)
  n=Math.imul(n^n>>>13,1274126177)
  return ((n^n>>>16)>>>0)/4294967296
}

export function surge(x:number,y:number,time:number) {
  return sin(1.58*time+x*.016+y*.023+.88*sin(y*.043+x*.009))*.71+
    sin(time*2.33+y*.011-x*.028)*.22+.12*cos(y*.065+time*.7)
}

function surface(size:number){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  return canvas.getContext('2d')!
}

// Shared corner samples, including the outermost edge of the next chunk.
// Interpolate environmental quantities, never the final native texture.
function row(left:number,y:number,seed:number) {
  const data=[]
  for(let i=0;i<=SIZE;i+=STEP){
    const a=coast((left+i)/32,y/32,seed)
    data.push([a.elevation,a.sand,a.marsh,a.dune,a.wide,a.fine,a.exposure,a.basin,a.flow])
  }
  return data
}

type Glint={x:number,y:number,phase:number,length:number,power:number}
export function shoreChunk(left:number,top:number,seed:number,bed:Uint8ClampedArray,tiles:Uint8ClampedArray){
  const water=new ImageData(SIZE,SIZE)
  const edge:number[]=[],glints:Glint[]=[]
  const sample=(id:number,x:number,y:number)=>{
    return tiles[((y&31)*320+id*32+(x&31))*4+1]!
  }
  let lower=row(left,top,seed),upper=lower,hasWater=false
  const a=new Float64Array(9),d=new Float64Array(9)
  // Keep the native material pass separate from lattice interpolation.
  function paint(x:number,y:number,p:number){
    const grit=hash(x,y),fleck=hash(x>>1,y>>1)-.5
    const z=a[0]!+.019*(grit-.5)+fleck*.024
    const marsh=a[2]!,dune=a[3]!,broad=a[4]!,fine=a[5]!,energy=a[6]!
    const brine=clamp(marsh+a[8]!*.54)
    const depth=max(0,-z)
    // Scatter small torn patches of clean sediment, never whole mirrored cells.
    const patch=hash((x+round(fleck*4))>>3,(y+round(grit*4))>>3)
    const u=x+round(patch*313),v=y+round(patch*751)
    const sand=smooth(.02,.98,a[1]!+fine*.23+fleck*.12+(grit-.5)*.16)
    const mud=smooth(.12,.8,brine+fine*.24)
    const mix=max(sand,mud,smooth(.32,0,z))
    const grain=sample(3,u,v)-207
    const tide=smooth(1.06,.02,z)
    const ripple=dune<.012?0:x*.194+y*.32+fine*3+broad*7+1.25*sin(y*.061+x*.049)
    const rippled=dune<.012?0:sin(ripple)*16+sin(ripple*2)*6+(sample(7,u,v)-194)*.17
    const crest=dune*(rippled*.68+9+fine*23+sin(ripple*.22)*7)
    const soil=sample(6,u,v)-80
    const wet=sample(z>.35?4:5,u,v)-137
    const speck=(grit-.5)*15+fleck*9
    const value=grain*(.82-.32*tide)+wet*.53*tide+speck+crest+fine*16+broad*14
    const transition=(sample(2,u,v)-185)*.55*4*mix*(1-mix)
    const red=236-tide*73+value+transition
    const silt=mud>0?soil*.9+speck+fine*23+4*sin(x*.062+y*.1):0
    bed[p]=bed[p]!*(1-mix)+mix*(red*(1-mud)+(114+silt)*mud)
    bed[p+1]=bed[p+1]!*(1-mix)+mix*((red-31+7*tide)*(1-mud)+(89+silt)*mud)
    bed[p+2]=bed[p+2]!*(1-mix)+mix*((red-75+18*tide)*(1-mud)+(56+silt)*mud)
    if(depth>0) {
      hasWater=true
      const mid=smooth(.05,2.7,depth),deep=smooth(2,6.6,depth)
      const grainWater=sample(8,u,v)-116
      const wave=y*.22+x*.067+fine*6+broad*9+sin(x*.13-y*.034)*1.4
      const caustic=sin(wave)+sin(y*.31-x*.13+fine*3+sin(x*.11+y*.05))
      const light=fine*10+broad*16+(grit-.5)*7+
        (1-deep*.78)*(grainWater*.28+max(0,caustic-1.43)*27+caustic*4)
      const pool=clamp(a[7]!)
      const waterColor=water.data
      waterColor[p]=62-mid*40-deep*5+brine*32+light
      waterColor[p+1]=160-mid*43-deep*57+light-brine*36-pool*10
      waterColor[p+2]=155-mid*24-deep*53+light-brine*62-pool*4
      waterColor[p+3]=255*clamp(.2+.79*(1-Math.exp(-depth*1.12))+brine*.09)
      if(grit>.982 && depth>.04)glints.push({x,y,phase:wave+fine*3,
        length:1+Math.floor((grit-.982)*350),power:(.12+.88*energy)*(1-.52*deep)})
    }
    if(z<.058+.152*energy && z>-(energy>.23?.23:.087) && (energy>.012 || depth>0)){
      const lace=sample(9,u,v)-131
      edge.push(p,z,energy,x,y,grit,lace)
    }
  }
  for(let j=0;j<SIZE;j++){
    const y=top+j
    if(j%STEP===0){lower=upper;upper=row(left,y+STEP,seed)}
    const t=j%STEP/STEP
    for(let i=0;i<SIZE;i++){
      if(i%STEP===0){
        const k=i/STEP
        for(let c=0;c<9;c++){
          a[c]=lower[k]![c]!*(1-t)+upper[k]![c]!*t
          d[c]=(lower[k+1]![c]!*(1-t)+upper[k+1]![c]!*t-a[c]!)/STEP
        }
      }
      const x=left+i,p=(j*SIZE+i)*4
      paint(x,y,p)
      for(let k=0;k<9;k++)a[k]=a[k]!+d[k]!
    }
  }
  const tint=hasWater?surface(SIZE):null
  tint?.putImageData(water,0,0)
  const band=new Float32Array(edge)
  const wash=band.length||glints.length?surface(SIZE):null
  const image=wash?.createImageData(SIZE,SIZE)
  let lastTime=-1,style=-1
  let bedMask:HTMLCanvasElement|undefined
  return {tint:tint?.canvas,active:hasWater||!!wash,
    hideBed(){
      if(!bedMask){
        const mask=surface(SIZE)
        const blank=mask.createImageData(SIZE,SIZE)
        for(let i=0;i<water.data.length;i+=4)if(water.data[i+3]){
          blank.data[i]=25
          blank.data[i+1]=38
          blank.data[i+2]=34
          blank.data[i+3]=255
        }
        mask.putImageData(blank,0,0)
        bedMask=mask.canvas
      }
      return bedMask
    },
    animate(ctx:CanvasRenderingContext2D,time:number,flags:WaterLayers,light?:Climate['light']){
      if(!wash || !image)return
      const mask=+flags.ripples+2*+flags.foam+4*+flags.wet+8*+flags.tint
      if(time===lastTime && mask===style){
        ctx.drawImage(wash.canvas,left,top)
        return
      }
      lastTime=time
      style=mask
      const bytes=image.data
      bytes.fill(0)
      if(flags.foam||flags.wet){
        const pixels=image.data
        for(let k=0;k<band.length;k+=7){
          const p=band[k]!,z=band[k+1]!,e=band[k+2]!
          const wave=surge(band[k+3]!,band[k+4]!,time)
          const grain=band[k+5]!,lace=band[k+6]!
          const front=(.028+.12*e)*wave+.013*e
          const gap=front-z
          const foam=flags.foam ? clamp(1-abs(gap+lace*.00019)/(.017+.018*e)+grain*.61+lace*.004)
            *clamp(.69+wave*.43)*(.13+.87*e):0
          const froth=flags.foam ? max(foam,clamp(.38+lace*.006+grain*.57-gap*6)*e*
            smooth(0,.028,gap),clamp(1-abs(gap-.122+lace*.00014)*52)*grain*.73*e):0
          const sheet=clamp(gap*35)*clamp(1+z*6)
          const damp=flags.wet && z>0 ? clamp(1-z/(.06+.14*e))*(.39+.17*wave)*e:0
          pixels[p]=froth>0?244:sheet>0?66:62
          pixels[p+1]=froth>0?247:sheet>0?137:51
          pixels[p+2]=froth>0?226:sheet>0?139:42
          pixels[p+3]=255*(froth>0?froth:sheet>0&&flags.tint?sheet*.46:damp)
        }
      }
      if(flags.ripples){
        const gold=light?.gold??0,night=1-(light?.day??1)
        for(const g of glints){
          const pulse=sin(g.phase+time*1.4+sin(g.y*.052+time*.41))
          if(pulse<.13)continue
          const x=max(0,g.x-left+round(sin(time+g.phase)*2))
          const end=Math.min(SIZE,x+Math.ceil(g.length*pulse))
          const alpha=(.08+.42*pulse*pulse*pulse*pulse*pulse)*g.power*255
          const y=(g.y-top)*SIZE
          for(let i=x;i<end;i++){
            const p=4*(y+i)
            if(!water.data[p+3])continue
            bytes[p]=216+39*gold-34*night
            bytes[p+1]=245-45*gold
            bytes[p+2]=221-122*gold+34*night
            bytes[p+3]=alpha*(1+gold+.48*night)
          }
        }
      }
      wash.putImageData(image,0,0)
      ctx.drawImage(wash.canvas,left,top)
    }}
}
