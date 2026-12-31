// Exercise the released offline pages. Check the actual render, including
// the P-key PNG path, so a visible toolbar alone cannot pass this test.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {campuses} from '../packages/travel/campuses.js'
import {browser,page,errors,key,shot} from './game-browser.mjs'

const settle=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
// Tap the mix at the actual Web Audio destination, after the global mute gate.
// Chromium can run these checks even on a machine without speakers.
function monitorAudio(){
  const meters=[],samples=new Float32Array(2048)
  const connect=AudioNode.prototype.connect
  AudioNode.prototype.connect=function(output,...args){
    if(output===this.context.destination){
      const meter=this.context.createAnalyser()
      connect.call(this,meter)
      meters.push(meter)
    }
    return connect.call(this,output,...args)
  }
  window.flightLevel=()=>Math.max(0,...meters.map(meter=>{
    if(meter.context.state!=='running')return 0
    meter.getFloatTimeDomainData(samples)
    return Math.sqrt(samples.reduce((sum,v)=>sum+v*v,0)/samples.length)
  }))
}
const audible=on=>page.waitForFunction(on=>on?window.flightLevel()>.002:window.flightLevel()<.0001,on,{timeout:5000})
const pressed=(id,value=true)=>page.locator('#'+id+'[aria-pressed='+value+']').waitFor()
const speedIs=speed=>page.waitForFunction(speed=>Number(document.querySelector('#flightSpeed').textContent)===speed,speed,{timeout:7000})
async function pixels(photo=false){
  await settle()
  let bytes
  if(photo){
    const download=page.waitForEvent('download')
    await key('p')
    bytes=await readFile(await (await download).path())
  }else bytes=await page.screenshot()
  return page.evaluate(async png=>{
    const image=new Image()
    image.src='data:image/png;base64,'+png
    await image.decode()
    const w=image.width,h=image.height
    const ctx=new OffscreenCanvas(w,h).getContext('2d')
    ctx.drawImage(image,0,0)
    const data=ctx.getImageData(0,0,w,h).data
    // The #5effdc tail strip is slightly darker under the lower HUD
    // gradient in automatic flight. The exported photo has no overlay.
    let tail=0
    for(let y=Math.floor(h*.54);y<h*.88;y++)for(let x=Math.floor(w*.46);x<w*.54;x++){
      const i=(y*w+x)*4
      const g=data[i+1]
      if(g>203&&Math.abs(data[i]-.37*g)<5&&Math.abs(data[i+2]-.865*g)<5)tail++
    }
    // Estimate pixel-scale grain only on low-contrast patches. Exclude
    // building edges, markings, the sky and the top control bar.
    function light(x,y){
      const i=(y*w+x)*4
      return (data[i]+2*data[i+1]+data[i+2])/4
    }
    let patches=0,error=0
    for(let y=Math.floor(h*.2);y<h-18;y+=14)for(let x=10;x<w-22;x+=14){
      let low=255,high=0,sum=0
      for(let j=y;j<y+12;j++)for(let i=x;i<x+12;i++){
        const p=light(i,j)
        low=Math.min(low,p);high=Math.max(high,p)
        sum+=Math.abs(p-(light(i-1,j)+light(i+1,j)+light(i,j-1)+light(i,j+1))/4)
      }
      if(high-low<42){patches++;error+=sum/144}
    }
    return {tail,patches,grain:error/patches}
  },bytes.toString('base64'))
}
async function checkFlight(id,mode){
  await pressed('freeFly')
  await pressed('flightFollow')
  await audible(true)
  if(mode==='free'){
    await page.waitForFunction(()=>parseFloat(document.querySelector('#flightHeight').textContent)>=25)
    await speedIs(0)
    await audible(true)
  }else await page.locator('#flightSite').waitFor()
  assert.ok((await pixels()).tail>10,id+' '+mode+' 看不到无人机')
  await shot(id+'-'+mode)
  await key('c')
  await pressed('flightLens')
  await audible(true)
  assert.equal((await pixels()).tail,0,id+' 第一视角残留机身')
  await page.click('#flightZoom')
  assert.equal(await page.innerText('#flightZoom'),'2×')
  await page.click('#flightSteady')
  await pressed('flightSteady')
  await page.click('#flightFollow')
  assert.ok((await pixels(true)).tail>10,id+' 跟拍照片缺少无人机')
  await key('u')
  await page.locator('#soundToggle[aria-checked=false]').waitFor()
  await audible(false)
  await page.click('#soundToggle')
  await audible(true)
  if(mode==='free'){
    await page.keyboard.down('w')
    try{
      await speedIs(30)
      await key('1')
      await speedIs(10)
      await page.click('#flightGears button:last-child')
      await speedIs(60)
      await page.keyboard.down('Shift')
      await speedIs(84)
    }finally{
      await page.keyboard.up('Shift')
      await page.keyboard.up('w')
    }
    await speedIs(0)
  }
  await key('Escape')
  await page.locator('#walkGate').waitFor()
  await audible(false)
  assert.equal(await page.locator('#flightReadout').isVisible(),false)
}

try{
  await page.addInitScript(monitorAudio)
  await page.setViewportSize({width:1400,height:840})
  for(const {id,name} of campuses.slice(1)){
    await page.goto(new URL('../dist/campuses/'+id+'.html#walk',import.meta.url).href)
    await page.locator('#walking').waitFor()
    const at=await page.locator('#walkingAt').innerText()
    await key('x')
    await checkFlight(id,'free')
    // H now starts the closed-loop film. Pick one landmark to test the
    // separate automatic drone orbit, including its flight instruments.
    await page.click('#flightMenu')
    const first=page.locator('#flightList button').first()
    const landmark=await first.innerText()
    await first.click()
    await page.locator('body[data-camera=fly] #flightSite').filter({hasText:landmark}).waitFor()
    await checkFlight(id,'fly')
    await key('v')
    // V now opens the campus overview. Reframe the saved location for
    // the same low-altitude shot after the 450 ms glide.
    await page.click('#currentLocation')
    await page.waitForTimeout(500)
    const {tail,patches,grain}=await pixels()
    await audible(false)
    assert.equal(tail,0,id+' 鸟瞰残留机身')
    assert.ok(patches>400&&grain<1.3,id+' 地面高频亮度偏差 '+grain)
    await key('Escape')
    await page.locator('#walkGate').waitFor()
    assert.equal(await page.locator('#walkingAt').innerText(),at)
    assert.deepEqual(errors,[])
    console.log(name+' 飞行仪表、换挡、旋翼声、静音、视角和拍照通过，鸟瞰采样 '+patches+' 块，平均亮度偏差 '+grain.toFixed(2))
  }
}finally{await browser.close()}
