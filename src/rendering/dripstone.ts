import { noise,clamp } from '../world/habitat'
import { towers,relief } from '../world/cavern'
import { panel } from './limestone'

type Spire={x:number,y:number,w:number,h:number,ceiling:boolean,lit:(gain:number)=>CanvasImageSource}
function make(x:number,y:number,w:number,h:number,ceiling:boolean):Spire{
  const {canvas,dot,stone,rand}=panel(4*w+8,h+24)
  const id=x*19+y
  const column=!ceiling&&h>125
  const dark=['#151922','#272831','#3a383a','#554c43','#756752','#968267','#b09d79','#ceb889','#e1cfab']
  function cone(center:number,length:number,radius:number,offset:number,down:boolean){
    for(let i=0;i<=length;i++){
      const u=i/length
      const taper=down?(1-u)**1.32:Math.sqrt(1-u)*(.66+.34*(1-u)**5)
      const n=Math.max(1,Math.floor(radius*taper*(.8+.43*noise(center,i,8,id))))
      const cx=center+Math.round((noise(i,center,28,id)-.5)*radius*.24)
      for(let dx=-n;dx<=n;dx++){
        const f=dx/n
        const height=offset+(down?i:-i)+Math.round((noise(center+dx,0,7,id)-.5)*5)
        const rib=noise(dx+center+Math.floor(f*i*.08),height*.2,4,id)
        const layer=noise(dx+center,height,5,id+35)
        let v=(.44-.24*f+.4*rib+.23*layer+.15*rand()-.39*Math.abs(f))*(.56+.44*clamp(u*5))
        // Interrupted flutes, thin accretion bands and shaded wet grooves.
        const flute=noise(dx+center+Math.floor(f*i*.11),height*.13,2,id+7)
        const flow=(i+Math.round(4*layer+4*f*f))%11
        v+=flute>.69?.14:flute<.28?-.13:0
        if(flow===0&&layer>.49)v+=.12
        if(flow===1&&layer>.55)v-=.14
        if(down)v*=.84
        if(column)v*=.73+.27*noise(center,i,32,18)
        if(dx===n||dx===-n)v*=.54
        dot(cx+dx,height,dark[Math.floor(clamp(v)*8)]!)
      }
    }
  }
  const center=2*w+4
  for(const s of [-1,1]){
    cone(center+s*w,h*(.13+.49*noise(x+s*20,y,18,7))|0,Math.ceil(.5*w),ceiling?3:h+4,ceiling)
  }
  cone(center,h,w,ceiling?2:h+4,ceiling)
  if(column)cone(center,Math.ceil(h*.72),w,0,true)
  // Flared feet disappear into broken calcite. Teeth start in a
  // projecting lip with smaller secondary straws and a shadowed seam.
  if(ceiling||column){
    for(let j=0;j<10;j++){
      const dx=Math.floor((rand()-.5)*w*2.3)
      if(j<4)cone(center+dx,Math.floor(10+rand()*h*.21),2+Math.floor(rand()*4),4,true)
      stone(center+dx,4+Math.floor(rand()*13),Math.ceil(w*.49),7+Math.floor(rand()*10),false,true)
    }
  }
  if(ceiling||column){
    const ctx=canvas.getContext('2d')!,gradient=ctx.createLinearGradient(0,0,0,18)
    gradient.addColorStop(0,'transparent');gradient.addColorStop(1,'black')
    ctx.globalCompositeOperation='destination-in';ctx.fillStyle=gradient
    ctx.fillRect(0,0,canvas.width,canvas.height);ctx.globalCompositeOperation='source-over'
  }
  if(!ceiling){
    for(let j=0;j<18;j++){
      const dx=Math.floor((rand()-.5)*w*2.9)
      const n=Math.max(2,Math.round(rand()*w*.53))
      stone(center+dx,h+4+Math.floor((1-Math.abs(dx)/(w*2))*rand()*w*.33),n+1,n,false,true)
    }
  }
  // Regrade from the original pixels only when the review slider changes.
  const ctx=canvas.getContext('2d')!
  let gain=1,raw:ImageData|undefined
  function lit(value:number){
    if(value!==gain){
      raw??=ctx.getImageData(0,0,canvas.width,canvas.height)
      const image=ctx.createImageData(canvas.width,canvas.height)
      for(let k=0;k<raw.data.length;k+=4){
        for(let j=k;j<k+3;j++)image.data[j]=value*raw.data[j]!
        image.data[k+3]=raw.data[k+3]!
      }
      ctx.putImageData(image,0,0)
      gain=value
    }
    return canvas
  }
  return {x,y,w,h,ceiling,lit}
}

// Ceiling teeth begin in a shared dark undercut, well above the walkable edge.
const seams=[[399,199,120],[689,-491,132],[867,-569,112],[1440,-335,208],
  [1576,-593,82],[1751,113,121],[1802,483,76],[737,217,88],[290,-211,58]] as const
export function formations(){
  const list=towers.map(([x,y,w,h])=>{
    let rise=0
    if(h>125)while(rise<214&&relief(x,y-rise)>0)rise++
    return make(x,y,w,h>125?rise+85:h,false)
  })
  for(const [a,b,length] of seams){
    let x=a-length/2
    while(x<a+length/2){
      let y=Math.round(b)
      if(relief(x,y)>0){
        while(relief(x,y)>0)y--
        const n=noise(x,y,12,11)
        const w=Math.floor(6+10*n),h=Math.floor(30+65*n)
        list.push(make(x,y-89,w,h,true))
      }
      x+=Math.round(11+noise(x,b,15,88)*18)
    }
  }
  return list.sort((a,b)=>a.y-b.y)
}
