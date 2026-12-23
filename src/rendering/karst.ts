import { clamp,noise } from '../world/habitat'
import { height,width,north,relief,waterline,depthFrom,terrace,type Boulder } from '../world/cavern'
import { panel,sheet } from './limestone'

// A continuous surface. The projection scans from the near side up each
// column, tracing the wall to the first rock shelf above its floor contact.
export function* chamber(){
  const {canvas,c,stone,rand,root,dot}=panel(width,height)
  const base=c.createImageData(width,height),pixels=base.data
  const wet=c.createImageData(width,height),water=wet.data
  const bands=sheet(230,125),ink=bands.getContext('2d')!
  ink.fillStyle='#17252d'
  const ground=new Int16Array(width*height)
  const blocked=new Uint8Array(width*height)
  const rubble:number[]=[],boulders:Boulder[]=[]
  for(let x=0;x<width;x++){
    if(x%6===0)yield
    let back=999,wall=0
    for(let y=735;y>=north;y--){
      const i=(y-north)*width+x,k=i*4
      const d=relief(x,y)
      blocked[i]=Number(d<0)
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
                ink.fillRect(x-310,y-195,1,1)
                const color=lip<0?146+f*65:lip<2?107:74
                r=color;g=color*.93;b=color*.79
                water[k+3]=lip>2?105:36
              }
            }
          }
        }
        // Sediment fills the bedding joints. Small angular chips catch
        // light on their upper lip, with broader exposed facets on dry land.
        const grain=noise(x+.48*y,y*1.6,3,42)
        const bedEdge=noise(x+.63*y+chip*3,y*1.7,17,78)
        const seam=Math.abs(bedEdge-.46)
        const cut=seam<.027&&f<.58?-24:seam<.054&&bedEdge>.46&&f<.55?18:0
        const grit=grain>.76?21:grain<.19?-18:0
        const chalk=clamp((streak-.37)*3)*clamp((grain-.54)*5)*15
        const fleck=grit+(Math.floor(grain*6)-2)*3+cut+chalk
        r+=fleck+14;g+=fleck+12;b+=fleck+8
        const contact=clamp(d/28)
        const v=(.45+.55*contact)*(.77+.24*a)
        r*=v;g*=v;b*=v
        if(wetness<0&&rand()<(d<11?.036:.001+.014*channel))rubble.push(i)
      }else{
        if(back===0)wall=117+noise(x,y,78,321)*91+noise(x,y,19,8)*28
        back++
        if(back<=wall){
          const a=noise(x,y*.55,21,6),f=noise(x,y,6,14)
          const fluting=noise(x+y*.06+f*1.7,y*.28,7,37)
          const seam=(y+1800+x*.09+a*21+f*4+noise(x,y,61,77)*39)%33
          const fracture=noise(x+y*.37,y*.42,26,29)
          const ledge=seam<3?-38:seam>30?43:seam>25?21:seam<8?-12:0
          const fissure=Math.abs(fracture-.47)<.039?-26:0
          const oxide=noise(x,y*.35,39,15)
          // Do not consume the original rubble stream for the higher crown.
          const speck=back<=wall-24?rand():noise(x,y,1,7)
          const bands=Math.floor((a*2.6+fluting*1.5+f+speck*.95+fracture)*2)*6
          const v=(.53+.47*clamp(back/12))*(.69+.31*oxide)
          // Coarse fracture planes carry thin, broken beds. Vertical calcite
          // curtains bridge strata where moisture follows a joint.
          const grain=noise(x+y*.28,y*1.45,3,18)
          const seamlet=(seam+f*3+grain*2)%9
          const flake=seamlet<1.7&&a>.41?-18:seamlet>7.5&&a>.37?19:0
          const flute=noise(x+f*3+y*.07,y*.18,3,33)
          const flow=clamp((fluting-.46)*4)*clamp((a-.4)*3)
          const glint=flow*(flute>.61?57:flute<.27?-20:16)
          const pores=grain<.21?-20:grain>.76?22:0
          const l=(32+bands*1.17+ledge+fissure+flake+glint+pores)*v
          const rust=clamp((oxide-.49)*3)*v
          r=9+l+rust*41;g=12+l+rust*11;b=19+l-rust*17
        }
      }
      pixels[k]=r;pixels[k+1]=g;pixels[k+2]=b;pixels[k+3]=back>wall?0:back?255*clamp((1-back/wall)*2.9):255
    }
  }
  // Taper the exposed ends of a projected stratum into the recess.
  // Temporarily use alpha as distance to the nearest unpainted column.
  for(let y=0;y<height;y++){
    if(y%64===0)yield
    const left=y*width*4,right=left+width*4
    for(let k=left+4;k<right;k+=4)if(pixels[k+3]&&blocked[k>>2])
      pixels[k+3]=Math.min(pixels[k+3]!,pixels[k-1]!+9)
    for(let k=right-8;k>=left;k-=4)if(pixels[k+3]&&blocked[k>>2])
      pixels[k+3]=Math.min(pixels[k+3]!,pixels[k+7]!+9)
    for(let k=left;k<right;k+=4){
      const a=pixels[k+3]!/255
      if(a<1&&blocked[k>>2]){
        const t=a*a*(3-2*a)
        pixels[k]=10+(pixels[k]!-10)*t
        pixels[k+1]=13+(pixels[k+1]!-13)*t
        pixels[k+2]=20+(pixels[k+2]!-20)*t
      }
      pixels[k+3]=255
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
    if(size>=11)boulders.push({x,y,radius:Math.ceil(size)})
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
  return {canvas,pool,blocked,boulders,bands}
}
