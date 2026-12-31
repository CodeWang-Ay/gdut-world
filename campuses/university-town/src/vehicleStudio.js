import * as T from 'three'
import {formulaLiveries} from '../../../packages/vehicles/finishes.js'
import {teamAngles} from '../../../packages/vehicles/liveryMenu.js'
import {studioTouch} from '../../../packages/vehicles/studioTouch.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {vehicleFactories} from './rides.js'
import {updateFinish} from './vehicleFinish.js'
import {cabinTour} from './cabinTour.js'
export {e300View} from './cabinTour.js'

export function vehicleStudio(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
  renderer.setPixelRatio(Math.min(1.65,devicePixelRatio))
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(29,1,.025,100)
  const env=new RoomEnvironment(),pm=new T.PMREMGenerator(renderer)
  scene.environment=pm.fromScene(env,.04).texture
  scene.environmentIntensity=.62
  env.dispose();pm.dispose()
  const light=(color,intensity,x,y,z)=>{
    const l=new T.DirectionalLight(color,intensity)
    l.position.set(x,y,z);scene.add(l)
  }
  light(0xfff2dc,2.1,-5,6,-3)
  light(0xdbeeff,2.7,3,4,4)
  light(0xe1edff,1.1,4,1,-4)
  const floor=new Reflector(new T.CircleGeometry(4,100),{color:0x212831,textureWidth:640,textureHeight:400,multisample:0})
  floor.rotation.x=-Math.PI/2
  scene.add(floor)
  const surface=new T.Mesh(new T.CircleGeometry(4,100),new T.MeshBasicMaterial({color:0x363d44,transparent:true,opacity:.83}))
  surface.rotation.x=-Math.PI/2;surface.position.y=.005
  scene.add(surface)
  for(const [r,c] of [[3.88,0x85919a],[3.95,0x171c22]]){
    const arc=new T.Mesh(new T.RingGeometry(r,r+.016,150),new T.MeshBasicMaterial({color:c}))
    arc.position.z=.004;surface.add(arc)
  }
  const control=new OrbitControls(camera,canvas)
  const releaseTouch=studioTouch(canvas,control)
  control.enablePan=false;control.enableDamping=true;control.dampingFactor=.12
  control.maxPolarAngle=Math.PI*.49;control.autoRotateSpeed=1.25
  const cache={}
  let id,model,inside=false,team,distributed,noseNames,scale,w,h,dirty=true,clockMinute
  const markTeam=teamAngles(canvas,angle=>view('team',angle))
  let dragStart,manualOrbit=false,tour
  control.addEventListener('start',()=>{dragStart=control.getAzimuthalAngle()})
  control.addEventListener('end',()=>{dragStart=undefined})
  control.addEventListener('change',()=>{
    // A wheel zoom alone should never start the lamp sequence.
    if(dragStart!=null&&Math.abs(control.getAzimuthalAngle()-dragStart)>.04)manualOrbit=true
    dirty=true
  })
  function size(){
    dirty=true
    w=canvas.clientWidth;h=canvas.clientHeight
    if(!w||!h)return
    renderer.setSize(w,h,false);camera.aspect=w/h
    camera.fov=inside?74:T.MathUtils.radToDeg(2*Math.atan(.26*Math.max(1,(id==='bike'?1.76:1.5)/camera.aspect)))
    tour?.resize()
    camera.updateProjectionMatrix()
  }
  function park(){
    model.animate({steer:0,speed:0,lean:0,distance:0,braking:inside},{x:1100,z:720,yaw:0})
    clockMinute=Math.floor(Date.now()/60000)
    dirty=true
  }
  function paint(v){
    updateFinish(model,id,v)
    const design=id==='fsae'&&formulaLiveries.find(l=>l.color===v.color)?.design
    distributed=id==='fsae'&&v.plate==='989'&&design!=='redGold'
    noseNames=distributed&&v.frontWing==='off'
  }
  function teamCamera(){
    const width=.52*Math.max(1.5,camera.aspect)
    if(team==='cup'){
      control.target.set(0,1.188,1.389)
      camera.position.set(.012,-.03,Math.max(.96,1.36/width))
    }else if(team==='nose'){
      control.target.set(0,.52,-1.63)
      camera.position.set(0,.62,-.34)
    }else{
      const sign=team==='right'?1:-1
      if(distributed){
        // All six players on this side, with clearance for the front endplate.
        control.target.set(0,.53,-.24)
        camera.position.set(sign*Math.max(4.6,4.8/width),.58,-.33)
      }else{
        // The original red and gold design has a complete roster on each sidepod.
        control.target.set(sign*.50,.246,-.064)
        camera.position.set(sign*Math.max(1.14,1.08/width),.044,0)
      }
    }
    camera.position.add(control.target)
    control.minDistance=.45;control.maxDistance=19*scale
    control.update()
  }
  function view(mode,teamAngle='left'){
    releaseTouch()
    dragStart=undefined
    manualOrbit=false
    inside=mode==='cab'
    const nose=id==='fsae'&&mode==='nose'
    team=id==='fsae'&&mode==='team'?teamAngle:null
    markTeam(team,noseNames)
    control.maxPolarAngle=Math.PI*(team==='cup'?.52:.49)
    tour=inside?cabinTour(camera,model,()=>{dirty=true},id):null
    const daylight=inside&&id!=='fsae'
    scene.background=daylight?new T.Color(0xf9fdff):null
    canvas.classList.toggle('daylightInterior',daylight)
    canvas.classList.toggle('immersiveInterior',nose||inside||!!team)
    if(!tour)model.cockpit?.(inside)
    floor.visible=surface.visible=!tour||id==='fsae'||id==='mx5'
    if(id!=='bike')park()
    control.enabled=!inside;control.autoRotate=false
    size()
    if(inside)return
    control.enableDamping=false;control.reset();control.enableDamping=true
    if(team)return teamCamera()
    if(nose){
      // Leave the sponsor row above the garage's floating view controls.
      control.target.set(.09,.495,-1.247)
      camera.position.set(1.26,.94,-.54).add(control.target)
      control.minDistance=.68;control.maxDistance=19*scale
      control.update()
      return
    }
    // A lower front three-quarter view shows the star against the windscreen.
    const saloon=id==='e300'&&mode==='home'
    const formula=id==='fsae',trueno=id==='ae86'
    const centreZ=formula?(mode==='home'?-.286:-.2):saloon?-.2:0
    control.target.set(saloon?.16:0,id==='bike'?.55:id==='mx5'?.57:formula?.566:.7,centreZ)
    const angle=({front:Math.PI,side:trueno?Math.PI/2:-Math.PI/2-(formula?.225:0),rear:0})[mode]??(id==='bike'?.89:saloon?-2.48:trueno?2.31:formula?-2.205:-2.23)
    const endView=mode==='rear'||mode==='front'
    const truenoDistance=mode==='home'?8.34:mode==='side'?7.72:6.48
    const d=(trueno?truenoDistance:saloon?8.6:endView?7.7:formula?9.15:9.8)*scale
    const height=(trueno?mode==='home'?1.605:.37:saloon?1.04:formula?mode==='home'?.65:.36:mode==='home'?2.1:.9)*scale
    camera.position.set(Math.sin(angle)*d,height,Math.cos(angle)*d).add(control.target)
    control.minDistance=2.65*scale;control.maxDistance=19*scale
    control.update()
  }
  return {
    show(next,v){
      if(model){
        model.tickLights?.(0)
        model.root.visible=false
      }
      id=next;scale=id==='bike'?.43:id==='mx5'?.83:id==='ae86'?.875:id==='fsae'?.626:1
      model=cache[id]??=vehicleFactories[id](scene,true,()=>{dirty=true})
      model.root.visible=true
      const deck=scale*.81
      floor.scale.setScalar(deck);surface.scale.setScalar(deck)
      paint(v);view('home')
    },
    view,control,releaseTouch,
    get teamView(){return !!team},
    get tour(){return tour},
    get popupsOn(){return model?.popupsOn},
    spin(on){
      manualOrbit=false
      if(tour)tour.spin(on)
      else control.autoRotate=on
    },
    setLights(mode){
      model.cancelLightDemo?.()
      model.setLights?.(mode)
      dirty=true
    },
    customize(v){
      const prev=distributed
      paint(v)
      if(team){
        if(v.plate!=='989')view('home')
        else if(prev!==distributed||team==='nose'&&!noseNames)view('team')
        else markTeam(team,noseNames)
      }
      dirty=true
    },
    draw(dt){
      if(w!==canvas.clientWidth||h!==canvas.clientHeight){
        size()
        if(team)teamCamera()
      }
      tour?.tick(dt)
      if(!inside)control.update(dt)
      else if(Math.floor(Date.now()/60000)!==clockMinute)park()
      const angle=control.autoRotate||manualOrbit?control.getAzimuthalAngle():null
      if(model?.tickLights?.(dt,angle))dirty=true
      if(!dirty)return
      renderer.render(scene,camera);dirty=false
    }
  }
}
