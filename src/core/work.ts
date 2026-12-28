import { touchesSupport,key } from '../world/farm'
import { Mining,type Exposure } from './mining'
import { learn,title,level } from './fieldbook'
import { Garden } from './garden'
import { bag,balance,items,reach,swing,isTool,type Tool,type Cost,type Id } from '../data/reclaim'
import { give,count } from '../entities/inventory'
import type { Player } from '../entities/player'
import type { Woodland } from '../world/woodland'
import type { traversal } from '../world/traversal'
import type { Position } from '../world/spatial'
import { anchor,parts,type Part,type Home } from '../world/homestead'
import { aim,change,near,reachable,yardTargets,type Target } from '../world/harvest'
import { construction } from '../data/restoration'
import { discoverExterior } from './restoration'
import { checkRepair,repair,worksite } from '../world/restore'
import { selected,type Progress } from './progress'

type Strike={target:Target,tool:Tool,age:number,landed:boolean,part?:Part,rank?:number,inside?:()=>boolean}
type Fall={target:Target,age:number,side:number}
type Burst=Position & {age:number,color:string}
export class Work{
  mining=new Mining(this)
  garden=new Garden(this)
  strike:Strike|undefined
  falling:Fall|undefined
  burst:Burst|undefined
  hint:Target|undefined
  growth:Target[]=[]
  yard:Target[]
  held=false
  changed=false
  message=''
  delay=0
  private sweep=0
  constructor(public data:Progress,public world:Woodland,public space:ReturnType<typeof traversal>,
    public home:Home,public p:Player){
    this.yard=yardTargets(data)
    for(const k of ['trellis','stakes','bed','trench'])space.dismantled.add(k)
    space.farm.blocks=(x,y)=>{
      const col=Math.floor(x/32),row=Math.floor(y/32)
      return !!data.farm.tiles[key(col,row)]?.support&&touchesSupport({x,y},col,row)
    }
    for(const [id,state] of Object.entries(data.changes))change(world,space,id,state)
    for(const id of Object.keys(data.parts) as Part[])home.layers[id].state=data.parts[id]!
    for(const id of Object.keys(data.restoration.finishes) as Part[])home.layers[id].material=data.restoration.finishes[id]!
  }
  get tool(){const id=selected(this.data);return isTool(id)?id:undefined}
  get busy(){return !!(this.strike||this.falling||this.garden.motion)}
  target(at?:Position){
    return aim(this.world,this.space,this.p,near(this.p,anchor)<550?[...this.yard,...this.growth]:[],this.tool,at)
  }
  tell(s:string){this.message=s}
  use(t:Target|undefined,repeat=false){
    if(this.busy||!t)return
    if(this.data.changes[t.key]==='stump'&&t.hits!==balance.stumpHits)return
    if(this.data.changes[t.key]==='gone'||t.object?.removed)return
    if(!reachable(this.p,t,this.space))return this.tell('Move closer with a clear path')
    if(t.find){
      if(count(this.data.pack,t.find))return
      if(give(this.data.pack,t.find,1))return this.tell('Pack full')
      const i=this.data.pack.findIndex(s=>s?.id===t.find)
      if(i<bag.bar)this.data.slot=i
      this.yard=yardTargets(this.data)
      this.changed=true
      return this.tell('Found '+t.name.toLowerCase())
    }
    if(!t.tool){this.finish(t);return}
    if(this.tool!==t.tool)return this.tell('Equip '+items[t.tool].name.toLowerCase())
    this.face(t)
    this.strike={target:t,tool:t.tool,age:0,landed:false}
    this.held=repeat
  }
  face(at:Position){
    const dx=at.x-this.p.x,dy=at.y-this.p.y
    this.p.facing=Math.abs(dx)>Math.abs(dy)?dx<0?'west':'east':dy<0?'north':'south'
  }
  startRepair(part:Part){
    if(this.busy||this.data.scene!=='outside'||this.data.cave)return
    discoverExterior(this.data,part)
    this.changed=true
    const reason=checkRepair(this.data,this.p,part)
    if(reason)return this.tell(reason)
    const tool=construction[part][this.data.parts[part]??0]!.tool
    const target={...worksite(part),key:part,tool,hits:1,name:parts[part],yield:{}}
    this.p.facing='north'
    this.strike={target,tool,age:0,landed:false,part,rank:this.data.parts[part]??0}
    this.held=false
  }
  startInterior(target:Position,tool:Tool,apply:()=>boolean){
    if(this.busy||this.data.scene==='outside'||this.data.cave||this.tool!==tool)return false
    this.face(target);this.held=false
    this.strike={target:{...target,key:'interior',tool,hits:1,name:'Repair',yield:{}},tool,age:0,landed:false,inside:apply}
    return true
  }
  tickInterior(dt:number){
    const s=this.strike
    const active=!!(s||this.burst)
    if(this.burst&&(this.burst.age+=dt)>270)this.burst=undefined
    if(!s?.inside)return active
    s.age+=dt
    const spec=swing[s.tool]
    if(!s.landed&&s.age>=spec.duration*spec.impact){
      s.landed=true
      if(this.tool===s.tool&&s.inside()){
        this.burst={x:s.target.x,y:s.target.y-5,age:0,color:'#c3a477'}
        this.changed=true
      }
    }
    if(s.age>=spec.duration+spec.cooldown)this.strike=undefined
    return active
  }
  private scatter(t:Target,cost:Cost){
    for(const [id,n] of Object.entries(cost)){
      // Place on the accessible side of a large trunk, even at full reach.
      const d=near(t,this.p)
      let x=this.p.x,y=this.p.y
      for(let i=1;i<=Math.min(30,d);i++){
        const u=this.p.x+(t.x-this.p.x)*i/d,v=this.p.y+(t.y-this.p.y)*i/d
        if(!this.space.free(u,v))break
        x=u;y=v
      }
      this.data.drops.push({x,y,n,id:id as Id})
    }
    this.delay=300
  }
  private finish(t:Target,stump=false){
    if(stump)learn(this.data,'fell',t.object?.species,2)
    const state=stump?'stump':'gone'
    this.data.changes[t.key]=state
    change(this.world,this.space,t.key,state)
    delete this.data.hits[t.key]
    this.scatter(t,t.yield)
    this.yard=yardTargets(this.data)
    this.growth=this.growth.filter(g=>g.key!==t.key)
    this.changed=true;this.held=false
  }
  private impact(s:Strike){
    const {target:t,tool,part}=s
    s.landed=true
    if(this.data.cave)return this.mining.hit(t as Exposure)
    if(this.tool!==tool||(!part&&!reachable(this.p,t,this.space))){
      this.held=false;return
    }
    if(part){
      if(!repair(this.data,this.home,this.p,part,s.rank!))return
      learn(this.data,"build",part)
      this.tell(parts[part]+' · '+(this.data.parts[part]===3?'Complete':construction[part][this.data.parts[part]!]!.label+' next'))
      if(part==='ivy')this.scatter(t,{fiber:3})
    }else{
      const n=(this.data.hits[t.key]??0)+1
      if(n<t.hits)this.data.hits[t.key]=n
      else if(t.object?.species&&t.object.stage>=2){
        this.held=false
        this.falling={target:t,age:0,side:this.p.x<t.x?1:-1}
      }else this.finish(t)
    }
    this.burst={x:t.x,y:t.y-5,age:0,color:tool==='pick'?'#c2bcb0':tool==='sickle'?'#b8c262':'#ecb779'}
    this.changed=true
  }
  tick(dt:number){
    if(this.data.cave)this.mining.tick(dt)
    const redraw=this.garden.tick(dt)||!!(this.busy||this.burst||this.delay)
    if(this.burst&&(this.burst.age+=dt)>270)this.burst=undefined
    if(this.falling&&(this.falling.age+=dt)>=balance.fall){
      this.finish(this.falling.target,true);this.falling=undefined
    }
    const s=this.strike
    if(s){
      s.age+=dt
      const spec=swing[s.tool]
      if(!s.landed&&s.age>=spec.duration*spec.impact)this.impact(s)
      if(s.age>=spec.duration+spec.cooldown){
        this.strike=undefined
        if(this.held&&this.tool===s.tool){
          if(this.data.cave)this.mining.start(s.target as Exposure)
          else this.use(s.target,true)
        }
      }
    }
    if(!this.data.cave&&this.data.drops.length){
      this.delay=Math.max(0,this.delay-dt)
      this.sweep-=dt
      if(!this.delay&&this.sweep<=0){
        this.sweep=150
        const notes=[]
        const carry=reach.collect+level(this.data,"Strength")-1
        for(const drop of this.data.drops){
          if(drop.manual||near(drop,this.p)>carry||!reachable(this.p,{...drop,key:'drop',hits:1,name:'',tool:null,yield:{}},this.space,carry))continue
          const n=drop.n
          drop.n=give(this.data.pack,drop.id,n)
          if(n!==drop.n){notes.push('+'+(n-drop.n)+' '+title(this.data,drop.id));this.changed=true}
          else if(redraw)this.tell('Pack full · pickup stays here')
        }
        if(notes.length){this.data.drops=this.data.drops.filter(d=>d.n);this.tell(notes.join('   '))}
      }
    }
    return redraw
  }
}
