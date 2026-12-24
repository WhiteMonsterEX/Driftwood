import { test,expect,type Page } from '@playwright/test'
import type { Progress } from '../../src/core/progress'
import type { Id } from '../../src/data/reclaim'
import { fresh } from '../../src/core/progress'
import { originals } from '../../src/data/interior'
import { plot } from '../../src/world/farm'

const url='http://127.0.0.1:5173/Driftwood/?playtest'
const db='driftwood.walk.42'
async function exercise(p:Page,mobile:boolean){
  const c=p.locator('canvas[data-player]')
  const save=():Promise<Progress>=>p.evaluate(k=>JSON.parse(sessionStorage[k]),db)
  const click=(s:string)=>mobile?p.tap(s):p.click(s)
  const room=(k:string)=>click('[data-room="'+k+'"]')
  const wait=(ms=450)=>p.waitForTimeout(ms)
  const jump=async(x:number,y:number)=>{
    await p.evaluate(detail=>dispatchEvent(new CustomEvent('playtest',{detail})),{x,y})
    await expect(c).toHaveAttribute('data-player',new RegExp('^'+x+'[.]000,'+y+'[.]000,'))
  }
  const choose=async(id:Id)=>{
    let i=(await save()).pack.findIndex(s=>s?.id===id)
    expect(i,id).toBeGreaterThanOrEqual(0)
    if(i>7){
      await click('#bag');await click('#inventory [data-slot="'+i+'"]')
      await click('#inventory [data-slot="7"]');await click('#close');i=7
    }
    await click('#hotbar [data-slot="'+i+'"]')
  }
  async function time(n:number){
    await p.fill('#farmLab input',String(n))
    await click('#farmLab button:last-child')
  }
  const snap=async(name:string)=>{
    if(process.env.GARDEN_REVIEW)await p.screenshot({path:'../act-'+(mobile?'touch':'desk')+'-'+name+'.jpg',quality:96})
  }
  const aim=async(x:number,y:number,action?:string)=>{
    const q=await c.evaluate((c,{x,y})=>{
      const [a=0,b=0]=c.dataset.origin!.split(',').map(Number)
      return {x:a+x*2,y:b+y*2}
    },{x,y})
    if(mobile)await p.touchscreen.tap(q.x,q.y)
    else await p.mouse.click(q.x,q.y)
    if(action&&process.env.GARDEN_REVIEW){await wait(145);await snap(action)}
    await wait()
    await expect(c).toHaveAttribute('data-working','false')
  }
  const warn=()=>p.locator('#notice').textContent()
  const errors:string[]=[]
  p.on('pageerror',e=>errors.push(e.message))
  const d=fresh(42,{x:2064,y:1861})
  d.pack[0]={id:'sickle',n:1};d.parts.steps=2
  d.inside.edits['shed-stock']={...originals['shed-stock']!,rank:3}
  d.inside.stores['shed-stock']=[{id:'wood',n:11},...Array(11).fill(null)]
  await p.addInitScript(({db,d})=>{
    if(!sessionStorage[db])sessionStorage[db]=JSON.stringify({...d,version:2,farm:undefined})
    localStorage[db]='private normal walk'
  },{db,d})
  await p.goto(url+'&farmtest')
  await c.waitFor()
  await click('#door');await expect(c).toHaveAttribute('data-room','shed');await wait()
  expect(await save()).toMatchObject({inside:d.inside,parts:d.parts,version:5})
  await click('#house');await room('supply');await room('starter')
  expect((await save()).farm.found).toBe(true)
  await click('#door');await expect(c).toHaveAttribute('data-room','outside');await wait()
  await jump(1980,2024);await aim(1980,2002)
  await jump(2048,2024);await aim(2048,2002)
  await choose('hoe');await choose('can')
  const fill=async()=>{
    await jump(1696,1985);await click('#door');await room('draw')
    expect((await save()).farm.water).toBe(12)
    await jump(2032,2064)
  }
  await fill()
  await choose('sickle');await aim(2037,2050)
  expect((await save()).changes.dead,await warn()??'').toBe('gone')
  await choose('hoe');await aim(2064,2064,'hoe')
  const tile=async()=>(await save()).farm.tiles['64,64']!
  expect(await tile(),await warn()??'').toBeTruthy()
  await choose('sow_radish');await aim(2064,2064,'plant')
  expect((await tile()).plant?.id).toBe('radish')
  await choose('can');await aim(2064,2064,'water')
  expect((await tile()).wet).toBe(60)
  await time(15);const state=await save()
  await p.reload();await c.waitFor()
  expect(await save()).toEqual(state)
  await time(30)
  expect((await tile()).plant?.progress).toBe(1)
  await choose('sickle')
  await aim(2064,2064,'harvest')
  expect((await tile()).plant).toBeNull()
  expect((await save()).pack.some(s=>s?.id==='radish')).toBe(true)
  await choose('sow_carrot');await aim(2064,2064)
  expect((await tile()).plant?.id).toBe('carrot')
  await choose('can')
  if(!mobile){
    for(let i=0;i<11;i++){await time(3);await aim(2064,2064)}
    expect((await save()).farm.water).toBe(0)
    await fill()
  }
  await time(122);expect((await tile()).plant!.dry).toBeGreaterThanOrEqual(60)
  await aim(2064,2064);expect((await tile()).plant!.dry).toBe(0)
  await time(240);expect((await tile()).plant!.dead).toBe(true)
  await choose('sickle');await aim(2064,2064)
  expect((await tile()).plant).toBeNull()
  await p.selectOption('#farmLab select','strawberry');await click('#farmLab button:first-of-type')
  await choose('sow_strawberry');await aim(2064,2064)
  await choose('can')
  for(const t of [60,60,30]){await aim(2064,2064);await time(t)}
  await choose('sickle');await aim(2064,2064)
  expect((await tile()).plant?.repeat).toBe(true)
  await choose('can');await aim(2064,2064);await time(45)
  expect((await tile()).plant?.progress).toBe(1)
  expect((await save()).farm.harvests).toBe(2)
  expect(await p.evaluate(k=>localStorage[k],db)).toBe('private normal walk')
  expect(errors).toEqual([])
}
for(const mobile of [false,true])test((mobile?'touch':'desktop')+' · reclaim, plant, refill, rescue, lose and regrow in an isolated garden',async({browser})=>{
  test.setTimeout(100000)
  const p=await browser.newPage({isMobile:mobile,hasTouch:mobile,viewport:mobile?{width:390,height:844}:{width:960,height:700}})
  try{await exercise(p,mobile)}finally{await p.close()}
})
test('active indoor time survives reload and pauses behind a menu and in a hidden document',async({page:p})=>{
  const d=fresh(42,{x:160,y:226})
  d.scene='shed';d.farm.found=true;d.farm.tiles['64,64']={...plot(0),wet:60}
  await p.addInitScript(({db,d})=>{localStorage[db]??=JSON.stringify(d)},{db,d})
  await p.goto(url);await p.locator('canvas[data-player]').waitFor()
  const elapsed=()=>p.evaluate(k=>JSON.parse(localStorage[k]).farm.time,db)
  await p.waitForTimeout(900)
  await p.click('#house')
  await p.evaluate(()=>dispatchEvent(new Event('pagehide')))
  const t=await elapsed()
  expect(t).toBeGreaterThan(0)
  await p.waitForTimeout(600)
  await p.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true});document.dispatchEvent(new Event('visibilitychange'))})
  await p.click('#close');await p.waitForTimeout(900)
  await p.evaluate(()=>dispatchEvent(new Event('pagehide')))
  expect(await elapsed()).toBe(t)
  await p.reload();await p.locator('canvas[data-player]').waitFor()
  expect(await elapsed()).toBe(t)
})
test('craft, improve the soil and plant supported beans beside a reserved vine',async({page:p})=>{
  test.setTimeout(45000)
  const d=fresh(42,{x:147,y:116})
  d.scene='shed'
  d.inside.edits['shed-bench']={...originals['shed-bench']!,rank:3}
  d.pack[0]={id:'wood',n:4};d.pack[1]={id:'fiber',n:4}
  d.pack[2]={id:'sow_bean',n:1};d.pack[3]={id:'sow_pumpkin',n:1}
  for(const id of ['61,64','62,64','64,64'])d.farm.tiles[id]=plot(0)
  await p.addInitScript(({d,db})=>{localStorage[db]??=JSON.stringify(d)},{d,db})
  await p.goto(url)
  const canvas=p.locator('canvas[data-player]')
  await canvas.waitFor()
  await p.click('#house')
  for(const name of ['shed-bench','craft','garden-trellis','garden-compost'])await p.click('[data-room="'+name+'"]')
  await p.click('#close')
  const jump=async(x:number,y:number)=>{
    await p.evaluate(detail=>dispatchEvent(new CustomEvent('playtest',{detail})),{x,y})
    await expect(canvas).toHaveAttribute('data-player',new RegExp('^'+x+'[.]000,'+y+'[.]000,'))
  }
  await jump(160,226);await p.click('#door')
  await expect(canvas).toHaveAttribute('data-room','outside')
  await p.waitForTimeout(400)
  await jump(2032,2064)
  const save=():Promise<Progress>=>p.evaluate(k=>JSON.parse(localStorage[k]),db)
  for(const id of ['compost','trellis','sow_bean','sow_pumpkin']){
    const pack=(await save()).pack
    const slot=pack.findIndex(s=>s?.id===id)
    expect(slot,id).toBeGreaterThanOrEqual(0)
    await p.keyboard.press(String(slot+1))
    if(id==='sow_pumpkin')await jump(2000,2064)
    const pos=await canvas.evaluate((c,x)=>{
      const [a=0,b=0]=c.dataset.origin!.split(',').map(Number)
      return [a+2*x,b+2*2064] as const
    },id==='sow_pumpkin'?1968:2064)
    await p.mouse.click(pos[0],pos[1])
    // Impact consumes the item before the action finishes. A slow frame
    // can leave the actor busy after a fixed wall-clock delay.
    await expect.poll(async()=>(await save()).pack[slot]?.n??0).toBe(pack[slot]!.n-1)
    await expect(canvas).toHaveAttribute('data-working','false')
  }
  const {tiles}=(await save()).farm
  expect(tiles['64,64']).toMatchObject({support:'trellis',fertility:'fertilized',plant:{id:'bean'}})
  expect(tiles['61,64']!.plant?.id).toBe('pumpkin')
  await p.reload();await canvas.waitFor()
  expect((await save()).farm.tiles['61,64']!.plant?.id).toBe('pumpkin')
})
