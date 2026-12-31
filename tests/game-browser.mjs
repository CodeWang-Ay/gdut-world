import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import {chromium} from 'playwright'
import {findCampus} from '../packages/travel/campuses.js'

import assert from 'node:assert/strict'

const root=process.env.GDUT_URL||new URL('../index.html',import.meta.url).href
const shots=process.env.GDUT_SHOTS
if(shots)await mkdir(shots,{recursive:true})
const browser=await chromium.launch({args:[
  ...(process.platform==='darwin'?['--use-angle=metal','--enable-gpu']:[]),'--enable-unsafe-swiftshader'
]})
const page=await browser.newPage({viewport:{width:1200,height:800},offline:root.startsWith('file:')})
page.setDefaultTimeout(25000)
const errors=[]
page.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,200))})
page.on('console',m=>{if(m.type()==='error'||m.text().includes('CONTEXT_LOST'))errors.push(m.text().slice(0,180))})
const frame=page.frameLocator('#stage iframe')
const inside=selector=>frame.locator(selector)
const shot=async name=>{if(shots)await page.screenshot({path:join(shots,name+'.jpg'),quality:87})}
const key=code=>page.keyboard.press(code)
const active=async (id,on=true)=>inside('#'+id+'[aria-pressed='+on+']').waitFor({state:'attached'})
const profile=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gdut-online.travel.v1.profile')))
async function enter(id,mode='gate'){
  console.log('→',id,mode)
  await page.click('.stop[data-id="'+id+'"]')
  await page.click('#'+mode)
  // Departure saves the old frame asynchronously. Wait for the destination
  // frame before checking whether its loading screen has disappeared.
  await page.locator('#stage iframe[title="'+findCampus(id).name+'校区"]').waitFor({state:'attached'})
  await page.locator('#journey').waitFor({state:'hidden',timeout:120000})
  assert.equal(await page.locator('iframe').count(),1)
  if(id!=='university-town')await inside('#walking').waitFor()
  else if(await inside('#walkSkip').isVisible())await inside('#walkSkip').click()
  assert.deepEqual(errors,[])
}

export {root,browser,page,errors,inside,shot,key,active,profile,enter}
