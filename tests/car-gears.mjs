// Exercise both driving HUDs through the launcher, using a fresh garage's A5.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import {chromium,devices} from 'playwright'
import {campuses} from '../packages/travel/campuses.js'

const root=process.env.GDUT_URL||new URL('../dist/index.html',import.meta.url).href
const shots=process.env.GDUT_SHOTS
if(shots)await mkdir(shots,{recursive:true})
const browser=await chromium.launch({args:[
  ...(process.platform==='darwin'?['--use-angle=metal','--enable-gpu']:[]),'--enable-unsafe-swiftshader','--mute-audio'
]})
const gears='#speedGears button[data-gear]'
const layoutSamples=['university-town','longdong']

async function checkLayout(inside){
  const boxes=await inside('#speed').evaluate((_,gears)=>{
    const controls='#brake,#phoneBoost,#act,#carHorn,#headlights,#popupSwitch,#highBeam,#musicMenu,#musicPlay,#resizeMini'
    return [...document.querySelectorAll(gears+','+controls)].map(el=>{
      const {left,top,right,bottom,width,height}=el.getBoundingClientRect()
      const reachable=left>=0&&top>=0&&right<=innerWidth+1&&bottom<=innerHeight+1&&
        el.contains(document.elementFromPoint(left+width/2,top+height/2))
      return {id:el.id||el.dataset.gear,gear:el.dataset.gear,limit:Number(el.dataset.limit),left,top,right,bottom,reachable}
    })
  },gears)
  const buttons=boxes.filter(b=>b.gear)
  assert.deepEqual(buttons.map(b=>[b.gear,b.limit]),[['1',80],['2',100],['3',140]])
  for(const b of buttons){
    assert.ok(b.reachable,'挡位按钮无法点击 '+JSON.stringify(b))
    for(const other of boxes){
      if(other===b)continue
      const width=Math.min(b.right,other.right)-Math.max(b.left,other.left)
      const height=Math.min(b.bottom,other.bottom)-Math.max(b.top,other.top)
      assert.ok(width<=1||height<=1,b.limit+' 挡与 '+other.id+' 重叠')
    }
  }
}

async function run(mobile){
  const page=await browser.newPage(mobile?
    {...devices['iPhone 13'],deviceScaleFactor:1,viewport:{width:393,height:672}}:
    {viewport:{width:1280,height:800}})
  page.setDefaultTimeout(12000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,180))})
  const frame=page.frameLocator('#stage iframe')
  const inside=s=>frame.locator(s)
  const press=locator=>mobile?locator.tap():locator.click()
  const tap=s=>inside(s).tap()
  const checkGear=async limit=>{
    await inside(gears+'[data-limit="'+limit+'"][aria-pressed=true]').waitFor()
    assert.equal(await inside(gears+'[aria-pressed=true]').count(),1)
  }
  // Allow physics to process held boost before asserting third is still active.
  const tick=()=>inside('#speed').evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
  const drive=async()=>{
    if(mobile){
      await tap('#phoneMore')
      await inside('#phoneActions').getByRole('button',{name:'开车',exact:true}).tap()
    }else await page.keyboard.press('f')
    await inside('body.driving #speed[data-vehicle=a5]').waitFor()
    await checkGear(80)
    if(mobile)await inside('#phoneBoost[aria-pressed=false]').waitFor()
  }
  const shot=async name=>{if(shots)await page.screenshot({path:join(shots,'gears-'+name+'.jpg'),quality:90})}
  try{
    for(const {id} of campuses){
      console.log(id,mobile?'手机':'电脑')
      await page.goto(root)
      await press(page.locator('.stop[data-id="'+id+'"]'))
      await press(page.locator('#gate'))
      await page.locator('#journey').waitFor({state:'hidden',timeout:120000})
      if(id==='university-town'&&await inside('#walkSkip').isVisible())await press(inside('#walkSkip'))
      await drive()
      await checkLayout(inside)
      if(mobile){
        await tap('#phoneBoost')
        await inside('#phoneBoost[aria-pressed=true]').waitFor()
        await checkGear(100)
        await tap(gears+'[data-gear="1"]')
        await inside('#phoneBoost[aria-pressed=false]').waitFor()
        await checkGear(80)
        await tap(gears+'[data-gear="2"]')
        await checkGear(100)
        await tap(gears+'[data-gear="3"]')
        await checkGear(140)
        await tap('#phoneBoost')
        await inside('#phoneBoost[aria-pressed=true]').waitFor()
        await tick()
        await checkGear(140)
        await shot(id+'-phone')
        await tap('#act')
        await inside('body:not(.driving)').waitFor({state:'attached'})
        await drive()
        if(layoutSamples.includes(id)){
          for(const [width,height] of [[320,568],[568,320],[393,672]]){
            await page.setViewportSize({width,height})
            await tick()
            await checkLayout(inside)
          }
        }
      }else{
        for(const [key,limit] of [['2',100],['1',80],['3',140]]){
          await page.keyboard.press(key)
          await checkGear(limit)
          if(key==='2')continue
          await page.keyboard.down('Shift')
          try{
            await tick()
            await checkGear(Math.max(100,limit))
          }finally{await page.keyboard.up('Shift')}
          await checkGear(limit)
        }
        await page.keyboard.down('w')
        try{
          await inside('#speed strong').filter({hasText:/[1-9]/}).waitFor()
          const [km,arc]=await inside('#speed').evaluate(el=>[
            Number(el.querySelector('strong').textContent),
            parseFloat(el.querySelector('#speedArc').style.strokeDasharray)
          ])
          assert.ok(km>0&&Math.abs(arc-km/140*100)<.001,'速度表量程应为 140 km/h')
          await shot(id+'-desktop')
        }finally{await page.keyboard.up('w')}
      }
      assert.deepEqual(errors,[])
    }
  }catch(error){await shot('failure');throw error}
  finally{await page.close()}
}

try{
  await run(true)
  await run(false)
  console.log('PASS 六校手机换挡、加速与重新上车，电脑键盘换挡与速度表')
}finally{await browser.close()}
