import type { Mineral } from '../data/minerals'
import { noise } from '../world/habitat'
import type { Work } from '../core/work'

const veins={
  stone:['#554843','#827162','#a3947c','#c6b99f','#e8d8b7'],
  clay:['#592f2a','#884939','#aa6446','#c88758','#daa77a'],
  iron:['#393031','#673a30','#974227','#c9753b','#ecab66'],
  quartz:['#534f58','#88848b','#afaabd','#d3d0cf','#f6efe0'],
}
const stamps=new Map<string,HTMLCanvasElement>()
// Build small native stamps once. Broad fracture planes under finer seams,
// one light source from upper left, no emissive pixels.
export function specimen(k:Mineral,variant=0,damage=0){
  const key=[k,variant,damage].join()
  const cached=stamps.get(key)
  if(cached)return cached
  const tile=document.createElement('canvas')
  tile.width=tile.height=32
  const c=tile.getContext('2d')!
  function pixel(x:number,y:number,color:string,w=1){
    c.fillStyle=color;c.fillRect(x,y,w,1)
  }
  const seed=17+variant*9
  pixel(2,25,'#100a0a55',28);pixel(5,26,'#120e0dcc',21)
  function lump(cx:number,cy:number,w:number,h:number){
    for(let y=-h;y<=1;y++)for(let x=-w;x<=w;x++){
      const u=x/w,v=(y+h*.41)/h,n=noise(cx+x,cy+y,3,seed)
      const edge=Math.max(Math.abs(u),Math.abs(v)*1.75,Math.abs(u)*.66+Math.abs(v)*1.13)+.26*(n-.5)
      if(edge>1||y===1&&Math.abs(u)>.62)continue
      const grain=noise(x,y,1,seed),a=y+x*.52+3*n
      const line=Math.abs(a+h*.52)
      const vein=k==='clay'||k==='stone'||line<2.5||k==='iron'&&n>.61
      const tint=vein?veins[k]:veins.stone
      let shade=2+Math.floor(1.25*n+grain*.9-u-.52)
      if(v>-.18+u*.14+n*.2)shade-=2
      if(v>.24||edge>.87&&u>.1)shade--
      if(y>=0)shade=0
      if(k==='clay'&&Math.floor(y-x*.17+n)%4===0)shade--
      if(grain>.94)shade++
      pixel(cx+x,cy+y,tint[Math.max(0,Math.min(4,shade))]!)
    }
  }
  lump(20,22,9,12+variant)
  lump(12,24,10,k==='clay'?11:17+variant)
  lump(23,25,5,7)
  lump(6,26,4,4)
  if(k==='quartz')for(const [x,y,h] of [[15,17,8],[19,18,12],[22,19,7],[10,20,5]] as const){
    for(let i=0;i<h;i++)pixel(x+Math.floor(i/4),y-i,veins.quartz[i===h-1?4:2]!,i===h-1?1:3)
    for(let i=2;i<h-1;i++)pixel(x+Math.floor(i/4),y-i,'#eee9db')
  }
  for(let j=0;j<damage;j++)for(let i=0;i<10;i++){
    const x=12+j*4+Math.floor(Math.sin(i*.78+j)*2)
    pixel(x,11+i,'#372727',2)
    if(i%3)pixel(x-1,11+i,'#d1ab7e')
  }
  stamps.set(key,tile)
  return tile
}
export function deposits(c:CanvasRenderingContext2D,w:Work,on:(x:number,y:number,r:number)=>boolean){
  const target=w.mining.target()
  for(const a of w.mining.nodes){
    if(a.seam.due||!on(a.x,a.y,32))continue
    const {kind,site,damage}=a.seam
    c.drawImage(specimen(kind,site%3,Math.ceil(damage/a.hits*3)),a.x-16,a.y-25)
    if(a===target){
      c.fillStyle='#f3cf8c'
      for(const sign of [-1,1]){
        c.fillRect(a.x+sign*15,a.y,1,4)
        c.fillRect(a.x+sign*15,a.y+3,-sign*5,1)
      }
    }
  }
  for(const a of w.data.mine.drops)if(on(a.x,a.y,20))c.drawImage(specimen(a.id),a.x-8,a.y-12,16,16)
  const b=w.burst
  if(!b)return
  c.save()
  const t=b.age/270
  for(let i=-5;i<=5;i++){
    const x=Math.round(b.x+i*t*3),y=Math.round(b.y+6*t-(7+i*i%6)*4*t*(1-t))
    c.fillStyle=b.color;c.globalAlpha=.19*(1-t)
    c.fillRect(x-3,y-3,6,4)
    c.globalAlpha=1-t*t;c.fillRect(x,y,2,2)
  }
  c.restore()
}
