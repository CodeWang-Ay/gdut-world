import {MathUtils} from 'three'
import {boardPlane,deploy,leavePlane,skydiveView,stepSkydive} from '../../campuses/university-town/src/skydive.js'
import {skydiveScene} from '../../campuses/university-town/src/skydiveScene.js'
import {skydiveSound} from '../../campuses/university-town/src/skydiveSound.js'
import {skydiveUI} from '../../campuses/university-town/src/skydiveUI.js'
import {noiseTexture} from '../../campuses/university-town/src/materials.js'
import {aerialNear,atlasForeground} from '../atlas/camera.mjs'
import {dropCourse} from './course.mjs'
import {dropSurface,safeLanding} from './landing.mjs'

export function positionDiveCamera(camera,state,aspect,surface,walkNear){
  const view=skydiveView(state,aspect,surface.trace)
  if(camera.view?.enabled)camera.clearViewOffset()
  camera.aspect=aspect
  camera.fov=view.fov
  camera.near=aerialNear(surface.clearance(state,view),walkNear)
  camera.position.set(view.x,view.y,view.z)
  camera.rotation.set(view.pitch,view.yaw,view.roll,'YXZ')
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
}

export function createDive({campusId,walker,scene,sky,sun,camp,redraw,profile,begin,finish}){
  const sound=skydiveSound()
  const boost=document.getElementById('diveBoost')
  const canvas=document.getElementById('viewport')
  let state,course,surface,actors,ui,density,walkNear,foreground
  boost.onpointerdown=e=>{
    boost.setPointerCapture(e.pointerId)
    boost.classList.add('held')
  }
  boost.onlostpointercapture=()=>boost.classList.remove('held')

  function open(){
    if(state||!walker.active)return
    begin()
    density=scene.fog.density
    walkNear=walker.camera.near
    course??=dropCourse(campusId,camp,walker.nav)
    surface??=dropSurface(walker.nav,walker.tiles,walker.context)
    foreground??=atlasForeground(walker,scene,sky,sun)
    actors??=skydiveScene(scene,noiseTexture(),course)
    ui??=skydiveUI({course,start:open,action,quit})
    state=boardPlane(course)
    ui.toggle(true)
    sound.start(state,profile().sound===false?0:.48)
    foreground.attach(()=>walker.camera.near>walkNear)
    canvas.focus({preventScroll:true})
    redraw()
  }
  function action(){
    if(state?.phase==='plane')leavePlane(state)
    else if(state?.phase==='fall')deploy(state)
    canvas.focus({preventScroll:true})
  }
  function quit(){
    if(!state)return
    const result=state
    state=null
    actors(null)
    foreground.detach()
    walker.camera.near=walkNear
    ui.toggle(false)
    sound.stop()
    boost.classList.remove('held')
    camp.visible=false
    walker.tiles.root.visible=true
    scene.fog.density=density
    if(result.phase==='landed'){
      const pose=safeLanding(walker.nav,surface.trace,result,course)
      walker.arrival('gate',pose)
      finish({stay:true})
      ui.showScore(result,Math.hypot(pose.x-result.x,pose.z-result.z)>.1||Math.abs(result.y-pose.y)>.5)
    }else finish()
  }
  function key(e){
    if(e.code==='Escape'){
      quit()
      return true
    }
    if(e.code==='KeyF'&&state.phase==='plane'||e.code==='Space'&&state.phase==='fall'){
      if(!e.repeat)action()
      return true
    }
    return false
  }
  function frame(dt,p,camera,input){
    if(!state)return
    state.look-=input.lookX
    state.tilt=MathUtils.clamp(state.tilt-input.lookY,-.85,1.2)
    const fast=input.boost||boost.classList.contains('held')
    stepSkydive(state,dt,{x:input.side,z:-input.ahead,fast},surface.ground,surface.trace)
    sound.update(state)
    if(state.phase==='landed'&&state.phaseTime>=1)return quit()

    // The street-level tiles disappear in the distance. From altitude use
    // the complete atlas mesh, and reduce haze enough to see the drop zone.
    const high=state.y>105
    camp.visible=high
    walker.tiles.root.visible=!high
    scene.fog.density=Math.min(density,.47/Math.max(1,state.y))
    positionDiveCamera(camera,state,innerWidth/innerHeight,surface,walkNear)
    // At rooftop height, let the buildings occlude the jumper and canopy.
    actors(state,camera.near>walkNear?foreground.layer:scene)
    ui.draw(state,camera)
  }
  return {open,key,frame,aerial:true,get active(){return !!state},get frozen(){return true}}
}
