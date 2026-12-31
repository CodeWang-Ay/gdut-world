// Real Chromium / WebGL through the same controls used by the player.
import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {campuses} from '../packages/travel/campuses.js'

const root = process.env.GDUT_URL || new URL('../index.html',import.meta.url).href
const shots = process.env.GDUT_SHOTS
const town = campuses[0]
if (shots) await mkdir(shots,{recursive:true})
const browser = await chromium.launch({args:[...(process.platform==='darwin'?['--use-angle=metal','--enable-gpu']:[]),'--enable-unsafe-swiftshader']})
const page = await browser.newPage({viewport:{width:990,height:670},offline:root.startsWith('file:'),reducedMotion:'reduce'})
const errors = []
if (process.env.GDUT_TRACE) {
  page.on('console', msg=>{if(msg.text().startsWith('travel ')) console.log(msg.text())})
  await page.addInitScript(()=>addEventListener('message',e=>{
    if(e.data?.channel==='gdut.travel.v1'&&e.data.type!=='position')
      console.log('travel '+e.data.type+' '+e.origin+' '+location.origin+' '+location.pathname.split('/').pop())
  }))
}
page.on('pageerror', e=>{ console.error(e); errors.push(e.message) })
page.on('console', m=>{ if(m.type()==='error'||/WebGL.*context lost/i.test(m.text())) {
  console.error(m.text().slice(0,200)); errors.push(m.text().slice(0,200))
}})
page.on('requestfailed', r=>{if(!r.failure()?.errorText.includes('ABORTED'))errors.push(r.url().slice(0,160))})
page.setDefaultTimeout(110000)
const shot = async name => {
  if(shots) await page.screenshot({path:join(shots,name+'.jpg'),quality:83,timeout:110000})
}
const pos = id => page.evaluate(key => JSON.parse(localStorage.getItem('gdut-online.travel.v1.'+key)),id)
const menu = async () => {
  await page.click('#switch')
  await page.locator('#back').waitFor()
}
async function enter(c,mode='gate') {
  console.log('前往',c.name,mode)
  const choice = page.locator('[data-id="'+c.id+'"]')
  await choice.click()
  const prior = await pos(c.id)
  const when = Date.now()
  await page.click('#'+mode)
  await page.locator('#stage iframe[title="'+c.name+'校区"]').waitFor({state:'attached'})
  await page.locator('#journey').waitFor({state:'hidden',timeout:125000})
  assert.equal(await page.locator('#stage iframe').count(),1)
  assert.equal(await page.innerText('#current'),c.name+'校区')
  const frame = page.frameLocator('#stage iframe')
  const view = mode === 'overview'
  await frame.locator(c===town ? (view ? 'body.orbit #atlasTools' : 'body:not(.orbit) #school') :
    (view ? '#walk' : 'body.onFoot #walking')).waitFor()
  if (view) {
    await frame.locator('#playTools').waitFor({state:'hidden'})
  } else {
    await frame.locator('#walkPlaces').waitFor()
    const tools = frame.locator('#playTools')
    await tools.waitFor()
    assert.deepEqual(await tools.locator('button').evaluateAll(buttons=>
      buttons.map(b=>b.dataset.action || b.id)),
      ['cameraMode','bike','car','morePlay','activities','garage','night','fireworks','eggs'])
    assert.equal(await tools.locator('#morePlay').isVisible(),page.viewportSize().width===390)
    assert.equal(await tools.locator('#activities').isVisible(),page.viewportSize().width!==390)
  }
  if (mode==='gate') {
    assert.ok(await page.locator('#station').evaluate(el=>!el.hidden),'抵达应在班车站内')
    assert.ok((await pos(c.id))?.x != null,'抵达后应保存步行位置')
  }
  if (mode==='resume') {
    const next = await pos(c.id)
    assert.ok(prior && next)
    for(const field of ['x',c===town?'ground':'y','z','yaw','pitch']) assert.ok(Math.abs(next[field]-prior[field])<.02,
      c.name+' 恢复 '+field+' '+JSON.stringify([prior,next]))
  }
  assert.deepEqual(errors,[])
  await shot(c.id+'-'+mode)
  console.log('通过',c.name,mode,Date.now()-when,'ms')
  return frame
}
async function walk(c) {
  const prev = await pos(c.id)
  await page.keyboard.down('w')
  try {
    await page.waitForFunction(({id,prev})=>{
      const p = JSON.parse(localStorage.getItem('gdut-online.travel.v1.'+id))
      return p && Math.hypot(p.x-prev.x,p.z-prev.z)>.1
    },{id:c.id,prev},{timeout:30000})
  } finally {await page.keyboard.up('w')}
}
try {
  await page.goto(root)
  // The desktop shortcut navigates to dist/index.html after the first load event.
  await page.locator('#stops .stop').first().waitFor({timeout:15000})
  assert.equal(await page.locator('.stop').count(),6)
  const frame = await enter(town)
  if(await frame.locator('#walkSkip').isVisible()) await frame.locator('#walkSkip').click()
  await page.keyboard.press('j')
  await frame.locator('#challengeMenu[open]').waitFor()
  assert.equal(await frame.locator('#challengeCampus').innerText(),'大学城校区')
  await frame.locator('#closeActivities').click()
  await walk(town)
  await page.keyboard.press('m')
  await frame.locator('#places[open]').waitFor()
  await page.click('#home')
  await page.locator('#notice').filter({hasText:'面板'}).waitFor()
  await page.keyboard.press('Escape')
  await frame.locator('#places').waitFor({state:'hidden'})
  await page.keyboard.press('9')
  await page.locator('#back').waitFor()
  await shot('shuttle')
  await page.keyboard.press('Escape')
  await page.locator('#chooser').waitFor({state:'hidden'})
  for (const c of campuses.slice(1)) {
    await menu()
    const atlas = await enter(c)
    await page.keyboard.press('m')
    await atlas.locator('#list').waitFor()
    await page.keyboard.press('Escape')
    await atlas.locator('#list').waitFor({state:'hidden'})
    await walk(c)
  }
  await menu()
  await enter(town,'resume')
  await menu()
  await enter(campuses[1],'resume')
  await page.click('#home')
  await page.locator('#record').waitFor()
  assert.match(await page.innerText('#record'),/6\s*\/\s*6/)
  await page.reload()
  await page.locator('#resume').waitFor()
  assert.equal(await page.innerText('#name'),'龙洞校区')
  await page.setViewportSize({width:390,height:844})
  await enter(campuses[2],'overview')
  await menu()
  await shot('mobile-menu')
  // Verify that a flyover never overwrites a campus's last walk.
  for (const c of [campuses[3],campuses[4],campuses[5],campuses[1]]) {
    const saved = await pos(c.id)
    await enter(c,'overview')
    assert.deepEqual(await pos(c.id),saved)
    await menu()
  }
  for (const c of campuses.slice(2)) {
    await enter(c,'resume')
    if (c !== campuses.at(-1)) await menu()
  }
  await menu()
  await enter(town,'overview')
  await page.click('#home')
  await page.locator('#record').waitFor()
  assert.equal(await page.locator('iframe').count(),0)
  assert.deepEqual(errors,[])
  console.log('PASS',root,'六校区步行与班车、活动保护、继续上次、刷新、移动端和鸟瞰')
} catch (e) {
  console.error('UI',await page.locator('body').innerText({timeout:5000}).catch(()=>''), errors)
  await shot('failure').catch(()=>{})
  throw e
} finally {await browser.close()}
