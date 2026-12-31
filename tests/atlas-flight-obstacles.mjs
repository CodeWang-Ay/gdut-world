// Fly the released pages with the keyboard and mouse, reading only the HUD.
import assert from 'node:assert/strict'
import {browser,page,errors,key,shot} from './game-browser.mjs'

// Surface heights come from the ceiling and floor at these indoor stops.
// The two outdoor stops face walls 21 m and 12 m away, respectively.
const routes=[
  ['longdong','lobby',7.05,3.41],
  ['dongfeng-road','class305',11.58,7.78],
  ['jieyang','skylight',35.15,29.35],
  ['shahe','tower'],
  ['panyu','library']
]
const read=selector=>page.locator(selector).evaluate(el=>Number(el.textContent))
const stopped=()=>page.waitForFunction(()=>Number(document.querySelector('#flightSpeed').textContent)===0)
async function hold(keys,action){
  for(const k of keys)await page.keyboard.down(k)
  try{await action()}finally{for(const k of keys)await page.keyboard.up(k)}
}
async function indoors(id,ceiling,floor){
  await page.waitForFunction(y=>Number(document.querySelector('#flightHeight').textContent)>y+2,floor)
  await stopped()
  const top=await read('#flightHeight')
  console.log(id,'ceiling',ceiling,'stopped at',top)
  assert.ok(top<ceiling-.2&&top>ceiling-.6,id+' 起飞穿过天花板或提前停住')
  // Pitch down so that an unconstrained follow boom would cross the ceiling.
  await page.mouse.move(600,200)
  await page.mouse.down()
  await page.mouse.move(600,650)
  await page.mouse.up()
  await page.locator('#flightMode').filter({hasText:'避障'}).waitFor({state:'attached'})
  await shot(id+'-ceiling')
  await key('c')
  await page.locator('#flightLens[aria-pressed=true]').waitFor()
  await hold(['q'],async()=>{
    await page.waitForFunction(y=>Number(document.querySelector('#flightHeight').textContent)<y-1,top)
    await stopped()
    const bottom=await read('#flightHeight')
    console.log(id,'floor',floor,'stopped at',bottom)
    assert.ok(bottom>floor+.2&&bottom<floor+.6,id+' 下降穿过地板或提前停住 '+bottom)
  })
  await shot(id+'-floor')
}
async function wall(id){
  // Wait for the automatic climb to begin before commanding a descent.
  await page.waitForFunction(()=>Number(document.querySelector('#flightHeight').textContent)>2)
  await hold(['q'],async()=>{
    await page.waitForFunction(()=>Number(document.querySelector('#flightHeight').textContent)===1.8)
    await stopped()
  })
  await key('3')
  // Sample before the first movement frame. At 84 m/s the drone reaches
  // both walls in <0.3 s, well before the world boundary.
  const readings=page.evaluate(()=>new Promise(resolve=>{
    const samples=[],deadline=performance.now()+5000
    let start
    function sample(t){
      const speed=Number(document.querySelector('#flightSpeed').textContent)
      if(speed>0)start??=t
      if(start!==undefined)samples.push(speed)
      if(t<deadline&&(samples.length<6||t-start<550))requestAnimationFrame(sample)
      else resolve(samples)
    }
    requestAnimationFrame(sample)
  }))
  await hold(['Shift','w'],async()=>{
    const samples=await readings
    console.log(id,'boost',Math.max(...samples),'at wall',samples.at(-1))
    assert.equal(Math.max(...samples),84)
    assert.ok(samples.at(-1)<2,id+' 持续加速穿过楼体')
    await shot(id+'-wall')
  })
  // Turn away in place. The follow camera would now sit inside the wall.
  for(let i=0;i<2;i++){
    await page.mouse.move(200,400)
    await page.mouse.down()
    await page.mouse.move(940,400)
    await page.mouse.up()
  }
  await page.locator('#flightMode').filter({hasText:'避障'}).waitFor({state:'attached'})
  await shot(id+'-retracted')
  await hold(['w'],()=>page.waitForFunction(()=>Number(document.querySelector('#flightSpeed').textContent)>55))
  await page.locator('#flightMode').filter({hasText:'跟拍'}).waitFor({state:'attached'})
}
try{
  for(const [id,place,ceiling,floor] of routes){
    await page.goto(new URL('../dist/campuses/'+id+'.html#walk',import.meta.url).href)
    await page.locator('#walking').waitFor()
    await key('m')
    await page.click('#list [data-go="'+place+'"]')
    await key('x')
    await page.locator('#flightReadout').waitFor()
    if(ceiling)await indoors(id,ceiling,floor)
    else await wall(id)
    await key('Escape')
    await page.locator('#walkGate').waitFor()
    assert.deepEqual(errors,[])
  }
}finally{await browser.close()}
