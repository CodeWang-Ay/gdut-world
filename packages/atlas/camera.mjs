import {films,filmPose} from './film.mjs'
import {filmControls} from './film-controls.mjs'
import {MathUtils} from 'three'
import {buildFlightCollision} from './flight-collision.mjs'
import {bindHold} from '../../campuses/university-town/src/touchControls.js'
import {buildDrone} from '../../campuses/university-town/src/drone.js'
import {animateDrone,launchDrone,stepDrone,droneView} from '../../campuses/university-town/src/freeFlight.js'
import {flightForeground} from '../../campuses/university-town/src/flightForeground.js'
import {flightHud} from '../../campuses/university-town/src/flightHud.js'
import {droneSound} from '../../campuses/university-town/src/droneSound.js'

const $=s=>document.querySelector(s)
const {sin,cos}=Math
const {clamp}=MathUtils

// The campus meshes are authored in world metres. Move the near plane out
// above the tallest roof to separate paint, pavement and turf at distance.
export function aerialNear(clearance,minimum){
  return clamp(clearance*.45,minimum,80)
}

export function campusDepth(camp){
  const roof=Math.max(0,...camp.children.map(m=>m.geometry?.boundingBox?.max.y??0))
  return (height,minimum=.5)=>aerialNear(height-roof,minimum)
}

// The viewport and the PNG exporter both render the walking scene. Draw
// nearby aircraft and jumpers after the campus, only for the active camera.
export function atlasForeground({renderer,camera},scene,sky,sun){
  const {layer,draw}=flightForeground(renderer,camera,sky,sun)
  let afterRender
  return {
    layer,
    attach(visible){
      afterRender=scene.onAfterRender
      scene.onAfterRender=function(renderer,scene,eye){
        afterRender.call(this,renderer,scene,eye)
        if(eye===camera&&visible())draw()
      }
    },
    detach(){scene.onAfterRender=afterRender}
  }
}

