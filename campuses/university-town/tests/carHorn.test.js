import test from 'node:test'
import assert from 'node:assert/strict'
import {carHorn} from '../src/carHorn.js'
import {setSoundEnabled} from '../src/gameSound.js'
import {finishes} from '../src/vehicleFinish.js'

function audio(t){
  const before=globalThis.AudioContext,voices=[],gains=[]
  const param=()=>({
    setValueAtTime(value){this.value=value},
    linearRampToValueAtTime(value){this.value=value},
    exponentialRampToValueAtTime(value){this.value=value},
    setTargetAtTime(value,time){this.value=value;this.fade=time}
  })
  const ctx={
    state:'running',currentTime:0,voices,gains,
    createGain(){
      const node={gain:param(),connect(){}}
      gains.push(node.gain)
      return node
    },
    createPeriodicWave(real,imag){return {real,imag}},
    createOscillator(){
      const voice={frequency:param(),setPeriodicWave(w){this.wave=w},connect(){},
        start(time){this.startTime=time},stop(time){this.endTime=time}}
      voices.push(voice)
      return voice
    },
    async close(){this.state='closed';this.onstatechange()}
  }
  globalThis.AudioContext=class{constructor(){return ctx}}
  t.after(()=>{
    setSoundEnabled(true)
    if(before)globalThis.AudioContext=before
    else delete globalThis.AudioContext
  })
  return ctx
}

test('每种汽车有不同的喇叭音色，轻点 Q 也会响完短促的一声',t=>{
  const ctx=audio(t),horn=carHorn(),timbres=new Set()
  for(const car of Object.keys(finishes)){
    const i=ctx.voices.length
    horn.press(car,'KeyQ')
    horn.release('KeyQ')
    const notes=ctx.voices.slice(i)
    if(car==='bike'){assert.equal(notes.length,0);continue}
    assert.ok(notes.length)
    for(const n of notes)assert.ok(n.endTime-n.startTime>.1&&n.endTime-n.startTime<.25)
    timbres.add(JSON.stringify(notes.map(n=>[n.frequency.value,n.wave.imag])))
  }
  assert.equal(timbres.size,Object.keys(finishes).length-1)
  horn.stop()
})

test('长按不会重复触发，按键和触屏都松开才停，静音、离车及失焦可中断',t=>{
  const ctx=audio(t),horn=carHorn()
  horn.press('m4','KeyQ')
  const count=ctx.voices.length
  assert.ok(count)
  horn.press('m4','KeyQ')
  horn.press('m4','button')
  assert.equal(ctx.voices.length,count)
  ctx.currentTime=2
  horn.release('button')
  assert.ok(horn.active&&ctx.voices.every(n=>n.endTime===undefined))
  setSoundEnabled(false)
  assert.equal(ctx.gains[0].value,0)
  setSoundEnabled(true)
  assert.equal(ctx.gains[0].value,1)
  horn.release('KeyQ')
  assert.ok(!horn.active&&ctx.voices.every(n=>n.endTime>2&&n.endTime<2.1))
  horn.press('m4','button')
  horn.stop()
  assert.equal(ctx.gains[0].value,0)
  assert.equal(horn.active,false)
  horn.release('button')
  horn.stop()
})

test('没有音频设备也可释放喇叭',()=>{
  const horn=carHorn()
  horn.press('a5','KeyQ')
  horn.release('KeyQ')
  horn.stop()
  assert.equal(horn.active,false)
})
