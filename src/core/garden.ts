import { learn } from './fieldbook'
import { rules,crops,planting,isKit,type Species } from '../data/agriculture'
import { items,type Id } from '../data/reclaim'
import { give } from '../entities/inventory'
import { cell,key,point,touchesSupport,plot,oldBed,inRange,root,stage,ready,watered,wilting,type Plot } from '../world/farm'
import { cottage,intersects,onWalk,openings,shed,well,type Rect } from '../world/homestead'
import { near } from '../world/harvest'
import type { Position } from '../world/spatial'
import type { Terrain } from '../world/terrain'
import type { Work } from './work'

type Act='Till'|'Plant'|'Water'|'Harvest'|'Clear'|'Install'|'Enrich'|'Lift'
export type Action=Position & {kind:Act,item:Id|undefined,reason:string,serial:number}
type Motion={act:Action,elapsed:number,applied:boolean,success:boolean,crop:Species|undefined}
export type GardenEvent={kind:Act,tile:string,species?:Species}
export function inspect(t:Plot){
  const o=t.plant
  return [o?crops[o.id].name+' · '+(o.dead?'Dead · sickle':crops[o.id].stages[stage(o)]):'Tilled',
    o&&wilting(o)?'Wilting':t.wet?'Moist':'Dry',t.fertility,t.support,t.rim?'Raised':''].filter(Boolean).join(' · ')
}
export function suggest(w:Work,at?:Position){
  const {p}=w,r=rules.lead
  if(at)return cell(at)
  return cell({x:p.x+(p.facing==='east'?r:p.facing==='west'?-r:0),y:p.y+(p.facing==='south'?r:p.facing==='north'?-r:0)})
}
export class Garden{
  motion:Motion|undefined
  target:Action|undefined
  field:Terrain|undefined
  emit:((e:GardenEvent)=>void)|undefined
  constructor(public w:Work){}
  suitable(x:number,y:number){
    const {world,space,growth,yard}=this.w,at=point(x,y),rect:Rect=[x,y,1,1]
    if(!inRange(x,y)||onWalk(x,y)||[cottage.placement,shed,well,...openings].some(b=>intersects(b,rect))
      ||x===63&&y>=62&&y<=66)return 'Keep this route clear'
    if(!oldBed(x,y)){
      for(const u of [-12,0,12])for(const v of [-12,0,12]){
        const s=this.field?.sample(at.x+u,at.y+v)
        if(s&&(s.packed>.1||s.worn>.1))return 'Leave paths clear'
        if(!space.free(at.x+u,at.y+v))return 'Ground obstructed'
      }
    }
    const same=(q:Position)=>Math.floor(q.x/32)===x&&Math.floor(q.y/32)===y
    if(growth.some(same)||yard.some(same))return 'Clear weeds and debris first'
    for(const o of world.index.near(at.x,at.y,45)){
      if(o.removed)continue
      if(o.rx&&Math.abs(at.x-o.x)<16+o.rx&&Math.abs(at.y-o.y)<16+o.ry)return 'Remove obstacle first'
      if(same(o)&&o.layer!=='detail')return 'Clear vegetation first'
    }
    return ''
  }
  plan(at?:Position):Action|undefined{
    const w=this.w,d=w.data,f=d.farm,id=d.pack[d.slot]?.id,seed=planting(id)
    const {x:col,y}=suggest(w,at),x=root(f,col,y),t=f.tiles[key(x,y)],o=t?.plant
    const result=(kind:Act,reason=''):Action=>{
      const pos=point(x,y)
      if(near(w.p,pos)>rules.range)reason='Move closer'
      else for(let i=1;i<9;i++)if(!w.space.free(w.p.x+(pos.x-w.p.x)*i/9,w.p.y+(pos.y-w.p.y)*i/9)){
        reason='Reach from the open side';break
      }
      return {kind,x,y,item:id,reason,serial:o?.serial??0}
    }
    if(o?.dead)return result('Clear',id==='sickle'?'':'Equip sickle')
    if(o&&ready(o)&&id!=='can')return result('Harvest')
    if(id==='can')return result('Water',!t?'Till the soil first':f.water<rules.charge?'Refill at the well':t.wet>rules.moisture-rules.refresh?'Already wet':'')
    if(id==='hoe')return result('Till',t?'Already tilled':this.suitable(x,y))
    if(seed){
      const c=crops[seed],east=f.tiles[key(x+1,y)]
      return result('Plant',!t?'Till the soil first':o?'Already planted':c.support!==t.support?
        c.support?'Needs '+c.support:'Lift support with hammer':
        c.span>1&&(!east||east.plant||east.support)?'Needs clear tilled soil to the right':'')
    }
    if(id&&isKit(id)){
      if(id==='compost')return result('Enrich',!t?'Till the soil first':t.compost?'Already fertilized':'')
      return result('Install',!t?'Till the soil first':o?'Already planted':id==='rim'?t.rim?'Already edged':'':
        t.support?'Already supported':touchesSupport(w.p,x,y)?'Step aside':'')
    }
    if(t&&id==='hammer'&&(t.support||t.rim))return result('Lift',o?'Harvest first':'')
  }
  start(act:Action){
    if(this.w.busy)return
    if(act.reason){this.w.tell(act.reason);return}
    this.w.face(point(act.x,act.y));this.w.held=false
    this.motion={act,elapsed:0,applied:false,success:false,crop:this.w.data.farm.tiles[key(act.x,act.y)]?.plant?.id}
  }
  tick(ms:number){
    const m=this.motion
    if(!m)return false
    m.elapsed+=ms
    if(!m.applied&&m.elapsed>=rules.action*rules.impact){
      m.applied=true
      const msg=this.apply(m.act)
      if(msg)this.w.tell(msg)
    }
    if(m.elapsed>=rules.action)this.motion=undefined
    return true
  }
  apply(act:Action){
    const {x,y,item,kind}=act,w=this.w,d=w.data,f=d.farm,k=key(x,y)
    const fresh=this.plan(point(x,y))
    if(d.scene!=='outside'||act.reason||!fresh||fresh.reason||fresh.kind!==kind||fresh.item!==item||
      fresh.x!==x||fresh.serial!==act.serial)return fresh?.reason||'Target changed'
    const t=f.tiles[k],o=t?.plant,seed=planting(item)
    const pack=structuredClone(d.pack)
    const consume=()=>{
      const s=pack[d.slot]!
      if(--s.n===0)pack[d.slot]=null
    }
    let message=''
    if(kind==='Till'){
      f.tiles[k]=plot(f.time,oldBed(x,y)?'normal':(x*31+y*17)%7===0?'poor':(x*17+y)%9===0?'rich':'normal')
    }else if(t){
      if(kind==='Plant'&&seed){
        consume()
        t.plant={id:seed,serial:f.next++,progress:0,repeat:false,dry:0,dead:false}
        message='Planted · '+crops[seed].name
      }else if(kind==='Water'){
        if(!watered(f,t,x,y))return 'Cannot water'
      }else if(kind==='Enrich'){
        consume();t.fertility='fertilized';t.compost=true
      }else if(kind==='Install'){
        consume()
        if(item==='rim')t.rim=true
        else if(item==='stake'||item==='trellis')t.support=item
      }else if(kind==='Lift'){
        if(give(pack,t.support??'rim',1))return 'Pack full'
        if(t.support)t.support=null
        else t.rim=false
      }else if(kind==='Clear')t.plant=null
      else if(kind==='Harvest'&&o){
        const c=crops[o.id]
        if(give(pack,c.produce,c.yieldCount))return 'Pack full · crop stays here'
        if(c.regrow){o.repeat=true;o.progress=0}
        else t.plant=null
        f.harvests++
        message='+'+c.yieldCount+' '+items[c.produce].name
      }else return 'Target changed'
    }
    d.pack=pack;w.changed=true
    if(this.motion?.act===act)this.motion.success=true
    const species=o?.id??seed
    if(kind==="Plant"||kind==="Harvest")learn(d,kind==="Plant"?"plant":"harvest",species)
    this.emit?.({kind,tile:k,...species?{species}:{}})
    return message
  }
}
