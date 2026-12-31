import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {sites,shortcuts,entries} from './sites.mjs'
import {name} from './profile.mjs'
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
  await open(name)
  await shot('校园全景')
  await page.addStyleTag({content:'body.clean :is(header,footer,nav,#measure,#help,#tags,.credit){visibility:hidden!important}'})
  await page.evaluate(()=>document.body.classList.add('clean'))
  await shot('全景模型')
  await page.evaluate(()=>document.body.classList.remove('clean'))
  assert.equal(await page.locator('#places [data-go]').count(),sites.length)
  await click('#orbit');await settle();await click('#orbit');await click('#home')
  await click('#in');await click('#out');await click('#north');await click('#home')
  const download=page.waitForEvent('download')
  await click('#shot')
  assert.equal((await download).suggestedFilename(),name+'-全景.png')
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
  for(const item of shortcuts){
    await click('footer [data-go='+item.id+']')
    assert.equal(await page.locator('#focus h2').textContent(),item.title)
    if(!quick)await shot('鸟瞰'+item.title)
  }
  await click('#home');await click('#walk')
  await shot('正门漫游')
  await page.addStyleTag({content:'body.clean #walking,body.clean .credit { visibility:hidden!important }'})
  for(const clean of [true,false]){
    await page.evaluate(active=>document.body.classList.toggle('clean',active),clean)
    if(clean)await shot('正门正视')
  }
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
    if(quick&&site!==shortcuts[1])continue
    await arrive(site.id)
    await shot(site.title)
    assert.equal(await page.locator('#walkingAt').innerText(),site.title)
  }
  await click('#walkGate')
  await page.setViewportSize({width:390,height:844})
  await click('#walkGate');await shot('手机正门')
  const stick=await page.locator('#joy').boundingBox()
  assert(stick)
  await page.mouse.move(stick.x+stick.width/2,stick.y+stick.height/2)
  await page.mouse.down()
  await page.mouse.move(stick.x+stick.width/2,stick.y+12)
  await settle();await page.mouse.up()
  await arrive(shortcuts[1].id);await shot('手机'+shortcuts[1].title)
  await click('#walkExit');await shot('手机全景')
  await click('#catalog');await click('#dismiss')
  if(!quick){
    for(const [title,id] of entries.slice(1)){
      await open(title)
      assert.ok(await page.locator('#walking').isVisible())
      assert.equal(await page.locator('#walkingAt').innerText(),sites.find(s=>s.id===id).title)
      console.log(title,'漫游入口通过')
    }
  }
  assert.equal(errors.length,0)
}finally{await browser.close()}
