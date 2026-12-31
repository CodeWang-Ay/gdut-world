// Check the rendered road in the offline pages, not just the two switches.
import assert from 'node:assert/strict'
import {campuses} from '../packages/travel/campuses.js'
import {root,browser,page,errors,inside,shot,key,active,enter} from './game-browser.mjs'

// At the default 1200 × 800 chase view these strips are above the AE86's
// roof, below the horizon, and clear of the HUD. Keep the car stationary.
async function road(id,mode){
  await active('popupSwitch',mode!=='off')
  await active('highBeam',mode==='high')
  await page.waitForTimeout(800) // The bulbs only light after the lids rise.
  assert.deepEqual(errors,[])
  await shot(id+'-'+mode)
  const png=await page.screenshot({clip:{x:520,y:270,width:160,height:130}})
  return page.evaluate(async bytes=>{
    const image=new Image()
    image.src='data:image/png;base64,'+bytes
    await image.decode()
    const ctx=new OffscreenCanvas(image.width,image.height).getContext('2d')
    ctx.drawImage(image,0,0)
    function brightness(x,y,w,h){
      const data=ctx.getImageData(x,y,w,h).data
      let sum=0
      for(let i=0;i<data.length;i+=4)sum+=data[i]+2*data[i+1]+data[i+2]
      return Math.round(sum/data.length)
    }
    return {near:brightness(0,90,160,40),far:brightness(40,4,80,36)}
  },png.toString('base64'))
}

try{
  for(const {id,name} of campuses.slice(1)){
    if(process.argv.length>2&&!process.argv.slice(2).includes(id))continue
    await page.goto(root)
    await enter(id)
    await key('k')
    await inside('[data-model=ae86]').click()
    await inside('#driveNow').click()
    await active('car')
    await page.mouse.move(320,270)
    if(await inside('#night').getAttribute('aria-pressed')!=='true')await key('n')
    await active('night')
    await active('popupSwitch')
    await key('l')
    const off=await road(id,'off')
    await key('l')
    const low=await road(id,'low')
    await key('i')
    const high=await road(id,'high')
    console.log(name,{off,low,high})
    assert.ok(low.near>off.near+12,name+' 跳灯未照亮近处路面')
    assert.ok(high.far>low.far+6,name+' 切至远光后远处路面没有变亮')
    assert.ok(high.near>=low.near-3,name+' 远光丢失了近处照明')
  }
}finally{await browser.close()}
