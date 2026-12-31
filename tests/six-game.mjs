// Travel through every campus in a custom car. All actions go through the actual
// rendered interface. Inspect storage only to verify what survives frame changes.
import assert from 'node:assert/strict'
import {campuses} from '../packages/travel/campuses.js'
import {campusSpots} from '../packages/profile/landmarks.js'
import {root,browser,page,errors,inside,shot,key,active,profile,enter} from './game-browser.mjs'

async function moveUntil(selector,pattern){
  await page.keyboard.down('w')
  try{await inside(selector).filter({hasText:pattern}).waitFor()}
  finally{await page.keyboard.up('w')}
}
async function depart(){
  await key('9')
  await page.locator('#drive').waitFor()
  assert.deepEqual(errors,[])
}
try{
  await page.goto(root)
  await enter('longdong')
  await key('k')
  await inside('[data-model="mx5"]').click()
  await inside('[data-color="208ac7"]').click()
  await inside('#plateNumber').fill('GD066')
  await inside('[data-interior=ivory]').click()
  await inside('#driveNow').click()
  await active('car')
  await depart()
  const route=campuses.slice(2)
  for(const [index,{id,name}] of route.entries()){
    await enter(id,'drive')
    await active('car')
    assert.match(await inside('#speedModel').innerText(),/MX-5/)
    await inside('#garage').click()
    await inside('#plateNumber').waitFor()
    assert.equal(await inside('#platePreview').innerText(),'粤A·GD066')
    assert.equal(await inside('[data-interior=ivory]').getAttribute('aria-pressed'),'true')
    assert.equal(await inside('#chips [aria-pressed=true]').getAttribute('data-color'),'208ac7')
    await inside('#closePlay').click()
    await moveUntil('#speed:has(#gear:text-is("D")) strong',/[1-9]/)
    await page.keyboard.down('Space')
    try{await inside('#speed:has(#gear:text-is("P")) strong').filter({hasText:'00'}).waitFor()}
    finally{await page.keyboard.up('Space')}
    await shot(id+'-drive')
    await key('e')
    await active('car',false)
    await key('r')
    await active('cameraMode',false)
    await key('c')
    await active('cameraMode')
    await key('c')
    await active('cameraMode',false)
    await shot(id+'-walk')
    await key('y')
    await active('fireworks')
    await active('night')
    if(process.env.GDUT_SHOTS)await page.waitForTimeout(5100)
    await shot(id+'-sky')
    await key('y')
    await active('fireworks',false)
    await key('n')
    await active('night',false)
    await inside('#eggs').click()
    assert.equal(await inside('#clues button').count(),6)
    assert.equal(await inside('#medalProgress span').count(),6)
    assert.equal(await inside('#medalProgress [aria-current]').getAttribute('data-campus'),id)
    for(const c of route.slice(0,index)){
      assert.match(await inside('#medalProgress [data-campus="'+c.id+'"]').textContent(),/1 \/ 6/)
    }
    await shot(id+'-book')
    await inside('#clues button').first().click()
    await moveUntil('#medalCount',/1\/6/)
    await key('r')
    await key('b')
    await active('bike')
    await moveUntil('#speed:has(#gear:text-is("D")) strong',/[1-9]/)
    await key('e')
    await active('bike',false)
    await key('r')
    await key('f')
    await active('car')
    await depart()
    assert.deepEqual((await profile())[id],[campusSpots[id][0].id])
    console.log('通过',name,'驾驶、人物、烟花、校徽、骑行')
  }
  await enter('university-town','drive')
  await inside('body.driving #speedModel').filter({hasText:'MX-5'}).waitFor()
  await key('k')
  await inside('[data-tab=eggs]').click()
  for(const c of route)assert.match(await inside('#campusMedals [data-campus="'+c.id+'"]').textContent(),/1 \/ 6/)
  await shot('town-album')
  await inside('#leaveSet').click()
  await depart()
  await enter('longdong','drive')
  await active('car')
  assert.match(await inside('#speedModel').innerText(),/MX-5/)
  // Return by bicycle through all four new campuses, including a small viewport.
  await page.setViewportSize({width:390,height:844})
  await inside('#bike').click()
  await active('bike')
  for(const {id} of route){
    await page.click('#switch')
    await enter(id,'drive')
    await active('bike')
    await shot(id+'-mobile')
    // The compact toolbar hides its counter. Open the visible album to check
    // both the current campus's count and the exact clue we collected.
    await inside('#morePlay').click()
    await inside('#eggs').click()
    assert.match(await inside('#medalProgress [aria-current]').innerText(),/1 \/ 6/)
    assert.match(await inside('#clues button').first().innerText(),/已收集/)
    await shot(id+'-mobile-book')
    await inside('#closePlay').click()
    await active('bike')
  }
  await page.click('#home')
  await page.locator('#record').waitFor()
  await page.reload()
  await page.locator('#record').waitFor()
  assert.match(await page.locator('#record').textContent(),/6 \/ 6/)
  const saved=await profile()
  for(const c of route)assert.deepEqual(saved[c.id],[campusSpots[c.id][0].id])
  assert.equal(saved.garage.cars.mx5.plate,'粤AGD066')
  assert.deepEqual(errors,[])
  console.log('PASS 六校车库、跨校自驾与骑行、四校校徽、烟花、手机布局及存档')
}catch(e){
  await shot('six-failure').catch(()=>{})
  console.error('UI',await inside('body').innerText({timeout:3000}).catch(()=>''),errors)
  throw e
}finally{await browser.close()}
