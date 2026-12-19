import { mask, type Home } from './homestead'

export type Edge={x:number,y:number,vertical:boolean,gate:boolean,links:number}
export function fencePlan(home:Home){
  const edges:Edge[]=[]
  function run(x:number,y:number,n:number,vertical:boolean){
    for(let i=0;i<n;i++){
      const a=x+(vertical?0:i),b=y+(vertical?i:0)
      const gate=vertical?a===50&&(b===64||home.gate>=2&&b===63):b===67&&(a===57||home.gate>=2&&a===58)
      if(home.stage===0&&!gate && (vertical?a===50&&b===61:b===67&&[54,55,61].includes(a)))continue
      edges.push({x:a,y:b,vertical,gate,links:0})
    }
  }
  run(50,59,8,true)
  run(50,67,16,false)
  run(66,62,5,true)
  run(61,62,5,false)
  if(home.stage!==0)run(63,61,1,true)
  for(const e of edges)e.links=mask(e.x,e.y,(x,y)=>edges.some(o=>
    o.x===Math.min(x,e.x)&&o.y===Math.min(y,e.y)&&o.vertical===(x===e.x)))
  return edges
}

// 0 sound, 1 bowed, 2 split upper rail, 3 collapsed rail and lower stump.
export function damage(e:Edge,age:number){
  if(e.gate||age<2)return 0
  const n=(17*e.x+13*e.y)%11
  if(age===3&&n===2)return 3
  return n<3?2:n<6?1:0
}

export function fencePosts(edges:Edge[],gate:number){
  const posts=new Map<string,Edge>()
  for(const e of edges)for(const i of [0,1]){
    const x=e.x+(e.vertical?0:i),y=e.y+(e.vertical?i:0)
    if(e.gate&&gate>=2&&(e.vertical?y===64:x===58))continue
    const id=x+','+y
    if(!posts.has(id)||e.gate)posts.set(id,{...e,x,y})
  }
  return [...posts.values()]
}

export function spanGeometry(e:Edge,gate:number){
  const open=e.gate&&gate%2===1
  const reverse=gate>=2&&(e.vertical?e.y===64:e.x===58)
  const vertical=open?!e.vertical:e.vertical
  const x=open&&reverse&&!e.vertical?32:0,y=open&&reverse&&e.vertical?32:0
  return {x,y,vertical,reverse}
}
