import { test,expect } from '@playwright/test'
import { fresh,type Progress } from '../../src/core/progress'
import { bank,landing } from '../../src/world/cavern'
import { give,count } from '../../src/entities/inventory'
import { originals } from '../../src/data/interior'
const key='driftwood.walk.42'
for(const mobile of [false,true])test('a seam, a second look and a use · '+(mobile?'touch':'keyboard'),async({browser})=>{
  test.setTimeout(95000)
  const page=await browser.newPage(mobile?{hasTouch:true,isMobile:true,viewport:{width:360,height:720}}:{})
  const c=page.locator('canvas[data-player]')
  const d=fresh(42,bank)
  d.cave=landing
  give(d.pack,'pick',1);give(d.pack,'wood',6);give(d.pack,'fiber',4)
  d.inside.edits['shed-bench']={...originals['shed-bench']!,rank:3}
  const raw=JSON.stringify({...d,version:4,book:undefined,mine:undefined})
  await page.addInitScript(({raw,key})=>{localStorage[key]??=raw},{raw,key})
  const data=():Promise<Progress>=>page.evaluate(k=>JSON.parse(localStorage[k]),key)
  const go=async(x:number,y:number)=>{
    await page.evaluate(detail=>dispatchEvent(new CustomEvent('playtest',{detail})),{x,y})
    await expect(c).toHaveAttribute('data-player',new RegExp('^'+x+'[.]000,'+y+'[.]000,'))
  }
  const click=async(id:string)=>mobile?page.tap(id):page.click(id)
  const session=await page.context().newCDPSession(page)
  async function hold(id:'stone'|'iron'){
    const n=count((await data()).pack,id)
    if(mobile){
      const b=(await page.locator('#use').boundingBox())!
      await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]})
    }else await page.keyboard.down('e')
    await expect.poll(async()=>count((await data()).pack,id),{timeout:10000}).toBeGreaterThan(n)
    if(mobile)await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    else await page.keyboard.up('e')
  }
  async function shed(){
    await go(450,651)
    await page.keyboard.down('s')
    await expect(c).toHaveAttribute('data-room','outside')
    await page.keyboard.up('s')
    await page.waitForTimeout(720)
    await go(2064,1873)
    await click('#door')
    await expect(c).toHaveAttribute('data-room','shed')
    await page.waitForTimeout(720)
    await click('#house');await click('[data-room=samples]')
  }
  await page.goto('./?playtest&geology')
  await expect(c).toHaveAttribute('data-room','cavern',{timeout:18000})
  await go(420,581);await hold('stone')
  expect(await page.evaluate(k=>localStorage[k+'.pre-mining'],key)).toBe(raw)
  await go(492,518)
  await click('#use');await click('#leave')
  expect((await data()).mine.seams['iron-0']!.damage).toBe(0)
  if(!mobile){
    await click('#use');await click('#break')
    await expect.poll(async()=>(await data()).mine.seams['iron-0']!.due,{timeout:10000}).toBeGreaterThan(0)
    expect(count((await data()).pack,'iron')).toBe(0)
    await page.close();return
  }
  await shed()
  await click('[data-room=refit]')
  expect((await data()).mine.fitted).toBe(true)
  await click('#close');await click('#door')
  await expect(c).toHaveAttribute('data-room','outside')
  await page.waitForTimeout(750)
  await go(976,874);await page.keyboard.down('w')
  await expect(c).toHaveAttribute('data-room','cavern')
  await page.keyboard.up('w');await page.waitForTimeout(720)
  await go(492,518);await hold('iron')
  const amount=count((await data()).pack,'iron')
  await page.reload()
  await expect(c).toHaveAttribute('data-room','cavern',{timeout:18000})
  await expect(page.locator('#hotbar')).toContainText('1')
  expect(count((await data()).pack,'iron')).toBe(amount)
  await click('#menu');await click('#notes')
  const before=await c.getAttribute('data-player')
  await page.keyboard.down('d');await page.waitForTimeout(180);await page.keyboard.up('d')
  expect(await c.getAttribute('data-player')).toBe(before)
  await click('.folio nav button:nth-child(3)')
  await click('.turn button:last-child')
  await expect(page.locator('.spread')).toContainText('Rust-streaked')
  await expect(page.locator('.spread')).not.toContainText('Iron ore')
  await page.setViewportSize({width:812,height:375})
  await expect(page.locator('article')).toHaveCount(2)
  expect(await page.evaluate(()=>visualViewport?.scale)).toBe(1)
  await click('#close')
  await shed()
  await click('[data-room=study-iron]')
  if((await data()).book.knowledge.iron<3)await click('[data-room=study-iron]')
  await expect(page.locator('#sheet')).toContainText('Iron ore')
  await click('#close');await go(156,119)
  await click('#house');await click('[data-room=shed-bench]');await click('[data-room=craft]')
  await click('[data-room=joinery-portrait]')
  expect(count((await data()).pack,'portrait')).toBe(1)
  await page.close()
})
