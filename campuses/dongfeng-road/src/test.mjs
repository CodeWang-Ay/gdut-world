import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {sites} from './sites.mjs'
import {interiorStops} from './navigation.mjs'
const preview=process.argv.includes('--preview'), quick=process.argv.includes('--quick')
const dir=preview?'预览':'check'
fs.mkdirSync(dir,{recursive:true})
const errors=[]
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:1480,height:950},deviceScaleFactor:1,reducedMotion:'reduce',offline:true})
  page.on('pageerror',e=>{console.error(e);errors.push(e)})
  page.on('console',msg=>{if(msg.type()==='error'){console.error(msg.text());errors.push(msg.text())}})
  const click=sel=>page.locator(sel).click({timeout:12000})
  const settle=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  const open=async name=>{
    await page.goto(pathToFileURL(process.cwd()+'/'+name+'.html').href)
    await page.locator('#splash').waitFor({state:'hidden',timeout:25000})
    await settle()
  }
  const shot=async name=>{
    await settle()
    await page.screenshot({path:dir+'/'+name+'.jpg',quality:94})
    console.log(name)
  }
  await open('东风路校区')
  await shot('校园全景')
  assert.equal(await page.locator('#places [data-go]').count(),sites.length)
  assert.equal(await page.locator('#rooms [data-go]').count(),Object.keys(interiorStops).length)
  await click('#orbit');await settle();await click('#orbit');await click('#home')
  await click('#in');await click('#out');await click('#north');await click('#home')
  const download=page.waitForEvent('download')
  await click('#shot')
  assert.equal((await download).suggestedFilename(),'东风路校区-全景.png')
  await click('#labels');await click('#plan');await shot('正北俯视')
  await click('#tape')
  // Select points near the centre of the plan and verify the readout.
  for(let x of [713,755,810,853]){
    await page.mouse.click(x,591)
    if((await page.locator('#note').innerText()).includes('水平距离'))break
  }
  assert.match(await page.locator('#note').innerText(),/水平距离约/)
  await click('#endMeasure');await click('#persp')
  await click('#labels')
  await click('#info');await click('#quit')
  for(const id of ['teach','library','sport','bridge']){
    await click('footer [data-go='+id+']')
    await shot('鸟瞰'+sites.find(s=>s.id===id).title)
  }
  await click('#home');await click('#walk')
  await shot('正门漫游')
  await click('#continueWalk')
  await page.locator('#continueWalk[aria-pressed=true]').waitFor({timeout:3000})
  await page.keyboard.press('Space')
  assert.equal(await page.locator('#continueWalk').getAttribute('aria-pressed'),'false')
  await settle()
  await page.keyboard.press('Space')
  assert.equal(await page.locator('#continueWalk').getAttribute('aria-pressed'),'true')
  await page.keyboard.down('w');await settle();await page.keyboard.up('w')
  assert.equal(await page.locator('#continueWalk').getAttribute('aria-pressed'),'false')
  const arrive=async id=>{
    await click('#walkPlaces')
    await click('#list [data-go='+id+']')
    await settle()
    assert.ok(await page.locator('#list').isHidden())
  }
  for(const site of sites){
    if(site.id==='gate')continue
    if(quick&&!['library','bridge','teach','arch','dorm'].includes(site.id))continue
    await arrive(site.id)
    await shot(site.title)
    if(['gate','teach','library','bridge'].includes(site.id)){
      assert.equal(await page.locator('#walkingAt').innerText(),site.title)
    }
  }
  for(const [id,[title]] of Object.entries(interiorStops)){
    await arrive(id)
    assert.ok(await page.locator('#floorSlot').isVisible(),id)
    await shot(title)
  }
  await page.selectOption('#floorJump','lib7')
  assert.equal(await page.locator('#level').innerText(),'8F')
  await arrive('hall')
  await page.selectOption('#floorJump','teach12')
  assert.equal(await page.locator('#level').innerText(),'13F')
  await click('#walkGate')
  await page.setViewportSize({width:390,height:844})
  await click('#walkGate');await shot('手机正门')
  const stick=await page.locator('#joy').boundingBox()
  assert(stick)
  await page.mouse.move(stick.x+stick.width/2,stick.y+stick.height/2)
  await page.mouse.down()
  await page.mouse.move(stick.x+stick.width/2,stick.y+12)
  await settle();await page.mouse.up()
  await arrive('libcourt');await shot('手机中庭')
  await click('#walkExit');await shot('手机全景')
  await click('#catalog');await click('#dismiss')
  if(!quick){
    for(const name of ['从正门出发','七号楼','图书馆','人行天桥']){
      await open(name)
      assert.ok(await page.locator('#walking').isVisible())
      const title=await page.locator('#walkingAt').innerText()
      assert.equal(title,name==='从正门出发'?'东风东路正门':name)
      console.log(name,title)
    }
  }
  assert.equal(errors.length,0)
}finally{await browser.close()}
