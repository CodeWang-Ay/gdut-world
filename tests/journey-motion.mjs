// Drive the built launcher from a tiny same-origin campus so each loading
// phase stays visible until the assertions finish, even on a fast machine.
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {chromium,devices} from 'playwright'
import {channel} from '../packages/travel/bridge.js'
import {campuses} from '../packages/travel/campuses.js'

const index=fileURLToPath(new URL('../dist/index.html',import.meta.url))
const browser=await chromium.launch()
async function check(id,mobile,reduced){
  const page=await browser.newPage({
    ...(mobile?devices['iPhone 13']:{viewport:{width:1032,height:647}}),
    reducedMotion:reduced?'reduce':'no-preference'
  })
  page.setDefaultTimeout(5000)
  const road=page.locator('#journey .road')
  const frame=page.frameLocator('#stage iframe').locator('#stub')
  const send=data=>frame.evaluate((_,message)=>parent.postMessage(message,location.origin),{channel,...data})
  async function looping(completed=false){
    await frame.waitFor({state:'attached'})
    assert.equal(await road.getAttribute('aria-valuenow'),completed?'100':null)
    assert.equal(await road.getAttribute('aria-hidden'),null)
    const motion=await road.locator('.coach').evaluate(el=>{
      const animation=el.getAnimations().find(a=>a instanceof CSSAnimation)
      if(!animation)return null
      const keys=animation.effect.getKeyframes()
      return {
        easing:getComputedStyle(el).animationTimingFunction,
        repeats:animation.effect.getTiming().iterations===Infinity,
        translates:keys.some(k=>k.transform?.includes('translate')),
        relayout:keys.some(k=>'left' in k||'width' in k)
      }
    })
    assert.deepEqual(motion,reduced?null:{easing:'linear',repeats:true,translates:true,relayout:false})
  }
  // Measure the painted distance after the transition. The bus can only
  // travel the road width minus its own width, while the line spans it all.
  async function position(percent,failed=false){
    await page.waitForFunction(({percent,failed})=>{
      const road=document.querySelector('#journey .road')
      const track=road.getBoundingClientRect()
      const bus=road.querySelector('.coach svg').getBoundingClientRect()
      if(percent!==100&&Math.abs(bus.left-track.left-(track.width-bus.width)*percent/100)>1)return false
      const line=getComputedStyle(road,'::after')
      if(failed)return line.content==='none'
      const scale=line.transform==='none'?1:new DOMMatrixReadOnly(line.transform).a
      return Math.abs(parseFloat(line.width)*scale-track.width*percent/100)<1
    },{percent,failed})
  }
  async function progress(loaded,done){
    const percent=loaded/10
    await send({type:'load-progress',loaded,bytes:1000,done,total:4})
    await page.locator('.road[aria-valuenow="'+percent+'"]').waitFor()
    await position(percent)
  }
  try{
    await page.route('**/*',route=>{
      const path=new URL(route.request().url()).pathname
      if(path==='/')return route.fulfill({path:index,contentType:'text/html'})
      if(path==='/'+(mobile?'mobile':'campuses')+'/'+id+'.html')
        return route.fulfill({body:'<body id="stub"></body>',contentType:'text/html'})
      return route.fulfill({status:204})
    })
    await page.goto('https://journey.test/')
    await page.click('.stop[data-id="'+id+'"]')
    await page.click('#gate')
    await looping()
    await progress(370,1)
    await send({type:'startup-error',reason:'network'})
    await page.locator('#retry').waitFor()
    assert.equal(await road.getAttribute('aria-hidden'),'true')
    assert.equal(await road.getAttribute('aria-valuenow'),null)
    await position(50,true)
    await page.click('#retry')
    await looping()
    await progress(630,2)
    // The last download transition may still be in flight when scene setup
    // starts. It must not compete with the loop for the same transform.
    assert.equal(await road.locator('.coach').evaluate(el=>getComputedStyle(el).transitionDuration),'0s')
    await send({type:'load-progress',loaded:975,bytes:1000,done:3,total:4})
    await page.locator('.road[aria-valuenow="97"]').waitFor()
    await progress(1000,4)
    await looping(true)
    assert.match(await page.innerText('#status'),/构建/)
    console.log('PASS',id,mobile?'mobile':'desktop',reduced?'reduced motion':'motion')
  }finally{await page.close()}
}

try{
  for(const [i,{id}] of campuses.entries())await check(id,i%2===1,i>=4)
}finally{await browser.close()}
