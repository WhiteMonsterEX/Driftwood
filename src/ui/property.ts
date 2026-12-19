import { facilities } from '../data/property'
import { boundaries, conditions, finishes, gardens, order, parts, paving, preview,
  variants, yardFrames, type Home, type Part } from '../world/homestead'

export function mountProperty(home:Home,visit:()=>void,redraw:()=>void,signal:AbortSignal){
  const section=document.createElement('section')
  section.id='study'
  document.querySelector('#options')!.append(section)
  const controls=document.createElement('div')
  section.innerHTML='<button id="home-lab" aria-expanded="false">Cottage lab</button>'
  section.append(controls)
  const lab=section.querySelector('button')!
  const options={signal}
  controls.hidden=true
  document.getElementById('plot')!.addEventListener('change',()=>{
    if(home.plan){home.plan=false;refresh();redraw()}
  },options)
  lab.addEventListener('click',()=>{
    controls.hidden=!controls.hidden
    lab.setAttribute('aria-expanded',String(!controls.hidden))
    if(!controls.hidden){
      visit()
      lab.scrollIntoView({block:'start'})
    }
  },options)
  let current:Part='shingles'
  function refresh(){
    controls.replaceChildren()
    function label(text:string){
      const p=document.createElement('p')
      p.textContent=text
      controls.append(p)
    }
    function select(id:string,title:string,list:string[],value:number,set:(n:number)=>void){
      const row=document.createElement('label')
      const menu=document.createElement('select')
      row.textContent=title
      row.append(menu)
      menu.id='home-'+id
      list.forEach((s,i)=>menu.add(new Option(s,String(i))))
      menu.selectedIndex=value
      menu.onchange=()=>{set(menu.selectedIndex);refresh();redraw()}
      controls.append(row)
    }
    function button(id:string,title:string,act:()=>void){
      const b=document.createElement('button')
      b.textContent=title
      b.id='home-'+id
      b.onclick=()=>{act();refresh();redraw()}
      controls.append(b)
    }
    button('look','View property',()=>{visit();document.getElementById('open-guide')!.click()})
    label('Development preview · Changes stay in this session. Switching examples resets the study.')
    select('stage','Example',variants,home.stage,n=>Object.assign(home,preview(n)))
    select('part','Part',order.map(k=>parts[k]),order.indexOf(current),n=>{
      current=order[n]!
      if(home.solo)home.solo=current
    })
    const part=home.layers[current]
    select('state','Condition',conditions,part.state,n=>{part.state=n})
    const choices=finishes[current]
    if(choices)select('finish','Finish',choices,part.material,n=>{part.material=n})
    if(current==='ivy'||current==='stains')label('Restored surfaces have no overlay.')
    button('visible',part.visible?'Hide part':'Show part',()=>{part.visible=!part.visible})
    button('solo',home.solo?'Show full cottage':'Isolate part',()=>{home.solo=home.solo?'':current})
    button('green',home.plants?'Clear overgrowth':'Return overgrowth',()=>{home.plants=!home.plants})
    button('wing',home.extension?'Remove side study':'Preview side room',()=>{home.extension=!home.extension})
    select('path','Path',paving,home.surface,n=>{home.surface=n})
    select('fence','Fence',boundaries,home.fence,n=>{home.fence=n})
    select('age','Wear',['Intact','Weathered','Broken','Reclaimed'],home.age,n=>{home.age=n})
    select('gate','Gate',['Single shut','Single open','Double shut','Double open'],home.gate,n=>{home.gate=n})
    select('soil','Soil',gardens,home.soil,n=>{home.soil=n})
    const samples=['',...Object.keys(yardFrames).filter(k=>!/_\d_\d$|^(pave|soil)\d/.test(k)).sort()]
    select('sample','Show',samples.map(k=>k.replaceAll('_',' ')||'No sample'),samples.indexOf(home.sample),n=>{
      home.sample=samples[n]!
    })
    const facility=facilities[home.sample]
    if(facility)label(facility.use+' · '+facility.tiles.join(' × ')+' tiles · '+facility.origin+' · south access')
    button('plan',home.plan?'Leave site plan':'Inspect site plan',()=>{home.plan=!home.plan})
    label('Tap to test 2 × 2 tiles. Gold marks occupied space, coral collision, blue access, violet sockets and white bounds. Green is clear, red blocked.')
    button('reset','Reset to discovery',()=>Object.assign(home,preview()))
    button('view','Return to property',()=>{visit();document.getElementById('open-guide')!.click()})
  }
  refresh()
  return ()=>{Object.assign(home,preview());refresh()}
}
