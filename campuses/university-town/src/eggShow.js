import * as T from 'three'
import {skyDome} from './campusSky.js'
import {noiseTexture,randomSource} from './materials.js'
import {burstLayers} from './fireworkCascade.js'
import {fireworkSound} from './fireworkSound.js'
import {eggBursts,duration,lift,finish} from './eggBursts.js'
import {chickDance} from './eggChick.js'

// The settings dialog pauses campus simulation. Keep a separate sky and
// clock so a replay never changes the weather, camera or regular show.
export function eggShow(canvas,art){
  if(!art.naturalWidth)throw new Error('彩蛋图片未载入')
  const renderer=new T.WebGLRenderer({canvas,antialias:true})
  const scene=new T.Scene(),stage=new T.Group()
  const camera=new T.PerspectiveCamera(20,1,.1,600)
  camera.rotation.set(.81,.5,0,'YXZ')
  camera.position.set(0,0,300).applyQuaternion(camera.quaternion)
  stage.quaternion.copy(camera.quaternion)
  scene.add(stage)
  const noise=noiseTexture(),sky=skyDome(scene,noise).material.uniforms
  sky.night.value=1
  sky.horizon.value.set('#253959')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const clock={value:0},strength={value:reduced?.72:1}
  const attach=burstLayers({strength,mist:{value:noise}},clock)
  attach(stage,layers=>eggBursts(layers,randomSource(2633)))
  const dance=chickDance(stage,clock,strength,reduced,art)
  let origin,sound
  function draw(time){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    const scale=Math.min(devicePixelRatio,1920/Math.max(w,h))
    const width=Math.round(w*scale),height=Math.round(h*scale)
    if(canvas.width!==width||canvas.height!==height){
      renderer.setSize(width,height,false)
      camera.aspect=w/h
      camera.fov=T.MathUtils.radToDeg(2*Math.atan(55/300/Math.min(1,camera.aspect)))
      camera.updateProjectionMatrix()
    }
    sky.time.value=175+time
    clock.value=time
    dance(time)
    renderer.render(scene,camera)
  }
  function start(){
    if(sound)return
    sound=fireworkSound()
    origin=null
    draw(0)
  }
  function stop(){
    sound?.close()
    sound=null
  }
  function tick(now){
    if(!sound)return
    origin??=now
    const t=Math.max(0,(now-origin)/1000)
    if(t>=duration)return stop()
    if(clock.value<lift&&t>=lift)sound.burst(1.22)
    if(clock.value<finish&&t>=finish)sound.burst(1.8)
    draw(t)
  }
  return {start,tick,stop,get playing(){return !!sound}}
}
