// Test the same self-contained pages that the launcher embeds.
// Set GDUT_FILM_END=1 to also watch the shortest film through its last frame.
import assert from 'node:assert/strict'
import {campuses} from '../packages/travel/campuses.js'
import {browser,page,errors,key,shot} from './game-browser.mjs'

const show=selector=>page.locator(selector).waitFor()
const action=label=>show('#filmToggle[aria-label="'+label+'"]')
const time=()=>page.locator('#filmProgress').evaluate(p=>p.value)
const advance=t=>page.waitForFunction(t=>document.querySelector('#filmProgress').value>t,t)
const crop=()=>page.screenshot({clip:{x:350,y:190,width:500,height:280}})

async function checkLayout(width,height){
  await page.setViewportSize({width,height})
  for(const id of ['filmToggle','filmRestart','filmExit']){
    const button=page.locator('#'+id)
    await button.click({trial:true})
    const b=await button.boundingBox()
    assert.ok(b.x>=0&&b.y>=0&&b.x+b.width<=width+1&&b.y+b.height<=height+1,id+' 超出屏幕 '+width+'×'+height)
  }
  await shot('film-phone-'+width)
}

try{
  for(const {id,name,gate} of campuses.slice(1)){
    await page.setViewportSize({width:1200,height:730})
    await page.goto(new URL('../dist/campuses/'+id+'.html#walk',import.meta.url).href)
    await show('#walking')
    const driving=id==='longdong'
    if(driving){
      await key('f')
      await show('#offroadToggle')
      await key('n')
      await show('#night[aria-pressed=true]')
    }
    const at=await page.innerText('#walkingAt')
    const car=await page.getAttribute('#speed','data-vehicle')
    if(driving)await page.click('#fly')
    else await key('h')
    await show('body.campus-film[data-camera=film] #filmPlayer')
    await advance(.15)
    assert.equal(await page.textContent('#filmTitle'),name+'校区')
    assert.ok((await page.textContent('#filmSite')).includes(gate))
    const duration=await page.locator('#filmProgress').evaluate(p=>p.max)
    assert.ok(duration>=30&&duration<=50)
    for(const control of ['#compass','#flightReadout','#speed','#joy','#walkGate','#localMap']){
      assert.equal(await page.isVisible(control),false,id+' 影片中残留 '+control)
    }
    // Capture the canvas area away from controls, to detect a frozen or blank scene.
    const first=await crop()
    await advance(await time()+.65)
    await key('Space')
    await action('继续播放')
    const stopped=await time()
    assert.ok(!first.equals(await crop()),id+' 相机没有移动')
    await shot(id+'-film')
    if(driving){
      for(const [w,h] of [[390,844],[320,700],[568,320]])await checkLayout(w,h)
      await page.setViewportSize({width:1200,height:730})
    }
    await key('e')
    await key('g')
    assert.equal(await time(),stopped,id+' 暂停时进度改变')
    if(driving){
      await page.click('#filmToggle')
      await action('暂停')
      // Mouse focus on the button must not redirect Space to the car brake.
      await key('Space')
      await action('继续播放')
    }
    await key('Space')
    await action('暂停')
    await advance(stopped+.1)
    if(driving)await page.click('#filmRestart')
    else await key('r')
    await page.waitForFunction(t=>document.querySelector('#filmProgress').value<t,stopped)
    await advance(.1)
    if(driving){
      await page.waitForFunction(()=>getComputedStyle(document.querySelector('#filmPlayer')).opacity==='0')
      await page.mouse.move(400,200)
      await show('#filmPlayer:not(.idle)')
    }
    if(process.env.GDUT_FILM_END==='1'&&id==='shahe'){
      await page.locator('#filmPlayer.ended').waitFor({timeout:120000})
      await action('重播')
      assert.equal(await time(),duration)
      await shot(id+'-film-end')
      await key('Space')
      await action('暂停')
      assert.ok(await time()<duration)
    }
    if(driving)await page.click('#filmExit')
    else await key('Escape')
    await show('body:not([data-camera]):not(.campus-film) #walkGate')
    assert.equal(await page.isVisible('#filmPlayer'),false)
    assert.equal(await page.innerText('#walkingAt'),at)
    if(driving){
      await show('#offroadToggle')
      await show('#night[aria-pressed=true]')
      assert.equal(await page.getAttribute('#speed','data-vehicle'),car)
    }
    assert.deepEqual(errors,[])
    console.log('PASS',name+'校区',duration+' 秒航拍、暂停、重播和退出')
  }
}finally{await browser.close()}
