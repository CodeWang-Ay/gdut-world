// Verify the actual pickup UI and Web Audio graph in a fresh save per case.
// Usage: GDUT_SHOTS=/tmp/emblems node tests/emblem-feedback.mjs [campus-id ...]
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {albums} from '../packages/profile/profile.js'
import {campusSpots} from '../packages/profile/landmarks.js'
import {emblemSpots} from '../campuses/university-town/src/emblemSpots.js'
import {browser,root} from './game-browser.mjs'

const shots=process.env.GDUT_SHOTS
const gate=emblemSpots[0]
const resume={area:gate.area,ground:gate.ground,x:gate.x,z:gate.z+3.6,yaw:0,pitch:-.09}

async function check({id,key,ids},mode){
  const town=id==='university-town',complete=mode==='complete',sound=mode!=='muted'
  const spot=town?gate:campusSpots[id][0]
  const initial=complete?ids.slice(1):[]
  const count=initial.length+1,total=ids.length
  const page=await browser.newPage({viewport:{width:1200,height:760},offline:root.startsWith('file:')})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const inside=s=>page.frameLocator('#stage iframe').locator(s)
  try{
    const cdp=await page.context().newCDPSession(page)
    let tones=0
    cdp.on('WebAudio.audioNodeCreated',({node})=>{
      if(node.nodeType.includes('Oscillator'))tones++
    })
    await cdp.send('WebAudio.enable')
    await page.addInitScript(({profile,resume})=>{
      if(window!==window.top)return
      const prefix='gdut-online.travel.v1.'
      localStorage.setItem(prefix+'profile',JSON.stringify(profile))
      if(resume)localStorage.setItem(prefix+'university-town',JSON.stringify(resume))
    },{profile:{sound,[key]:initial},resume:town?resume:null})
    await page.goto(root)
    await page.click('.stop[data-id="'+id+'"]')
    await page.click(town?'#resume':'#gate')
    await page.locator('#journey').waitFor({state:'hidden',timeout:120000})
    if(town){
      if(await inside('#walkSkip').isVisible())await inside('#walkSkip').click()
    }else{
      await inside('#eggs').click()
      await inside('#clues button').filter({hasText:spot.hint}).click()
    }
    assert.equal(await inside('#soundToggle').getAttribute('aria-checked'),String(sound))
    assert.equal(await inside('#medalCount').textContent(),initial.length+'/'+total)
    const toast=inside('#toast.emblemGot')
    tones=0
    await page.keyboard.down('w')
    try{await toast.waitFor({timeout:12000})}finally{await page.keyboard.up('w')}
    // Allow the toast to fade in and audio node events to reach the client.
    await page.waitForTimeout(240)
    const {message,seal,placed}=await toast.evaluate(el=>{
      const icon=getComputedStyle(el,'::before')
      const box=el.getBoundingClientRect()
      return {message:el.textContent,seal:icon.content!=='none'&&icon.backgroundImage.includes('url('),
        placed:box.top>=0&&box.bottom<innerHeight/2&&Math.abs(box.left+box.right-innerWidth)<3}
    })
    assert.ok(seal,'missing emblem icon')
    assert.ok(placed,'expected a centred toast above the player')
    assert.ok(message.includes(count+' / '+total),message)
    if(complete)assert.match(message,/校徽集齐.*FSAE.*车库/)
    else assert.ok(message.includes(spot.title)&&message.includes('获得金色校徽'),message)
    assert.equal(await inside('#medalCount').textContent(),count+'/'+total)
    assert.equal(tones,sound?3:0,'unexpected pickup chime')
    if(shots)await page.screenshot({path:join(shots,id+'-'+mode+'.jpg'),quality:91})
    assert.deepEqual(errors,[])
    console.log('PASS',id,mode,message)
  }finally{await page.close()}
}

try{
  for(const album of albums){
    if(process.argv.length>2&&!process.argv.slice(2).includes(album.id))continue
    for(const mode of ['normal','complete','muted'])await check(album,mode)
  }
}finally{await browser.close()}
