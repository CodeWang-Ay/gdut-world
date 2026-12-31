// Offline UI smoke test. GDUT_SHOTS optionally records the dock and chase camera.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import {chromium} from 'playwright'

const targets=process.argv.length>2?process.argv.slice(2):['jieyang','longdong']
const shots=process.env.GDUT_SHOTS
if(shots)await mkdir(shots,{recursive:true})
const args=['--enable-unsafe-swiftshader']
if(process.platform==='darwin')args.push('--enable-gpu','--use-angle=metal')
const browser=await chromium.launch({args})
async function check(id,mobile){
  const [main,alt,primary,backup]=id==='longdong'?
    ['北岸栈道码头','水上餐厅码头','rowingNorth','rowingCanteen']:
    ['景观塔码头','会议中心码头','rowingTower','rowingConference']
  const page=await browser.newPage({offline:true,reducedMotion:'reduce',isMobile:mobile,hasTouch:mobile,
    userAgent:mobile?'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148':undefined,
    viewport:mobile?{width:390,height:844}:{width:1360,height:800}})
  const errors=[]
  page.on('pageerror',error=>{errors.push(error.message);console.error(error)})
  const shot=async name=>{
    if(shots)await page.screenshot({path:join(shots,id+(mobile?'-mobile-':'-')+name+'.png')})
  }
  const speed=threshold=>page.waitForFunction(n=>Number(document.querySelector('#speed').firstElementChild.textContent)>=n,threshold)
  try{
    await page.goto(new URL('../dist/'+(mobile?'mobile':'campuses')+'/'+id+'.html',import.meta.url).href)
    await page.locator('#splash').waitFor({state:'hidden'})
    const selectDock=async key=>{
      if(mobile||key===primary||key===backup){
        const press=selector=>mobile?page.tap(selector):page.click(selector)
        await press('#catalog')
        await press('#places [data-go='+key+']')
      }else await page.click('footer [data-go='+key+']')
    }
    await selectDock('lake')
    await page.locator('#startRowing').waitFor()
    await selectDock('rowing')
    await page.locator('#focus h2').filter({hasText:'划船码头'}).waitFor()
    await page.waitForTimeout(1100)
    await shot('dock')
    if(mobile){
      await page.tap('#walk')
      await page.locator('#boardBoat').filter({hasText:'02'}).waitFor()
      await shot('boarding')
      await page.tap('#boardBoat')
    }else await page.click('#startRowing')
    await page.locator('#speed[data-vehicle="boat"]').waitFor()
    assert.match(await page.textContent('#speedModel'),/手划船.*02/)
    assert.match(await page.textContent('#act'),/靠岸下船/)
    assert.equal(await page.isVisible('#speedGears'),false)
    assert.equal(await page.isVisible('#car'),false)
    const course=page.locator('#boatCourse')
    await course.filter({hasText:main}).waitFor()
    assert.equal(await page.innerText('#walkingAt'),id==='longdong'?'洞平湖':'锡坑洋')
    assert.equal(await page.isVisible('#route'),false)
    for(const name of [alt,main]){
      if(mobile)await course.tap()
      else await page.keyboard.press('r')
      await course.filter({hasText:name}).waitFor()
    }
    const touch=mobile&&await page.context().newCDPSession(page)
    if(mobile){
      assert.match(await page.textContent('#phoneBoost'),/快划/)
      await page.tap('#phoneBoost')
      const {x,y,width,height}=await page.locator('#joy').boundingBox()
      await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x+width/2,y:y+height/2}]})
      await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+width/2,y:y+height*.08}]})
    }else{
      await page.keyboard.down('w')
      await speed(21)
      await page.keyboard.down('Shift')
    }
    await speed(31)
    await page.locator('#toast').waitFor({state:'hidden'})
    await shot('rowing')
    if(mobile){
      await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      await page.tap('#act')
    }else{
      await page.keyboard.up('Shift')
      await page.keyboard.up('w')
      const heading=await page.textContent('#heading')
      await page.keyboard.down('d')
      await page.waitForFunction(before=>document.querySelector('#heading').textContent!==before,heading)
      await page.keyboard.up('d')
      await page.keyboard.down('Space')
      await page.locator('#speed.braking').waitFor()
      await page.waitForFunction(()=>Number(document.querySelector('#speed').firstElementChild.textContent)<=1)
      await page.keyboard.up('Space')
      await page.keyboard.press('c')
      await page.locator('#cameraMode[aria-pressed=true]').waitFor()
      await page.keyboard.press('e')
    }
    await page.locator('#act').filter({hasText:'取消返航'}).waitFor()
    assert.match(await course.innerText(),/正在返航/)
    await page.locator('#boardBoat').waitFor()
    assert.equal(await course.isVisible(),false)
    assert.equal(await page.isVisible('#speed'),false)
    assert.match(await page.textContent('#boardBoat'),/02/)
    if(!mobile){
      await page.keyboard.press('e')
      await page.locator('#speed[data-vehicle="boat"]').waitFor()
      await page.keyboard.press('e')
      await page.locator('#boardBoat').waitFor()
      await page.keyboard.press('r')
      await page.locator('#list h2').filter({hasText:'选择导航终点'}).waitFor()
      await page.keyboard.press('Escape')
      await page.keyboard.press('f')
      await page.locator('#speed:not([data-vehicle="boat"])').waitFor()
      assert.match(await page.textContent('#act'),/下车/)
      await page.keyboard.press('m')
      await page.click('#places [data-go=rowing]')
      await page.locator('#boardBoat').waitFor()
      await page.keyboard.press('e')
      await page.locator('#speed[data-vehicle="boat"]').waitFor()
      await page.click('#walkExit')
      await page.click('footer [data-go=lake]')
      await page.click('#startRowing')
      await page.locator('#speed[data-vehicle="boat"]').waitFor()
      assert.match(await page.textContent('#act'),/靠岸下船/)
    }
    for(const [key,number,other] of [[primary,'05',alt],[backup,'08',main]]){
      if(mobile)await page.tap('#walkPlaces')
      else await page.keyboard.press('m')
      const place=page.locator('#places [data-go='+key+']')
      if(mobile)await place.tap()
      else await place.click()
      await page.locator('#boardBoat').filter({hasText:number}).waitFor()
      if(mobile)await page.tap('#boardBoat')
      else await page.keyboard.press('e')
      await course.waitFor()
      if(mobile)await course.tap()
      else await page.keyboard.press('r')
      await course.filter({hasText:other}).waitFor()
      await shot(key)
      if(mobile)await page.tap('#act')
      else await page.keyboard.press('e')
      await page.locator('#boardBoat').waitFor()
    }
    for(const [key,number] of [[primary,'05'],[backup,'08']]){
      if(mobile)await page.tap('#phoneBird')
      else await page.click('#walkExit')
      await selectDock(key)
      if(mobile)await page.tap('#startRowing')
      else await page.click('#startRowing')
      await course.waitFor()
      await page.locator('#speedModel').filter({hasText:number}).waitFor()
      if(mobile){
        for(const [width,height] of [[320,568],[844,390],[390,844]]){
          await page.setViewportSize({width,height})
          await page.waitForTimeout(200)
          const before=await course.innerText()
          await course.tap()
          assert.notEqual(await course.innerText(),before)
          await shot(key+'-'+width)
        }
      }
    }
    assert.deepEqual(errors,[])
    console.log(id,mobile?'mobile':'desktop','boarding, boost, return OK')
  }catch(error){
    await shot('error')
    throw error
  }finally{await page.close()}
}
try{
  for(const id of targets)for(const mobile of [false,true])await check(id,mobile)
}finally{await browser.close()}
