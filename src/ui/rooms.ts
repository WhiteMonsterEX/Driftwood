import { discoverSurface,interiorSteps,billText } from '../core/restoration'
import { learn,title as itemTitle,examine } from '../core/fieldbook'
import { fit } from '../core/mining'
import { minerals,refit,strata } from '../data/minerals'
import { bank,cross,landing,tuning } from '../world/cavern'
import { sleep } from '../world/clock'
import { nature } from '../data/living'
import { crops,rules } from '../data/agriculture'
import { choices,supplies } from '../world/farm'
import './rooms.css'
import { roomsAtlas as frames,atlasSize } from '../../assets/interior/joinery'
import atlas from '../../assets/interior/joinery.png?no-inline'
import { furniture,reachInside,rooms,waste,well,type Piece,type Room,type Litter,type Surface } from '../data/interior'
import { items,states,type Id,type Cost } from '../data/reclaim'
import { area,contains,entrance,gap,getPiece,indoors,layout,pixels } from '../world/interior'
import { available,clean,condition,cost,craft,finish,keyOf,mend,options,packPiece,place,price,proposal,restorePiece,storage,transfer } from '../core/house'
import { count } from '../entities/inventory'
import { player } from '../entities/player'
import { near } from '../world/harvest'
import { offset,type Arrangement } from '../rendering/room'
import type { Work } from '../core/work'
import type { Position } from '../world/spatial'
import type { controls } from '../input/player'

export function token(key:string){
  const [x,y,w,h]=frames[key]!
  const size=Math.max(w,h)
  const [aw,ah]=atlasSize
  const crop='inset('+(size-h)*50/size+'% '+(size-w)*50/size+'%)'
  return '<i style="clip-path:'+crop+';background-image:url('+atlas+');background-size:'+aw*100/size+'% '+ah*100/size+'%;background-position:'+
    (x-(size-w)/2)*100/(aw-size)+'% '+(y-(size-h)/2)*100/(ah-size)+'%;background-repeat:no-repeat"></i>'
}
const el=(key:string)=>document.getElementById(key)!
const button=(label:string,id:string,disabled=false)=>'<button data-room="'+id+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
const actions=(...buttons:string[])=>'<div class="actions house">'+buttons.join('')+'</div>'
type UI={open:(title:string)=>void,close:()=>void,note:(text:string)=>void,save:()=>void,belt:()=>void,
  dirty:()=>void,icon:(id:Id)=>string,modal:HTMLDialogElement}
