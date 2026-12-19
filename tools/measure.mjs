import {chromium} from 'playwright'
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try{
for(const phone of [false,true]){
 const p=await b.newPage({isMobile:phone,hasTouch:phone,viewport:phone?{width:390,height:844}:{width:1200,height:810}})
 p.on('pageerror',e=>console.log(e))
 const t=Date.now()
 await p.goto('http://127.0.0.1:4180/Driftwood/?guide')
 await p.waitForSelector('body[data-scene=grass] canvas',{timeout:20000})
 const c=p.locator('canvas')
 const ready=Date.now()-t
 await p.waitForTimeout(220)
 const initial=await c.getAttribute('data-draw-ms')
 await p.click('[data-zoom="1"]')
 for (const plot of ['1','17','10','11','15']){
 await p.click('#open-guide'); await p.selectOption('#plot',plot)
 await p.waitForTimeout(350)
 const jump=await c.getAttribute('data-move-ms')
 const stats=await c.evaluate(async el=>{
  const frames=[],draws=[]
  let t
  for(let i=0;i<85;i++){
   window.dispatchEvent(new KeyboardEvent('keydown',{key:(i%8<4?'ArrowRight':'ArrowLeft')}))
   const now=await new Promise(requestAnimationFrame)
   if(i>=5){frames.push(now-t);draws.push(Number(el.dataset.drawMs))}
   t=now
  }
  function quantiles(samples){
   const sorted=samples.sort((a,b)=>a-b)
   return [sorted[39],sorted[75]].map(n=>n.toFixed(2))
  }
  return {raf:quantiles(frames),draw:quantiles(draws),visible:el.dataset.visible,chunks:el.dataset.chunks}
 })
 console.log(JSON.stringify({plot,chromium:b.version(),phone,ready,initial,jump,...stats}))
 }
 await p.close()
}
}finally{await b.close()}
