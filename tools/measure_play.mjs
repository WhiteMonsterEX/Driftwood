// Run against the loopback development server. The placement hook is
// compiled out of production. Sample real gameplay after the first draw.
import { chromium } from 'playwright'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try{
  for(const phone of [false,true]){
    const page=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1200,height:810},
      isMobile:phone,hasTouch:phone})
    await page.goto((process.env.PLAY_URL??'http://127.0.0.1:5173/Driftwood/')+'?playtest')
    const canvas=page.locator('canvas[data-player]')
    await canvas.waitFor()
    for(const [plot,x,y] of [['Hammock',545,992],['Meadow',768,704],['Cottage',1872,1989],
      ['Beach',5156,1848],['Salt marsh',4736,448],['Shallows',5432,1328]]){
      const result=await canvas.evaluate(async (el,{x,y})=>{
        const raf=()=>new Promise(requestAnimationFrame)
        window.dispatchEvent(new CustomEvent('playtest',{detail:{x,y}}))
        await raf();await raf()
        if(!el.dataset.player.startsWith(x+'.000,'+y+'.000,'))throw Error('Blocked sample')
        await new Promise(r=>setTimeout(r,400))
        const samples=[],draws=[],overhead=[],intervals=[]
        let last=await raf()
        // The same key events on both viewports isolate viewport cost.
        for(let i=0;i<90;i++){
          if(i%8===0){
            const right=(i/8)%2===0
            window.dispatchEvent(new KeyboardEvent('keyup',{code:right?'KeyA':'KeyD'}))
            window.dispatchEvent(new KeyboardEvent('keydown',{code:right?'KeyD':'KeyA'}))
          }
          const t=await raf()
          if(i>=10){
            const tick=Number(el.dataset.tickMs),draw=Number(el.dataset.drawMs)
            samples.push(tick);draws.push(draw);overhead.push(tick-draw)
            intervals.push(t-last)
          }
          last=t
        }
        window.dispatchEvent(new Event('blur'))
        const pair=a=>{
          a.sort((u,v)=>u-v)
          return [a[39],a[75]].map(n=>Number(n.toFixed(2)))
        }
        return {tick:pair(samples),draw:pair(draws),outsideDraw:pair(overhead),interval:pair(intervals)}
      },{x,y})
      console.log(JSON.stringify({plot,phone,...result}))
    }
    await page.close()
  }
}finally{await browser.close()}
