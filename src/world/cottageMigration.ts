import { furniture,originals,rooms,type Piece } from '../data/interior'
import { invalid,layout } from './interior'
import type { Progress } from '../core/progress'

// Original v5/v6 positions distinguish a restored but never moved furnishing
// from one the owner deliberately moved. IDs and container records never change.
const previous:Record<string,[number,number]>={range:[4,2],sink:[2,2],pot:[0,2],dishes:[0,1],art:[7,1],
  bouquet:[3,5],eat:[3,5],jug:[4,5],north:[3,4],south:[4,6],pots:[8,1],flowers:[8,1],
  books:[0,7],weave:[3,8],couch:[3,8],stand:[2,8],light:[2,8],green:[0,10],bed:[12,2],
  drape:[12,1],side:[14,2],lamp:[14,2],plant:[15,5],mat:[12,4],press:[11,8],box:[13,8],cask:[15,10]}

export function migrateCottage(d:Progress){
  const room='cottage',plan=rooms[room]
  for(const [uid,p] of Object.entries(d.inside.edits)){
    if(p.room!==room)continue
    const before=previous[uid.slice(8)],next=originals[uid]
    if(before&&next&&p.x===before[0]&&p.y===before[1])d.inside.edits[uid]={...p,x:next.x,y:next.y}
  }
  const all=layout(d,room)
  if(!invalid(room,all))return true
  // Keep custom locations whenever valid; otherwise choose the closest legal
  // cell. Top items follow their supporting surface rather than being lost.
  const priorities={wall:0,solid:1,floor:2,top:3}
  const placed:Piece[]=[]
  for(const p of all.sort((a,b)=>priorities[furniture[a.id].layer]-priorities[furniture[b.id].layer])){
    const candidates:Piece[]=[p]
    for(let y=1;y<plan.h;y++)for(let x=0;x<plan.w;x++)candidates.push({...p,x,y})
    candidates.sort((a,b)=>Math.abs(a.x-p.x)+Math.abs(a.y-p.y)-Math.abs(b.x-p.x)-Math.abs(b.y-p.y))
    const next=candidates.find(q=>!invalid(room,[...placed,q]))
    if(!next)return false
    placed.push(next)
    if(next.x!==p.x||next.y!==p.y)d.inside.edits[p.uid]=next
  }
  return !invalid(room,layout(d,room))
}

// Reversing the rejected build's larger XP scale preserves each earned level
// and its fractional progress while restoring approved v0.0.13 progression.
export function restoreExperience(d:Progress){
  const limits=[0,12,36,84,168,288,432]
  for(const key of Object.keys(d.book.xp) as (keyof Progress['book']['xp'])[]){
    const n=d.book.xp[key]
    if(!Number.isInteger(n)||n<0||n>432)return false
    const i=limits.reduce((last,x,i)=>x<=n?i:last,0)
    d.book.xp[key]=i===6?30:Math.floor(i*5+Math.min(.999,(n-limits[i]!)/(limits[i+1]!-limits[i]!))*5)
  }
  return true
}
