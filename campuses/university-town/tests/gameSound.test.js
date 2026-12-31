import test from 'node:test'
import assert from 'node:assert/strict'
import {registerMusic,setSoundEnabled,soundOutput} from '../src/gameSound.js'

test('global mute covers current and future effects without changing music playback',()=>{
  const context=()=>({
    destination:{},state:'running',
    createGain(){return {gain:{},connect:node=>assert.equal(node,this.destination)}},
    close(){this.state='closed';this.onstatechange()}
  })
  const car=context(),flight=context()
  const drive=soundOutput(car)
  assert.equal(drive.gain.value,1)
  setSoundEnabled(false)
  const drone=soundOutput(flight)
  const audio={volume:.42,currentTime:12,paused:false}
  registerMusic(audio)
  assert.equal(audio.muted,true)
  assert.equal(drive.gain.value,0)
  assert.equal(drone.gain.value,0)
  car.close()
  setSoundEnabled(true)
  assert.equal(drive.gain.value,0)
  assert.equal(drone.gain.value,1)
  assert.deepEqual(audio,{volume:.42,currentTime:12,paused:false,muted:false})
  setSoundEnabled(false)
  assert.equal(audio.muted,true)
  flight.close()
  setSoundEnabled(true)
})
