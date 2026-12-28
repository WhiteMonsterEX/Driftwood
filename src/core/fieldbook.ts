import { experienceAward,experienceLevel,maxExperience,legacyExperience } from '../data/progression'
import { isMineral,picks,strata,type Mineral } from '../data/minerals'
import { items,type Id } from '../data/reclaim'
import { count } from '../entities/inventory'
import type { Progress } from './progress'

export const traits={
  Strength:'A steadier load and stronger blows with the pick.',
  Endurance:'A record of sustained outdoor work.',
  Dexterity:'A lighter touch brings out extra intact pieces.',
  Perception:'Fewer distinct samples needed to recognize a seam.',
  Intelligence:'Familiar materials suggest uses sooner.',
  Wisdom:'A record of connections made in the field.',
}
export type Trait=keyof typeof traits
export const events={
  fell:['Strength','Endurance','I brought down my first tree.'],
  build:['Strength','Wisdom','I made a repair at the homestead.'],
  plant:['Dexterity','Perception','I planted my first crop.'],
  harvest:['Endurance','Wisdom','I brought in my first harvest.'],
  craft:['Dexterity','Intelligence','I made something at the joiner’s bench.'],
  descend:['Perception','Endurance','I stepped into the quiet below the ridge.'],
  mine:['Strength','Dexterity','I broke a loose deposit free.'],
  study:['Intelligence','Wisdom','I took time to study my finds.'],
  observe:['Perception','Intelligence','I noticed a new texture in the rock.'],
  refit:['Dexterity','Intelligence','I fitted a new haft and dressed the pick’s point.'],
} as const
type Activity=keyof typeof events
type Note={key:string,hours:number,text:string}
export function notebook(){
  return {xp:{Strength:0,Endurance:0,Dexterity:0,Perception:0,Intelligence:0,Wisdom:0},
    notes:[] as Note[],practice:{} as Record<string,number>,
    knowledge:{stone:0,clay:0,iron:0,quartz:0},seen:[] as string[]}
}
export function validBook(b:ReturnType<typeof notebook>){
  const score=(x:number,max:number)=>Number.isInteger(x)&&x>=0&&x<=max
  return !!b&&Object.keys(traits).every(k=>score(b.xp[k as Trait],maxExperience))&&
    Object.keys(strata).every(k=>score(b.knowledge[k as Mineral],3))&&
    Array.isArray(b.seen)&&b.seen.length<=80&&b.seen.every(s=>typeof s==='string')&&
    Array.isArray(b.notes)&&b.notes.length<=160&&b.notes.every(n=>typeof n.key==='string'&&typeof n.text==='string'&&Number.isFinite(n.hours))&&
    !!b.practice&&Object.getPrototypeOf(b.practice)===Object.prototype&&Object.values(b.practice).every(n=>score(n,5))
}
export function write(d:Progress,key:string,text:string){
  const list=d.book.notes
  if(!list.some(n=>n.key===key))list.push({key,text,hours:d.clock.hours})
}
export const level=(d:Progress,k:Trait)=>experienceLevel(d.book.xp[k])
export function upgradeExperience(b:ReturnType<typeof notebook>){
  if(!b?.xp||!Object.keys(traits).every(k=>Number.isInteger(b.xp[k as Trait])&&b.xp[k as Trait]>=0&&b.xp[k as Trait]<=30))return false
  for(const k of Object.keys(traits) as Trait[])b.xp[k]=legacyExperience(b.xp[k])
  return true
}
export function learn(d:Progress,kind:Activity,subject='',challenge=1){
  const key=kind+'/'+subject,b=d.book,n=b.practice[key]??0
  const award=experienceAward(n,challenge)
  if(!award||n&&kind==='descend')return
  if(b.xp[events[kind][0]]===maxExperience&&b.xp[events[kind][1]]===maxExperience&&n===0&&b.notes.some(a=>a.key===kind))return
  b.practice[key]=n+1
  const [a,c,text]=events[kind]
  if(kind!=='observe')write(d,kind,text)
  for(const k of [a,c]){
    const before=level(d,k)
    b.xp[k]=Math.min(maxExperience,b.xp[k]+award)
    if(level(d,k)>before&&[2,4,7].includes(level(d,k))){
      const reflection={
        Strength:'Heavy work comes a little easier to me.',
        Dexterity:'I can feel the moment to ease my grip.',
        Endurance:'I’m finding a rhythm to the work.',
        Wisdom:'I’m starting to see how the work fits together.',
        Intelligence:'I’m quicker to see what a find might be good for.',
        Perception:'I’m picking out details I used to miss.',
      }
      write(d,k+before,k+' '+level(d,k)+' · '+reflection[k])
    }
  }
}
export function title(d:Progress,id:Id){
  if(id==='pick'&&d.mine.fitted)return picks[1].name
  return isMineral(id)&&id!=='stone'&&d.book.knowledge[id]>=2?strata[id].name:items[id].name
}
export function recognize(d:Progress,k:Mineral,stage:number){
  const b=d.book,s=strata[k]
  if(stage>=2&&b.knowledge[k]<2){
    write(d,'id/'+k,'I recognized the '+s.cue.toLowerCase()+' as '+s.name.toLowerCase()+'.'+(k==='stone'?' '+s.use:''))
    b.knowledge[k]=2
  }
  if(stage>=3&&b.knowledge[k]<3){
    if(k!=='stone')write(d,'use/'+k,s.name+' · '+s.use)
    b.knowledge[k]=3
  }
}
export function observe(d:Progress,k:Mineral,site:number){
  const b=d.book,key=k+'/'+site,s=strata[k]
  if(b.seen.includes(key))return false
  b.seen.push(key)
  const first=!b.knowledge[k]
  if(first){
    b.knowledge[k]=1
    if(k!=='stone')write(d,'find/'+k,'I found a new deposit. '+s.feature.split('.')[0]+'.')
  }
  learn(d,'observe',k)
  const n=b.seen.filter(a=>a.startsWith(k+'/')).length
  const needed=Math.max(2,s.difficulty+1-Math.floor(level(d,'Perception')/2))
  if(k==='stone'||n>=needed)recognize(d,k,k==='stone'||n>=needed+1||level(d,'Intelligence')>=3?3:2)
  return first
}
export function examine(d:Progress,k:Mineral){
  const stage=d.book.knowledge[k]
  if(d.scene!=='shed'||!count(d.pack,k)||!stage||stage>=3)return false
  learn(d,'study',k)
  recognize(d,k,level(d,'Intelligence')>=strata[k].difficulty?3:stage+1)
  return true
}
