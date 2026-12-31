import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
const preview=process.argv.includes('--preview'),quick=process.argv.includes('--quick')
const dir='check/indoors'
fs.mkdirSync(dir,{recursive:true})
fs.mkdirSync('预览',{recursive:true})
const failures=[]
const desktop=preview?{width:1536,height:960}:{width:992,height:644}
const tall=preview?{width:864,height:1408}:{width:516,height:844}
const names={plaza:'圆广出发',lobby:'教学楼门厅',room101:'101阶梯教室',room110:'110阶梯教室',room210:'210教室',overhead:'图书馆回廊俯瞰',roof:'图书馆天窗仰视',atrium:'图书馆中庭',study:'二楼信息共享空间',stack:'三楼书库',lib0:'馆内入口',library:'图书馆入口',teach:'教学楼正面'}
async function load(page,filename){
 page.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,2300));failures.push(m.text())}})
 page.on('pageerror',e=>{failures.push(e);console.log(e)})
 page.on('request',r=>{if(!/^(file|blob):/.test(r.url()))failures.push(r.url())})
 page.setDefaultTimeout(65000)
 await page.goto(pathToFileURL(process.cwd()+'/'+filename+'.html').href)
 await page.locator('#splash').waitFor({state:'hidden'})
}
async function shot(id){
 const save=dir+'/'+id+'.jpg'
 await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))))
 await page.screenshot({path:save,quality:95})
 console.log(id,await page.locator('#walkingAt').innerText(),await page.locator('#level').innerText())
 if(preview&&names[id])fs.copyFileSync(save,'预览/'+names[id]+'.jpg')
 if(preview&&['overhead','roof','room101'].includes(id)){
   const [file]=await Promise.all([page.waitForEvent('download'),page.click('#walkShot')])
   await file.saveAs('预览/'+names[id]+'.png')
 }
 assert.deepEqual(failures,[])
}
const page=await browser.newPage({viewport:desktop,offline:true})
try{
 await load(page,'从圆广出发')
 await shot('plaza')
 assert.match(await page.locator('#continueWalk').innerText(),/走进教学楼/)
 for(const id of ['lobby','room101','atrium','overhead','roof','study','stack','room110','room210','library','teach']){
    if(quick&&['room110','room210','library','teach'].includes(id))continue
    if(id==='overhead')await page.setViewportSize(tall)
    if(id==='study')await page.setViewportSize(desktop)
    await page.click('#walkPlaces')
    await page.click('#rooms [data-go='+id+'],#places [data-go='+id+']')
    await shot(id)
    if(id==='stack'){
      await page.selectOption('#floorJump','lib0');await shot('lib0')
    }
 }
 if(!preview&&!quick){
    await page.click('#walkPlaces');await page.click('#rooms [data-go=lobby]')
    await page.selectOption('#floorJump','teach6');await shot('teaching7')
    await page.selectOption('#floorJump','teach1');await shot('teaching2')
    await page.click('#routeAlt');await shot('libFront')
    assert.match(await page.locator('#continueWalk').innerText(),/走进图书馆/)
    await page.click('#continueWalk');await page.waitForTimeout(540)
    assert.equal(await page.getAttribute('#continueWalk','aria-pressed'),'true')
    await page.keyboard.press('Space')
    assert.equal(await page.getAttribute('#continueWalk','aria-pressed'),'false')
    await page.click('#walkExit')
    await page.click('#walk');await shot('reenter')
    await page.close()
    const mobile=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,offline:true})
    await load(mobile,'图书馆中庭')
    await mobile.tap('#routeAlt')
    await mobile.waitForFunction(()=>document.querySelector('#floorJump').value==='lib5')
    assert.equal(await mobile.locator('#level').innerText(),'5F')
    await mobile.tap('#routeAlt')
    await mobile.waitForFunction(()=>document.querySelector('#floorJump').value==='lib0')
    await mobile.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))))
    await mobile.screenshot({path:dir+'/mobile-roof.jpg',quality:93})
    await mobile.tap('#walkPlaces');await mobile.tap('#rooms [data-go=room101]')
    await mobile.waitForFunction(()=>document.querySelector('#walkingAt').textContent.includes('101'))
    await mobile.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))))
    await mobile.screenshot({path:dir+'/mobile101.jpg',quality:93})
 }
 assert.deepEqual(failures,[])
}finally{await browser.close()}
