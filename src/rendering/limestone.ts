// Native resolution relief studies. Bake the fixed strata once per scene.
import { clamp,noise } from '../world/habitat'
import { randomStream } from '../world/meadow'
import { shelves } from '../world/cavern'

export function sheet(w:number,h:number){
  if(typeof document==='undefined')return new OffscreenCanvas(w,h)
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  return canvas
}
export function panel(w:number,h:number){
  const canvas=sheet(w,h)
  const c=canvas.getContext('2d')!,rand=randomStream(701)
  const dot=(x:number,y:number,color:string,b=1,d=1)=>{
    c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),b,d)
  }
  function root(x:number,y:number,length:number,slope:number){
    for(let i=0;i<length;i++){
      x+=slope+rand()*1.6-.8
      const n=Math.ceil(3*(1-i/length))
      dot(x,y+i,'#211c1a',n+1)
      dot(x,y+i,i%5===0?'#947351':'#70513a',n)
      if(length>12&&rand()<.18)root(x,y+i,4+Math.floor(rand()*9),slope+(rand()-.5)*2.4)
    }
  }
  function stone(cx:number,base:number,w:number,h:number,moss=false,cold=false){
    const pal=cold?['#14191f','#252932','#383a41','#464950','#565657','#666560','#828078','#a7a08b']:
      ['#29241f','#423932','#5c5042','#706457','#887b66','#a3977d','#bfb399','#dbcca6']
    const id=Math.floor(rand()*999),lean=rand()*.6-.3
    for(let i=-w;i<=w;i++){
      const u=i/w
      const high=Math.round(h*Math.min(1+.13*u,1.68-Math.abs(u+lean*.35)*1.43)+noise(i,id,6,32)*h*.19)
      const lip=high*(.65+lean*u)+rand()*1.3
      for(let j=-Math.round((1-u*u)*h*.11);j<=high;j++){
        const x=cx+i,y=base-j
        const chip=noise(x,y,4,id)+rand()*.48
        const crack=noise(x+j*.37,y,13,id+2)
        let k=j<=0||i===w||i===-w?0:j>lip?5:j>lip-2?2:3
        if(u>.47)k-=2
        if(j===high||Math.abs(j-lip)<.8)k++
        const strata=(j+Math.floor(chip*3+i*.18)+w+9)%7
        if(h>9&&strata===1&&crack<.45)k--
        if(h>9&&strata===0&&crack<.49)k++
        if(chip>.92)k++
        if(chip<.53)k--
        if(crack>.49&&crack<.54&&h>7)k-=2
        const wet=moss&&j>lip-h*.32&&noise(x,y,10,95)+rand()*.24>.62
        dot(x,y,wet?(j>lip?chip>.82?'#9caa47':'#788332':chip>.68?'#536125':'#39441f'):pal[Math.min(7,Math.max(0,k))]!)
      }
    }
  }
  return {canvas,c,dot,rand,stone,root}
}

