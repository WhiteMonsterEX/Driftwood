import { balance,minerals,picks,refit,strata,type Mineral } from '../data/minerals'
import { count,give,pay } from '../entities/inventory'
import { noise } from '../world/habitat'
import type { Position } from '../world/spatial'
import { near,type Target } from '../world/harvest'
import { learn,level,observe,title,write } from './fieldbook'
import type { Progress } from './progress'
import type { Work } from './work'

export type Seam={kind:Mineral,site:number,cycle:number,damage:number,due:number}
export type Exposure=Target & {seam:Seam}
type Find=Position & {id:Mineral,n:number}
export function mine(){
  return {fitted:false,seams:{} as Record<string,Seam>,drops:[] as Find[]}
}
const position=(a:Seam)=>{
  const [x,y]=strata[a.kind].sites[a.site]!
  return {x,y}
}
export function validMine(m:ReturnType<typeof mine>){
  if(!m||typeof m.fitted!=='boolean'||!Array.isArray(m.drops)||!m.drops.every(a=>
    minerals.includes(a.id)&&Number.isInteger(a.n)&&a.n>0&&a.n<=99&&Number.isFinite(a.x)&&Number.isFinite(a.y)))return false
  const used=new Set<string>()
  return !!m.seams&&Object.getPrototypeOf(m.seams)===Object.prototype&&Object.entries(m.seams).every(([id,a])=>{
    if(!minerals.includes(a.kind))return false
    const s=strata[a.kind],key=a.kind+'/'+a.site
    if(used.has(key)||!Number.isInteger(a.site)||!s.sites[a.site]||!Number.isSafeInteger(a.cycle)||a.cycle<0||
      !Number.isFinite(a.damage)||a.damage<0||a.damage>=s.hardness||!Number.isFinite(a.due)||a.due<0)return false
    used.add(key)
    return s.sites.some((_,i)=>id===a.kind+'-'+i)
  })
}
// Evaluate on visit and at most once a second underground. A missed interval
// produces just one new exposure, never an offline stockpile.
export function replenish(d:Progress,p:Position){
  const {seams,drops}=d.mine
  let changed=false
  for(const kind of minerals){
    const s=strata[kind],limit=Math.round(s.density*balance.density)
    for(let i=0;i<limit;i++){
      const id=kind+'-'+i,old=seams[id]
      if(old&&(!old.due||old.due>d.clock.hours))continue
      const cycle=old?old.cycle+1:0
      const size=s.sites.length
      const start=cycle?Math.floor(noise(i,cycle,1,d.seed)*size):i
      for(let j=0;j<size;j++){
        const site=(start+j)%size
        if(Object.values(seams).some(a=>a.kind===kind&&a.site===site))continue
        const a={kind,site,cycle,damage:0,due:0},pt=position(a)
        if(near(pt,p)<29||drops.some(t=>near(t,pt)<29))continue
        seams[id]=a;changed=true;break
      }
    }
  }
  return changed
}
export function exposures(d:Progress):Exposure[]{
  return Object.entries(d.mine.seams).filter(([,a])=>!a.due).map(([key,seam])=>{
    const s=strata[seam.kind]
    return {...position(seam),key,seam,tool:'pick',name:d.book.knowledge[seam.kind]>=2?s.name:s.cue,hits:s.hardness,yield:{}}
  })
}
export const pick=(d:Progress)=>picks[Number(d.mine.fitted)]!
export const compatible=(d:Progress,k:Mineral)=>pick(d).extract.some(a=>a===k)
export function fit(d:Progress){
  if(d.scene!=='shed'||d.mine.fitted||!count(d.pack,'pick')||!pay(d.pack,refit))return false
  d.mine.fitted=true;learn(d,'refit')
  return true
}
export class Mining{
  nodes:Exposure[]=[]
  free=(x:number,y:number)=>Number.isFinite(x+y)
  private sweep=0
  private wait=0
  private full=false
  private consent:Exposure|undefined
  sound?:(k:Mineral)=>void
  constructor(private w:Work){}
  clear(a:Position){
    const p=this.w.p,r=Math.ceil(near(p,a))
    if(r>39)return false
    for(let i=1;i<=r;i++)if(!this.free(p.x+(a.x-p.x)*i/r,p.y+(a.y-p.y)*i/r))return false
    return true
  }
  target(at?:Position){
    const p=this.w.p
    let best:Exposure|undefined,score=Infinity
    for(const a of this.nodes){
      if(a.seam.due||at&&Math.hypot(at.x-a.x,at.y-a.y+7)>19||!this.clear(a))continue
      const dot=p.facing==='north'?p.y-a.y:p.facing==='south'?a.y-p.y:p.facing==='east'?a.x-p.x:p.x-a.x
      const rank=at?near(at,a):near(p,a)-dot*.38
      if(rank<score){best=a;score=rank}
    }
    return best
  }
  start(a:Exposure,accepted=false){
    const w=this.w
    if(w.busy||!w.data.cave||a.seam.due||!this.clear(a))return
    if(w.tool!=='pick')return w.tell('Equip the pickaxe from the cottage yard')
    if(accepted)this.consent=a
    if(!compatible(w.data,a.seam.kind)&&this.consent!==a)return
    w.face(a)
    w.strike={target:a,tool:'pick',age:0,landed:false}
    w.held=true
  }
  stop(){this.consent=undefined}
  hit(t:Exposure){
    const w=this.w,d=w.data,a=t.seam,k=a.kind,s=strata[k],tool=pick(d)
    if(w.tool!=='pick'||a.due||!this.clear(t)||!compatible(d,k)&&this.consent!==t){w.held=false;return}
    this.sound?.(k)
    const first=observe(d,k,a.site)
    if(first)w.tell('New field note · Journal')
    for(const node of this.nodes)if(node.seam.kind===k&&d.book.knowledge[k]>=2)node.name=s.name
    w.changed=true
    w.burst={x:t.x,y:t.y-5,age:0,color:k==='iron'?'#bb7551':k==='clay'?'#c49270':'#ddd2bd'}
    a.damage+=tool.force*balance.impact*(1+.1*(level(d,'Strength')-1))
    if(a.damage<s.hardness)return
    w.held=false;this.stop()
    const intact=compatible(d,k)
    const bonus=noise(t.x,t.y,1,d.seed+a.cycle)<tool.precision+.05*(level(d,'Dexterity')-1)-s.fragility
    const id=intact?k:'stone'
    const n=intact?Math.max(1,Math.round(balance.yield*s.yield)+Number(bonus)):1
    if(!intact){
      w.tell('Crushed · only stone remained')
      write(d,'crushed','My pick crushed a seam. I need to refit it in the shed.')
    }
    d.mine.drops.push({x:t.x,y:t.y,id,n})
    this.wait=440
    learn(d,'mine',k,s.hardness>=5?2:1)
    a.damage=0
    a.due=d.clock.hours+s.hours*balance.recovery*(.86+.28*noise(t.y,t.x,1,d.seed+a.cycle))
  }
  tick(dt:number){
    const w=this.w,d=w.data
    if((this.sweep-=dt)<=0){
      const fresh=replenish(d,w.p)
      if(fresh)w.changed=true
      if(fresh||!this.nodes.length)this.nodes=exposures(d)
      this.sweep=1000
    }
    if(!d.mine.drops.length||(this.wait-=dt)>0)return
    this.wait=180
    for(const a of d.mine.drops){
      if(near(a,w.p)>32+level(d,'Strength')||!this.clear(a))continue
      const n=a.n
      a.n=give(d.pack,a.id,n)
      if(n!==a.n){
        w.changed=true
        w.tell('+'+(n-a.n)+' '+title(d,a.id)+(a.n?' · Pack full':''))
        this.full=false
      }else if(!this.full){this.full=true;w.tell('Pack full · find stays here')}
    }
    d.mine.drops=d.mine.drops.filter(a=>a.n)
  }
}
