import {chromium} from 'playwright'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
fs.mkdirSync('check',{recursive:true})
const page=await browser.newPage({viewport:{width:1500,height:960},deviceScaleFactor:1,reducedMotion:'reduce'})
const errors=[]
page.on('pageerror',e=>{console.log(e);errors.push(e)})
page.on('console',v=>console.log(v.type(),v.text().slice(0,1600)))
await page.goto(pathToFileURL(process.cwd()+'/龙洞校区.html').href)
await page.locator('#splash').waitFor({state:'hidden',timeout:20000})
async function save(name,selector){
 if(selector)await page.locator(selector).click()
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
 await page.screenshot({path:'check/'+name+'.jpg',quality:93})
 console.log(name)
}
await save('overview')
if(process.argv.includes('--all')){
 await page.locator('#tape').click()
 await page.mouse.click(700,410)
 await page.mouse.click(800,408)
 await save('distance')
 await page.getByText(/水平距离约/).waitFor({timeout:3000})
 console.log(await page.locator('#note').innerText())
 await page.locator('#endMeasure').click()
 await page.locator('#persp').click()
 await page.locator('#home').click()
 
 if(process.argv.includes('--tour')){
   for(let id of ['gate','admin','lab','garden','dorm','canteen','sgate','north','dining','hall','qiao','qin','south']){
     await page.click('#catalog')
     await save(id,'#places [data-go='+id+']')
   }
   await page.click('#home')
 }
 await save('clean','#labels');await save('plan','#plan')
 await page.click('#persp')
 for(let id of ['teach','library','square','lake','sport','home'])await save(id,'footer [data-go='+id+']')
 await page.click('#labels')
 await save('menu','#catalog');await page.click('#dismiss')
 await save('info','#info');await page.click('#quit')
 await page.setViewportSize({width:390,height:844})
 await save('mobile')
 await save('mobileSquare','footer [data-go=square]')
 await save('mobileList','#catalog')
}
await browser.close()
if(errors.length)process.exit(1)
