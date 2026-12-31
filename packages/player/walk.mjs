import {atlasInspection} from './inspection.mjs'
import {rideStepStart} from '../events/emblemPickup.js'
import {boardingLabel} from '../vehicles/driving.js'
import {directions} from './directions.mjs'
import * as T from 'three'
import {buildStudentAvatar} from '../../campuses/university-town/src/campusLife.js'
import {thirdPersonCamera} from '../../campuses/university-town/src/playerCamera.js'
import {pinchGap} from '../../campuses/university-town/src/touchControls.js'
import {restoreWalk} from '../travel/atlas.js'
import {miniMap} from './minimap.mjs'

const {PI,abs,hypot,min,max,sin,cos,atan2}=Math
const clamp=(v,a,b)=>max(a,min(b,v))
const $=s=>document.querySelector(s)
const overview={left:-535,right:535,top:515,bottom:-515,near:80,far:1510}

// Campus adapters own the permitted routes, landmarks, special camera poses
// and terrain. Every scene uses the same player, controls and frame sequence.
export function createWalker(options,campus){
  const {scene,renderer,sun,canvas,camp,redraw,close,snapshot,openPlaces,touchLight,emblems,night,tip,onFrame,onExit,activity=()=>null}=options
  const {makeNavigation,createVehicles,stops,radar,signage,floorMap,surroundings,walkTiles,leafSprays,tour,rowing}=campus
  const camera=new T.PerspectiveCamera(65,1,.08,1850)
  camera.rotation.order='YXZ'
  let active=false,nav,p,map,context,tiles,leaves,letters,plan,inside,guide=null,resume=null,view='',keys=new Set(),look=null,stick=null,
      stickX=0,stickY=0,sprint=false,cruise=false,
      vx=0,vz=0,phase=0,eye=0,frameTime=0,shadowX,shadowZ
  let lookX=0,lookY=0,sensitivity=1
  const fingers=new Map()
  let avatar,vehicles,rides,walkFirst=false,lastFoot,braking=false,lookAngle=0
  const photoView=()=>!!campus.photoView?.(view)
  const eyeHeight=()=>campus.eyeHeight?.(p)??1.63
  const orbit=atlasInspection(canvas,camera,redraw,resize)
  const canInspect=()=>active&&!activity()&&!paused()
  $('#inspect').onclick=()=>{
    if(!canInspect())return
    stopAuto()
    resetStick()
    orbit.begin(rides,true)
  }
  const firstPerson=()=>rides?.kind?rides.cockpit:walkFirst||photoView()
  const paused=()=>!$('#list').hidden||!!document.querySelector('dialog[open]')
  const occlusion=new T.Raycaster()
  const roomSurfaces=camp.children.filter(o=>/^(馆内|教内)·(装饰|地面)·/.test(o.name))
  const fullScale=renderer.getPixelRatio()
  let motionScale=Math.min(fullScale,1.25),lastMotion=0,slow=0
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
  const hud=$('#walking'),joy=$('#joy'),dash=$('#dash')
  const motionLabel=$('.walkTips span:first-child')?.lastChild
  const boostLabel=$('.walkTips span:nth-child(2)')?.lastChild
  const boost=()=>!activity()?.mode.tired&&(sprint||keys.has('ShiftLeft')||keys.has('ShiftRight'))
  function updateBoost(){
    const action=rowing?.active?'快划':rides.kind?'加速':'快走'
    if(dash.lastChild.textContent!==action){
      dash.lastChild.textContent=action
      if(motionLabel)motionLabel.textContent=rowing?.active?' 划桨 / 转向':rides.kind?' 驾驶':' 移动'
      if(boostLabel)boostLabel.textContent=' '+action
    }
    if(dash.getAttribute('aria-pressed')!==String(boost()))dash.setAttribute('aria-pressed',String(boost()))
  }
  let route,picking=false
  const listTitle=$('#list h2'),normalTitle=listTitle.textContent
  function places(open,navigate=false){
    picking=open&&navigate
    listTitle.textContent=picking?'选择导航终点':normalTitle
    openPlaces(open)
  }
  $('#route').onclick=()=>{
    if(!active||activity())return
    if(route.active){route.stop();tip('已结束导航');return}
    if(rowing?.active)return courseButton.click()
    release()
    places($('#list').hidden||!picking,true)
  }
  $('#places').addEventListener('click',e=>{
    const button=e.target.closest('[data-go]')
    if(!button||!picking||!active)return
    e.stopPropagation()
    const id=button.dataset.go
    const destination=stops[id]??stops[id==='square'?'plaza':id]
    if(!destination)return tip('此处暂无可导航入口')
    places(false)
    route.start(destination,button.textContent.trim())
    canvas.focus({preventScroll:true})
  },true)
  const control=$('#continueWalk'),alt=$('#routeAlt')
  let primary,secondary
  function stopAuto(){
    if(!cruise)return
    cruise=false;guide=null
    control.setAttribute('aria-pressed','false')
    redraw()
  }
  function resetStick(){
    stick=null
    stickX=stickY=0
    joy.firstElementChild.style.transform='none'
  }
  function release(){
    fingers.clear()
    resume=null;keys.clear();vx=vz=lookX=lookY=0;look=null;braking=false;lookAngle=0
    resetStick()
    stopAuto()
  }
  function arrival(place='gate',saved){
    orbit.end()
    release()
    route.stop()
    if(rowing?.active)renderer.shadowMap.needsUpdate=true
    vehicles.reset()
    lastFoot=null
    avatar(p,false)
    const restored=restoreWalk(nav,saved)
    const crossing=campus.gatePortrait&&place==='gate'&&innerWidth/innerHeight<.74
    view=restored?(typeof saved.view==='string'&&Object.hasOwn(stops,saved.view)?saved.view:''):place
    p=restored??nav.spawn(crossing?campus.gatePortrait:stops[place]||stops.gate)
    p.ground=p.y
    p.driving=false
    resize()
    eye=p.y+eyeHeight()
    inside=campus.where?.(p.x,p.y,p.z)
    updateHUD()
    frameTime=0;phase=0
    places(false)
    canvas.focus({preventScroll:true});redraw()
  }
  function suspend(){
    const saved={point:{...p},view,lastFoot,walkFirst,sprint,vehicle:vehicles.suspend()}
    sprint=false
    arrival('gate')
    return saved
  }
  function resumeVisit(saved,stay){
    release()
    walkFirst=saved.walkFirst
    sprint=saved.sprint
    if(!stay){
      arrival('gate',{...saved.point,view:saved.view})
      // Walking validation can reject the middle of a road or a steep verge.
      // The vehicle's original pose was validated with its own footprint.
      if(saved.vehicle.kind)Object.assign(p,saved.point)
      if(!vehicles.resume(p,saved.vehicle))arrival('gate',saved.lastFoot)
      else lastFoot=saved.lastFoot
    }else if(!rides.kind)rides.selectCar(saved.vehicle.car)
    p.driving=!!rides.kind
    eye=p.y+eyeHeight()
    inside=campus.where?.(p.x,p.y,p.z)
    frameTime=0
    resize();updateHUD();canvas.focus({preventScroll:true});redraw()
  }
  function resize(){
    if(campus.projection&&p)return campus.projection(camera,p,firstPerson())
    camera.aspect=innerWidth/innerHeight
    const [low,high]=campus.lens(view)
    camera.fov=clamp(2*Math.atan(Math.tan(PI*.245)/camera.aspect)*180/PI,low,high)
    camera.updateProjectionMatrix()
  }
  function prepareSurroundings(){
    if(!context){
      context=surroundings()
      context.children[0].material=camp.children[0].material
      scene.add(context)
    }
    return context
  }
  function enter(place,saved){
    active=true;hud.hidden=false;document.body.classList.add('onFoot')
    if(!nav){
      nav=makeNavigation(camp)
      route=directions(scene,nav,redraw,tip)
      // Sample the same walkable floor for each heel and toe, including stairs.
      avatar=buildStudentAvatar(scene,(x,z,y)=>nav.level(x,z,y)??y)
      vehicles=createVehicles({scene,camp,nav,emblems,night,rowing})
      rides=vehicles.rides
      map=miniMap(radar(camp),options)
      plan=floorMap?.(arrival);letters=signage(camp.userData.labels)
      prepareSurroundings()
      tiles=walkTiles(camp)
      leaves=leafSprays([...camp.userData.crowns,...context.userData.crowns])
      context.add(leaves.root,letters.root)
      scene.add(tiles.root)
    }
    camp.visible=false;tiles.root.visible=true
    scene.fog=new T.FogExp2(0xd7e6e6,.0042)
    context.visible=true;touchLight.value=1
    scene.add(sun.target)
    shadowX=shadowZ=Infinity
    arrival(place,saved)
  }
  function exit(){
    orbit.end()
    release()
    places(false)
    route.stop()
    vehicles.reset()
    if(rowing)rowing.fleet.visible=true
    avatar(p,false)
    active=false;hud.hidden=true;document.body.classList.remove('onFoot')
    onExit?.()
    camp.visible=true;tiles.root.visible=false
    if(renderer.getPixelRatio()!==fullScale)renderer.setPixelRatio(fullScale)
    context.visible=false;scene.fog=null;touchLight.value=0
    sun.target.position.set(0,0,0);sun.position.set(-310,590,365)
    Object.assign(sun.shadow.camera,campus.overview??overview)
    sun.shadow.bias=-.000295;sun.shadow.camera.updateProjectionMatrix()
    renderer.shadowMap.needsUpdate=true
    close()
  }
  function location(){
    if(rowing?.active)return rowing.location
    return inside?.title??campus.location(p)
  }
  function showOption(button,text){
    button.hidden=!text
    if(text&&button.lastElementChild.textContent!==text)button.lastElementChild.textContent=text
  }
  function updateHUD(){
    updateBoost()
    const label=location()
    if($('#walkingAt').textContent!==label)$('#walkingAt').textContent=label
    const choices=rides.kind||cruise?[]:tour.options(p,inside,view,resume)
    primary=choices[0];secondary=choices[1]
    if(rowing){
      boatAction=null
      if(!activity()&&!cruise&&(!rides.kind||rowing.active)){
        rowing.action(p,(text,run)=>{boatAction={text,run}},tip)
      }
      if(boatAction&&!rowing.active)primary=secondary=null
      showOption(board,rowing.active?null:boatAction?.text)
      updateCourse()
      const action=$('#act').lastChild,label=rowing.active?boatAction?.text:'下车'
      if(label&&action.textContent!==label)action.textContent=label
    }
    const pickup=nearbyRide()
    showOption(boardRide,pickup?boardingLabel(pickup==='bike'?'bike':rides.car):null)
    if(pickup)primary=secondary=null
    const distance=cruise?Math.ceil(max(0,tour.distance(p,guide))):0
    showOption(control,cruise?'暂停 · '+distance+' m':primary?.text)
    showOption(alt,secondary?.text)
    if(!plan?.(inside,p))map(p,route.guide??guide)
  }
  alt.onclick=()=>startGuide(secondary)
  const boardRide=$('#boardRide')
  function nearbyRide(){
    return activity()||cruise||boatAction||rides.kind?null:vehicles.nearby(p)
  }
  boardRide.onclick=()=>{
    const type=nearbyRide()
    if(type)transport(type)
  }
  const board=rowing&&$('#boardBoat')
  let boatAction,courseButton
  if(board){
    board.onclick=()=>transport('boat')
    courseButton=document.createElement('button')
    courseButton.id='boatCourse'
    courseButton.hidden=true
    courseButton.setAttribute('aria-keyshortcuts','R')
    courseButton.innerHTML='<strong></strong><span>切换目的地 <kbd>R</kbd></span>'
    courseButton.onclick=()=>{
      rowing.switchDestination(p)
      updateCourse()
      canvas.focus({preventScroll:true})
      redraw()
    }
    hud.append(courseButton)
  }
  function updateCourse(){
    courseButton.hidden=!rowing.active
    if(!rowing.active)return
    const text=rowing.status(p),label=courseButton.firstChild
    if(label.textContent!==text)label.textContent=text
    courseButton.disabled=rowing.returning||!!rowing.landingAt(p)
  }
  function selectSpeedGear(gear){
    if(!rides.selectSpeedGear(gear))return
    sprint=false
    updateBoost()
    canvas.focus({preventScroll:true})
    redraw()
  }
  function selectCar(id){
    const switching=rides.kind==='car'&&rides.car!==id
    if(!vehicles.selectCar(id,p))return false
    if(switching){
      sprint=false
      updateBoost()
    }
    return true
  }
  function syncRide(){
    sprint=false
    p.driving=!!rides.kind
    p.y=p.ground
    view='';frameTime=0;eye=p.y+eyeHeight()
    inside=campus.where?.(p.x,p.y,p.z)
    resize();updateHUD();redraw()
  }
  function landed(){
    release()
    lastFoot=null
    // The borrowed boat has just moved back to its original slip.
    // Refresh the cached lake shadows even if the walker barely moved.
    renderer.shadowMap.needsUpdate=true
    syncRide()
    tip?.('已上岸 · '+rowing.lastLanding)
  }
  function transport(kind){
    orbit.end()
    if(!active)return false
    if(rowing?.active&&kind&&kind!=='boat'){
      tip?.('请先靠岸下船，再换乘')
      return false
    }
    if(kind==='boat'||rowing?.active){
      route.stop()
      if(!boatAction||activity())return false
      release()
      if(!rowing.active)lastFoot={...p,view}
      boatAction.run()
      if(rowing.active)syncRide()
      else landed()
      return true
    }
    release()
    const target=kind===rides.kind?null:kind
    const onFoot=!rides.kind
    if(onFoot)lastFoot={...p,view}
    if(rides.kind&&!vehicles.dismount(p)){
      tip?.('附近没有安全落脚点，请稍微挪动车辆再下车')
      return false
    }
    const {x,z}=p
    const ok=!target||vehicles.mount(target,p)
    if(ok&&target&&hypot(p.x-x,p.z-z)>30)tip?.('已在最近的可通行校道取车')
    if(!ok){
      tip?.('这里空间不足，请到开阔的室外校道上取车')
      if(onFoot)return false
    }
    syncRide()
    return ok
  }
  function toggleCamera(){
    orbit.end()
    if(!active)return false
    if(rides.kind)rides.toggleView()
    else{
      walkFirst=!firstPerson()
      if(photoView()){view='';p.pitch=0;resize()}
    }
    lookAngle=0
    redraw()
    return firstPerson()
  }
  function brake(pressed){
    braking=!!pressed&&!!rides?.kind
    if(active)redraw()
  }
  function walkStep(dt,ahead,side,boost,k){
    p.yaw+=(k('ArrowLeft')-k('ArrowRight'))*dt*1.52
    p.pitch=clamp(p.pitch+(k('KeyE')-k('KeyQ'))*dt*1.12,-1.28,1.33)
    let magnitude=max(1,hypot(ahead,side)),speed=inside?(boost?3.54:1.79):(boost?5.8:2.36)
    if((photoView()||campus.clearViewOnMove&&view)&&(ahead||side||cruise)){view='';resize()}
    let ax=(-sin(p.yaw)*ahead+cos(p.yaw)*side)*speed/magnitude
    let az=(-cos(p.yaw)*ahead-sin(p.yaw)*side)*speed/magnitude
    if(cruise){
      const next=tour.step(p,guide,boost)
      if(next.done){
        if(!look){
          p.yaw=next.yaw??p.yaw
          p.pitch=next.pitch??p.pitch
        }
        if(next.view!==undefined){view=next.view;resize()}
        stopAuto();vx=vz=0
      }else{
        ax=next.vx;az=next.vz
        if(!look){
          const d=atan2(sin(next.yaw-p.yaw),cos(next.yaw-p.yaw))
          p.yaw+=d*(1-Math.exp(-dt*5.2))
          p.pitch+=(next.pitch-p.pitch)*(1-Math.exp(-dt*(next.rate??3.7)))
        }
      }
    }
    const interp=cruise&&!tour.smooth?1:1-Math.exp(-dt*15)
    vx+=(ax-vx)*interp;vz+=(az-vz)*interp
    let moved=nav.move(p,vx*dt,vz*dt)
    if(cruise&&moved<.0001)stopAuto()
    inside=campus.where?.(p.x,p.y,p.z)
    phase+=moved*4.15
    eye+=(p.y+eyeHeight()-eye)*(1-Math.exp(-dt*19))
    p.ground=p.y
  }
  function walkCamera(){
    // Trace backwards from the student on their own floor. In a tight doorway
    // the view temporarily falls back to eye height rather than clipping a wall.
    if(!firstPerson()&&!options.skyView?.(p)){
      const pitch=clamp(p.pitch-.155,inside?-.46:-1.15,.12)
      const desired=inside?2.8:3.75
      const dx=sin(p.yaw)*cos(pitch),dz=cos(p.yaw)*cos(pitch)
      let distance=0,ground=p.y
      for(let i=1;i<=20;i++){
        const d=desired*i/20,x=p.x+dx*d,z=p.z+dz*d
        const floor=campus.cameraOutside?.(p,x,z)?p.y:nav.level(x,z,ground)
        if(floor===null||p.y+1.22-sin(pitch)*d<floor+.15)break
        ground=floor;distance=d
      }
      // Decorative windows and stair undersides do not block a footstep,
      // but can still hide the entire player in a rear-facing camera.
      if(inside&&distance>1.25){
        occlusion.ray.origin.set(p.x,p.y+1.22,p.z)
        occlusion.ray.direction.set(dx,-sin(pitch),dz)
        occlusion.far=distance+.14
        const nearby=roomSurfaces.filter(o=>!o.geometry.boundingBox||o.geometry.boundingBox.distanceToPoint(occlusion.ray.origin)<=occlusion.far)
        const hit=occlusion.intersectObjects(nearby,false)[0]
        if(hit)distance=min(distance,hit.distance-.14)
      }
      if(distance>1.25){
        const pose=thirdPersonCamera({...p,pitch},{height:1.22,distance})
        camera.position.set(pose.x,pose.y,pose.z)
        camera.rotation.set(pose.pitch,pose.yaw,0,'YXZ')
        return true
      }
    }
    const bob=reduce?0:sin(phase)*min(1,hypot(vx,vz)/2)*.016
    camera.position.set(p.x,eye+bob,p.z);camera.rotation.set(p.pitch,p.yaw,0,'YXZ')
    campus.frameView?.(camera,view,p,eye)
    return false
  }
  function draw(t){
    const dt=frameTime?clamp((t-frameTime)/1000,.001,.13):.017
    frameTime=t
    const session=activity()
    const flying=session?.id==='dive'
    const frozen=paused()
    const locked=frozen||session?.mode.frozen
    if(frozen)release()
    const k=key=>keys.has(key)?1:0
    const ahead=k('KeyW')+k('ArrowUp')-k('KeyS')-k('ArrowDown')-stickY
    const side=k('KeyD')-k('KeyA')+stickX
    if(session)orbit.end()
    else if(!frozen)orbit.step(dt,!!(ahead||side||cruise),look?.inspect)
    p.driving=!!rides.kind
    const rideStart=rideStepStart(p,rides.kind)
    let rideView
    if(p.driving&&!flying){
      stopAuto()
      if(!locked)vehicles.step(p,side+k('ArrowRight')-k('ArrowLeft'),-ahead,dt,boost(),braking||keys.has('Space'))
      // An automatic return can put the player back on the dock mid-frame.
      if(!rides.kind)landed()
    }else if(!locked&&!flying)walkStep(dt,ahead,side,boost(),k)
    rowing?.prepare(p,t/1000)
    if(p.driving&&!flying&&!orbit.active){
      if(!look)lookAngle*=Math.exp(-dt*6)
      rideView=vehicles.view(p)
      camera.position.set(rideView.x,rideView.y,rideView.z)
      camera.rotation.set(rideView.pitch,rideView.yaw+lookAngle,rideView.roll||0,'YXZ')
    }
    if(campus.projection)resize()
    if(campus.fog)scene.fog.density=campus.fog(p)
    if(orbit.active)orbit.frame(p,nav,!rides.kind&&!!(inside||nav.indoors?.(p)))
    const showPlayer=!flying&&!p.driving&&(orbit.active||session?.id==='camera'||walkCamera())
    camera.updateMatrixWorld()
    const skipCollection=!!session||frozen||orbit.show||document.hidden
    const effects=onFrame?.(dt,p,camera,context.userData.sky,{ahead,side,boost:boost(),frozen,lookX,lookY,rideStart,skipCollection})
    // A cutscene may move the visible student without moving their walkable
    // position, the navigation target or the point saved for campus travel.
    const actor=activity()?.mode.actor
    const animate=avatar(actor??p,!!actor||showPlayer&&!session?.mode.hidePlayer,dt)
    lookX=lookY=0
    if(session)camera.updateMatrixWorld()
    const marks=rides.fadeMarks(dt)
    if(!flying&&hypot(p.x-shadowX,p.z-shadowZ)>43){
      shadowX=p.x;shadowZ=p.z
      sun.target.position.set(p.x,0,p.z);sun.position.set(p.x-124,236,p.z+146)
      Object.assign(sun.shadow.camera,{left:-114,right:114,top:114,bottom:-114,near:65,far:580})
      sun.shadow.camera.updateProjectionMatrix()
      sun.shadow.bias=sun.shadow.mapSize.x<=2048?-.00032:-.00018;renderer.shadowMap.needsUpdate=true
    }
    const moving=!!(keys.size||cruise||stick!==null||look||rides.speed||hypot(vx,vz)>.01)
    if(moving){
      if(lastMotion&&t-lastMotion<2500){
        if(dt>.055&&++slow>=3){motionScale=min(fullScale,max(.6,motionScale*.78));slow=0}
        if(dt<.021)slow=0
      }
      lastMotion=t
    }else lastMotion=0
    // Sub-native resolution makes distant railings and lane markings flicker
    // while steering the drone. Still allow high-DPI screens to scale down.
    const motionFloor=session?.mode.aerial?min(1,fullScale):0
    const ratio=moving?max(motionFloor,motionScale):fullScale
    if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio)
    tiles.refresh(camera.position)
    leaves.refresh(camera.position);letters.refresh(camera.position)
    context.userData.sky.position.copy(camera.position)
    if(rideView&&rides.kind&&session?.id!=='camera')rides.renderMirrors(renderer,scene,rideView)
    if(!session&&!frozen)route.update(p,rides.kind)
    renderer.render(scene,camera)
    if(!flying)updateHUD()
    return !!(effects||marks||animate||orbit.animating||(!session&&!frozen&&route.pending)||(!frozen&&(moving||p.driving||abs(eye-p.y-eyeHeight())>.004)))
  }
  function toggleAuto(){
    if(cruise){
      if(tour.resume){resume=guide;vx=vz=0}
      stopAuto();return
    }
    startGuide(primary)
  }
  function startGuide(option){
    if(!option||rides.kind)return
    if(option.place)return arrival(option.place)
    route.stop()
    release();cruise=true;guide=option.guide;frameTime=0
    canvas.focus({preventScroll:true})
    control.setAttribute('aria-pressed','true');redraw()
  }
  const actions=['KeyW','KeyA','KeyS','KeyD','KeyE','KeyQ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight']
  window.addEventListener('keydown',e=>{
    if(!active||e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented||document.querySelector('dialog[open]'))return
    if(e.target.tagName==='SELECT'&&e.code!=='Escape')return
    if(orbit.active){
      if(e.code==='Escape'||orbit.show&&e.code==='KeyO'){
        e.preventDefault()
        if(!e.repeat)orbit.end()
        return
      }
      if(orbit.show&&e.code==='KeyP'){
        e.preventDefault()
        if(!e.repeat)$('#capture').click()
        return
      }
      if(['KeyH','KeyV','KeyM','KeyG','KeyX','KeyR','KeyE','KeyK','KeyJ'].includes(e.code))orbit.end()
    }
    const session=activity()
    if(session){
      const {id,mode}=session
      if(mode.key?.(e)||['Escape','KeyR','KeyF','KeyK','KeyJ','KeyY','KeyN'].includes(e.code)||
        e.code==='KeyB'&&!mode.allowRide||e.code==='KeyC'&&id==='dive'||
        e.code==='KeyE'&&id!=='raid'||e.code==='Space'&&!rides.kind){
        e.preventDefault()
        return
      }
    }
    if(e.code==='Escape'){
      if(!$('#list').hidden)places(false)
      else exit()
      return
    }
    if(!session&&['KeyM','KeyG','KeyP'].includes(e.code)){
      e.preventDefault()
      if(e.repeat)return
      if(e.code==='KeyM')$('#walkPlaces').click()
      else if($('#list').hidden)$(e.code==='KeyG'?'#walkExit':'#walkShot').click()
      return
    }
    if(e.code==='KeyR'){e.preventDefault();if(!e.repeat)$('#route').click();return}
    if(!$('#list').hidden)return
    const kind=e.code==='KeyB'?'bike':e.code==='KeyF'?'car':null
    if(kind||e.code==='KeyC'){
      e.preventDefault()
      if(!e.repeat)kind?transport(kind):toggleCamera()
      return
    }
    if(e.code==='KeyE'&&!activity()){
      const nearby=rides.kind?null:boatAction?'boat':nearbyRide()
      if(rides.kind||nearby){
        e.preventDefault()
        if(!e.repeat)transport(nearby)
        return
      }
    }
    if(e.code==='Space'&&rides.kind){
      e.preventDefault();keys.add('Space');redraw();return
    }
    if(e.code==='Space'&&e.target.tagName!=='BUTTON'){if(!e.repeat)toggleAuto();e.preventDefault();return}
    if(!actions.includes(e.code))return
    e.preventDefault()
    if(e.repeat&&keys.has(e.code))return
    if(!e.code.startsWith('Shift')){resume=null;stopAuto()}
    if(!keys.size&&!cruise)frameTime=0
    keys.add(e.code);redraw()
  })
  window.addEventListener('keyup',e=>{keys.delete(e.code);if(active)redraw()})
  window.addEventListener('blur',release)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)release()})
  canvas.addEventListener('contextmenu',e=>{if(canInspect())e.preventDefault()})
  canvas.addEventListener('wheel',e=>{
    if(!canInspect())return
    e.preventDefault()
    orbit.adjust(rides,0,0,clamp(e.deltaY*(e.deltaMode===1?.045:.0013),-.45,.45))
  },{passive:false})
  canvas.addEventListener('pointerdown',e=>{
    if(!active||document.querySelector('dialog[open]'))return
    if(e.button>0&&(e.button!==2||!canInspect()))return
    if(!$('#list').hidden){places(false);return}
    const touch=e.pointerType==='touch'
    const inspect=canInspect()&&(orbit.show||e.button===2||rides.kind==='boat'||touch&&(rides.kind||!firstPerson()&&stick===null))
    const pointer={x:e.clientX,y:e.clientY,id:e.pointerId,inspect}
    if(touch&&(activity()?.mode.zoom||canInspect())){
      if(fingers.size>=2)return
      fingers.set(e.pointerId,pointer)
      canvas.setPointerCapture(e.pointerId)
    }
    if(look)return
    if(e.button===2)orbit.begin(rides)
    look=pointer;canvas.setPointerCapture(e.pointerId)
    canvas.focus({preventScroll:true})
  })
  canvas.addEventListener('pointermove',e=>{
    if(fingers.size===2&&fingers.has(e.pointerId)){
      const gap=pinchGap(fingers)
      Object.assign(fingers.get(e.pointerId),{x:e.clientX,y:e.clientY})
      const next=pinchGap(fingers)
      if(gap&&next){
        const zoom=Math.log(gap/next)
        if(canInspect())orbit.adjust(rides,0,0,zoom)
        else activity()?.mode.zoom?.(zoom)
      }
      return
    }
    if(!active||look?.id!==e.pointerId)return
    if(look.inspect&&canInspect()){
      const speed=(e.pointerType==='touch'?.0055:.0036)*sensitivity
      orbit.adjust(rides,(e.clientX-look.x)*speed*1.55,(e.clientY-look.y)*speed)
      look.x=e.clientX;look.y=e.clientY
      return
    }
    if(!orbit.show)orbit.end()
    const sens=sensitivity*2.42/max(410,min(1130,innerWidth))
    const dx=(e.clientX-look.x)*sens,dy=(e.clientY-look.y)*sens
    // Independent cameras consume drag deltas without rotating the walker.
    const mode=activity()?.id
    if(mode==='dive'||mode==='camera'){
      lookX+=dx;lookY+=dy
    }else if(rides.kind){
      lookAngle=clamp(lookAngle-dx,-1.34,1.34)
      p.pitch=clamp(p.pitch-dy,-.38,.185)
    }else{
      p.yaw-=dx
      p.pitch=clamp(p.pitch-dy,-1.28,1.33)
    }
    look.x=e.clientX;look.y=e.clientY;redraw()
  })
  function positionStick(e){
    let b=joy.getBoundingClientRect(),r=b.width*.32
    let x=e.clientX-(b.x+b.width*.5),y=e.clientY-(b.y+b.height*.5)
    let d=max(r,hypot(x,y))
    stickX=x/d;stickY=y/d
    joy.firstElementChild.style.transform='translate('+r*stickX+'px,'+r*stickY+'px)'
    redraw()
  }
  joy.addEventListener('pointerdown',e=>{
    if(stick!==null)return
    resume=null;stopAuto();frameTime=0;stick=e.pointerId;joy.setPointerCapture(e.pointerId);positionStick(e)
  })
  joy.addEventListener('pointermove',e=>{if(stick===e.pointerId)positionStick(e)})
  for(let name of ['lostpointercapture','pointerup','pointercancel']){
    joy.addEventListener(name,e=>{if(stick===e.pointerId){resetStick();redraw()}})
    canvas.addEventListener(name,e=>{
      if(fingers.delete(e.pointerId))look=fingers.values().next().value??null
      else if(look?.id===e.pointerId){look=null;redraw()}
    })
  }
  dash.onclick=()=>{sprint=!sprint;updateBoost();redraw()}
  $('#walkGate').onclick=()=>arrival()
  $('#view').onclick=$('#walkExit').onclick=()=>{
    if(activity()?.id==='camera')onExit?.()
    if(activity())return
    const saved=rides.kind==='boat'?null:suspend()
    exit()
    options.onOverview?.(saved)
  }
  $('#walkShot').onclick=()=>snapshot(location()+'-漫游')
  $('#continueWalk').onclick=toggleAuto
  for(let node of [$('#localMap'),$('#walkPlaces')])node.onclick=()=>{
    release();places($('#list').hidden)
  }
  return {
    set sensitivity(value){sensitivity=value},
    get active(){return active},get camera(){return camera},
    get position(){return active?p:null},get view(){return view},
    get walkingPoint(){return active&&rides.kind?lastFoot:null},
    get vehicles(){return vehicles},get rides(){return rides},
    get firstPerson(){return firstPerson()},get walkFirstPerson(){return walkFirst},
    get renderer(){return renderer},get nav(){return nav},get context(){return context},get tiles(){return tiles},stops,
    endInspection:orbit.end,prepareSurroundings,enter,arrival,draw,exit,resize,transport,selectCar,selectSpeedGear,toggleCamera,brake,release,suspend,resumeVisit
  }
}
