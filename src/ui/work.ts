import { progression } from '../data/progression'
import { fieldbook } from './fieldbook'
import { title as itemName } from '../core/fieldbook'
import { compatible,type Exposure } from '../core/mining'
import { isMineral,strata } from '../data/minerals'
import hit from '../../assets/audio/strike.wav?no-inline'
import { key,root } from '../world/farm'
import { inspect as inspectPlot,suggest } from '../core/garden'
import { mountRooms } from './rooms'
import './work.css'
import icons from '../../assets/items/inventory.png?no-inline'
import { iconFrames,iconSize } from '../../assets/items/inventory'
import { bag,items,isTool,reach,type Id } from '../data/reclaim'
import { move } from '../entities/inventory'
import { finishes,parts,type Part } from '../world/homestead'
import { section,atHouse,checkRepair,worksite } from '../world/restore'
import { anchor } from '../world/homestead'
import { construction,dependency } from '../data/restoration'
import { billText,customize,discoverExterior } from '../core/restoration'
import type { Work } from '../core/work'
import type { journal } from '../core/progress'
import type { controls } from '../input/player'
import { near,reachable } from '../world/harvest'

const el=(id:string)=>document.getElementById(id)!
const icon=(id:Id)=>{
  const [x,y]=iconFrames[id]!, [w,h]=iconSize
  return '<i aria-hidden="true" style="background-image:url('+icons+');background-size:'+w/32*100+'% '+h/32*100+'%;background-position:'+x/(w-32)*100+'% '+y/(h-32)*100+'%"></i>'
}
const packArt='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M9 5V3h6v2M4 11q0-6 6-6h4q6 0 6 6v9H4zM4 11h16M8 20v-5h8v5M9 10v3m6-3v3"/></svg>'
export function mountWork(w:Work,book:ReturnType<typeof journal>,canvas:HTMLCanvasElement,_atlas:HTMLImageElement,
  input:ReturnType<typeof controls>,signal:AbortSignal,dirty:()=>void,zoom:()=>number){
  const d=w.data,options={signal}
  el('app').insertAdjacentHTML('beforeend',`
    <div id="belt"><div id="hotbar"></div><button id="bag" title="Pack (I)" aria-label="Open pack">${packArt}</button></div>
    <div id="context"><button hidden id="inspect">Cottage</button><button hidden id="repair"></button><button hidden id="use"></button></div>
    <div id="soilHint" hidden></div><div id="notice" role="status" hidden></div><div id="warning" hidden></div>
    <dialog id="sheet"><div id="head"><h2></h2><button id="close" aria-label="Close">×</button></div><div id="content"></div></dialog>`)
  el('panel').insertAdjacentHTML('beforeend',`<p>1–8 select · I pack · E use · R inspect. Tap an object. Hold E or the action button to keep swinging. Look for loose seams under the northwest ridge. Study finds and refit your pick in the shed. Find seeds in the shed menu. Tap a tile or face it and press E. Harvest by hand. Refill at the well.</p>
    <button id="notes">Field journal · J</button><button id="restore">Recover previous save</button><button id="reset">Reset walk</button>`)
  if(new URLSearchParams(location.search).has('progression')){
    const box=document.createElement('details')
    box.innerHTML='<summary>Attribute tuning</summary><label>Experience rate <input aria-label="Experience rate" type="range" min="0.5" max="3" step="0.1" value="1"><output>1×</output></label><button type="button">Reset progression rate</button>'
    const slider=box.querySelector('input')!,out=box.querySelector('output')!
    slider.value=String(progression.rate)
    out.value=slider.value+'×'
    slider.oninput=()=>{progression.rate=slider.valueAsNumber;out.value=slider.value+'×'}
    box.querySelector('button')!.onclick=()=>{progression.rate=1;slider.value='1';out.value='1×'}
    el('panel').append(box)
  }
  const modal=el('sheet') as HTMLDialogElement,content=el('content')
  let cursor=-1,half=false,timeout=0,pressed=false
  let project:Part='steps'
  function warn(text:string){
    el('warning').textContent=text;el('warning').hidden=!text
  }
  warn(book.warning)
  function save(){
    const at={x:w.p.x,y:w.p.y}
    if(d.cave)d.cave=at
    else d.position=at
    const msg=book.save()
    warn(msg)
  }
  function note(text:string){
    el('notice').textContent=text;el('notice').hidden=false
    clearTimeout(timeout)
    timeout=window.setTimeout(()=>{el('notice').hidden=true},1850)
  }
  const description=(id:Id)=>isMineral(id)&&id!=='stone'&&d.book.knowledge[id]===3?strata[id].use:
    id==='pick'?'Hold to mine loose deposits. Study & refit in the shed.':items[id].description
  function slots(n:number,pack=false){
    return d.pack.slice(0,n).map((s,i)=>{
      const title=s?itemName(d,s.id)+' · '+description(s.id):'Empty'
      return `<button class="slot" ${pack&&s?'draggable="true"':''} data-slot="${i}" aria-pressed="${(pack?cursor:d.slot)===i}" title="${title}" aria-label="${i+1} ${title}">
        ${i<bag.bar?'<small>'+(i+1)+'</small>':''}${s?icon(s.id)+(s.id==='can'?'<b>'+d.farm.water+'</b>':isTool(s.id)?'':'<b>'+s.n+'</b>'):''}</button>`
    }).join('')
  }
  function belt(){el('hotbar').innerHTML=slots(bag.bar)}
  function select(i:number){
    if(w.strike&&!w.strike.landed)return
    w.held=false
    d.slot=i;belt();save();dirty()
    const s=d.pack[i]
    if(s)note(itemName(d,s.id)+(s.id==='can'?' · '+d.farm.water+'/'+d.farm.capacity:''))
  }
  function close(){modal.close();input.reset();dirty()}
  function open(title:string){
    modal.classList.remove('folio','pack-panel','craft-panel','storage-panel')
    input.reset();w.held=false
    modal.querySelector('h2')!.textContent=title
    if(!modal.open)modal.showModal()
  }
  function pack(){
    if(w.busy)return
    open('Field pack')
    modal.classList.add('pack-panel')
    const stack=d.pack[cursor]
    content.innerHTML=`<div class="pack-heading"><span>Quick access</span><span>${d.pack.filter(Boolean).length} / ${bag.slots} slots</span></div><div id="inventory">${slots(bag.slots,true)}</div>
      <div id="info">${stack?icon(stack.id)+'<div><strong>'+itemName(d,stack.id)+' · '+stack.n+'</strong><br>'+description(stack.id)+'</div>':'Select a stack, then its destination. The top row is your hotbar.'}</div>
      <div class="actions">${stack&&stack.n>1?'<button id="split" aria-pressed="'+half+'">'+(half?'Moving half':'Split half')+'</button>':''}
      ${stack&&cursor<bag.bar?'<button id="choose">Select</button>':''}
      ${stack?.uid&&d.scene!=='outside'?'<button id="place">Place</button>':stack&&!d.cave&&d.scene==='outside'&&!stack.uid&&stack.id!=='lumber'&&!isTool(stack.id)?'<button id="put">Set down</button>':''}</div>`
    if(stack){
      if(el('split'))el('split').onclick=()=>{half=!half;pack()}
      if(el('choose'))el('choose').onclick=()=>{select(cursor);close()}
      if(stack.uid&&el('place'))el('place').onclick=()=>house.begin(stack.uid!)
      if(el('put'))el('put').onclick=()=>{
        // A deliberate drop waits for explicit retrieval.
        d.drops.push({...stack,x:w.p.x,y:w.p.y,manual:true})
        d.pack[cursor]=null;cursor=-1;half=false;belt();save();pack()
      }
    }
  }
  function inspect(id:Part=project){
    if(w.busy||near(w.p,anchor)>210)return
    project=id
    discoverExterior(d,id);save()
    const rank=d.parts[id]??0,step=construction[id][rank]
    const needs=dependency(id,rank)
    if(step){
      note(parts[id]+' · '+step.label+' · '+billText(step.cost)+(needs?' · Requires '+parts[needs.part]:''))
      dirty()
      return
    }
    const options=finishes[id]
    if(!options||checkDistance(id))return note(parts[id]+' · Complete')
    open(parts[id]+' · Finish')
    content.innerHTML='<p>Choose a finish for the completed component.</p><div class="actions">'+options.map((label,i)=>'<button data-finish="'+i+'">'+label+'</button>').join('')+'</div>'
    content.querySelectorAll<HTMLButtonElement>('[data-finish]').forEach(b=>b.onclick=()=>{
      if(!checkDistance(id)&&customize(d,w.home,id,Number(b.dataset.finish))){save();close();dirty()}
    })
  }
  function checkDistance(id:Part){
    return !atHouse(w.p)||near(w.p,worksite(id))>reach.work
  }
  function actProject(id:Part){
    if(near(w.p,anchor)>210)return note('Move closer to the cottage')
    project=id
    if(!d.restoration.found.includes('exterior/'+id)||d.parts[id]===3){inspect(id);return}
    w.startRepair(id);dirty()
  }
  const readBook=fieldbook(d,modal,open,signal)
  el('notes').onclick=()=>{
    el('menu').click()
    if(!w.busy&&!house.pause())readBook()
  }
  function toggleBag(){if(house.a.pose)house.stand();if(modal.open)return close();cursor=-1;half=false;pack()}
  el('bag').onclick=toggleBag
  el('close').onclick=close
  modal.oncancel=()=>{input.reset();dirty()}
  el('inspect').onclick=()=>inspect()
  el('repair').onclick=()=>actProject(project)
  el('app').addEventListener('click',e=>{
    const slot=(e.target as HTMLElement).closest<HTMLButtonElement>('[data-slot]')
    if(!slot)return
    const i=Number(slot.dataset.slot)
    if(!modal.open)return select(i)
    if(cursor<0){if(d.pack[i])cursor=i;pack();return}
    move(d.pack,cursor,i,half)
    cursor=-1;half=false;belt();save();pack()
  },options)
  content.addEventListener('dragstart',e=>{
    const slot=(e.target as HTMLElement).closest<HTMLButtonElement>('#inventory [data-slot]')
    if(slot&&e.dataTransfer){e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',slot.dataset.slot!)}
  },options)
  content.addEventListener('dragover',e=>{
    if((e.target as HTMLElement).closest('#inventory [data-slot]'))e.preventDefault()
  },options)
  content.addEventListener('drop',e=>{
    const slot=(e.target as HTMLElement).closest<HTMLButtonElement>('#inventory [data-slot]')
    if(!slot||!e.dataTransfer)return
    e.preventDefault()
    const raw=e.dataTransfer.getData('text/plain')
    if(!/^\d+$/.test(raw))return
    const from=Number(raw),to=Number(slot.dataset.slot)
    if(from>=0&&from<bag.slots){move(d.pack,from,to,half);cursor=-1;half=false;belt();save();pack()}
  },options)
  for(const id of ['restore','reset'])el(id).onclick=()=>{
    const recovery=id==='restore'
    if(!confirm(recovery?'Replace this walk with the previous autosave?':'Reset this walk and all repairs? Your zoom will stay.'))return
    try{
      if(book.reset(recovery))location.reload()
      else warn('Save changed or no valid backup. Reload before trying again.')
    }catch{warn('Storage unavailable. Reset canceled.')}
  }
  // Unlock on the start gesture even on browsers requiring transient activation.
  const tap=new Audio(hit)
  let unlocked=false
  function prime(){
    if(unlocked)return
    tap.volume=0
    void tap.play().then(()=>{unlocked=true;if(!tap.volume)tap.pause()}).catch(()=>{})
  }
  w.mining.sound=k=>{
    tap.volume=k==='clay'?.17:.32
    tap.preservesPitch=false
    tap.playbackRate={stone:1,clay:.72,iron:.89,quartz:1.3}[k]
    tap.currentTime=0
    void tap.play().catch(()=>{})
  }
  signal.addEventListener('abort',()=>tap.pause(),options)
  function dig(a?:Exposure){
    if(!a||w.busy||house.pause()||modal.open)return
    prime()
    if(w.tool==='pick'&&!compatible(d,a.seam.kind)){
      open('A fragile seam')
      content.innerHTML='<p>This pick will crush the sample. Only stone will remain. Refit the pick in the shed for intact recovery.</p><div class="actions house"><button id="leave">Leave intact</button><button id="break">Break for stone</button></div>'
      el('leave').onclick=close
      el('break').onclick=()=>{close();w.mining.start(a,true)}
      el('leave').focus()
    }else w.mining.start(a)
    dirty()
  }
  const release=()=>{pressed=false;w.held=false}
  for(const name of ['pointerup','pointercancel','blur','pagehide'])window.addEventListener(name,release,options)
  document.addEventListener('visibilitychange',release,options)
  function groundStack(){
    return w.data.drops.find(t=>t.manual&&near(w.p,t)<32&&reachable(w.p,
      {...t,name:'',tool:null,key:'drop',yield:{},hits:1},w.space))
  }
  function use(){
    if(house.pause())return
    if(d.cave)return dig(w.mining.target())
    const drop=groundStack()
    if(drop){delete drop.manual;w.changed=true;dirty();return}
    const garden=w.garden.plan()
    const target=w.target()
    if(garden&&!target?.find){w.garden.start(garden);dirty();return}
    if(target)w.use(target,true)
    else if(atHouse(w.p))actProject(project)
    else note('Face a nearby object or tap it')
    dirty()
  }
  el('use').onpointerdown=e=>{e.preventDefault();use()}
  // Pickup can hide this button before release. Suppress the synthetic
  // touch click that would land on the newly exposed inspect button.
  el('use').addEventListener('touchstart',e=>e.preventDefault(),{passive:false,signal})
  el('use').onclick=e=>{if(!e.detail)use()}
  const house=mountRooms(w,{open,close,note,save,belt,dirty,icon,modal},input,signal)
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.target instanceof HTMLInputElement)return
    if(e.code==='Escape'&&modal.open){e.preventDefault();e.stopImmediatePropagation();close();return}
    if(house.pause())return
    if(e.code==='KeyJ'&&!e.repeat&&el('panel').hidden&&!w.busy){
      if(modal.open)close()
      else readBook()
      return
    }
    if(e.code==='KeyI'&&!e.repeat&&el('panel').hidden){toggleBag();return}
    if(modal.open||!el('panel').hidden||e.repeat)return
    if(/^[1-8]$/.test(e.key))select(+e.key-1)
    if(d.scene!=='outside'&&['KeyR','KeyE'].includes(e.code))return
    if(d.cave&&e.code==='KeyR')return
    if(e.code==='KeyR')inspect()
    if(e.code==='KeyE'&&!pressed){pressed=true;use()}
  },{signal,capture:true})
  window.addEventListener('keyup',e=>{if(e.code==='KeyE')release()},options)
  canvas.addEventListener('pointerdown',e=>{
    if(!el('panel').hidden||modal.open||e.button!==0||w.busy)return
    const [ox=0,oy=0]=canvas.dataset.origin!.split(',').map(Number)
    const pos={x:(e.offsetX-ox)/zoom(),y:(e.offsetY-oy)/zoom()}
    if(d.cave)return dig(w.mining.target(pos))
    if(house.point(pos))return
    const id=section(pos),t=w.target(pos)
    const task=w.garden.plan(pos)
    const {x,y}=suggest(w,pos),tile=d.farm.tiles[key(root(d.farm,x,y),y)]
    if(task&&!t?.find&&!id&&!(t&&!t.tool&&task.reason))w.garden.start(task)
    else if(tile&&!t)note(inspectPlot(tile))
    else if(id&&(!t||pos.y<anchor.y-6||t.tool&&t.tool!==w.tool))actProject(id)
    else if(t)w.use(t,true)
    else if(id)actProject(id)
    else note('No usable object here')
    dirty()
  },options)
  belt()
  function update(){
    house.update()
    const info=el('soilHint')
    info.hidden=true
    if(d.cave){
      const t=w.mining.target(),button=el('use')
      const text=t?(w.tool==='pick'?'Mine · ':'Pick needed · ')+t.name:''
      if(button.textContent!==text)button.textContent=text
      button.hidden=!t;el('inspect').hidden=el('repair').hidden=true
      return
    }
    if(d.scene!=='outside'){
      el('inspect').hidden=el('use').hidden=el('repair').hidden=true
      return
    }
    const t=w.target()
    const a=w.garden.plan()
    w.garden.target=a&&!t?.find?a:undefined
    w.hint=w.garden.target?undefined:t
    const {x,y}=suggest(w)
    const soil=d.farm.tiles[key(root(d.farm,x,y),y)]
    const water=w.tool==='can'?d.farm.water+'/'+d.farm.capacity+' water':''
    const message=[water,soil?inspectPlot(soil):''].filter(Boolean).join(' · ')
    info.hidden=!message
    if(info.textContent!==message)info.textContent=message
    const button=el('use')
    const label=groundStack()?'Pick up':w.garden.target?w.garden.target.kind:
      t?t.tool?items[t.tool].action+' · '+t.name:'Take · '+t.name:''
    if(button.textContent!==label)button.textContent=label
    button.hidden=!label;el('inspect').hidden=!atHouse(w.p)
    el('inspect').textContent='Inspect · '+parts[project]
    const repair=el('repair') as HTMLButtonElement
    const step=construction[project][d.parts[project]??0]
    repair.hidden=!atHouse(w.p)||!d.restoration.found.includes('exterior/'+project)||!step
    if(step){
      const reason=checkRepair(d,w.p,project)
      const label=reason||step.label+' · '+billText(step.cost)
      if(repair.textContent!==label)repair.textContent=label
      repair.disabled=!!reason||w.busy
    }
  }
  return {save,update,modal,house,flush(){
    if(w.changed){
      w.changed=false;belt();save();dirty()
      if(modal.open&&el('inventory'))pack()
    }
    if(w.message){note(w.message);w.message=''}
  }}
}
