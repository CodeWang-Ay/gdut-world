// Run against the same mobile builds served over Wi-Fi, with real multi-touch.
import {chromium,devices} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import {campuses} from '../packages/travel/campuses.js'
const root=process.env.GDUT_URL||new URL('../dist/index.html',import.meta.url).href
const shots=process.env.GDUT_SHOTS
if(shots)await mkdir(shots,{recursive:true})
const browser=await chromium.launch({args:[...(process.platform==='darwin'?['--use-angle=metal','--enable-gpu']:[]),'--enable-unsafe-swiftshader']})
const page=await browser.newPage({...devices['iPhone 13'],deviceScaleFactor:1,viewport:{width:393,height:672}})
const errors=[]
page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
page.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,180));errors.push(m.text().slice(0,180))}})
page.setDefaultTimeout(8000)
const iframe=page.frameLocator('#stage iframe')
const inside=s=>iframe.locator(s)
const shot=async name=>{
  if(shots)await page.screenshot({path:join(shots,name+'.jpg'),quality:94})
}
const size=async(width,height)=>{
  await page.setViewportSize({width,height})
  await page.waitForTimeout(240)
}
const tap=s=>inside(s).tap()
// A rotated subframe's local X axis points down the phone screen.
async function rotatedTap(selector){
  const [x,y]=await inside(selector).evaluate(el=>{
    const r=el.getBoundingClientRect()
    return [r.left+r.width/2,r.top+r.height/2]
  })
  await page.touchscreen.tap(page.viewportSize().width-y,x)
}
const menu=async label=>{
  await tap('#phoneMore')
  await iframe.getByRole('button',{name:label,exact:true}).tap()
}
async function check(...selectors){
  const boxes=[]
  for(const selector of selectors){
    const box=await inside(selector).evaluate(el=>{
      const {left,top,width,height,right,bottom}=el.getBoundingClientRect()
      const target=document.elementFromPoint(left+width/2,top+height/2)
      const reachable=width>0&&height>0&&left>=0&&top>=0&&right<=innerWidth+1&&bottom<=innerHeight+1&&el.contains(target)
      return {left,top,right,bottom,reachable,hit:target?.tagName,view:[innerWidth,innerHeight]}
    })
    assert.ok(box.reachable,selector+' '+JSON.stringify(box))
    for(const other of boxes){
      const width=Math.min(box.right,other.right)-Math.max(box.left,other.left)
      const height=Math.min(box.bottom,other.bottom)-Math.max(box.top,other.top)
      assert.ok(width<=1||height<=1,selector+' 与 '+other.selector+' 重叠 '+box.view)
    }
    boxes.push({selector,...box})
  }
}
const thumbs=await page.context().newCDPSession(page)
const touch=(type,touchPoints=[])=>thumbs.send('Input.dispatchTouchEvent',{type,touchPoints})
function thumbPoints(stick,target,rotated){
  return Promise.all([stick,target].map(async(selector,id)=>{
    const [x,y]=await inside(selector).evaluate((button,isStick)=>{
      const r=button.getBoundingClientRect()
      return [r.left+r.width*.5,r.top+r.height*(isStick?.2:.5)]
    },id===0)
    return rotated?{x:page.viewportSize().width-y,y:x,id}:{x,y,id}
  }))
}
async function rotateWhileMoving(stick){
  const points=await thumbPoints(stick,'#phoneRotate',false)
  await touch('touchStart',[points[0]])
  try{
    await touch('touchStart',points)
    await touch('touchEnd',[points[1]])
    await inside('#phoneRotate[aria-pressed=true]').waitFor()
  }finally{await touch('touchEnd')}
}
async function twoThumbs(stick,rotated=false){
  const points=await thumbPoints(stick,'#phoneBoost',rotated)
  await touch('touchStart',points)
  try{
    await inside('#phoneBoost[aria-pressed=true]').waitFor()
    assert.match(await inside(stick+' > :first-child').evaluate(el=>el.style.transform),/translate/)
    await page.waitForTimeout(360)
  }finally{await touch('touchEnd')}
  await inside('#phoneBoost[aria-pressed=false]').waitFor()
}
async function garageGestures(id,town){
  await menu('车库')
  const dialog=inside(town?'#settings':'#playPanel')
  await inside('#studio').waitFor()
  await size(568,320)
  const models=await inside('#models button').evaluateAll(buttons=>buttons.map(b=>b.dataset.model))
  await check(...models.map(key=>'#models [data-model="'+key+'"]'))
  await tap('#models [data-model=ae86]')
  await inside('[data-model=ae86][aria-pressed=true]').waitFor()
  await shot(id+'-garage-landscape')
  await tap('#models [data-model=a5]')
  await size(393,672)
  await tap('[data-angle=side]')
  await page.waitForTimeout(400)
  // Move only the finger on the view toolbar. The canvas alone sees no drag.
  const rear=await inside('[data-angle=rear]').boundingBox()
  const x=rear.x+rear.width/2,y=rear.y+rear.height/2
  const pair=gap=>[{x,y:y-105,id:1},{x,y:y+gap,id:2}]
  const subject=()=>page.screenshot({clip:{x:55,y:y-170,width:280,height:105}})
  const before=await subject()
  await touch('touchStart',pair(0))
  await touch('touchMove',pair(65))
  await touch('touchEnd')
  await page.waitForTimeout(240)
  assert.ok(!before.equals(await subject()),id+' 跨视角按钮双指缩放无效')
  assert.notEqual(await inside('[data-angle=rear]').getAttribute('aria-pressed'),'true')
  const scroll=()=>dialog.evaluate(el=>el.scrollTop)
  const top=await scroll()
  await touch('touchStart',[{x,y:y-65,id:1}])
  await touch('touchMove',[{x,y:y-175,id:1}])
  await touch('touchEnd')
  assert.ok(await scroll()>top+60,id+' 在车模上竖滑无法浏览车型')
  await tap('#models [data-model=mx5]')
  await inside('[data-model=mx5][aria-pressed=true]').waitFor()
  assert.equal(await scroll(),0)
  await tap(town?'#leaveSet':'#closePlay')
  await inside('#phoneMore').waitFor()
}
async function run(id){
  const town=id==='university-town'
  const stick=town?'#stick':'#joy'
  const controls=['#walkPlaces','#phoneFire','#phoneMore','#phoneFirst','#phoneThird','#phoneBird',stick,'#phoneBoost','#resizeMini']
  console.log(id)
  await size(393,672)
  await page.goto(root)
  await page.locator('.stop[data-id="'+id+'"]').tap()
  await page.locator('#gate').tap()
  await page.locator('#journey').waitFor({state:'hidden',timeout:120000})
  if(town&&await inside('#walkSkip').isVisible()){
    await shot('guide')
    await tap('#walkSkip')
  }
  await inside('#phoneMore').waitFor()
  if(!root.startsWith('file:'))assert.match(await page.locator('iframe').getAttribute('src'),/^mobile\//)
  assert.equal(await page.locator('.bar').isVisible(),false)
  await shot(id+'-walk')
  await check(...controls,'#phoneRotate')
  await tap('#resizeMini')
  await inside('#resizeMini[aria-expanded=true]').waitFor()
  await tap('#resizeMini')
  await inside('#resizeMini[aria-expanded=false]').waitFor()
  await tap('#phoneMore')
  for(const label of ['单车','开车','车库','挑战','路线导航','彩蛋','环绕展示','拍照','无人机','全校航拍','航拍选景','天气','设置']){
    assert.equal(await inside('#phoneActions').getByRole('button',{name:label,exact:true}).count(),1,label)
  }
  await shot(id+'-menu')
  await check('#phoneHome','#phoneSwitch','#phoneClose')
  await iframe.getByRole('button',{name:'环绕展示',exact:true}).tap()
  await inside('#spin[aria-pressed=true]').waitFor()
  await inside('#phoneMore').waitFor({state:'hidden'})
  await check('#spin','#capture','#endShow')
  await touch('touchStart',[{x:140,y:330,id:1}])
  await touch('touchMove',[{x:223,y:311,id:1}])
  await touch('touchEnd')
  await inside('#spin[aria-pressed=false]').waitFor()
  const subject=()=>page.screenshot({clip:{x:90,y:150,width:210,height:360}})
  const fingers=gap=>[{x:196-gap,y:320,id:1},{x:196+gap,y:320,id:2}]
  await page.waitForTimeout(180)
  const before=await subject()
  await touch('touchStart',fingers(40))
  await touch('touchMove',fingers(68))
  await touch('touchEnd')
  await page.waitForTimeout(240)
  assert.ok(!before.equals(await subject()),id+' 双指缩放没有改变画面')
  await shot(id+'-inspection-touch')
  await tap('#endShow')
  await inside('#phoneMore').waitFor()
  await garageGestures(id,town)
  if(!town&&id!=='longdong'){
    await size(667,375)
    await check(...controls)
    await tap('#phoneFire')
    await inside('body.phone-show').waitFor({state:'attached'})
    await tap('#phoneFire')
    await tap('#phoneBird')
    await check('#phoneMore','#catalog','#walk')
    await tap('#walk')
    await inside('#phoneBoost').waitFor()
    return
  }
  await tap('#phoneFirst')
  await inside('#phoneFirst[aria-pressed=true]').waitFor()
  await tap('#phoneThird')
  await inside('#phoneThird[aria-pressed=true]').waitFor()
  await tap('#phoneBoost')
  await inside('#phoneBoost[aria-pressed=true]').waitFor()
  await tap('#phoneBoost')
  await inside('#phoneBoost[aria-pressed=false]').waitFor()
  await twoThumbs(stick)
  await rotateWhileMoving(stick)
  await page.locator('html.rotate').waitFor({state:'attached'})
  await inside('#phoneRotate[aria-pressed=true]').waitFor()
  await page.waitForTimeout(300)
  await shot(id+'-rotate')
  await check(...controls,'#phoneRotate')
  await twoThumbs(stick,true)
  await rotatedTap('#phoneMore')
  await inside('#phoneMenu[open]').waitFor()
  await shot(id+'-rotate-menu')
  await rotatedTap('#phoneSwitch')
  await page.locator('#back').waitFor()
  await shot(id+'-rotate-choose')
  await page.locator('#back').tap()
  await rotatedTap('#phoneRotate')
  await page.locator('html:not(.rotate)').waitFor({state:'attached'})
  await size(320,568)
  await shot(id+'-narrow')
  await check(...controls,'#phoneRotate')
  await size(844,390)
  await inside(town?'#toast.on':'#toast:not([hidden])').waitFor({state:'hidden'})
  await shot(id+'-wide')
  await check(...controls)
  await tap('#walkPlaces')
  await shot(id+'-places')
  if(!town)await tap('#dismiss')
  else await tap('#places button.close')
  await size(393,672)
  await tap('#phoneFire')
  await inside('body.phone-show').waitFor({state:'attached'})
  await check('#phoneMore','#phoneRotate','#phoneFire')
  assert.equal(await inside(stick).isVisible(),false)
  await page.waitForTimeout(5100)
  await shot(id+'-fire')
  await size(844,390)
  await page.waitForTimeout(1200)
  await shot(id+'-fire-wide')
  await menu('显示操作')
  await check(...controls)
  await menu('收起操作')
  assert.equal(await inside('#phoneViews').isVisible(),false)
  await tap('#phoneFire')
  await inside('#phoneBoost').waitFor()
  await menu('天气')
  await inside('#weatherList').waitFor()
  await shot(id+'-weather')
  await page.touchscreen.tap(250,202)
  await menu('开车')
  await inside('body.driving').waitFor({state:'attached'})
  for(const [w,h] of [[844,390],[568,320],[320,568],[393,672]]){
    await size(w,h)
    await shot(id+'-car-'+w)
    await check(...controls,'#act','#brake','#carHorn','#musicMenu','#musicPlay')
  }
  await tap('#musicMenu')
  await check('#musicVolume','#musicPrev','#musicNext')
  await tap('#musicMenu')
  await menu('打开远光')
  await inside('#highBeam[aria-pressed=true]').waitFor({state:'attached'})
  await tap('#act')
  await inside('body:not(.driving)').waitFor({state:'attached'})
  await menu('挑战')
  await check('#activityRaid','#activityDive','#closeActivities')
  await tap('#closeActivities')
  await menu('无人机')
  await inside('#flightReadout').waitFor()
  await check('#freeFly','#flightBoost',stick)
  if(town){
    // Just above 430px the night toolbar gains a separate fireworks button.
    await size(431,920)
    await tap('#weather')
    await tap('#night')
    await tap('#weather')
    await inside('#weatherList').waitFor({state:'hidden'})
    await check('#view','#freeFly','#map','#fly','#flightMenu','#weather','#fireworks',
      '#soundToggle','#settingsBtn','#photo','#school')
    await shot(id+'-drone-night')
    await size(393,672)
  }
  await tap('#freeFly')
  await inside('#phoneBoost').waitFor()
  await tap('#phoneBird')
  await inside(town?'body.orbit':'body:not(.onFoot)').waitFor({state:'attached'})
  await page.waitForTimeout(450)
  await shot(id+'-overview')
  await check('#phoneMore','#phoneRotate',town?'#act':'#walk')
  await tap('#phoneMore')
  await shot(id+'-overview-menu')
  await tap('#phoneClose')
  await tap(town?'#act':'#walk')
  await inside('#phoneBoost').waitFor()
  await tap('#phoneMore')
  await tap('#phoneSwitch')
  await page.locator('#back').waitFor()
  await page.locator('#back').tap()
  await tap('#phoneMore')
  await tap('#phoneHome')
  await page.locator('#chooser').waitFor()
  assert.equal(await page.locator('iframe').count(),0)
}
try{
  for(const {id} of campuses)await run(id)
  // A directly opened campus has no parent to send safe-area measurements.
  await size(568,320)
  await page.goto(new URL('campuses/longdong.html#walk',page.url()).href)
  await page.locator('#phoneBoost').waitFor()
  const pad=await page.locator('#joy').boundingBox()
  assert.ok(pad.y>160&&pad.y+pad.height<=320)
  assert.equal(await page.locator('#phoneRotate').isVisible(),false)
  assert.deepEqual(errors,[])
  console.log('PASS 手机漫游、双指加速、车库缩放换车、横竖屏、烟花、驾驶、鸟瞰与换乘')
}catch(error){await shot('failure');throw error}
finally{await browser.close()}
