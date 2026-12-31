import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
const url=pathToFileURL(process.cwd()+'/龙洞校区.html').href
const previewDir='预览'
fs.mkdirSync(previewDir,{recursive:true})
const page=await browser.newPage({viewport:{width:1536,height:980},deviceScaleFactor:1.6,offline:true})
page.setDefaultTimeout(70000)
const failures=[]
page.on('pageerror',e=>failures.push(e))
page.on('request',r=>{if(!r.url().startsWith('file:'))failures.push(r.url())})
try{
  await page.goto(url)
  await page.waitForSelector('#splash',{state:'hidden',timeout:70000})
  const settle=async(ms=1100)=>{
    await page.waitForTimeout(ms)
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  }
  async function photo(title){
    const download=page.waitForEvent('download')
    await page.click('#shot')
    const save=await download
    await save.saveAs(previewDir+'/'+title+'.png')
    console.log(title)
    assert(fs.statSync(previewDir+'/'+title+'.png').size>100000)
  }
  fs.mkdirSync('check',{recursive:true})
  if(!process.argv.includes('--gauge')){
  await settle(250)
  await page.screenshot({path:previewDir+'/交互全景.jpg',quality:94})
  await photo('校园全景')
  await page.click('#plan')
  await settle(50)
  await photo('正北俯视')
  await page.click('#persp')
  await page.click('#tags [data-go=square]')
  await settle()
  await photo('圆广与教学大楼')
  await page.click('footer [data-go=lake]')
  await settle()
  await photo('洞平湖')
  await page.click('#catalog')
  await page.click('#places [data-go=gate]')
  await settle()
  await photo('迎龙路正门')
  await page.keyboard.press('h');await settle()
  await page.click('#orbit')
  await settle(330)
  assert.equal(await page.getAttribute('#orbit','aria-pressed'),'true')
  await page.mouse.move(650,500);await page.mouse.down();await page.mouse.move(735,520,{steps:4});await page.mouse.up()
  assert.equal(await page.getAttribute('#orbit','aria-pressed'),'false')
  await page.mouse.wheel(0,-200)
  await page.click('#in');await settle(350)
  await page.click('#out');await settle(350)
  await page.click('#home');await settle()
  }
  await page.click('#tape')
  await page.mouse.click(690,430);await page.mouse.click(841,430)
  await settle(50)
  const msg=await page.locator('#note').textContent()
  const scale=await page.locator('#measure').evaluate(m=>parseFloat(m.innerText)/parseFloat(m.querySelector('i').style.width))
  console.log('Expected distance',151*scale,msg)
  assert(Math.abs(parseFloat(msg.match(/[0-9.]+/)[0])-151*scale)<.15)
  await page.mouse.click(710,406);await page.mouse.click(710,527)
  const vertical=await page.locator('#note').textContent()
  console.log('Vertical distance',121*scale,vertical)
  assert(Math.abs(parseFloat(vertical.match(/[0-9.]+/)[0])-121*scale)<.15)
  await page.keyboard.press('Escape')
  assert.equal(await page.getAttribute('#persp','aria-pressed'),'true')
  assert.deepEqual(failures,[])
}finally{await browser.close()}
