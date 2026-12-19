import { bag,items,type Id,type Cost } from '../data/reclaim'

export type Stack={id:Id,n:number,uid?:string}
export type Pack=(Stack|null)[]
export const empty=():Pack=>Array(bag.slots).fill(null)
export const count=(pack:Pack,id:Id)=>pack.reduce((sum,s)=>sum+(s?.id===id?s.n:0),0)

// Return the remainder. Fill existing stacks before opening another slot.
export function give(pack:Pack,id:Id,n:number){
  if(!Number.isSafeInteger(n)||n<=0)throw new RangeError('Invalid quantity')
  for(const existing of [true,false])for(let i=0;i<pack.length&&n;i++){
    const s=pack[i]
    if(existing?s?.id!==id:!!s)continue
    const held=s?.n??0,take=Math.min(items[id].limit-held,n)
    pack[i]={id,n:held+take}
    n-=take
  }
  return n
}
export function move(pack:Pack,from:number,to:number,half=false){
  const a=pack[from],b=pack[to]
  if(!a||from===to||b===undefined)return
  if(!half&&b&&a.id!==b.id){pack[to]=a;pack[from]=b;return}
  if(b&&a.id!==b.id)return
  const n=Math.min(half?Math.ceil(a.n/2):a.n,items[a.id].limit-(b?.n??0))
  if(n>0){
    pack[to]={...a,n:(b?.n??0)+n}
    pack[from]=a.n>n?{id:a.id,n:a.n-n}:null
  }
}
export function pay(pack:Pack,cost:Cost){
  const bill=Object.entries(cost) as [Id,number][]
  if(bill.some(([id,n])=>count(pack,id)<n))return false
  for(const [id,n] of bill){
    let due=n
    for(const [i,s] of pack.entries())if(s?.id===id&&due){
      const take=Math.min(s.n,due)
      due-=take;s.n-=take
      if(!s.n)pack[i]=null
    }
  }
  return true
}
