import assert from 'node:assert/strict'
import {root,browser,page,errors,inside,shot,key,active,enter} from './game-browser.mjs'

const click=selector=>inside(selector).click()
const visible=selector=>inside(selector).waitFor()
try{
  for(const id of process.argv.length>2?process.argv.slice(2):['longdong','dongfeng-road','shahe','panyu','jieyang','university-town']){
    const town=id==='university-town'
    await page.goto(root)
    await page.setViewportSize({width:1360,height:820})
    await enter(id)
    const map=town?'#atlasViews button[value="current"]':'#currentLocation'
    for(const button of ['#view',town?'#school':'#walkExit']){
      await click(button)
      await visible(map)
      await click(map)
      await key('v')
      await visible('#view')
    }
    if(!town){
      await key('r')
      await visible('#list')
      assert.equal(await inside('#list h2').innerText(),'选择导航终点')
      await click('#places button[data-go="'+(id==='shahe'?'lab':'library')+'"]')
      await inside('#toast').filter({hasText:'前往'}).waitFor({state:'attached',timeout:18000})
      await active('route')
      await key('r')
      await active('route',false)
    }
    await key('t')
    await inside('[data-weather="rain"][aria-pressed=true]').waitFor({state:'attached'})
    await click('#weather')
    for(const mode of ['rain','snow','heavySnow','sunset','clear']){
      await click('[data-weather="'+mode+'"]')
      await page.waitForTimeout(140)
      if(mode==='snow')await shot(id+'-snow')
    }
    await click('#weather')
    await key('f')
    await visible('#offroadToggle')
    await visible('#musicMenu')
    await click('#musicMenu')
    await visible('#musicPanel')
    await click('#musicMenu')
    const enabled=await inside('#offroadToggle').getAttribute('aria-pressed')==='true'
    await key('z')
    await active('offroadToggle',!enabled)
    await click('#offroadToggle')
    await active('offroadToggle',enabled)
    await key('0')
    await click('#recoverCar')
    await shot(id+'-car')
    await key('e')
    const board=town?'#act':'#boardRide'
    await visible(board)
    assert.match(await inside(board).textContent(),/驾驶.+/)
    await shot(id+'-board')
    await click(board)
    await visible('#offroadToggle')
    await key('g')
    await visible(map)
    await key('Escape')
    await visible('#offroadToggle')
    await key('e')
    await visible(board)
    await key('e')
    await visible('#offroadToggle')
    await key('b')
    await visible('#bikeBell')
    await key('e')
    await visible(board)
    assert.match(await inside(board).textContent(),/单车/)
    await click(board)
    await visible('#bikeBell')
    await key('e')
    assert.deepEqual(errors,[])
    console.log('PASS',id)
  }
}finally{
  await shot('controls-final')
  await browser.close()
}
