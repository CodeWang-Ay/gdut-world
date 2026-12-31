import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
const url=pathToFileURL(process.cwd()+'/从正门出发.html').href
fs.mkdirSync('预览',{recursive:true})
fs.mkdirSync('check/walk',{recursive:true})
const failures=[]
const tour=process.argv.includes('--tour')
const preview=process.argv.includes('--preview')
const shots={gate:'正门漫游',avenue:'芒果树大道',square:'圆广人视',teach:'教学楼正面',lake:'湖边漫游',library:'图书馆入口'}
async function prep(page){
 page.on('request',r=>{if(!r.url().startsWith('file:')&&!r.url().startsWith('blob:'))failures.push(r.url())})
 page.on('pageerror',e=>{failures.push(e);console.log(e)})
 page.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,2100));failures.push(m.text())}})
 page.setDefaultTimeout(70000)
 await page.goto(url)
 await page.locator('#splash').waitFor({state:'hidden'})
}
async function save(page,name){
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
 await page.screenshot({path:'check/walk/'+name+'.jpg',quality:95,timeout:70000})
 if(preview&&shots[name])fs.copyFileSync('check/walk/'+name+'.jpg','预览/'+shots[name]+'.jpg')
 console.log(name)
}
try{
 const page=await browser.newPage({viewport:preview?{width:1600,height:1000}:{width:1040,height:650},deviceScaleFactor:1,offline:true})
 await prep(page)
 await save(page,'gate')
 assert.equal(failures.length,0)
 if(!preview&&!tour){
 const [download]=await Promise.all([page.waitForEvent('download'),page.click('#walkShot')])
 await download.saveAs('check/walk/photo.png')
 assert.ok(fs.statSync('check/walk/photo.png').size>80000)
 await page.keyboard.down('Shift')
 await page.keyboard.down('w')
 await page.waitForTimeout(950)
 await page.keyboard.up('w')
 await page.keyboard.up('Shift')
 await save(page,'enter')
 assert.ok(!fs.readFileSync('check/walk/gate.jpg').equals(fs.readFileSync('check/walk/enter.jpg')))
 await page.click('#walkGate')
 await page.click('#continueWalk')
 await page.waitForTimeout(1800)
 assert.equal(await page.getAttribute('#continueWalk','aria-pressed'),'true')
 await page.keyboard.press('a')
 assert.equal(await page.getAttribute('#continueWalk','aria-pressed'),'false')
 await save(page,'auto')
 }
 const batch=tour?await page.locator('#places [data-go]').evaluateAll(buttons=>buttons.map(b=>b.dataset.go))
    :preview?Object.keys(shots).slice(1):['avenue','square','teach','library','lake','admin','sport','dorm']
 for(const id of batch){
    await page.click('#walkPlaces')
    await page.click('#places [data-go='+id+']')
    await save(page,id)
    console.log(await page.locator('#walkingAt').innerText())
 }
 if(!preview&&!tour){
 await page.keyboard.press('Escape')
 await save(page,'out')
 await page.click('#walk')
 await page.mouse.move(900,360);await page.mouse.down();await page.mouse.move(470,428,{steps:5});await page.mouse.up()
 await save(page,'turn')
 await page.click('#walkExit')
 assert.equal(await page.locator('#walking').isVisible(),false)
 await page.close()
 const mob=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,offline:true})
 await prep(mob)
 await save(mob,'mobile')
 fs.copyFileSync('check/walk/mobile.jpg','预览/手机漫游.jpg')
 const cdp=await mob.context().newCDPSession(mob)
 const joy=await mob.locator('#joy').boundingBox()
 const finger={x:joy.x+joy.width/2,y:joy.y+10,id:1}
 await mob.tap('#dash')
 assert.equal(await mob.getAttribute('#dash','aria-pressed'),'true')
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[finger]})
 assert.match(await mob.locator('#joy i').evaluate(e=>e.style.transform),/translate/)
 await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...finger,x:finger.x+10}]})
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 assert.equal(await mob.locator('#joy i').evaluate(e=>e.style.transform),'none')
 await mob.tap('#localMap')
 await mob.tap('#places [data-go=square]')
 await save(mob,'mobileSquare')
 await mob.tap('#walkExit')
 await save(mob,'mobileOut')
 }
 assert.deepEqual(failures,[])
}finally{await browser.close()}
