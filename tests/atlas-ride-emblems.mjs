// Use a fresh browser profile per vehicle, so each route starts uncollected.
import assert from 'node:assert/strict'
import {campusSpots} from '../packages/profile/landmarks.js'
import {browser,root} from './game-browser.mjs'

async function checkVehicles(kind){
  const page=await browser.newPage({viewport:{width:1200,height:800},offline:root.startsWith('file:')})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const inside=selector=>page.frameLocator('#stage iframe').locator(selector)
  const riding=inside('#'+kind+'[aria-pressed=true]')
  for(const [id,spots] of Object.entries(campusSpots)){
    if(process.argv.length>2&&!process.argv.slice(2).includes(id))continue
    // Jieyang's first clue is on a lawn outside the traffic lanes. Approach
    // the lakeside tower by cycle path or the auditorium by off-road car.
    const offroad=id==='jieyang'&&kind==='car'
    const spot=id==='jieyang'?spots.find(s=>s.id===(offroad?'hall':'tower')):spots[0]
    await page.goto(root)
    await page.click('.stop[data-id="'+id+'"]')
    await page.click('#gate')
    await page.locator('#journey').waitFor({state:'hidden',timeout:120000})
    await inside('#walking').waitFor()
    await inside('#eggs').click()
    await inside('#clues button').filter({hasText:spot.hint}).click()
    // Back up from the kerb to leave room to spawn facing the auditorium.
    if(offroad)await page.keyboard.press('s',{delay:2100})
    await page.keyboard.press(kind==='car'?'f':'b')
    await riding.waitFor({state:'attached'})
    if(offroad)await page.keyboard.press('z')
    assert.equal(await inside('#medalCount').textContent(),'0/6')
    await page.keyboard.down('w')
    try{
      await inside('#medalCount').filter({hasText:'1/6'}).waitFor({state:'attached',timeout:12000})
    }finally{await page.keyboard.up('w')}
    assert.equal(await riding.count(),1)
    await inside('#eggs').click()
    assert.equal(await inside('#clues button.found').innerText(),spot.title+' · 已收集')
    assert.deepEqual(errors,[])
    console.log('PASS',id,kind,spot.title)
  }
  await page.close()
}

try{
  await checkVehicles('car')
  await checkVehicles('bike')
}finally{await browser.close()}
