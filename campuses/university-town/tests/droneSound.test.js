import test from 'node:test'
import assert from 'node:assert/strict'
import {droneSound,droneTone} from '../src/droneSound.js'
import {launchDrone,setDroneGear,stepDrone} from '../src/freeFlight.js'

const hover={speed:0,verticalSpeed:0,follow:true,bank:0,tilt:0}
test('propellers idle in a hover, pitch up on a climb and respond to actual travel',()=>{
  const f=launchDrone({x:510,z:500,ground:0})
  f.climbing=false
  const idle=droneTone(f)
  assert(idle.level>0)
  setDroneGear(f,3)
  assert.deepEqual(droneTone(f),idle)
  stepDrone(f,.1,0,-1,0,true)
  const fast=droneTone(f)
  assert(fast.rate>idle.rate&&fast.level>idle.level&&fast.wind>idle.wind)
  stepDrone(f,.1,0,-1,0,true,()=>{}) // fully blocked
  assert.deepEqual(droneTone(f),idle)
  stepDrone(f,.1,0,0,1,false)
  const up=droneTone(f)
  stepDrone(f,.1,0,0,-1,false)
  const down=droneTone(f)
  assert(up.rate>idle.rate&&down.rate<idle.rate)
  assert(up.level>idle.level&&down.level>0&&down.level<idle.level)
  assert(droneTone({...hover,distance:2.9}).level<idle.level)
  assert(droneTone({...hover,follow:false}).wind>idle.wind)
})

test('muting, missing audio hardware and repeated starts never interrupt flying',t=>{
  const sound=droneSound()
  let contexts=0
  const nodes=[]
  const param=()=>({setTargetAtTime(v){this.value=v}})
  const node=()=>({connect(next){return next}})
  class Context{
    constructor(){
      contexts++
      this.state='running'
      this.sampleRate=24000
      this.currentTime=0
    }
    createBuffer(channels,length){
      const samples=new Float32Array(length)
      return {getChannelData:()=>samples}
    }
    createBufferSource(){
      const source={...node(),playbackRate:param(),start(){this.active=true},stop(){this.active=false}}
      nodes.push(source)
      return source
    }
    createGain(){return {...node(),gain:param()}}
    createBiquadFilter(){return {...node(),frequency:param(),Q:param()}}
    async close(){}
  }
  const original=globalThis.AudioContext
  t.after(()=>{if(original)globalThis.AudioContext=original;else delete globalThis.AudioContext})
  globalThis.AudioContext=undefined
  sound.start(hover,.5)
  sound.update(hover)
  globalThis.AudioContext=Context
  sound.start(hover,0)
  assert.equal(contexts,0)
  sound.start(hover,.45)
  sound.start(hover,.45)
  assert.equal(contexts,1)
  assert.equal(nodes.length,5)
  assert(nodes.every(n=>n.active&&n.loop&&n.buffer.getChannelData(0).some(v=>Math.abs(v)>.1)))
  const rates=nodes.slice(0,4).map(n=>n.playbackRate.value)
  assert.equal(new Set(rates).size,4)
  sound.update({...hover,speed:60})
  assert(rates.every((rate,i)=>rate<nodes[i].playbackRate.value))
  sound.stop()
  sound.stop()
  assert(nodes.every(n=>!n.active))
})