export function mountRooms(w:Work,ui:UI,input:ReturnType<typeof controls>,signal:AbortSignal){
  const {p,data:d}=w
  const {close,open,note,dirty,modal}=ui
  const a:Arrangement={list:[],error:'',pose:''}
  let room:Room=d.scene==='outside'?'cottage':d.scene
  let selectedSurface:Surface|undefined
  let space=indoors(room,[]),locking=false
  function refresh(){
    a.list=layout(d,room)
    space=indoors(room,a.list)
    dirty()
  }
  refresh()
  function commit(){
    refresh();ui.belt();ui.save()
  }
  const root=el('app'),content=el('content')
  el('context').insertAdjacentHTML('beforeend','<button id="roomRepair" hidden></button><button id="house" hidden></button><button id="door" hidden></button>')
  root.insertAdjacentHTML('beforeend','<div id="placing" hidden></div><div id="shade"></div>')
  const door=el('door'),house=el('house'),bar=el('placing'),repairButton=el('roomRepair') as HTMLButtonElement
  const outside=()=>d.scene==='outside'
  const byWell=()=>outside()&&near(p,well)<well.range
  const canExit=()=>!outside()&&contains(rooms[room].exit,p)
  const pause=()=>locking||!!a.preview
  function update(){
    if(d.cave){door.hidden=house.hidden=repairButton.hidden=true;return}
    const entry=outside()?entrance(p):undefined
    const label=entry?'Enter '+rooms[entry].title:byWell()?'Well':canExit()?'Go outside':''
    door.hidden=!label||!!a.pose
    if(door.textContent!==label)door.textContent=label
    house.hidden=outside()
    const step=selectedSurface?interiorSteps(selectedSurface)[condition(d,room,selectedSurface)]:undefined
    repairButton.hidden=outside()||room!=='cottage'||!selectedSurface||!step||gap(p,pixels(selectedSurface.area))>reachInside
    if(!repairButton.hidden&&step){
      const title=step.label+' · '+billText(step.cost)
      if(repairButton.textContent!==title)repairButton.textContent=title
      repairButton.disabled=w.tool!==step.tool||w.busy
    }
    const action=a.pose?'Stand up':rooms[room].title
    if(house.textContent!==action)house.textContent=action
  }
  let timer=0
  signal.addEventListener('abort',()=>clearTimeout(timer),{once:true})
  function fade(move:()=>void){
    input.reset();locking=true;w.held=false
    const shade=el('shade'),ms=tuning.fade
    shade.style.transitionDuration=ms+'ms'
    shade.classList.add('dark')
    timer=window.setTimeout(()=>{
      move()
      w.hint=undefined;w.burst=undefined
      commit()
      shade.classList.remove('dark')
      timer=window.setTimeout(()=>{locking=false;input.reset()},ms+150)
    },ms+15)
  }
  function walk(dy:number){
    if(!dy||pause()||modal.open||w.busy||a.pose)return
    if(outside()&&cross(p,!!d.cave,dy)){
      const leaving=!!d.cave
      if(leaving&&!w.space.free(bank.x,bank.y))return note('Doorway obstructed')
      fade(()=>{
        if(leaving)delete d.cave
        else {learn(d,'descend');d.position={...bank};d.cave={...landing}}
        Object.assign(p,player(leaving?bank:landing),{facing:leaving?'south':'north'})
      })
    }else if(!d.cave){
      const entry=outside()?entrance(p):undefined
      if(entry&&dy<0&&p.y<=rooms[entry].entry[1]+9&&Math.abs(p.x-rooms[entry].door.x)<16||
        canExit()&&dy>0&&p.y>=rooms[room].h*32-15)transition()
    }
  }
  function transition(){
    if(w.busy||pause()||modal.open||a.pose)return
    if(byWell()){
      open('Stone well')
      content.innerHTML='<p>The water is clear and cool. The bucket draws from a steady spring.</p>'+actions(button('Draw water','draw'))
      if(count(d.pack,'can'))content.innerHTML=actions(button('Refill watering can','draw'))
      elAction('draw',()=>{
        if(count(d.pack,'can')){
          d.farm.water=d.farm.capacity;commit();close();note('Full · '+d.farm.water+' uses')
        }else{close();note('You draw a bucket and lower it back.')}
      })
      return
    }
    const enter=outside()?entrance(p):undefined
    if(!enter&&!canExit())return
    const target=enter?rooms[enter].arrival:rooms[room].door
    if(!enter&&!w.space.free(target.x,target.y))return note('Doorway obstructed')
    fade(()=>{
      selectedSurface=undefined
      if(enter)room=enter
      d.scene=enter??'outside'
      Object.assign(p,player(target),{facing:enter?'north':'south'})
    })
  }
  function elAction(id:string,run:()=>void){
    const b=content.querySelector<HTMLButtonElement>('[data-room="'+id+'"]')
    if(b)b.onclick=run
  }
  function bill(c:Cost){
    return Object.entries(c).map(([k,n])=>{
      const id=k as Id,held=count(d.pack,id)
      return '<span class="'+(held<n?'short':'')+'">'+ui.icon(id)+itemTitle(d,id)+' '+held+'/'+n+'</span>'
    }).join(' ')
  }
  function repairRow(rank:number,c:Cost){
    return '<p>'+states[rank]+(rank===3?'':' → '+states[rank+1])+'</p>'+
      (rank===3?'':'<div id="cost">'+bill(c)+'</div>'+actions(button(w.tool==='hammer'?'Repair':'Equip hammer first','fix',w.tool!=='hammer')))
  }
  const back=()=>button('Room','list')
  function detail(title:string,body:string){
    open(title)
    content.innerHTML=body+actions(back())+'<p id="issue" role="status"></p>'
    elAction('list',()=>browse())
    modal.scrollTop=0
  }
  function fail(text:string){el('issue').textContent=text}
  function fixSurface(s:Surface){
    if(gap(p,pixels(s.area))>reachInside){note('Walk closer to '+s.title.toLowerCase());return false}
    discoverSurface(d,room,s)
    const rank=condition(d,room,s),step=interiorSteps(s)[rank]
    if(!step){note(s.title+' · Complete');return false}
    if(!mend(d,room,s)){commit();note(step.label+' · '+billText(step.cost)+' · '+step.tool+' needed');return false}
    learn(d,'build',s.key)
    if(s.shared)w.home.layers[s.shared].state=d.parts[s.shared]!
    commit();note(s.title+' · '+(rank===2?'Complete':interiorSteps(s)[rank+1]!.label+' next'))
    return true
  }
  function swingSurface(s:Surface){
    if(gap(p,pixels(s.area))>reachInside)return note('Walk closer to '+s.title.toLowerCase())
    selectedSurface=s
    discoverSurface(d,room,s);ui.save()
    const rank=condition(d,room,s),step=interiorSteps(s)[rank],current=room
    if(!step||w.tool!==step.tool)return note(step?step.label+' · '+billText(step.cost)+' · '+step.tool:'Complete')
    const [x,y,b,c]=pixels(s.area)
    const hit={x:Math.max(x,Math.min(x+b,p.x)),y:Math.max(y,Math.min(y+c,p.y-12))}
    w.startInterior(hit,step.tool,()=>room===current&&condition(d,room,s)===rank&&fixSurface(s))
    dirty()
  }
  function surface(s:Surface){
    const rank=condition(d,room,s)
    if(room==='cottage'&&gap(p,pixels(s.area))<=reachInside){discoverSurface(d,room,s);ui.save()}
    if(room==='cottage'&&rank<3){swingSurface(s);return}
    detail(s.title,(s.shared?'<p>Shared with the cottage exterior</p>':'')+repairRow(rank,cost(s,rank,room))+(room==='cottage'&&rank<3?'<p>'+interiorSteps(s)[rank]!.label+'</p>':'')+
      (rank===3&&options(s).length?'<p>Choose finish</p>'+actions(...options(s).map(name=>button(name,'finish-'+name))):''))
    elAction('fix',()=>{
      if(room==='shed'){
        if(!mend(d,room,s))return fail('More materials needed')
        learn(d,'build',s.key);commit();surface(s);return
      }
      if(!fixSurface(s))return fail('Check reach, tool, materials and structural dependencies')
      surface(s)
    })
    for(const name of options(s))elAction('finish-'+name,()=>{
      if((room==='shed'||gap(p,pixels(s.area))<=reachInside)&&finish(d,room,s,name)){commit();close();note(s.title+' · '+name)}
    })
  }
  function clear(o:Litter,direct=false){
    const spec=waste[o.id],blocked=spec.tool&&w.tool!==spec.tool
    const nearby=gap(p,[o.x*32,o.y*32,32,32])<=reachInside
    if(room==='cottage'&&direct&&nearby&&!blocked){
      if(clean(d,room,o)){commit();note('Cleared · '+spec.name)}
      else note('Make room in your pack')
      return
    }
    detail(spec.name,'<p>Recover '+Object.entries(spec.loot).map(([k,n])=>n+' '+items[k as Id].name).join(', ')+'</p>'+
      actions(button(blocked?'Equip '+items[spec.tool!].name:'Clear','clear',!!blocked)))
    elAction('clear',()=>{
      if(!clean(d,room,o))return fail('Make room in your pack')
      commit();close();note('Cleared · '+spec.name)
    })
  }
  function store(q:Piece,from=-1,split=false){
    const slots=storage(d,q.uid)
    const group=(start:number,list:typeof slots)=>'<div class="bins">'+list.map((s,i)=>
      '<button class="slot" data-cell="'+(start+i)+'" aria-label="'+(s?itemTitle(d,s.id)+' '+s.n:'Empty')+
      '" aria-pressed="'+(start+i===from)+'">'+(s?ui.icon(s.id)+'<b>'+s.n+'</b>':'')+'</button>').join('')+'</div>'
    detail(items[q.id].name,'<p>Storage · '+slots.filter(Boolean).length+' / '+slots.length+'</p>'+group(d.pack.length,slots)+
      '<p>Pack · '+d.pack.filter(Boolean).length+' / '+d.pack.length+'</p>'+group(0,d.pack)+
      '<p>Select a stack and a destination. Tools and furniture stay in your pack.</p>'+
      actions(button(split?'Moving half':'Split half','half',from<0)))
    content.querySelectorAll<HTMLButtonElement>('[data-cell]').forEach(b=>b.onclick=()=>{
      const to=Number(b.dataset.cell)
      if(from===-1)return store(q,[...d.pack,...slots][to]?to:-1)
      const ok=transfer(d,q.uid,from,to,split)
      if(ok)commit()
      store(q)
      if(!ok&&from!==to)fail('Cannot transfer there')
    })
    elAction('half',()=>store(q,from,!split))
  }
  function craftMenu(){
    const recipes=available(d)
    const y=content.querySelector('.recipes')?modal.scrollTop:0
    detail('Joiner’s bench','<div class="recipes">'+recipes.map(s=>button(ui.icon(s.output)+items[s.output].name+
      ' × '+s.n+'<small>'+bill(s.cost)+'</small>',s.id)).join('')+'</div>')
    modal.scrollTop=y
    for(const s of recipes)elAction(s.id,()=>{
      if(!craft(d,s.id)){
        const b=content.querySelector('[data-room="'+s.id+'"]')!
        b.querySelector('small')!.textContent='Check materials and pack space'
        return
      }
      commit();craftMenu()
      content.querySelector('[data-room="'+s.id+'"]')!.append(' ✓')
    })
  }
  function stand(){a.pose='';dirty()}
  function piece(q:Piece,direct=false){
    const spec=furniture[q.id],ready=q.rank===3
    const nearby=gap(p,pixels(area(q)))<=reachInside
    if(room==='cottage'&&direct&&!ready&&nearby&&w.tool==='hammer'){
      const rank=q.rank
      w.startInterior({x:q.x*32+spec.anchor[0],y:q.y*32+spec.anchor[1]},'hammer',()=>{
        const now=getPiece(d,q.uid)
        if(now?.rank!==rank||gap(p,pixels(area(q)))>reachInside||!restorePiece(d,q.uid)){note('Check materials and reach');return false}
        learn(d,'build',q.id);commit();note(items[q.id].name+' · '+(rank===2?'Restored':'Improved'));return true
      })
      dirty();return
    }
    const utilities=[
      spec.capacity?button('Storage','store'):'',
      spec.light&&ready?button(q.on?'Extinguish':'Light','switch'):'',
      (spec.seat||spec.rest)&&ready?button(spec.rest?'Rest & save':'Sit','sit'):'',
      spec.rest&&ready?button('Sleep '+nature.clock.sleep+' hours','sleep'):'',
      q.id==='workbench'&&ready?button('Craft','craft'):'',
    ].join('')
    detail(items[q.id].name,(utilities?(nearby?actions(utilities):'<p>Walk closer to use this furnishing.</p>'):'')+
      repairRow(q.rank,price(q))+(q.id==='workbench'?'':actions(button('Move','move'),button('Pack','pack'))))
    elAction('fix',()=>{
      if(!restorePiece(d,q.uid))return fail('More materials needed')
      learn(d,'build',q.id)
      commit();piece(getPiece(d,q.uid)!)
    })
    elAction('switch',()=>{d.inside.edits[q.uid]={...q,on:!q.on};commit();close()})
    elAction('sleep',()=>{
      if(!modal.open||!nearby||!ready||!spec.rest)return
      sleep(d);commit();close();note('Awake · '+nature.clock.sleep+' hours later')
    })
    elAction('sit',()=>{a.pose=q.uid;commit();close()})
    elAction('craft',craftMenu)
    elAction('store',()=>store(q))
    elAction('move',()=>begin(q.uid))
    elAction('pack',()=>{
      if(!packPiece(d,q.uid))return fail('Free a pack slot or remove decorations first')
      commit();close();note('Packed · '+spec.name)
    })
  }
  function seedBox(){
    const f=d.farm,stock=choices(f),wait=Math.max(0,Math.ceil((f.refill-f.time)*24/(rules.day*nature.clock.farmDays)))
    detail('Shed seed box',!f.found?'<p>Radish, lettuce, carrot and seed potatoes. Allow four pack slots.</p>'+
      actions(button('Collect starter supplies','starter')):'<p>'+(wait?'Next packet in '+wait+' world hours':'Choose a reserve packet')+'</p>'+
      actions(...stock.map(id=>button(ui.icon(crops[id].seed)+crops[id].name,id,!!wait))))
    for(const id of stock)elAction(id,()=>collect(id))
    elAction('starter',()=>collect())
    function collect(id?:typeof stock[number]){
      if(!supplies(d,id))return fail('Free space in your pack')
      commit();close();note('Planting stock collected')
    }
  }
  function samples(){
    const found=minerals.filter(k=>d.book.knowledge[k]&&count(d.pack,k))
    detail('At the shed window','<p>Daylight catches the edges. Bring an intact sample here to identify it and work out its use.</p>'+
      actions(...found.map(k=>button(ui.icon(k)+['','Examine ','Test uses · ','Understood · '][d.book.knowledge[k]]+itemTitle(d,k),'study-'+k,d.book.knowledge[k]===3)))+
      '<h3>Dress the pick &amp; fit a new haft</h3><p>More force and finer control for intact recovery. Keep your existing pickaxe.</p>'+
      (d.mine.fitted?'<p>Fitted pickaxe ready</p>':'<div id="cost">'+bill(refit)+'</div>'+actions(button(count(d.pack,'pick')?'Refit pickaxe':'Bring your pickaxe','refit',!count(d.pack,'pick')))))
    elAction('refit',()=>{
      if(!fit(d))return fail('Check the materials in your pack')
      commit();samples()
    })
    for(const k of found)elAction('study-'+k,()=>{
      if(!examine(d,k))return
      commit();samples();fail(itemTitle(d,k)+' · '+(d.book.knowledge[k]===3?strata[k].use+' Craft at the repaired bench.':strata[k].feature))
    })
  }
  function browse(at?:Position){
    if(pause())return
    if(a.pose)return stand()
    const plan=rooms[room],aim=at??p
    const entries:{label:string,key:string,dist:number,run:()=>void}[]=[]
    for(const q of a.list){
      const dist=Math.min(gap(aim,offset(q,a.list)),gap(aim,pixels(area(q))))
      entries.push({key:q.uid,label:ui.icon(q.id)+items[q.id].name,dist,run:()=>piece(q,!!at)})
    }
    for(const o of plan.debris)if(!d.inside.cleared.includes(keyOf(room,o)))
      entries.push({key:'clear-'+o.key,label:'Clear · '+waste[o.id].name,dist:gap(aim,[o.x*32,o.y*32,32,32]),run:()=>clear(o,!!at)})
    for(const s of plan.surfaces)entries.push({key:'surface-'+s.key,label:s.title+' · '+states[condition(d,room,s)],
      dist:gap(aim,pixels(s.area)),run:()=>surface(s)})
    entries.sort((a,b)=>a.dist-b.dist)
    if(at&&entries[0]?.dist===0)return entries[0].run()
    open(plan.title)
    const browsable=room==='cottage'&&!at?entries.filter(o=>!o.key.startsWith('surface-')):entries
    const nearby=browsable.slice(0,4)
    const remaining=browsable.slice(4)
    const group=(title:string,group:typeof entries)=>group.length?'<h3>'+title+'</h3><div class="houseList">'+
      group.map(o=>button(o.label,o.key)).join('')+'</div>':''
    content.innerHTML=(room==='shed'?actions(button('Seed box','supply'),button('Study & refit','samples')):'')+group('Nearby',nearby)+group('Clear away',remaining.filter(o=>o.key.startsWith('clear-')))+
      (room==='cottage'?'':group('Structure & finishes',remaining.filter(o=>o.key.startsWith('surface-'))))+
      group('Furnishings',remaining.filter(o=>o.key.startsWith(room+'-')||o.key.startsWith('made-')))
    modal.scrollTop=0
    elAction('supply',seedBox)
    elAction('samples',samples)
    for(const e of entries)elAction(e.key,e.run)
  }
  function begin(uid:string){
    const q=getPiece(d,uid)
    if(!q||outside())return
    close()
    a.preview={...q,room,...q.room==='pack'?{x:Math.floor(p.x/32),y:Math.floor(p.y/32)}:{}}
    root.classList.add('arrange')
    bar.hidden=false
    bar.innerHTML='<span></span>'+actions(...['←','↑','↓','→'].map((v,i)=>button(v,'n'+i)),
      ...(furniture[q.id].frames.length?[button('Turn','turn')]:[]),button('Place','place'),button('Cancel','cancel'))
    bar.querySelectorAll<HTMLButtonElement>('button').forEach(b=>b.onclick=()=>adjust(b.dataset.room!))
    adjust('')
  }
  function end(){
    delete a.preview;bar.hidden=true;root.classList.remove('arrange');input.reset();dirty()
  }
  function adjust(key:string){
    const q=a.preview
    if(!q)return
    if(key==='cancel')return end()
    if(key==='place'){
      if(place(d,q,p)){end();commit();note('Placed · '+items[q.id].name)}
      return
    }
    if(key==='turn')q.turn=1-q.turn
    q.x=Math.max(0,Math.min(rooms[room].w-1,q.x+Number(key==='n3')-Number(key==='n0')))
    q.y=Math.max(1,Math.min(rooms[room].h-1,q.y+Number(key==='n2')-Number(key==='n1')))
    a.error=proposal(d,room,q,p)
    bar.querySelector('span')!.textContent=a.error||items[q.id].name+' · '+(q.x+1)+', '+(q.y+1)
    bar.querySelector<HTMLButtonElement>('[data-room="place"]')!.disabled=!!a.error
    dirty()
  }
  function point(at:Position){
    if(locking)return true
    if(a.preview){a.preview.x=Math.floor(at.x/32);a.preview.y=Math.floor(at.y/32);adjust('');return true}
    if(!outside()){
      if(canExit()&&at.y>=rooms[room].h*32-12&&Math.abs(at.x-rooms[room].w*16)<32&&!a.pose)transition()
      else browse(at)
      return true
    }
    if(byWell()&&near(at,well)<43){transition();return true}
    return false
  }
  repairButton.onclick=()=>{if(selectedSurface)swingSurface(selectedSurface)}
  door.onclick=transition;house.onclick=()=>browse()
  window.addEventListener('keydown',e=>{
    if(d.cave||modal.open||!el('panel').hidden||e.metaKey||e.ctrlKey||e.altKey)return
    if(a.preview){
      const key=({ArrowLeft:'n0',ArrowUp:'n1',ArrowDown:'n2',ArrowRight:'n3',KeyR:'turn',Enter:'place',Escape:'cancel'} as Record<string,string>)[e.code]
      if(key&&(key!=='turn'||a.preview.id==='chair'))adjust(key)
    }else if(!locking){
      if(!['KeyE','KeyR'].includes(e.code)||outside()&&(e.code==='KeyR'||!entrance(p)&&!byWell()))return
      if(!e.repeat){
        if(e.code==='KeyE'&&(outside()||canExit())&&!a.pose)transition()
        else if(e.code==='KeyE'&&!outside()&&room==='cottage'&&!a.pose&&w.tool==='hammer'){
          const s=selectedSurface&&condition(d,room,selectedSurface)<3&&gap(p,pixels(selectedSurface.area))<=reachInside?selectedSurface:rooms[room].surfaces.filter(s=>condition(d,room,s)<3&&gap(p,pixels(s.area))<=reachInside)
            .sort((a,b)=>gap(p,pixels(a.area))-gap(p,pixels(b.area)))[0]
          if(s)swingSurface(s);else browse()
        }else browse()
      }
    }
    e.preventDefault();e.stopImmediatePropagation()
  },{capture:true,signal})
  return {walk,update,point,begin,pause,a,stand,get space(){return space}}
}
