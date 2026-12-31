// Use the visible egg cards in the offline launcher, including a second
// launch after the skydiving UI has installed its retry handlers.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {campuses} from '../packages/travel/campuses.js'
import {fields} from '../packages/skydive/course.mjs'
import {sightings} from '../packages/events/sightings.mjs'
import {root,browser,page,errors,inside,shot,key,enter,active} from './game-browser.mjs'

const click=id=>inside('#'+id).click()
async function eggs(){
  if(await inside('#morePlay').isVisible())await click('morePlay')
  await click('eggs')
  await inside('#medalBook').waitFor()
}
const route=campuses.slice(1).filter(c=>!process.argv[2]||c.id===process.argv[2])
try{
  await page.goto(root)
  for(const [index,{id,name}] of route.entries()){
    if(index)await page.click('#switch')
    const phone=id==='dongfeng-road'||id==='panyu'
    await page.setViewportSize(phone?{width:390,height:844}:{width:1320,height:850})
    await enter(id)
    const landing=fields[id][0],place=sightings[id][1]
    await eggs()
    assert.ok((await inside('#diveStart').innerText()).includes(landing))
    assert.ok((await inside('#ufoHint').innerText()).includes(place))
    assert.equal(await inside('#clues button').count(),6)
    await shot(id+'-eggs')
    for(let attempt=0;attempt<2;attempt++){
      if(attempt)await eggs()
      await click('diveStart')
      await inside('#diveHud[data-phase=plane]').waitFor()
      assert.equal(await inside('#playPanel').isVisible(),false)
      assert.equal(await inside('.diveTitle strong').textContent(),landing)
      if(!attempt){
        await shot(id+'-plane')
        await key('f')
        await inside('#diveHud[data-phase=fall]').waitFor()
        await key('Space')
        await inside('#diveHud[data-phase=glide]').waitFor()
        await shot(id+'-glide')
      }
      await key('Escape')
      await inside('#diveHud').waitFor({state:'hidden'})
    }
    console.log(name,landing,'离机、开伞、退出和再次进入通过')
    await eggs()
    await click('ufoStart')
    await active('night')
    await inside('#ufoNotice').waitFor()
    await page.waitForTimeout(2500)
    await shot(id+'-saucer')
    const download=page.waitForEvent('download')
    await key('p')
    const bytes=await readFile(await (await download).path())
    // Check the glowing emitter in the real photo. A building may block
    // the arrival even if the UFO is inside the camera's field of view.
    const lights=await page.evaluate(async data=>{
      const img=new Image()
      img.src='data:image/png;base64,'+data
      await img.decode()
      const w=img.width,h=img.height,ctx=new OffscreenCanvas(w,h).getContext('2d')
      ctx.drawImage(img,0,0)
      const rgb=ctx.getImageData(w*.22,h*.35,w*.56,h*.48).data
      let hits=0
      for(let i=0;i<rgb.length;i+=4)if(rgb[i]>160&&rgb[i+1]>234&&rgb[i+2]>239)hits++
      return hits
    },bytes.toString('base64'))
    assert.ok(lights>12,id+' 飞碟被遮挡')
    await inside('#ufoContact').waitFor({timeout:65000})
    await shot(id+'-contact')
    await inside('body.ufoLift').waitFor({state:'attached'})
    await page.waitForTimeout(1900)
    await shot(id+'-lift')
    await inside('#ufoNotice').filter({hasText:'07:55'}).waitFor()
    await active('night',false)
    await eggs()
    const badges=await inside('#ufoBadges').textContent()
    for(const badge of ['我相信','有图有真相','第三类接触','消失的夜晚'])assert.ok(badges.includes(badge),id+' '+badge)
    await click('closePlay')
    assert.deepEqual(errors,[])
    console.log(name,place,'飞碟、拍照、光束吸升和清晨返回通过')
  }
}catch(error){
  await shot('failure')
  throw error
}finally{await browser.close()}
