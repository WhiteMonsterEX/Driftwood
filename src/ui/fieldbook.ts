import './fieldbook.css'
import { projects,billText } from '../core/restoration'
import { dependency } from '../data/restoration'
import { parts,type Part } from '../world/homestead'
import { level,traits,type Trait } from '../core/fieldbook'
import type { Progress } from '../core/progress'
import { minerals,strata,type Mineral } from '../data/minerals'
import { label } from '../world/clock'

const pages=['Diary','Attributes','Field notes','Questions','Restoration']
const safe=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const engraving=`<svg class="etch" viewBox="0 0 300 62" aria-hidden="true">
 <path d="M4 49q63-7 78-5l48-5 14-4 15 1 22-6 65 5 26 10 21 1M8 52h134l34-2h110M43 56h79m63-1h53M105 60h59"/>
 <path d="M7 45l46-15 30 5 25-6 31 6m140 7-30-17-12 1-23-11-23 14M103 16l8 3 7-5m12 8 6 1 3-4"/>
 <circle cx="161" cy="24" r="8"/>
 ${[10,17,30,49,54,65,78,222,227,238,250,263,274,283].map((x,i)=>'<path transform="translate('+x+' 46) scale('+(.38+i%4*.21)+')" d="M0 0v-42l-7 14 6-3-10 13 9-3-10 12 12-3 11 3-9-12 7 3-8-13 6 3-7-14"/>').join('')}
 </svg>`
const sketches={
  stone:'M7 37l8-19 24-6 16 10 9 16-25 8zM15 18l16 11 24-7M31 29l8 17m-18-20-7 10m10-8-6 9m9-7-5 8',
  clay:'M7 40l11-10-3-6 18-11 23 5 5 8-5 5 10 8-23 6zM18 30l22 6 16-5M15 24l24 6 19-7M38 30l2 6m-29 3 27 3 23-6',
  iron:'M5 39l11-20 25-8 19 8 5 20-30 8zM16 19l19 8 25-8M35 27v20M9 33l13-6 11 8 13-6 7 1 9-5M9 36l13-6 11 8 13-6 7 1 9-5',
  quartz:'M11 32l-2-13 9-4 11 11 4-18 10-6 5 9-3 18 13-11 6 6-11 19-24 4zM33 8l7 6 8-3m-8 3-4 25m-7-13-1 14m17-11-3 9m-28-18 10 14m35-9-10 12',
}
function sketch(k:Mineral){
  return '<svg class="sample" viewBox="0 0 74 54" aria-hidden="true"><path d="M5 45l14 1m-9 3 46 1m-8-3 23-3"/><path fill="#ad713c36" d="'+sketches[k]+'"/></svg>'
}
export function fieldbook(d:Progress,modal:HTMLDialogElement,open:(title:string)=>void,signal:AbortSignal){
  const content=modal.querySelector<HTMLElement>('#content')!
  const b=d.book
  const wide=matchMedia('(min-width: 760px)')
  let current=0,page=0
  wide.addEventListener('change',()=>{
    if(modal.open&&modal.classList.contains('folio'))show(current,page)
  },{signal})
  function show(tab=0,index=0){
    current=tab;page=index
    const leaves:string[]=[]
    if(!tab){
      const entries=[...b.notes].reverse()
      for(let i=0;i<entries.length;i+=3)leaves.push(entries.slice(i,i+3).map(n=>
        '<section><small>'+label(n.hours)+'</small><p>'+safe(n.text)+'</p></section>').join(''))
      if(!entries.length)leaves.push(engraving+'<p>These pages are still blank. There’s room for the first thing I notice.</p>')
    }else if(tab===1){
      for(const group of [0,3])leaves.push((Object.keys(traits) as Trait[]).slice(group,group+3).map(k=>{
        const value=level(d,k)
        return '<section><strong>'+k+' · '+value+'</strong><small> '+(value<2?'Beginning':value<4?'Practiced':'Seasoned')+'</small><p>'+traits[k]+'</p></section>'
      }).join(''))
    }else if(tab===4){
      for(const p of projects(d)){
        const needs=p.key.startsWith('exterior/')?dependency(p.key.slice(9) as Part,p.rank):undefined
        leaves.push('<h3>'+safe(p.title)+'</h3><p>'+safe(p.observation)+'</p><p>'+p.rank+' / 3 stages complete</p>'+
          p.steps.map((step,i)=>'<section><strong>'+(i<p.rank?'✓ ':i===p.rank?'Next · ':'')+safe(step.label)+'</strong><p>'+safe(billText(step.cost))+' · '+step.tool+'</p></section>').join('')+
          (needs?'<p>Requires '+(needs.rank===3?'restored ':'stable ')+parts[needs.part].toLowerCase()+'.</p>':''))
      }
      if(!leaves.length)leaves.push(engraving+'<p>Inspect a damaged part at the cottage or workshop to begin my restoration plans.</p>')
    }else{
      for(const k of minerals){
        const stage=b.knowledge[k],s=strata[k]
        if(!stage||tab===3&&stage===3)continue
        leaves.push((stage>=2?sketch(k):engraving)+'<small>'+['','Unfamiliar','Identified','Understood'][stage]+'</small><h3>'+
          (stage>=2?s.name:s.cue)+'</h3><p>'+s.feature+'</p><p>'+(stage===3?s.use+(k==='stone'?'':' At the repaired joiner’s bench.'):
          'What could I make with this? Bring a sample to the shed and choose Study &amp; refit.')+'</p>')
      }
      if(!leaves.length)leaves.push(engraving+'<p>'+(tab===2?'Distinctive loose rock is worth a closer look.':'No unanswered observations yet.')+'</p>')
    }
    const spread=wide.matches?2:1
    const first=Math.floor(index/spread)*spread
    open('Field journal')
    modal.classList.add('folio')
    const leaf=(n:number)=>'<article><small>Driftwood &nbsp; / &nbsp; '+pages[tab]+' &nbsp; · &nbsp; '+(n+1)+'</small>'+(leaves[n]??'<p>Room for another day.</p>')+(!tab&&n%2===0||!leaves[n]?engraving:'')+'</article>'
    content.innerHTML='<nav>'+pages.map((v,i)=>'<button aria-pressed="'+(tab===i)+'">'+v+'</button>').join('')+
      '</nav><div class="spread">'+leaf(first)+(spread===2?leaf(first+1):'')+'</div><div class="turn"><button '+(!first?'disabled':'')+'>‹ Back</button><span>'+
      (first+1)+(spread===2&&leaves[first+1]?'–'+(first+2):'')+' / '+leaves.length+'</span><button '+(first+spread>=leaves.length?'disabled':'')+'>Next ›</button></div>'
    content.querySelectorAll<HTMLButtonElement>('nav button').forEach((button,i)=>button.onclick=()=>show(i))
    content.querySelectorAll<HTMLButtonElement>('.turn button').forEach((button,i)=>button.onclick=()=>show(tab,first+(i?spread:-spread)))
  }
  return show
}
