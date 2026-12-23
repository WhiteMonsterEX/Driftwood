import { test,expect } from '@playwright/test'
import { defaults } from '../../src/world/cavern'

for(const mobile of [false,true])test('walk through thresholds '+(mobile?'touch':'keyboard'),async({browser})=>{
  test.setTimeout(65000)
  const p=await browser.newPage(mobile?{hasTouch:true,isMobile:true,viewport:{width:390,height:810}}:{})
  await p.goto('/Driftwood/?playtest&geology')
  const c=p.locator('canvas[data-player]')
  await c.waitFor()
  const session=await p.context().newCDPSession(p)
  async function walk(dy:number,name:string){
    const key=dy<0?'w':'s'
    if(mobile){
      const box=(await p.locator('#stick').boundingBox())!
      await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height*(.5+dy*.32)}]})
    }else await p.keyboard.down(key)
    await expect(c).toHaveAttribute('data-room',name,{timeout:9000})
    if(mobile)await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    else await p.keyboard.up(key)
    // data-room changes midway through the fade. mountRooms resets input
    // again 150 ms after fade-in, before accepting the reverse crossing.
    await p.waitForTimeout(defaults.fade+150+50)
    await expect(c).toHaveAttribute('data-room',name)
  }
  for(const [x,y,name] of [[1872,1945,'cottage'],[2064,1873,'shed'],[976,874,'cavern']] as const){
    await p.evaluate(detail=>dispatchEvent(new CustomEvent('playtest',{detail})),{x,y})
    await expect(c).toHaveAttribute('data-player',new RegExp('^'+x+'[.]000,'))
    await walk(-1,name)
    if(name==='cavern'){
      await p.reload()
      await expect(c).toHaveAttribute('data-room','cavern',{timeout:12000})
      await p.click('#menu');await p.getByText('Tune cavern').click()
      await p.locator('#geology input').first().fill('1.5')
      const gain=p.getByRole('slider',{name:'Formation brightness'})
      await gain.fill('0.5')
      await expect(gain).toHaveValue('0.5')
      await p.locator('#geology button').filter({hasText:'Reset'}).click()
      await expect(p.locator('#geology input').first()).toHaveValue('0.2')
      await expect(gain).toHaveValue('1')
      await p.locator('#geology button').first().click()
      await expect(p.locator('#geology input')).toHaveCount(15)
      const jump=async(x:number,y:number)=>{
        await p.evaluate(detail=>dispatchEvent(new CustomEvent('playtest',{detail})),{x,y})
        await expect(c).toHaveAttribute('data-player',new RegExp('^'+x+'[.]000,'+y+'[.]000,'))
      }
      await jump(450,345)
      const state=async()=>c.evaluate(el=>(el as HTMLElement).dataset.player!.split(',').map(Number))
      if(mobile){
        const box=(await p.locator('#stick').boundingBox())!
        await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height*.14}]})
      }else await p.keyboard.down('w')
      await expect.poll(async()=> (await state())[1]).toBeLessThan(289)
      await expect.poll(async()=> (await state())[3]).toBe(0)
      const [,y,depth]=await state()
      expect(y).toBeGreaterThan(260)
      expect(depth).toBeGreaterThan(1)
      expect(depth).toBeLessThanOrEqual(1.35)
      if(mobile)await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      else await p.keyboard.up('w')
      await jump(450,613)
    }
    await walk(1,'outside')
  }
  await p.close()
})
