import { fieldbook } from './fieldbook'
import { title as itemName } from '../core/fieldbook'
import { compatible,type Exposure } from '../core/mining'
import { isMineral,strata } from '../data/minerals'
import { specimen } from '../rendering/minerals'
import hit from '../../assets/audio/strike.wav?no-inline'
import { farmFrames,farmSize } from '../../assets/farm/harvest'
import harvest from '../../assets/farm/harvest.png?no-inline'
import { cropItem } from '../data/agriculture'
import { key,root } from '../world/farm'
import { inspect as inspectPlot,suggest } from '../core/garden'
import { mountRooms,token } from './rooms'
import './work.css'
import icons from '../../assets/items/field.svg?no-inline'
import { bag,items,isTool,plans,states,type Id } from '../data/reclaim'
import { count,move } from '../entities/inventory'
import { order,parts,component,type Part } from '../world/homestead'
import { checkRepair,section,atHouse } from '../world/restore'
import { anchor } from '../world/homestead'
import { stamp } from '../rendering/grounds'
import type { Work } from '../core/work'
import type { journal } from '../core/progress'
import type { controls } from '../input/player'
import { near,reachable } from '../world/harvest'

const el=(id:string)=>document.getElementById(id)!
function farmIcon(id:string){
  const [x,y,w,h]=farmFrames[id]!,size=Math.max(w,h),[a,b]=farmSize
  const crop='inset('+(size-h)*50/size+'% '+(size-w)*50/size+'%)'
  return '<i style="clip-path:'+crop+';background-image:url('+harvest+');background-size:'+a*100/size+'% '+b*100/size+'%;background-position:'+
    (x-(size-w)/2)*100/(a-size)+'% '+(y-(size-h)/2)*100/(b-size)+'%;background-repeat:no-repeat"></i>'
}
const icon=(id:Id)=>isMineral(id)&&id!=='stone'?'<i style="background-size:contain;background-image:url('+specimen(id).toDataURL()+')"></i>':cropItem(id)?farmIcon(id):items[id].category==='furniture'||id==='lumber'?token(id):'<i style="background-image:url('+icons+');background-position:'+items[id].icon*12.5+'% center"></i>'
const packArt='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M9 5V3h6v2M4 11q0-6 6-6h4q6 0 6 6v9H4zM4 11h16M8 20v-5h8v5M9 10v3m6-3v3"/></svg>'
export function mountWork(w:Work,book:ReturnType<typeof journal>,canvas:HTMLCanvasElement,atlas:HTMLImageElement,
  input:ReturnType<typeof controls>,signal:AbortSignal,dirty:()=>void,zoom:()=>number){
  const d=w.data,options={signal}
  el('app').insertAdjacentHTML('beforeend',`
    <div id="belt"><div id="hotbar"></div><button id="bag" title="Pack (I)" aria-label="Open pack">${packArt}</button></div>
    <div id="context"><button hidden id="inspect">Cottage</button><button hidden id="use"></button></div>
    <div id="soilHint" hidden></div><div id="notice" role="status" hidden></div><div id="warning" hidden></div>
    <dialog id="sheet"><div id="head"><h2></h2><button id="close" aria-label="Close">×</button></div><div id="content"></div></dialog>`)
  el('panel').insertAdjacentHTML('beforeend',`<p>1–8 select · I pack · E use · R inspect. Tap an object. Hold E or the action button to keep swinging. Look for loose seams under the northwest ridge. Study finds and refit your pick in the shed. Find seeds in the shed menu. Tap a tile or face it and press E. Harvest by hand. Refill at the well.</p>
    <button id="notes">Field journal · J</button><button id="restore">Recover previous save</button><button id="reset">Reset walk</button>`)
  const modal=el('sheet') as HTMLDialogElement,content=el('content')
  let cursor=-1,half=false,timeout=0,pressed=false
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
      return `<button class="slot" data-slot="${i}" aria-pressed="${(pack?cursor:d.slot)===i}" title="${title}" aria-label="${i+1} ${title}">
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
    modal.classList.remove('folio')
    input.reset();w.held=false
    modal.querySelector('h2')!.textContent=title
    if(!modal.open)modal.showModal()
  }
  function pack(){
    if(w.busy)return
    open('Field pack')
    const stack=d.pack[cursor]
    content.innerHTML=`<div id="inventory">${slots(bag.slots,true)}</div>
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
  function inspect(id:Part='steps'){
    if(w.busy)return
    if(near(w.p,anchor)>210)return note('Move closer to the cottage')
    open('Cottage')
    const plan=plans[id],rank=d.parts[id]??0,reason=checkRepair(d,w.p,id)
    const bill=Object.entries(plan.cost).map(([k,n])=>{
      const have=count(d.pack,k as Id)
      return '<span class="'+(have<n?'short':'')+'">'+icon(k as Id)+items[k as Id].name+' '+have+'/'+n+'</span>'
    }).join('')
    content.innerHTML=`<div id="study"><canvas width="224" height="192"></canvas><div>
      <select id="part" aria-label="Cottage component">${order.map(k=>'<option value="'+k+'" '+(k===id?'selected':'')+'>'+parts[k]+'</option>').join('')}</select>
      <p>${states[rank]}${rank<3?' → '+states[rank+1]:''}</p>
      ${rank<3?'<div id="cost"><span>'+icon(id==='ivy'?'sickle':'hammer')+(id==='ivy'?'Sickle':'Hammer')+'</span>'+bill+'</div>':''}
      <p>${plan.requires?'Requires stable '+parts[plan.requires].toLowerCase():''}</p>
      <button id="repair" ${reason?'disabled':''}>${reason||(id==='ivy'?'Cut back vines':'Repair '+parts[id].toLowerCase())}</button></div></div>`
    const c=content.querySelector('canvas')!,ctx=c.getContext('2d')!
    for(const k of order){
      const key=component(k,w.home)
      if(key)stamp(ctx,atlas,key,112,184)
    }
    const [x,y,a,b]=plan.area
    ctx.fillStyle='#ffd5743d';ctx.fillRect(x+112,y+184,a,b)
    ctx.strokeStyle='#ffda88';ctx.lineWidth=2;ctx.strokeRect(x+112,y+184,a,b)
    c.onclick=e=>{
      const part=section({x:anchor.x+e.offsetX*224/c.clientWidth-112,y:anchor.y+e.offsetY*192/c.clientHeight-184})
      if(part)inspect(part)
    }
    el('part').onchange=e=>inspect((e.target as HTMLSelectElement).value as Part)
    el('repair').onclick=()=>{close();w.startRepair(id)}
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
  el('app').addEventListener('click',e=>{
    const slot=(e.target as HTMLElement).closest<HTMLButtonElement>('[data-slot]')
    if(!slot)return
    const i=Number(slot.dataset.slot)
    if(!modal.open)return select(i)
    if(cursor<0){if(d.pack[i])cursor=i;pack();return}
    move(d.pack,cursor,i,half)
    cursor=-1;half=false;belt();save();pack()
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
    else if(atHouse(w.p))inspect()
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
    else if(id&&(!t||pos.y<anchor.y-6||t.tool&&t.tool!==w.tool))inspect(id)
    else if(t)w.use(t,true)
    else if(id)inspect(id)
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
      button.hidden=!t;el('inspect').hidden=true
      return
    }
    if(d.scene!=='outside'){
      el('inspect').hidden=el('use').hidden=true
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
  }
  return {save,update,modal,house,flush(){
    if(w.changed){
      w.changed=false;belt();save();dirty()
      if(modal.open&&el('inventory'))pack()
    }
    if(w.message){note(w.message);w.message=''}
  }}
}
