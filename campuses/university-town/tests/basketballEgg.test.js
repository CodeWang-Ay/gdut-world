import test from 'node:test'
import assert from 'node:assert/strict'
import {basketballEgg} from '../src/basketballEgg.js'
import {ballPosition} from '../src/eggChick.js'
import {eggBursts,lift,finish,duration,beats} from '../src/eggBursts.js'
import {randomSource} from '../src/materials.js'

test('篮球每次触地都接上火花，最后落进金色花球中心',()=>{
  const bursts=[]
  const batch={add(...args){bursts.push(args)}}
  eggBursts({threads:batch,lights:batch,smoke:batch},randomSource(2633))
  assert.equal(duration,12)
  assert.ok(bursts.every(([at,,,,,,,,life])=>at>=0&&at+life<=duration))
  assert.ok(bursts.some(([at,x,y])=>at===lift&&x===0&&y===0))
  for(const beat of beats){
    const [x,y]=ballPosition(beat)
    assert.ok(Math.abs(y+31)<1e-6)
    assert.ok(ballPosition(beat-.05)[1]>y&&ballPosition(beat+.05)[1]>y)
    assert.ok(bursts.some(([at,bx,by])=>at===beat&&Math.abs(x-bx)<1e-6&&Math.abs(y-10-by)<1e-6))
  }
  for(let t=lift;t<=finish;t+=1/60){
    const [x,y]=ballPosition(t)
    assert.ok(Math.abs(x)+10<55&&Math.abs(y)+10<55,'篮球超出画面')
  }
  const [x,y]=ballPosition(finish)
  assert.deepEqual([x,y],[0,5])
  assert.ok(bursts.some(([at,bx,by])=>at===finish&&x===bx&&y===by))
})

// A simulated clock and show keep the input tests independent of WebGL,
// frame rate, sound devices and network access.
function controls(t){
  const hooks={}
  const target={addEventListener(type,listener){hooks[type]=listener}}
  for(const name of ['window','document']){
    const previous=Object.getOwnPropertyDescriptor(globalThis,name)
    Object.defineProperty(globalThis,name,{value:target,configurable:true})
    t.after(()=>{if(previous)Object.defineProperty(globalThis,name,previous);else delete globalThis[name]})
  }
  let now=0,starts=0,builds=0,origin
  t.mock.method(performance,'now',()=>now)
  const sky={hidden:true,focus(){}},ring={style:{}},bar={},close={},art={}
  const ball={classList:{add(){},remove(){}},setPointerCapture(){},focus(){},
    getBoundingClientRect:()=>({left:0,top:0,right:100,bottom:100})}
  const fields={'#eggBall':ball,'#eggSky':sky,'#eggProgress':ring,'#eggHint':{},'#stopEgg':close,'.setbar':bar,'#eggArt':art}
  const panel=basketballEgg({open:true,querySelector:s=>fields[s]},(canvas,source)=>{
    builds++
    assert.equal(canvas,sky)
    assert.equal(source,art)
    return {
      start(){starts++;this.playing=true;origin=now},
      tick(time){if(time-origin>=duration*1000)this.playing=false},
      stop(){this.playing=false}
    }
  })
  const pointer={isPrimary:true,pointerId:42,button:0}
  return {ball,ring,bar,close,panel,hooks,pointer,advance(ms){now+=ms;panel.tick(now)},
    get starts(){return starts},get builds(){return builds}}
}

test('短按、滑出、中断和离开页面均取消长按，且不创建渲染器',t=>{
  const ui=controls(t)
  for(const cancel of [
    ()=>ui.ball.onpointerup(ui.pointer),
    ()=>ui.ball.onpointermove({...ui.pointer,clientX:-1,clientY:50}),
    ()=>ui.ball.onpointercancel(ui.pointer),
    ()=>ui.ball.onlostpointercapture(ui.pointer),
    ()=>ui.hooks.blur(),
    ()=>ui.panel.stop()
  ]){
    ui.ball.onpointerdown(ui.pointer)
    ui.advance(1250)
    assert.equal(ui.ring.style.strokeDashoffset,.5)
    cancel()
    ui.advance(3000)
    assert.equal(ui.ring.style.strokeDashoffset,1)
    assert.equal(ui.builds,0)
  }
})

test('长按满 2.5 秒只播一次，结束后复用同一片夜空，支持空格、回车和提前关闭',t=>{
  const ui=controls(t)
  ui.ball.onpointerdown(ui.pointer)
  ui.advance(2499)
  assert.equal(ui.starts,0)
  ui.advance(1)
  assert.equal(ui.panel.playing,true)
  assert.equal(ui.bar.inert,true)
  ui.ball.onpointerup(ui.pointer)
  ui.advance(11999)
  assert.ok(ui.panel.playing)
  ui.advance(1)
  ui.advance(30000)
  assert.equal(ui.panel.playing,false)
  assert.equal(ui.bar.inert,false)
  assert.equal(ui.starts,1)
  for(const key of [' ','Enter']){
    const event={key,preventDefault(){}}
    ui.ball.onkeydown(event)
    ui.advance(250)
    ui.ball.onkeyup(event)
    ui.advance(3000)
    assert.ok(!ui.panel.playing)
    ui.ball.onkeydown(event)
    ui.advance(2500)
    assert.ok(ui.panel.playing)
    ui.close.onclick()
    assert.ok(!ui.panel.playing)
  }
  assert.equal(ui.starts,3)
  assert.equal(ui.builds,1)
})
