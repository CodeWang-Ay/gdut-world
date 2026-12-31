// Exercise the opt-in opening through the same launcher and travel bridge as a player.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import {chromium,devices} from 'playwright'
import {campuses} from '../packages/travel/campuses.js'

const root=process.env.GDUT_URL||new URL('../dist/index.html',import.meta.url).href
const shots=process.env.GDUT_SHOTS
if(shots)await mkdir(shots,{recursive:true})
const browser=await chromium.launch({args:[
  ...(process.platform==='darwin'?['--use-angle=metal','--enable-gpu']:[]),
  '--enable-unsafe-swiftshader','--mute-audio'
]})
async function shot(page,name){
  if(shots)await page.screenshot({path:join(shots,name+'.jpg'),quality:91,animations:'disabled'})
}
async function reachable(locator){
  await locator.waitFor()
  const box=await locator.evaluate(el=>{
    const {left,top,right,bottom}=el.getBoundingClientRect()
    const hit=el.contains(document.elementFromPoint((left+right)/2,(top+bottom)/2))
    return {left,top,right,bottom,hit,width:innerWidth,height:innerHeight}
  })
  assert.ok(box.hit&&box.left>=-1&&box.top>=-1&&box.right<=box.width+1&&box.bottom<=box.height+1,
    locator+' '+JSON.stringify(box))
}
async function watch(page,c,action){
  await page.locator('.stop[data-id="'+c.id+'"]')[action]()
  await reachable(page.locator('#watchOpening'))
  await page.locator('#watchOpening')[action]()
  await page.locator('#stage iframe[title="'+c.name+'校区"]').waitFor({state:'attached'})
  await page.waitForFunction(()=>document.querySelector('#journey').hidden||!document.querySelector('#retry').hidden,
    null,{timeout:125000})
  assert.ok(await page.locator('#journey').isHidden(),await page.locator('#status').textContent())
  assert.ok(await page.locator('#chooser').isHidden())
  assert.ok(await page.locator('.bar').isHidden())
  const frame=page.frameLocator('#stage iframe')
  // The marker is positioned on the first rendered globe frame, after lazy texture loading.
  await frame.locator('#earthPin[style*="left"]').waitFor({state:'attached',timeout:45000})
  await frame.locator('#skipIntro').waitFor()
  assert.ok(await frame.locator('#arrived').isHidden())
  assert.ok((await frame.locator('#earthPin').textContent()).includes(c.area.split(' · ')[0]))
  await frame.locator('#skipIntro')[action]()
  await frame.locator('#arrived').filter({hasText:c.name+'校区'}).waitFor()
  return frame
}
async function desktop(page){
  await shot(page,'home-desktop')
  for(const c of campuses){
    console.log('观看开场',c.name)
    const frame=await watch(page,c,'click')
    const town=c.id==='university-town'
    const choice=frame.locator('#arrived [role=combobox]')
    const spawn=frame.locator('#spawn')
    assert.equal(await spawn.inputValue(),town?'southGate':'gate')
    await page.keyboard.press('v')
    await page.keyboard.press('9')
    assert.ok(await frame.locator('#arrived').isVisible())
    assert.equal(await frame.locator('body.onFoot').count(),0)
    assert.ok(await spawn.locator('option').count()>1)
    if(town){
      // Enter on the menu must select a location, not launch the game.
      // The personal dorm / pinned location precedes the south gate.
      for(const key of ['Enter','Home','ArrowDown','Enter'])await choice.press(key)
      assert.equal(await spawn.inputValue(),'southGate')
    }else{
      await choice.click()
      await frame.locator('#opening [role=option]').nth(1).click()
    }
    const selected=await spawn.inputValue()
    if(!town)assert.notEqual(selected,'gate')
    await frame.locator('#replay').click()
    await frame.locator('#skipIntro').waitFor()
    if(c.id==='jieyang')await shot(page,'jieyang-earth')
    else await frame.locator('#skipIntro').click()
    await frame.locator('#launch').waitFor({timeout:45000})
    assert.equal(await spawn.inputValue(),selected,'重播应保留出发点')
    await shot(page,c.id+'-arrived')
    await frame.locator('#launch').click()
    await frame.locator('#opening').waitFor({state:'detached'})
    await frame.locator('#walkPlaces').waitFor()
    await page.waitForFunction(id=>localStorage.getItem('gdut-online.travel.v1.'+id),c.id)
    const saved=await page.evaluate(id=>JSON.parse(localStorage.getItem('gdut-online.travel.v1.'+id)),c.id)
    if(town)assert.match(await frame.locator('#location').innerText(),/南门/)
    else assert.equal(saved.view,selected,c.name+' 应从所选地点进入漫游')
    await page.locator('#home').click()
    await page.locator('#resume').waitFor()
    assert.equal(await page.locator('#stage iframe').count(),0)
  }
  const last=campuses.at(-1)
  const save=()=>page.evaluate(id=>localStorage.getItem('gdut-online.travel.v1.'+id),last.id)
  const position=await save()
  const frame=await watch(page,last,'click')
  await frame.locator('#openingHome').click()
  await page.locator('#resume').waitFor()
  assert.equal(await save(),position,'返回选校时应保留上一次的步行位置')
}
async function mobile(page){
  const c=campuses.find(c=>c.id==='longdong')
  await shot(page,'home-portrait')
  const frame=await watch(page,c,'tap')
  for(const [width,height] of [[390,844],[568,320]]){
    await page.setViewportSize({width,height})
    await shot(page,'mobile-'+width)
    for(const sel of ['#openingHome','#replay','#launch','#arrived [role=combobox]'])
      await reachable(frame.locator(sel))
  }
  await frame.locator('#openingHome').tap()
  await page.locator('#chooser').waitFor()
  await reachable(page.locator('#watchOpening'))
  await reachable(page.locator('#gate'))
  assert.equal(await page.locator('#stage iframe').count(),0)
  assert.ok(await page.locator('#resume').isHidden(),'只看片头不应生成漫游存档')
  assert.match(await page.locator('#record').innerText(),/0\s*\/\s*6/)
  await shot(page,'home-landscape')
}
try{
  for(const test of [desktop,mobile]){
    const opts=test===desktop?{viewport:{width:1280,height:760}}:
      {...devices['iPhone 13'],viewport:{width:390,height:844},deviceScaleFactor:1}
    const page=await browser.newPage({...opts,reducedMotion:'no-preference'})
    page.setDefaultTimeout(20000)
    const errors=[]
    page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
    try{
      await page.goto(root)
      await test(page)
      assert.deepEqual(errors,[])
    }catch(error){
      await shot(page,'failure-'+test.name).catch(()=>{})
      throw error
    }finally{await page.close()}
  }
  console.log('PASS 六校区开场、跳过、重播、选择出发点、手机横竖屏与返回选校')
}finally{await browser.close()}
