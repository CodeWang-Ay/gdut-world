// Run after npm run build with Playwright and Chromium available.
// node tools/performance.mjs [dist] [desktop|mobile|both] [screenshot directory]
import {resolve} from 'node:path'
import {performance} from 'node:perf_hooks'
import assert from 'node:assert/strict'

const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const [dist='dist',profile='both',screens]=process.argv.slice(2)
const scenarios={
  desktop:{width:800,height:540,cpu:1},
  mobile:{width:390,height:844,cpu:2}
}
assert.ok(profile==='both'||Object.hasOwn(scenarios,profile))
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,
  args:['--enable-unsafe-swiftshader','--enable-webgl','--mute-audio']})
async function measure(name,{width,height,cpu}){
  const mobile=name==='mobile'
  const page=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile,
    reducedMotion:'reduce',locale:'zh-CN',deviceScaleFactor:1})
  page.setDefaultTimeout(240000)
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  page.on('requestfailed',r=>errors.push(r.url().slice(0,120)))
  // Local files with hosted URLs, no HTTP cache, external network or server.
  await page.route('**/*',async route=>{
    const url=new URL(route.request().url())
    const file=url.pathname.slice(1)||'index.html'
    if(url.hostname!=='gdut.test'||!/^(index\.html|assets\/[\w.-]+)$/.test(file))return route.abort()
    return route.fulfill({path:resolve(dist,file)})
  })
  const cdp=await page.context().newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:cpu})
  let peak=0,peakBuffers=0,samples=0,collect=true
  async function sample(){
    while(collect){
      const {usedSize,backingStorageSize}=await cdp.send('Runtime.getHeapUsage')
      peak=Math.max(peak,usedSize)
      peakBuffers=Math.max(peakBuffers,backingStorageSize)
      samples++
      await new Promise(r=>setTimeout(r,250))
    }
  }
  const timer=sample()
  try{
    await page.goto('http://gdut.test/#gate-plan',{waitUntil:'domcontentloaded'})
    const dom=await page.evaluate(()=>performance.getEntriesByType('navigation')[0].domContentLoadedEventStart)
    await page.waitForSelector('#opening.landed',{state:'attached'})
    const loaded=await page.evaluate(()=>performance.now())
    assert.ok(await page.locator('#replay').isVisible(),'Missing globe texture')
    await page.evaluate(()=>document.querySelector('#launch').click())
    await page.waitForFunction(()=>document.querySelector('#districtMap').textContent==='二楼镂空俯视')
    const start=performance.now()
    // Force the real 3D map to redraw on each frame, at alternating zooms.
    const times=await page.evaluate(async()=>{
      const canvas=document.querySelector('#game'),times=[]
      for(let i=0;i<15;i++){
        canvas.dispatchEvent(new WheelEvent('wheel',{deltaY:i%2?12:-12,cancelable:true}))
        await new Promise(requestAnimationFrame)
        times.push(performance.now())
      }
      return times.slice(2)
    })
    const measured=times.at(-1)-times[0]
    const intervals=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b)
    assert.deepEqual(errors,[])
    const mib=n=>Math.round(n/1048576)
    console.log(JSON.stringify({name,width,height,cpu,version:browser.version(),domMs:Math.round(dom),
      readyMs:Math.round(loaded),samples,peakHeapMiB:mib(peak),peakBackingMiB:mib(peakBuffers),
      frames:intervals.length,frameMedianMs:Math.round(intervals[Math.floor(intervals.length/2)]),
      fps:+(intervals.length*1000/measured).toFixed(2),elapsedMs:Math.round(performance.now()-start)}))
    if(screens)await page.screenshot({path:resolve(screens,name+'.png'),animations:'disabled'})
  }finally{
    collect=false
    await timer
    await page.close()
  }
}
try{
  for(const [name,config] of Object.entries(scenarios))if(profile==='both'||name===profile)await measure(name,config)
}finally{await browser.close()}
