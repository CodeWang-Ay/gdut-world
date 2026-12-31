// Exercise one identical car and the same in-world inspection controls at every gate.
import assert from 'node:assert/strict'
import {campuses} from '../packages/travel/campuses.js'
import {root,browser,page,errors,inside,shot,key,active,enter} from './game-browser.mjs'

const click=id=>inside('#'+id).click()
const visible=id=>inside('#'+id).waitFor()
const desktop={width:1200,height:800}
const crop=()=>page.screenshot({clip:{x:330,y:270,width:540,height:300}})
async function checkBar(){
  const bar=await inside('#showControls').boundingBox()
  const {width,height}=page.viewportSize()
  assert.ok(Math.abs(bar.x+bar.width/2-width/2)<2&&bar.y>height*.55,'展示菜单应在底部居中')
  for(const id of ['spin','showPopups','capture','endShow']){
    const button=inside('#'+id)
    await button.click({trial:true})
    const b=await button.boundingBox()
    assert.ok(b.x>=0&&b.y>=0&&b.x+b.width<=width+1&&b.y+b.height<=height+1,id+' 超出屏幕 '+width+'×'+height)
  }
}
try{
  for(const {id,name} of campuses){
    if(process.argv.length>2&&!process.argv.slice(2).includes(id))continue
    await page.setViewportSize(desktop)
    await page.goto(root)
    await enter(id)
    await key('k')
    await inside('[data-model=mx5]').click()
    await click('driveNow')
    await visible('offroadToggle')
    if(id==='longdong'){
      await key('c')
      await active('cameraMode')
    }
    await key('o')
    await visible('showControls')
    await active('spin')
    assert.match(await inside('#showName').innerText(),/MX-5/)
    assert.equal(await inside('#spin').innerText(),'暂停环绕')
    assert.equal(await inside('#compass').isVisible(),false)
    await checkBar()
    await click('spin')
    await active('spin',false)
    await shot(id+'-inspection')
    const lights=await inside('#showPopups').getAttribute('aria-pressed')==='true'
    await click('showPopups')
    await active('showPopups',!lights)
    await key('l')
    await active('showPopups',lights)
    await click('spin')
    await active('spin')
    await page.mouse.move(480,380)
    await page.mouse.down()
    try{await page.mouse.move(640,400,{steps:6})}finally{await page.mouse.up()}
    await active('spin',false)
    assert.equal(await inside('#spin').innerText(),'自动环绕')
    // Compare the car itself, leaving the menu and the launcher outside the crop.
    await page.waitForTimeout(180)
    const before=await crop()
    await page.mouse.wheel(0,-340)
    await page.waitForTimeout(240)
    assert.ok(!before.equals(await crop()),name+' 滚轮没有改变镜头')
    await active('spin',false)
    await shot(id+'-inspection-zoom')
    if(id==='longdong'){
      const [photo]=await Promise.all([page.waitForEvent('download'),click('capture')])
      assert.match(photo.suggestedFilename(),/\.png$/i)
      assert.equal(await photo.failure(),null)
      for(const [width,height] of [[390,844],[320,700],[568,320]]){
        await page.setViewportSize({width,height})
        await page.waitForTimeout(200)
        await checkBar()
        await shot('inspection-'+width)
      }
      await page.setViewportSize(desktop)
      await click('endShow')
    }else await key('Escape')
    await visible('offroadToggle')
    assert.equal(await inside('#showControls').isVisible(),false)
    await active('popupSwitch',lights)
    if(id==='longdong'){
      await active('cameraMode')
      await key('e')
      await visible('boardRide')
      await click('inspect')
      await visible('showControls')
      assert.equal(await inside('#showName').innerText(),'主角')
      assert.equal(await inside('#showPopups').isVisible(),false)
      await key('o')
      await visible('boardRide')
      await key('b')
      await active('bike')
      await key('o')
      await visible('showControls')
      assert.match(await inside('#showName').innerText(),/单车/)
      assert.equal(await inside('#showPopups').isVisible(),false)
      await key('Escape')
      await active('bike')
      // A right drag in normal play is temporary and keeps the riding HUD.
      await visible('walkGate')
      await page.mouse.move(480,380)
      await page.mouse.down({button:'right'})
      try{await page.mouse.move(655,380,{steps:6})}finally{await page.mouse.up({button:'right'})}
      await page.waitForTimeout(220)
      const side=await crop()
      assert.equal(await inside('#showControls').isVisible(),false)
      await key('Escape')
      await page.waitForTimeout(240)
      await visible('walkGate')
      assert.ok(!side.equals(await crop()),'右键环绕退出后未恢复跟拍')
    }
    assert.deepEqual(errors,[])
    console.log('PASS',name+'校区环绕展示、跳灯、拖动、缩放和退出')
  }
}finally{await browser.close()}