// Reframe the existing scene without changing the player's point, vehicle or
// travel save. As with skydiving, use the complete buildings above street level.
export function cameraViews({campusId,name,daylight,walker,sites,scene,camp,sky,sun,redraw,stopSound,soundEnabled,tip}){
  const canvas=$('#viewport'),siteName=$('#flightSite')
  const panel=$('#playPanel'),volume=$('#droneVolume'),rotors=droneSound()
  const held=new Set()
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const xs=sites.map(s=>s.x),zs=sites.map(s=>s.z)
  // Some overview models omit room floors, walls and furniture. Nearby
  // flights need the same lit interiors that are used when walking.
  const interiors=camp.children.filter(m=>!m.visible&&m.geometry?.boundingBox)
  const bounds={x0:Math.min(...xs)-130,x1:Math.max(...xs)+130,z0:Math.min(...zs)-130,z1:Math.max(...zs)+130,ceiling:320}
  let collision
  let mode,elapsed,focus,density,cockpit,near
  let flight,drone,foreground,previousSite
  const path=films[campusId],duration=path[path.length-1][0]
  let paused=false
  const player=filmControls({toggle,restart,exit:close})
  function toggle(){
    if(elapsed>=duration)return restart()
    paused=!paused
    redraw()
  }
  function restart(){
    elapsed=0
    paused=false
    redraw()
  }
  function filmFrame(dt,camera,input){
    if(!paused&&!input.frozen&&!document.hidden){
      elapsed=Math.min(duration,elapsed+dt)
      paused=elapsed===duration
    }
    const eye=filmPose(path,elapsed,camera.aspect)
    camera.position.set(eye.x,eye.y,eye.z)
    camera.rotation.set(eye.pitch,eye.yaw,0,'YXZ')
    camera.fov=eye.fov
    player.update(elapsed,duration,paused,eye.site)
  }
  const instruments=flightHud(canvas,()=>flight,redraw)
  const session={id:'camera',mode:{frozen:true,key,aerial:true,
    get zoom(){return flight?instruments.zoom:null}}}
  const releases=['flightAscend','flightDescend','flightBoost'].map(id=>
    bindHold($('#'+id),()=>held.add(id),()=>held.delete(id)))
  function pause(){
    held.clear()
    for(const release of releases)release()
    rotors.stop()
  }
  function syncSound(){
    if(!flight)return
    if(!soundEnabled()||document.hidden||!document.hasFocus()||panel.open)return rotors.stop()
    rotors.start(flight,Number(volume.value)/100)
  }
  window.addEventListener('keyup',e=>held.delete(e.code))
  window.addEventListener('blur',pause)
  window.addEventListener('focus',syncSound)
  window.addEventListener('pointerdown',syncSound)
  document.addEventListener('visibilitychange',()=>document.hidden?pause():syncSound())
  panel.addEventListener('beforetoggle',e=>{if(e.newState==='open')pause()})
  panel.addEventListener('close',syncSound)
  canvas.addEventListener('wheel',e=>{
    if(!flight)return
    e.preventDefault()
    instruments.zoom(clamp(e.deltaY*(e.deltaMode===1?.045:.0013),-.45,.45))
  },{passive:false})

  function takeOff(p){
    collision??=buildFlightCollision(camp,walker.context)
    const launch=launchDrone({...p,ground:p.y},{stabilized:reduced.matches})
    if(mode==='free'&&!collision.place(launch.pose)){
      close()
      tip('这里空间不足，请移到开阔处起飞')
      return
    }
    launch.startY=launch.pose.y
    foreground??=atlasForeground(walker,scene,sky,sun)
    drone??=buildDrone(foreground.layer)
    flight=launch
    if(mode==='fly')flight.distance=flight.zoom=1.75
    previousSite=null
    instruments.sync()
    syncSound()
    foreground.attach(()=>drone.root.visible)
  }

  function orbitSite(dt){
    const site=focus
    const body=flight.pose,{x,y,z}=body
    const distance=Math.max(136,site.span*1.22)
    body.yaw=site.yaw+elapsed*.085
    // Automatic orbits also pass through the surrounding city. Keep their
    // full circle above the skyline and continue aiming at the landmark.
    const r=distance*cos(.64),target=site.y*.45
    body.y=Math.max(target+distance*sin(.64),collision.roof+3)
    body.pitch=-Math.atan2(body.y-target,r)
    body.x=site.x+r*sin(body.yaw)
    body.z=site.z+r*cos(body.yaw)
    // Changing landmarks is a cut, never a burst of speed or wind.
    const cut=site!==previousSite
    if(cut){
      siteName.textContent=site.title
      flight.bank=flight.tilt=0
      flight.lastYaw=body.yaw
      previousSite=site
    }
    flight.time+=dt
    const rate=cut?0:1/dt
    animateDrone(flight,dt,(body.x-x)*rate,(body.y-y)*rate,(body.z-z)*rate)
  }
  function fly(dt,camera,{lookX,lookY,ahead,side,boost,frozen}){
    if(!frozen){
      elapsed+=dt
      if(mode==='fly')orbitSite(dt)
      else{
        const body=flight.pose
        body.yaw-=lookX
        if(lookY)flight.autoPitch=false
        body.pitch=clamp(body.pitch-lookY,-1.5,1.5)
        const lift=Number(held.has('Space')||held.has('flightAscend'))-Number(held.has('KeyQ')||held.has('flightDescend'))
        stepDrone(flight,dt,side,-ahead,lift,boost||held.has('flightBoost'),collision,bounds)
      }
      rotors.update(flight)
    }
    const eye=droneView(flight,camera.aspect,collision.trace,mode==='fly'?.76:.62)
    camera.position.set(eye.x,eye.y,eye.z)
    camera.rotation.set(eye.pitch,eye.yaw,eye.roll??0,'YXZ')
    camera.fov=eye.fov
    if(eye.droneVisible)drone.update(flight)
    else drone.root.visible=false
    instruments.update(eye.droneVisible)
  }

  function start(next,site){
    if(!walker.active)return
    if(mode){
      const toggle=next===mode&&!site
      close()
      if(toggle)return
    }
    if(!$('#list').hidden)$('#dismiss').click()
    walker.endInspection()
    walker.release()
    stopSound()
    const p=walker.position
    cockpit=walker.rides.cockpit
    if(cockpit)walker.rides.toggleView()
    density=scene.fog.density
    near=walker.camera.near
    mode=next
    elapsed=0
    focus=site
    document.body.dataset.camera=mode
    canvas.focus({preventScroll:true})
    if(mode==='film'){
      daylight()
      collision??=buildFlightCollision(camp,walker.context)
      paused=false
      player.show(name+'校区')
    }else takeOff(p)
    redraw()
  }
  function close(){
    if(!mode)return
    pause()
    if(flight){
      foreground.detach()
      drone.root.visible=false
      flight=null
      instruments.sync()
    }
    if(mode==='film')player.hide()
    mode=null
    delete document.body.dataset.camera
    camp.visible=false
    walker.tiles.root.visible=true
    scene.fog.density=density
    walker.camera.near=near
    if(cockpit)walker.rides.toggleView()
    walker.release()
    walker.resize()
    canvas.focus({preventScroll:true})
    redraw()
  }
  function key(e){
    const code=e.code
    if(mode==='film'){
      if(e.key==='Tab'||e.key==='Enter')return false
      if(e.repeat)return true
      if(code==='Escape'||code==='KeyH')close()
      if(code==='Space')toggle()
      if(code==='KeyR')restart()
      if(code==='KeyP')$('#walkShot').click()
      return true
    }
    if(['Escape','KeyX','KeyO'].includes(code)){
      if(!e.repeat)close()
    }else if(code==='KeyH'){
      if(!e.repeat)start('film')
    }else if(code==='KeyC'&&flight){
      if(!e.repeat)instruments.view()
    }else if(mode==='free'&&/^(Digit|Numpad)[123]$/.test(code)){
      if(!e.repeat)instruments.select(Number(code.at(-1)))
    }else if(code==='KeyP'){
      if(!e.repeat)$('#walkShot').click()
    }else if(code==='KeyU'){
      if(!e.repeat)$('#soundToggle').click()
    }else if(flight&&code==='KeyM'){
      if(!e.repeat)$('#flightMap').click()
    }else if(code==='KeyV'||code==='KeyG'){
      if(!e.repeat)$('#walkExit').click()
    }else if(code==='Space'||code==='KeyQ')held.add(code)
    else if(/^(Key[WASD]|Arrow.*|Shift.*)$/.test(code))return false
    else return e.key!=='Tab'&&e.key!=='Enter'
    return true
  }
  function frame(dt,p,camera,input){
    scene.fog.density=Math.min(density,.0016)
    if(camera.view?.enabled)camera.clearViewOffset()
    camera.aspect=innerWidth/innerHeight
    if(mode==='film')filmFrame(dt,camera,input)
    else fly(dt,camera,input)
    const nearRoom=mode==='free'&&interiors.some(m=>m.geometry.boundingBox.distanceToPoint(camera.position)<24)
    camp.visible=!nearRoom
    walker.tiles.root.visible=!camp.visible
    // Both the gimbal and the aircraft pass the pilot on takeoff and descent.
    const nearPilot=q=>q.y>p.y-.4&&q.y<p.y+2.2&&Math.hypot(q.x-p.x,q.z-p.z)<.65
    session.mode.hidePlayer=mode==='film'||!!flight&&(nearPilot(flight.pose)||nearPilot(camera.position))
    // The lens can sit closer to a wall than the overview's 50 cm near plane.
    camera.near=aerialNear(camera.position.y-collision.roof,mode==='film'?.65:.06)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  $('#freeFly').onclick=()=>flight?close():start('free')
  $('#fly').onclick=()=>start('film')
  $('#flightMap').onclick=()=>{close();$('#walkPlaces').click()}
  for(const site of sites){
    const b=document.createElement('button')
    b.textContent=site.title
    b.onclick=()=>start('fly',site)
    $('#flightList').append(b)
  }
  return {get filming(){return mode==='film'},get paused(){return paused},get current(){return mode?session:null},get drone(){return mode==='free'?flight.pose:null},frame,close,syncSound}
}
