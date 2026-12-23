import { clamp,noise } from '../world/habitat'
import { height,width,north,relief,waterline,depthFrom,terrace } from '../world/cavern'
import { panel,sheet } from './limestone'

// A continuous surface. The projection scans from the near side up each
// column, tracing the wall to the first rock shelf above its floor contact.
export function* chamber(){
  const {canvas,c,stone,rand,root,dot}=panel(width,height)
  const base=c.createImageData(width,height),pixels=base.data
  const wet=c.createImageData(width,height),water=wet.data
  const ground=new Int16Array(width*height)
  const rubble:number[]=[]
  for(let x=0;x<width;x++){
    if(x%6===0)yield
    let back=999,wall=0
    for(let y=735;y>=north;y--){
      const i=(y-north)*width+x,k=i*4
      const d=relief(x,y)
      ground[i]=Math.round(d)
      let r=10,g=13,b=20
      if(d>=0){
        back=0
        const a=noise(x,y,58,31),f=noise(x,y,9,58),chip=noise(x,y*1.7,4,2)
        const streak=noise(x+y*.64,y*1.9,34,8)
        const bed=noise(x+f*7,y*1.6,52,54)
        const clay=clamp((650-x)/260)*clamp(-y/137)*.9+clamp((x-1440)/300)*.54
        const wetness=waterline(x,y)
        const damp=clamp((wetness+32)/30+a-.55)
        const channel=clamp(1-Math.abs(streak-.42)*7)*clamp((bed-.36)*3)
        const dust=clamp((a-.44)*4+f*.66-channel)
        const vein=noise(x+y*.67+f*4,y*1.4+chip*2,58,124)
        let l=57+Math.floor((chip+f+a+rand()*.43)*3)*4+21*dust-16*channel
        if(Math.abs(vein-.52)<.012&&bed<.51)l-=23
        if(vein>.532&&vein<.546&&bed<.51)l+=12
        const iron=clay*(.24+bed)+clamp((streak-.6)*5)*clamp((f-.45)*4)*.48
        r=l+iron*43-damp*28;g=l+3+iron*7-damp*15;b=l+9-iron*22-damp*14
        if(wetness>-6){
          // Pale calcite collects on the downstream side of overflow lips.
          const rim=clamp((waterline(x,y-4)-wetness)*.52)*clamp(1-Math.abs(wetness+1.7)/4)
          r+=rim*122;g+=rim*102;b+=rim*68
          if(wetness>0){
            const depth=depthFrom(wetness)
            const t=clamp(depth/2.6)
            const flint=noise(x,y,6,29)+chip*.43>.96?42:0
            r+=flint;g+=flint;b+=flint
            water[k]=54-44*t;water[k+1]=137-98*t;water[k+2]=146-87*t
            water[k+3]=Math.floor((.24+.75*Math.sqrt(t))*255)
            if(streak>.65&&rand()<.032){water[k]=150;water[k+1]=204;water[k+2]=202;water[k+3]=115}
            if(x<540&&x>310&&y>195&&y<320){
              const lip=terrace(x,y)+chip
              if(lip> -3&&lip<5&&a+chip*.23>.34){
                const color=lip<0?146+f*65:lip<2?107:74
                r=color;g=color*.93;b=color*.79
                water[k+3]=lip>2?105:36
              }
            }
          }
        }
        const contact=clamp(d/28)
        const v=(.45+.55*contact)*(.77+.24*a)
        r*=v;g*=v;b*=v
        if(wetness<0&&rand()<(d<11?.036:.001+.014*channel))rubble.push(i)
      }else{
        if(back===0)wall=93+noise(x,y,78,321)*91+noise(x,y,19,8)*28
        back++
        if(back<=wall){
          const u=back/wall,a=noise(x,y*.55,21,6),f=noise(x,y,6,14)
          const fluting=noise(x+y*.06+f*1.7,y*.28,7,37)
          const seam=(y+1800+x*.09+a*21+f*4+noise(x,y,61,77)*39)%33
          const fracture=noise(x+y*.37,y*.42,26,29)
          const ledge=seam<3?-23:seam>28?22:seam>17?7:0
          const fissure=Math.abs(fracture-.47)<.039?-26:0
          const oxide=noise(x,y*.35,39,15)
          const bands=Math.floor((a*2.6+fluting*1.5+f+rand()*.95+fracture)*2)*6
          const v=clamp((1-u)*3.4)*(.45+.55*clamp(back/18))*(.66+.34*oxide)
          const l=(19+bands+ledge+fissure)*v
          const rust=clamp((oxide-.49)*3)*v
          r=7+l+rust*30;g=10+l+rust*7;b=16+l-rust*16
        }else if(d>-27){
          const grain=noise(x,y,9,4)
          r+=grain*13;g+=grain*14;b+=grain*15
        }
      }
      pixels[k]=r;pixels[k+1]=g;pixels[k+2]=b;pixels[k+3]=255
    }
  }
  c.putImageData(base,0,0)
  const pool=sheet(width,height)
  pool.getContext('2d')!.putImageData(wet,0,0)
  c.translate(0,-north)
  for(let j=0;j<rubble.length;j++){
    if(j%500===0)yield
    const i=rubble[j]!,x=i%width,y=Math.floor(i/width)+north
    const size=ground[i]!<5?rand()**3*22:rand()**4*5
    if(size>2)stone(x,y,Math.ceil(size),Math.ceil(size*(.45+rand())),false,true)
    else{
      const w=1+Math.round(rand()*3)
      dot(x,y,'#10151d8c',w+1,2);dot(x,y-1,'#d7c49c77',w)
    }
  }
  for(const side of [-1,1]){
    for(let i=0;i<22;i++)stone(450+side*(79+Math.floor(rand()*28)),532+Math.floor(rand()*46),7+Math.floor(rand()*16),9+Math.floor(rand()*18),false,true)
    for(let i=0;i<4;i++)root(450+side*(83+Math.floor(rand()*12)),519+i*6,26+i*5,-side*.64)
  }
  return {canvas,pool}
}
