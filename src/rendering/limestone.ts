// Native resolution relief studies. Bake the fixed strata once per scene.
import { clamp,noise } from '../world/habitat'
import { randomStream } from '../world/meadow'
import { width,height,relief,basins,rim } from '../world/cavern'

function panel(w:number,h:number){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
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
  const {canvas,c,dot,rand,stone,root}=panel(440,250)
  c.translate(220,145)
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
  return canvas
}

export function* chamber(){
  const {canvas,c,dot,rand,stone,root}=panel(width,height)
  c.fillStyle='#10141b';c.fillRect(0,0,width,height)
  const floor=['#31343b','#404248','#494b50','#545659','#605f5c','#706a62','#82796a']
  const face=['#14171e','#1c2029','#282c35','#363941','#47484c','#595752','#726c60','#948674']
  // Scan back from each floor edge to form projected walls with fluted bedding.
  for(let x=42;x<926;x++){
    if(x%4===0)yield
    let back=100
    for(let y=715;y>10;y--){
      const r=relief(x,y)
      if(r>=0)back=0
      else back++
      if(back>80)continue
      const a=noise(x,y,21,99),b=noise(x,y*2,7,14),f=rand()
      const fleck=a+b*.7+f*.42
      if(r>=0){
        const k=Math.floor(fleck*2.9+noise(x,y,64,3))
        dot(x,y,floor[Math.min(6,k)]!)
        const seam=noise(x+y*.6,y*1.6,52,71)
        if(a>.52&&Math.abs(seam-.44)<.011)dot(x,y,b>.46?'#25273080':'#9f917066')
        if(seam>.67&&b>.62)dot(x,y,'#9b65373a',2)
        if(r<23)dot(x,y,'rgba(10,14,23,'+(.66*(1-r/23)).toFixed(2)+')')
      }else{
        const high=48+noise(x,y,36,14)*22+b*5
        if(back>high)continue
        const layer=y+Math.sin(x*.024)*9+.09*x+13*a+b*3+noise(x,y,42,1)*13
        const z=layer%21
        const joint=noise(x+y*.38,y*.47,14,1)
        let k=Math.floor(fleck*2.3+joint*2)
        if(z<1.8||Math.abs(joint-.5)<.035)k-=3
        if(z>18||b+f*.37>1)k++
        if(back<9||back>high-15)k-=2
        if(back>high-6)k-=2
        dot(x,y,face[Math.min(7,Math.max(0,k))]!)
      }
    }
  }
  // Fringe of broken scree along the near lip and at faults.
  for(let x=59;x<920;x+=3){
    if(x%12===11)yield
    for(let y=100;y<710;y+=3){
    const d=relief(x,y)
    if(d<0||d>4||rand()<.42||Math.abs(x-450)<40&&y>610)continue
    const front=relief(x,y+8)<0
    const n=Math.floor(5+noise(x,y,32,9)*17)
    stone(x,front?y+Math.floor(n*.66):y,Math.floor(n*.77),Math.floor(n*(.42+rand()*.65)),false,true)
  }
  }
  for(let i=0;i<6200;i++){
    if(i%500===0)yield
    const x=Math.floor(rand()*900),y=Math.floor(rand()*690),r=relief(x,y)
    if(r<0||r>16&&rand()<.8)continue
    if(r<6&&rand()<.21)stone(x,y,4+Math.floor(rand()*12),3+Math.floor(rand()*14),false,true)
    else{
      const n=1+Math.floor(rand()*4)
      dot(x,y,'#21222a94',n+1,2);dot(x,y-1,'#b8a88c88',n)
    }
  }
  // Drapery above the spring, with hollow scallops and pale calcite teeth.
  for(let i=0;i<42;i++){
    if(i%10===0)yield
    const x=343+Math.floor(rand()*156)
    const y=122+Math.round(57*noise(x,0,23,2))
    const w=3+Math.floor(rand()*8)
    for(let j=0;j<76;j++){
      const r=Math.min(w,Math.floor(.5+j*.18))
      for(let u=-r;u<=r;u++){
        const k=clamp(.39+.31*Math.cos(2.6*u/Math.max(1,r)-.7)+.21*rand()-.28*j/76)
        dot(x+u,y-j,['#302e2c','#4a4034','#675748','#85735d','#aa9071','#d9b98b'][Math.floor(k*5.9)]!)
      }
    }
  }
  for(let i=0;i<54;i++)stone(339+Math.floor(rand()*167),181+Math.floor(rand()*21),4+Math.floor(rand()*14),4+Math.floor(rand()*18),false,true)
  for(const [a,b,w,h] of basins){
    yield
    for(let y=b-h-6;y<b+h+12;y++)for(let x=a-w-10;x<a+w+10;x++){
      const d=rim(x,y,a,b,w,h)
      if(d < -4)continue
      const n=noise(x,y*4,17,21)+rand()*.24
      if(y>b&&d<0)dot(x,y+4,'#3a3430',1,4)
      if(d>3&&n>.94&&rand()<.33){dot(x,y,'#82b1ae',3);continue}
      dot(x,y,d<-2?'#483f37':d<0?n>.58?'#dbc59a':'#ab906c':
        d<2?'#78938a':d<5?'#497073':n+d*.032>1.29?'#1c3944':n>.55?'#30515b':'#254751')
    }
  }
  for(const side of [-1,1]){
    yield
    for(let i=0;i<29;i++){
      const x=450+side*(79+Math.floor(rand()*28))
      stone(x,532+Math.floor(rand()*46),7+Math.floor(rand()*16),9+Math.floor(rand()*18),false,true)
    }
    for(let i=0;i<4;i++)root(450+side*(83+Math.floor(rand()*12)),519+i*6,26+i*5,-side*.64)
  }
  return canvas
}