export function outcrop(){
  const {canvas,c,dot,rand,stone,root}=panel(900,460)
  c.translate(450,300)
  // Broad overlapping ledges recede along a joint behind the cave lip.
  for(const [a,b,w,h] of [...shelves].sort((u,v)=>u[1]-v[1])){
    const id=a+400
    for(let dx=-w-45;dx<w+45;dx++){
      const x=a+dx
      const s=Math.sqrt(Math.max(0,1-(dx/w)**2))
      const toe=b+Math.round(s*h+noise(x,b,21,id)*10)
      const cap=b-Math.floor(s*h*1.83+noise(x,b,35,id)*28)
      for(let y=cap;y<=toe&&s>0;y++){
        const u=noise(x,y,13,id),chip=noise(x,y,4,20),grain=rand()
        const strata=y+x*.14+u*7+chip*3
        const breakAt=(strata+800)%19
        const split=noise(x+y*.35,y*.47,22,id)
        const cover=(y-cap)/(toe-cap)
        let k=Math.floor(1+chip+u*2+grain+split)
        if(breakAt<3||Math.abs(split-.43)<.039)k-=2
        if(breakAt>16||cover<.23)k++
        if(y>toe-6)k-=2
        const green=cover<.22+u*.14||u+chip*.29>.98&&breakAt>6
        dot(x,y,(green?['#262e18','#37431c','#525f23','#67752c','#7a8735','#98a144','#b2b04f']:
          ['#322c26','#473e34','#5a5045','#706356','#897b65','#a8997d','#c7b792'])[Math.max(0,Math.min(6,k))]!)
      }
      if(s>0&&rand()<.054)root(x,cap+9,Math.floor(16+rand()*28),rand()-.5)
      if(rand()<.18)stone(x,toe+Math.floor(rand()*9),2+Math.floor(s*rand()*15),2+Math.floor(s*rand()*17),true)
      for(let i=0;i<8;i++){
        const y=toe+Math.floor(rand()**2*54)
        if(rand()<.75)dot(x,y,rand()<.5?'#231c1770':'#dfcd9266',2)
      }
    }
  }
  // Rubble fans at the exposed toe, fern rosettes in the wet seams.
  for(const [a,b,w,h] of shelves){
    for(let j=0;j<45;j++){
      const u=rand()*1.98-.99
      const x=a+Math.round(u*w),y=b+Math.floor(Math.sqrt(1-u*u)*h)+8
      const n=Math.floor(4+rand()**2*25)
      stone(x,y+Math.floor(13*rand()),n,Math.floor(n*(.51+.51*rand())),true)
      if(j%3)continue
      const line=j%2?y+7:y-Math.floor(Math.sqrt(1-u*u)*h*2.1)
      for(let k=-3;k<4;k++){
        const length=5+Math.floor(rand()*12)
        for(let p=0;p<length;p++){
          const X=x+p*k*.39,Y=line-p+Math.abs(k)*.016*p*p
          dot(X,Y,'#333f17',2,3)
          dot(X,Y-1,p%2?'#798633':'#abb446',2)
        }
      }
    }
  }
  for(let i=0;i<10500;i++){
    const x=(rand()+rand()-1)*113,y=(rand()+rand()-1)*46+13
    dot(x,y,rand()<.48?'#29201739':'#ac89553b',3,2)
  }
  for(let i=0;i<490;i++){
    const x=(rand()-.5)*390,y=12+Math.sin(x*.05)*11+rand()*32
    if(rand()>Math.abs(x)/200)stone(Math.round(x),Math.round(y),1+Math.floor(rand()*3),1+Math.floor(rand()*3))
  }
  for(let i=0;i<8;i++){
    const x=(i%2?1:-1)*(122+Math.floor(i/2)*19)
    stone(x,Math.round(Math.sin(x*.05)*11+4),19-i,18-i*2,true)
  }
  for(let y=-119;y<=10;y++)for(let x=-116;x<=116;x++){
    const nx=noise(x,y,17,65),f=noise(x,y,4,20),speck=rand()
    const edge=109-Math.abs(x)+13*(nx-.5)
    const top=y+92-Math.abs(x+14)*.39+8*Math.sin(x*.074)+nx*15+f*4
    if(edge<0||top<0)continue
    if(y>3+nx*6){dot(x,y,'#221f16a0');continue}
    const mouth=31-Math.abs(x+4*Math.sin(y*.07))-Math.max(0,-y-30)**2*.037+f*3+nx*4
    const bed=y+.11*x+nx*6+f*2+Math.max(0,56-Math.abs(x+4))*.15
    const seam=(bed+150)%15
    const split=noise(x+y*.21,Math.floor(bed/15)*17,19,32)
    let k=3+Math.floor(2*f+speck+nx)-Number(x>24)-Number(edge<7)
    if(seam<2||split<.18)k-=3
    if(seam>12||top<15)k+=2
    if(Math.abs(split-.5)<.037)k-=2
    if(mouth>-11)k-=2
    let color=['#24231e','#352e28','#463d32','#554b41','#695d50','#807361','#998d77','#b7aa8e','#d1c19d'][Math.max(0,Math.min(8,k))]!
    if(top<10+nx*17||nx+speck*.15>.76&&seam>6)
      color=['#333d1d','#485323','#59642d','#738131','#929b40','#b3ad57'][Math.floor(clamp((14-top)*.025+f*.57+speck*.29)*5)]!
    if(mouth>0)color=y>-16+f*8+nx*6?(speck+f+y*.19>0?'#514333':'#322921'):mouth<5?'#251e19':mouth<10?'#171718':'#0c1012'
    dot(x,y,color)
  }
  for(const [x,y,n,s] of [[-70,-72,53,.28],[-61,-68,28,-.57],[48,-79,48,.38],[85,-51,23,-.24]] as const)root(x,y,n,s)
  for(const side of [-1,1])for(let i=0;i<23;i++){
    const x=side*(37+Math.floor(rand()*81)),h=Math.floor((1-i/24)*26)+4
    stone(x,Math.floor(i*.95)-6,Math.floor(h*.68+rand()*9),h,true)
  }
  // A final native-pixel pass over the exposed bluff. Lichen follows
  // wet seams, pale flecks collect on facets and not in the cave mouth.
  const image=c.getImageData(0,0,canvas.width,canvas.height),data=image.data
  for(let y=1;y<canvas.height;y++)for(let x=1;x<canvas.width;x++){
    const k=(y*canvas.width+x)*4
    if(data[k+3]!==255||data[k]!<48)continue
    const moss=data[k+1]!>data[k]!
    const p=noise(x+y*.4,y*1.4,3,57),f=noise(x,y,9,12)
    const chip=noise(x,y,1,62)
    const line=(y+Math.floor(x*.18+p*3+f*9))%8
    const joint=!moss&&f>.34?(line===0?-22:line===7?20:0):0
    const lichen=!moss&&f+chip*.24>.81&&p>.44
    const spark=chip>.83&&p>.54?31:chip<.16&&p<.5?-21:0
    const tone=Math.floor((p-.5)*5)*8+joint+spark
    data[k]=data[k]!+tone-(lichen?13:0)
    data[k+1]=data[k+1]!+tone+(lichen?11:0)
    data[k+2]=data[k+2]!+tone-(lichen?17:0)
  }
  c.putImageData(image,0,0)
  return canvas
}
