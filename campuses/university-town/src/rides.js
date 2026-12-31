import {bikeSpeedLimits,carSpeedLimits} from '../../../packages/vehicles/speed.js'
import {mobile} from '../../../packages/travel/mobile.js'
import {uniformTop,uniformLeg,uniformSleeve,studentFace,wristwatch} from './studentUniform.js'
import {studentSneaker} from './studentSneakers.js'
import {poolDrive,poolPaving} from './poolDrive.js'
import {underSouthDeck} from './southPlazaGrid.js'
import {crossingLift,challengeKerb} from './crossingPlan.js'
import {wheelRadius} from './bikeSurface.js'
import {carSuspension} from './carSuspension.js'
import {skidMarks} from './skidMarks.js'
import {headlightBeam} from './headlightBeam.js'
import {updateFinish,paintPanels,stock} from './vehicleFinish.js'
import {terraceHeight} from './libraryTerrace.js'
import {crossingHeight} from './eastGrade.js'
import {ringHeight} from './ringDeck.js'
import * as T from 'three'
import {flowerHeight,flowerPaving} from './flowerBridge.js'
import {node,parts,shadow,badge} from './vehicleParts.js'
import {makeCar,wheelbase as a5Wheelbase,carLength as a5Length} from './a5Sportback.js'
import {makeM4,wheelbase as m4Wheelbase,carLength as m4Length} from './m4.js'
import {makeSU7,wheelbase as su7Wheelbase,carLength as su7Length} from './su7.js'
import {makeAE86,wheelbase as ae86Wheelbase,carLength as ae86Length} from './ae86.js'
import {makeMX5,wheelbase as mx5Wheelbase,carLength as mx5Length} from './mx5.js'
import {makeE300,wheelbase as e300Wheelbase,carLength as e300Length} from './e300.js'
import {makeFSAE,wheelbase as fsaeWheelbase,carLength as fsaeLength,frontReach as fsaeFront} from './fsae.js'

export const vehicleFactories={a5:makeCar,m4:makeM4,su7:makeSU7,ae86:makeAE86,mx5:makeMX5,e300:makeE300,fsae:makeFSAE,bike:makeBike}
export {bikeSpeedLimits,carSpeedLimits}

const {sin,cos,abs,PI,sign}=Math
const {clamp,damp,smoothstep}=T.MathUtils
// Include the mirror housings and keep the bumper probes within the body length.
function carSpec(label,length,wheelbase,radius,perf,front=length/2){
  const rear=length-front
  return {label,radius,length,offsets:[0,rear-radius,radius-front,.75,-.75],wheelbase,angle:.696,limits:carSpeedLimits,
    eye:{x:-.367,y:1.208,z:.19,pitch:.202},...perf}
}
const cars={
  a5:carSpec('奥迪 A5 Sportback',a5Length,a5Wheelbase,1.08,
    {reverse:4.1,accel:5.4,brake:11,roll:1.18,drag:.008,follow:6.18,
      eye:{x:-.367,y:1.14,z:.19,pitch:.255}}),
  m4:carSpec('宝马 M4 Competition',m4Length,m4Wheelbase,1.07,
    {reverse:4.2,accel:5.8,brake:11.4,roll:1.16,drag:.008,follow:6.1,
      eye:{x:-.367,y:1.166,z:.24,pitch:.247}}),
  su7:carSpec('小米 SU7 Max',su7Length,su7Wheelbase,1.11,
    {reverse:4.2,accel:7.7,brake:11.65,roll:1.72,drag:.007,follow:6.48}),
  ae86:carSpec('丰田 AE86',ae86Length,ae86Wheelbase,1,
    {reverse:4,accel:4.8,brake:10.5,roll:1.1,drag:.008,follow:5.55,angle:.614,
      eye:{x:.33,y:1.108,z:.205,pitch:.23}}),
  mx5:carSpec('马自达 MX-5',mx5Length,mx5Wheelbase,.98,
    {reverse:3.9,accel:4.65,brake:10.6,roll:1.14,drag:.008,follow:5.35,angle:.6,
      eye:{x:-.342,y:1.075,z:.36,pitch:.247}}),
  e300:carSpec('奔驰 E 300',e300Length,e300Wheelbase,1.05,
    {reverse:4,accel:5.1,brake:10.9,roll:1.12,drag:.0078,follow:6.46,
      eye:{x:-.375,y:1.215,z:.24,pitch:.236}}),
  fsae:carSpec('广工 FSAE',fsaeLength,fsaeWheelbase,.8,
    {reverse:3.5,accel:8.6,brake:13.2,roll:1.5,drag:.008,follow:4.8,angle:.45,
      eye:{x:0,y:.954,z:.17,pitch:.235}},fsaeFront)
}
const types={
  bike:{radius:.36,offsets:[0,.54,-.54,.27,-.27],wheelbase:1.08,angle:.73,eye:{y:1.503,z:.134,pitch:.224},
    limits:bikeSpeedLimits,reverse:1.8,accel:3.1,brake:6.3,roll:.54,drag:.016,follow:3.79}
}
const approach=(v,target,amount)=>v+clamp(target-v,-amount,amount)
// Campus-specific geometry stays outside the steering and suspension model.
// height returns a finite contact height on the current layer. An optional
// camera probe lets the chase camera extend beyond the road without clipping.
const universityRoad={
  allowed:(x,z,r,ground)=>ringHeight(x,z,ground,r)!==null,
  height:universityHeight,
  kerb:challengeKerb,
  lowCeiling:(x,z)=>x>553&&x<666&&z>551&&z<564||underSouthDeck(x,z)
}
// Navigation uses the base height. Only tyre and skid contacts include
// surface finishes, and only on the layer that the vehicle is driving on.
function universityHeight(x,z,ground,paving,sx,sz,radius,halfTread){
  const pool=poolDrive(x,z,ground)
  if(pool!=null)return pool+(paving?poolPaving(x):0)
  const deck=ringHeight(x,z,ground,0)
  if(deck!=null)return deck
  const grade=crossingHeight(x,z)
  if(!grade){
    const bridge=flowerHeight(x,z)
    if(bridge)return bridge+(paving?flowerPaving(x,z):0)
    const terrace=terraceHeight(x,z)
    if(terrace)return terrace
  }
  if(!paving)return grade
  return grade+(grade?0:crossingLift(x,z))+paving(x,z,sx,sz,radius,halfTread)
}

// Road coordinates: yaw 0 drives toward -Z. The body is sampled as overlapping
// circles, so a corner cannot cut through a tree while the centre stays clear.
function fits(spec,canMove,x,z,yaw,ground){
  const sx=sin(yaw),sz=cos(yaw)
  for(const d of spec.offsets)if(!canMove(x+d*sx,z+d*sz,spec.radius,ground))return false
  return true
}
export function vehicleFits(id,p,canMove,forward=0){
  const spec=id==='bike'?types.bike:cars[id]
  return !!spec&&fits(spec,canMove,p.x-forward*sin(p.yaw),p.z-forward*cos(p.yaw),p.yaw,p.ground)
}
export function parkedSize(id){
  if(id==='bike')return {halfWidth:.22,halfLength:.86}
  return {halfWidth:cars[id].radius-.11,halfLength:cars[id].length/2}
}
function findSpace(spec,p,canMove){
  const step=spec.radius*.56
  for(const r of [0,step,step*2,step*3]){
    for(let j=0;j<(r?12:1);j++){
      const a=p.yaw+j*PI/6,x=p.x+cos(a)*r,z=p.z-sin(a)*r
      if(fits(spec,canMove,x,z,p.yaw,p.ground))return {x,z}
    }
  }
  return null
}
function advance(p,spec,distance,turn,canMove,kerb){
  const yaw=p.yaw+turn
  const dx=-sin(p.yaw+turn*.5)*distance,dz=-cos(p.yaw+turn*.5)*distance
  const valid=(x,z,angle)=>fits(spec,canMove,p.x+x,p.z+z,angle,p.ground)
  if(valid(dx,dz,yaw)){
    p.x+=dx;p.z+=dz;p.yaw=yaw
    return distance
  }
  // A blocked rotation need not block translation.
  if(turn&&valid(dx,dz,p.yaw)){
    p.x+=dx;p.z+=dz
    return distance
  }
  // A glancing contact with a curved kerb can block both world axes.
  // Slide along the edge at the touching probe and recheck the whole car.
  if(kerb&&spec!==types.bike)for(const d of spec.offsets){
    const edge=kerb(p.x+d*sin(p.yaw),p.z+d*cos(p.yaw))
    if(!edge||edge.distance<spec.radius||dx*edge.nx+dz*edge.nz<=edge.distance-spec.radius)continue
    const along=dx*edge.nz-dz*edge.nx
    const x=along*edge.nz,z=-along*edge.nx
    if(abs(along)>abs(distance)*.5&&valid(x,z,p.yaw)){
      p.x+=x;p.z+=z
      return sign(distance)*abs(along)
    }
  }
  // For straight kerbs try the axis with the larger component first.
  for(const xAxis of [abs(dx)>abs(dz),abs(dx)<=abs(dz)]){
    const x=xAxis?dx:0,z=xAxis?0:dz
    if(abs(x+z)<abs(distance)*.07)continue
    if(valid(x,z,yaw))p.yaw=yaw
    else if(!turn||!valid(x,z,p.yaw))continue
    p.x+=x;p.z+=z
    return sign(distance)*abs(x+z)
  }
  return 0
}

export function buildRides(group,pavingLift=()=>0,rowing,night,emblems,terrain=universityRoad){
  const {height:roadHeight,allowed:free}=terrain
  const models={}
  let car='a5',garageCar=car,borrowed=null,kind=null,spec,model,canMove=free,first=false
  let velocity=0,heading=0,followYaw=0,contact=false
  let marks,skid=0
  const beam=headlightBeam()
  // A manual choice lasts until the vehicle, garage light setting or
  // time of day changes. Automatic lights always use dipped beams.
  let manualLights=null,inspectionAngle=null
  function updateLights(){
    const dark=!!night?.value
    if(state.night!==dark)manualLights=null
    state.night=dark
    const mode=manualLights??(borrowed?.finish??finishes[car])?.lights??'auto'
    state.headlights=kind==='car'&&(mode==='on'||mode==='high'||mode==='auto'&&dark)
    state.highBeam=kind==='car'&&mode==='high'
  }
  function updateBeam(){
    const lit=model?.headlightsLit??state.headlights
    beam.update(lit?model.root:null,car,finishes[car]?.frontWing,state.highBeam)
  }
  function setLights(mode){
    model.cancelLightDemo?.()
    manualLights=mode
    updateLights()
    model.setHeadlights?.(state.headlights)
    updateBeam()
  }
  function toggleHeadlights(){
    if(kind!=='car')return false
    updateLights()
    setLights((model.popupsOn??state.headlights)?'off':'on')
    return state.headlights
  }
  function toggleHighBeam(){
    if(kind!=='car')return false
    updateLights()
    setLights(state.highBeam?'on':'high')
    return state.highBeam
  }
  function releaseTyres(){
    skid=0
    marks?.end()
  }
  const state={distance:0,pedal:0,steer:0,lean:0,braking:false,reversing:false,speed:0,thrust:0,engineTime:0,highBeam:false}
  let speedGear=null
  function selectSpeedGear(gear){
    if(!kind||!Number.isInteger(gear)||!spec.limits?.[gear-1])return false
    speedGear=gear
    state.speedLimit=spec.limits[gear-1]
    return true
  }
  function reset(){
    contact=false
    if(rowing?.active)rowing.reset()
    releaseTyres()
    model?.cancelLightDemo?.()
    inspectionAngle=null
    if(model)model.root.visible=false
    car=garageCar;borrowed=null
    model=null;kind=null;velocity=0;first=false;canMove=free
    manualLights=null
    updateLights()
    updateBeam()
    speedGear=state.speedLimit=null
    Object.assign(state,{distance:0,pedal:0,steer:0,lean:0,braking:false,reversing:false,speed:0,thrust:0,engineTime:0})
  }
  const tyreSurface=(x,z,ground,sx,sz,radius,halfTread)=>
    roadHeight(x,z,ground,pavingLift,sx,sz,radius,halfTread)
  function positionBike(p){
    const sx=sin(p.yaw),sz=cos(p.yaw),half=spec.wheelbase/2
    const ahead=d=>tyreSurface(p.x-d*sx,p.z-d*sz,p.ground,sx,sz)
    const front=ahead(half),rear=ahead(-half)
    const pitch=Math.atan2(front-rear,spec.wheelbase)
    const pivot=wheelRadius*sin(pitch),lift=wheelRadius*(1-cos(pitch))
    model.root.position.set(p.x-pivot*sx,(front+rear)/2+lift,p.z-pivot*sz)
    model.root.rotation.set(pitch,p.yaw,0,'YXZ')
  }
  function position(p,dt=0){
    p.ground=roadHeight(p.x,p.z,p.ground)
    updateLights()
    // The front tyres must use this frame's steering angle.
    model.animate(state,p)
    if(kind==='car')model.suspend(p,tyreSurface)
    else positionBike(p)
    model.tickLights?.(dt,inspectionAngle)
    updateBeam()
  }
  let finishes={},preview=null
  function customize(next){
    if(next[car]?.lights!==finishes[car]?.lights)manualLights=null
    finishes={...next}
    for(const id in models)if(next[id]&&id!==borrowed?.id&&models[id]!==preview)updateFinish(models[id],id,next[id])
  }
  function load(id,finish=finishes[id]){
    if(!models[id]){
      models[id]=vehicleFactories[id](group)
      if(id!=='bike')models[id].suspend=carSuspension(models[id].root)
    }
    updateFinish(models[id],id,finish??stock(id))
    return models[id]
  }
  // On foot the nearest car can use its actual driving model. Reuse the
  // same geometry, suspension and plate, without leaving a driver inside.
  function previewCar(v){
    if(preview){
      preview.root.visible=false
      preview.root.traverse(o=>{if(o.userData.driver)o.visible=true})
      preview=null
    }
    if(!v||kind)return
    preview=load(v.id,v.finish)
    preview.cockpit(false)
    preview.animate({...state,headlights:false,highBeam:false},v)
    preview.tickLights?.(1,null)
    preview.suspend(v,tyreSurface)
    if(v.y>preview.root.position.y)preview.root.position.y=v.y
    preview.root.traverse(o=>{if(o.userData.driver)o.visible=false})
    preview.root.visible=true
  }
  function canSelectCar(id){
    return typeof id==='string'&&Object.hasOwn(cars,id)&&(id!=='fsae'||emblems?.unlocked===true)
  }
  function mount(type,p,allowed=free,vehicle=null){
    if(rowing?.active)return false
    if(type!=='bike'&&type!=='car')return false
    const id=type==='car'?(vehicle?.id??garageCar):'bike'
    if(type==='car'&&!canSelectCar(id))return false
    const next=type==='car'?cars[id]:types.bike
    const point=findSpace(next,p,allowed)
    if(!point)return false
    // Release the parked preview before reusing its model as an occupied car.
    previewCar(null)
    reset()
    if(type==='car')car=id
    if(vehicle&&!vehicle.owned)borrowed=vehicle
    kind=type;spec=next;canMove=allowed
    selectSpeedGear(1)
    model=load(id,borrowed?.finish)
    p.x=point.x;p.z=point.z;p.pitch=0
    followYaw=heading=p.yaw
    model.root.visible=true
    model.cockpit(false)
    position(p)
    return true
  }
  function fitsCar(p,allowed,forward=0){
    const x=p.x-forward*sin(p.yaw),z=p.z-forward*cos(p.yaw)
    const ground=forward?roadHeight(x,z,p.ground):p.ground
    return kind==='car'&&fits(spec,allowed,x,z,p.yaw,ground)
  }
  // Move the current car without losing its camera, lights or selected gear.
  function repositionCar(p,point){
    releaseTyres()
    Object.assign(p,point,{pitch:0})
    followYaw=heading=p.yaw
    velocity=0
    Object.assign(state,{speed:0,steer:0,thrust:0,braking:false,reversing:false})
    position(p)
  }
  function selectCar(id,p,allowed){
    if(!canSelectCar(id)||borrowed&&kind==='car')return false
    if(kind==='car'&&!p&&id!==car)return false
    garageCar=id
    if(id===car)return true
    car=id
    manualLights=null
    if(kind==='car'){
      model.cancelLightDemo?.()
      inspectionAngle=null
      releaseTyres()
      model.root.visible=false
      spec=cars[car];canMove=allowed??canMove
      state.thrust=0
      selectSpeedGear(1)
      model=load(car)
      model.root.visible=true
      model.cockpit(first)
      position(p)
    }
    return true
  }
  function dismount(p,allowed=canMove){
    if(!kind)return false
    // Keep the pedestrian outside the parked body, even between two cars.
    const side=kind==='car'?1.42:.71
    const end=kind==='car'?spec.length/2+.55:1.3
    for(const [right,back] of [[-side,0],[side,0],[0,end],[0,-end],
      [-side,end*.55],[side,end*.55],[-side,-end*.55],[side,-end*.55],
      [-side,end],[side,end],[-side,-end],[side,-end]]){
      const x=p.x+right*cos(p.yaw)+back*sin(p.yaw),z=p.z-right*sin(p.yaw)+back*cos(p.yaw)
      if(!allowed(x,z,.28,p.ground))continue
      p.ground=roadHeight(x,z,p.ground)
      p.x=x;p.z=z;p.pitch=-.045
      reset()
      return true
    }
    return false
  }
  function step(p,dx,dz,dt,fast,brake,allowed=canMove){
    if(rowing?.active)return rowing.step(p,dx,dz,dt,fast,brake)
    if(!kind)return
    canMove=allowed
    if(p.yaw!==heading&&!fits(spec,canMove,p.x,p.z,p.yaw,p.ground))p.yaw=heading
    const throttle=brake?0:clamp(-dz,-1,1)
    // Shift temporarily raises first to second, without downshifting third.
    state.speedLimit=spec.limits[Math.max(speedGear,fast?2:1)-1]
    if(throttle>0&&speedGear>1)fast=true
    const forwardLimit=state.speedLimit/3.6
    const target=throttle*(throttle<0?spec.reverse:forwardLimit)
    // Keep both the integration time and travel per collision query small.
    let left=clamp(dt,0,1)
    while(left>1e-8){
      const h=Math.min(left,1/60,.12/(abs(velocity)+.1))
      left-=h
      const speed=abs(velocity)
      const opposing=velocity*throttle<0
      state.braking=brake||opposing
      const force=state.braking?spec.brake:
        speed>abs(target)?spec.roll+spec.drag*speed*speed:spec.accel*(fast?1.22:1)
      const previous=velocity
      velocity=approach(velocity,opposing?0:target,force*h)
      const travel=(velocity+previous)*.5*h
      // A bicycle steering model. Limit high-speed curvature for controllable
      // bends and make the front wheels return progressively to centre.
      const steer=-clamp(dx,-1,1)*spec.angle/(1+.011*speed*speed)
      state.steer=damp(state.steer,steer,11,h)
      const curve=Math.tan(state.steer)/spec.wheelbase
      const turn=travel*curve
      const actual=travel?advance(p,spec,travel,turn,canMove,terrain.kerb):0
      // Carry the layer through every integration step on a long frame.
      if(abs(actual)<abs(travel)*.97)contact=true
      if(actual)p.ground=roadHeight(p.x,p.z,p.ground)
      if(travel&&!actual)velocity=0
      else if(abs(actual)<abs(travel)*.97)velocity*=Math.exp(-2.2*h)
      if(kind==='car'){
        // Keep the initial bite through a hard stop, then let the tyres
        // regain grip over the last few metres per second.
        if(state.braking&&actual>0&&velocity>0){
          skid=Math.max(skid,smoothstep(speed,6,14))
          if(skid){
            marks??=skidMarks(group,tyreSurface)
            marks.sample(p,model.rearAxle,skid*smoothstep(velocity,0,4))
          }
        }else if(skid)releaseTyres()
        state.engineTime+=h
        // Keep boost visible at the speed cap while the driver holds the throttle.
        const forward=throttle>0&&actual>0&&previous>=0
        const firing=forward&&(velocity>previous||(fast&&velocity===target))
        const power=firing?throttle*(fast?1:.46):0
        state.thrust=state.braking||velocity<=0?0:damp(state.thrust,power,24,h)
        if(state.thrust<.01)state.thrust=0
      }
      state.distance+=actual
      // A taller ratio keeps the cadence under 115 rpm at 50 km/h.
      if(kind==='bike'&&throttle>0&&actual>0){
        const ratio=state.speedLimit===bikeSpeedLimits[1] ? .85 : 1.4
        state.pedal+=Math.min(actual*ratio,12*h)
      }
      state.lean=damp(state.lean,clamp(curve*velocity**2*.049,-.31,.31),8,h)
      followYaw+=Math.atan2(sin(p.yaw-followYaw),cos(p.yaw-followYaw))*(1-Math.exp(-9*h))
    }
    heading=p.yaw;state.speed=abs(velocity);state.reversing=velocity<-.01
    position(p,dt)
    return state.speed
  }
  function view(p,exterior=false){
    if(rowing?.active)return rowing.view(p,exterior)
    const ground=p.ground??0
    if(!kind)return {...p,y:ground+1.58}
    const car=kind==='car'
    let distance=spec.follow
    if(!first&&!exterior){
      const x=sin(followYaw),z=cos(followYaw)
      let level=ground
      for(let d=.28;d<spec.follow+.3;d+=.28){
        const u=p.x+x*d,v=p.z+z*d
        if(!(terrain.camera??canMove)(u,v,.235,level)){
          distance=Math.max(0,d-.35)
          break
        }
        level=roadHeight(u,v,level)
      }
    }
    const inside=!exterior&&(first||distance<(car?3.78:1.48))
    model.cockpit(inside)
    if(inside){
      const eye=spec.eye
      if(car){
        const {position,quaternion,rotation}=model.root
        const {x,y,z}=new T.Vector3(eye.x,eye.y,eye.z).applyQuaternion(quaternion).add(position)
        return {...p,x,y,z,roll:rotation.z,pitch:clamp((p.pitch??0)+rotation.x-eye.pitch,-.65,.23)}
      }
      const offset=-.85*sin(state.lean),back=eye.z
      return {...p,x:p.x+offset*cos(p.yaw)+back*sin(p.yaw),
        y:ground+eye.y,z:p.z-offset*sin(p.yaw)+back*cos(p.yaw),
        pitch:clamp((p.pitch??0)+model.root.rotation.x-eye.pitch,-.65,.23)}
    }
    // Keep the chase camera below the beams where the south entrance
    // road bends under the raised plaza.
    const x=p.x+sin(followYaw)*distance,z=p.z+cos(followYaw)*distance
    const under=terrain.lowCeiling?.(x,z)
    const y=Math.min(under?2.64:Infinity,(car?1.28:1.27)+distance*(car?.29:.302))
    const pitch=-Math.atan2(y-(car?1.03:1.43),distance+1.25)
    // Leave room for the wake above the landscape phone's bottom view bar.
    const inset=mobile&&!exterior&&car&&model===models.fsae&&innerWidth>innerHeight?
      Math.min(.19,68/innerHeight):0
    return {...p,x,y:ground+y,z,
      yaw:followYaw,pitch:pitch-inset+clamp(p.pitch??0,-.38,.185)}
  }
  function toggleView(){
    if(rowing?.active)return rowing.toggleView()
    if(kind){first=!first;model.cockpit(first)}
    return first
  }
  function renderMirrors(renderer,scene,view){
    if(kind==='car'&&!view.aerial&&!view.flight)model.mirrors(renderer,scene)
  }
  return {beam,get contact(){return contact},toggleHeadlights,get headlights(){return model?.popupsOn??!!state.headlights},
    toggleHighBeam,get highBeam(){return state.highBeam},
    setInspectionAngle(angle){inspectionAngle=angle},
    customize,previewCar,mount,dismount,reset,fitsCar,repositionCar,canSelectCar,selectCar,selectSpeedGear,step,view,toggleView,renderMirrors,
    get garageCar(){return garageCar},get cockpit(){return rowing?.active?rowing.firstPerson:first},
    get parkedPose(){
      if(!model)return null
      const id=kind==='bike'?'bike':car,{position,rotation}=model.root
      return {id,y:position.y,pitch:rotation.x,roll:rotation.z,finish:borrowed?.finish??finishes[id]??stock(id)}
    },
    get speedLimits(){return kind?spec.limits:null},
    get speedGear(){return speedGear},get speedLimit(){return rowing?.active?rowing.speedLimit:state.speedLimit??null},
    setMusic(title){state.music=title},
    fadeMarks(dt){return marks?.fade(dt)},
    get skid(){return skid*smoothstep(state.speed,0,4)},
    get kind(){return rowing?.active?'boat':kind},get car(){return car},
    get label(){return rowing?.active?rowing.label:kind==='car'?cars[car].label:kind==='bike'?models.bike.brand:null},
    get gear(){return rowing?.active?rowing.gear:state.reversing?'R':state.speed<.01?'P':'D'},
    get braking(){return rowing?.active?rowing.braking:state.braking},
    get thrust(){return state.thrust},get speed(){return rowing?.active?rowing.speed:state.speed}}
}

// Everything fixed to the same moving part shares one vertex-coloured mesh.
const V=(...xyz)=>new T.Vector3(...xyz)
const Y=V(0,1,0)
const dark=0x213036,tyre=0x1a2226,silver=0xc8d4d6,white=0xfff7e8
const jade=0x15847d,pine=0x075551,gold=0xf4b543,skin=0xe4aa82
function bikeWheel(parent){
  const wheel=node(parent,'单车轮组')
  const r=parts(wheel,'轮胎与辐条',.22)
  r.ring(tyre,0,0,0,.309,.026)
  r.ring(0x353738,0,0,0,.284,.013)
  r.line(silver,[-.064,0,0],[.064,0,0],.028)
  for(let i=0;i<20;i++){
    const a=i*PI/10
    r.line(0x484848,[i%2?.029:-.029,0,0],[0,.278*sin(a),.278*cos(a)],.0029)
  }
  for(const s of [-1,1])r.box(gold,0,s*.208,0,.016,.063,.024,.005)
  r.finish()
  return wheel
}

// Two fixed-length segments solve for a knee or elbow in the plane of the
// limb. The feet stay on the pedals and hands track the steering grips.
function joint(a,b,toward,upper,lower){
  const d=b.clone().sub(a),length=d.length()
  d.normalize()
  const along=clamp((length*length+upper*upper-lower*lower)/(2*length),0,upper)
  const bend=toward.clone().addScaledVector(d,-toward.dot(d)).normalize()
  return a.clone().addScaledVector(d,along).addScaledVector(bend,Math.sqrt(Math.max(0,upper**2-along**2)))
}
function bone(group,color,r1,r2){
  const mesh=new T.Mesh(new T.CylinderGeometry(r2,r1,1,12),new T.MeshStandardMaterial({color}))
  group.add(mesh)
  return (a,b)=>{
    const axis=b.clone().sub(a)
    mesh.position.copy(a).lerp(b,.5)
    mesh.scale.y=axis.length();mesh.quaternion.setFromUnitVectors(Y,axis.normalize())
  }
}
function cyclist(group,handle){
  const rider=node(group,'广工学生')
  const sleeves=node(group,'第一人称 · 骑行手臂')
  const r=parts(rider,'骑行头盔')
  const top=uniformTop(rider)
  top.position.set(0,.954,.154)
  top.rotation.x=-.47
  studentFace(rider,skin,1.555,-.138)
  const watch=wristwatch(rider)
  r.line(skin,[0,1.39,-.06],[0,1.491,-.113],.078)
  r.oval(skin,0,1.555,-.138,.232,.261,.219)
  r.oval(0x352c28,0,1.598,-.102,.252,.225,.2)
  r.oval(white,0,1.677,-.132,.293,.18,.339)
  r.oval(jade,0,1.644,-.132,.304,.088,.361)
  r.oval(white,0,1.683,-.135,.308,.153,.347)
  r.oval(gold,0,1.654,-.29,.269,.026,.138)
  const limbs=[]
  for(const s of [-1,1]){
    r.oval(skin,s*.112,1.546,-.111,.045,.072,.051)
    r.oval(0x45616a,s*.068,1.748,-.139,.036,.017,.15)
    const shoe=node(rider,'运动鞋')
    studentSneaker(shoe,s)
    const pedalBlock=parts(shoe,'脚踏')
    pedalBlock.box(dark,0,-.103,-.044,.127,.026,.079,.009)
    pedalBlock.finish()
    const palm=node(group,'握把')
    const hand=parts(palm,'握把与手指')
    hand.oval(skin,0,.014,.015,.089,.083,.098)
    hand.oval(skin,-s*.029,.006,.054,.036,.041,.064)
    for(let i=0;i<4;i++)hand.oval(skin,.018*i-.027,.01,-.024,.019,.058,.034)
    hand.finish()
    const elbow=node(rider,'肘')
    const ball=parts(elbow,'关节');ball.oval(skin,0,0,0,.087,.087,.087);ball.finish()
    const leg=uniformLeg(rider,s)
    const upper=uniformSleeve(rider,s,skin),lower=bone(rider,skin,.044,.034)
    const forearm=bone(sleeves,skin,.054,.035)
    const crank=bone(rider,silver,.014,.014)
    limbs.push(a=>{
      const pedal=V(.116*s,.304+s*.157*cos(a.pedal),.073-s*.157*sin(a.pedal))
      const ankle=pedal.clone().add(V(0,.103,.044)),hip=V(s*.106,.964,.151)
      const k=joint(hip,ankle,V(s*.118,0,-1),.414,.431)
      shoe.position.copy(ankle)
      leg(hip,k,ankle)
      crank(V(s*.091,.304,.073),pedal)
      const shoulder=V(.187*s,1.314,-.028)
      const grip=V(s*.272,.778,.079).applyQuaternion(handle.quaternion).add(handle.position)
      const e=joint(shoulder,grip,V(s*.36,-1,.85),.299,.302)
      elbow.position.copy(e);upper(shoulder,e);lower(e,grip)
      if(s<0)watch(e,grip)
      forearm(V(s*.328,1.047,.251),grip)
      palm.position.copy(grip);palm.rotation.y=a.steer
    })
  }
  r.finish()
  return {cockpit(active){rider.visible=!active;sleeves.visible=active},animate:a=>limbs.forEach(f=>f(a))}
}

export function makeBike(parent,display=false){
  const root=node(parent,'广工 · 共享单车'),frame=node(root,'自行车车架')
  const pivot=node(frame,'前叉',0,wheelRadius,-.54)
  const front=bikeWheel(pivot),back=node(frame,'后轴',0,wheelRadius,.54),rear=bikeWheel(back)
  const rider=display?null:cyclist(frame,pivot)
  shadow(root,.91,2.15)
  for(const z of [-.54,.54])shadow(root,.234,.49,z)
  const f=parts(frame,'低跨车架与挡泥板',.15)
  const h=parts(pivot,'车篮与车把',.14)
  const black=0x16191b
  const tube=(part,c,points,r,steps=22)=>{
    const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)))
    part.add(new T.TubeGeometry(curve,steps,r,10,false),c,0,0,0)
  }
  // Low step-through tube and telescoping seat post.
  tube(f,jade,[[0,.304,.073],[0,.338,-.092],[0,.417,-.205],[0,.765,-.437],[0,.868,-.475]],.039)
  f.line(white,[0,.304,.073],[0,.749,.158],.034)
  f.line(black,[0,.738,.158],[0,.877,.184],.023)
  f.line(black,[0,.73,.154],[0,.771,.162],.041)
  f.line(jade,[0,.694,-.459],[0,.871,-.49],.045)
  // A wide rear pad tapering towards the nose.
  for(const [color,y,w] of [[tyre,.878,.232],[0xe3e1d9,.906,.216]]){
    const pad=new T.SphereGeometry(.5,32,16)
    const p=pad.attributes.position
    for(let i=0;i<p.count;i++){
      const z=p.getZ(i)
      p.setXYZ(i,p.getX(i)*w*(.68+.45*Math.tanh(6*z)),p.getY(i)*.069+.075*z*z,z*.286)
    }
    pad.computeVertexNormals()
    f.add(pad,color,0,y,.159)
  }
  f.box(black,0,.886,.291,.148,.05,.027,.012)
  const signs=node(frame,'美团单车 · 车架字标')
  badge(signs,'美团单车','#ffd353','#191c1d',0,.888,.306,.119,.032)
  f.line(black,[-.055,.304,.073],[.071,.304,.073],.079)
  f.box(jade,.052,.317,.314,.038,.081,.499,.018,[-.064,0,0])
  for(let j=0;j<21;j++){
    const z=.127+j*.019,y=.305+.064*(z-.127)
    f.line(0xffebaa,[.072,y-.029,z],[.072,y+.029,z+.024],.003)
  }
  for(const s of [-1,1]){
    f.line(jade,[s*.054,.335,.54],[s*.028,.304,.073],.023)
    f.line(jade,[s*.057,.335,.54],[s*.03,.47,.868],.012)
    f.box(pine,s*.062,.342,.54,.047,.102,.132,.02)
    h.line(white,[s*.061,0,0],[s*.032,.417,.034],.018)
    tube(h,black,[[0,.659,.048],[s*.088,.67,.046],[s*.135,.77,.049],[s*.171,.788,.063],[s*.235,.778,.079]],.012)
    h.line(black,[s*.207,.778,.079],[s*.333,.778,.079],.022)
    h.line(dark,[s*.197,.778,.079],[s*.216,.778,.079],.026)
    h.line(black,[s*.209,.782,.059],[s*.306,.755,.014],.007)
    tube(h,black,[[s*.207,.778,.052],[s*.099,.745,-.015],[-s*.038,.617,-.018],[-s*.031,.37,.054]],.0035)
  }
  // Clamp, brass bell and thumb lever beside the left grip.
  h.line(black,[-.18,.786,.065],[-.18,.815,.065],.013)
  h.oval(0xd89a35,-.18,.819,.065,.059,.038,.059)
  h.line(black,[-.18,.834,.065],[-.18,.84,.065],.006)
  h.line(silver,[-.18,.803,.073],[-.208,.811,.105],.004)
  h.box(black,-.208,.811,.105,.019,.009,.014,.004)
  h.line(black,[0,.409,.031],[0,.657,.048],.024)
  h.line(jade,[0,.637,.048],[0,.685,.049],.034)
  h.line(silver,[0,.685,.049],[0,.689,.049],.012)
  // Flared moulded basket with a taller back and open rectangular cells.
  h.box(jade,0,.398,-.172,.32,.021,.248,.01)
  h.box(jade,0,.441,-.033,.102,.13,.064,.012)
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      const y=.407+j*.058,w=.157+j*.01,d=.121+j*.01
      h.box(jade,s*w,y,-.172,.014,.018,2*d+.014,.006)
      h.box(jade,0,y,-.172+s*d,2*w,.018,.014,.006)
    }
    for(let i=-2;i<=2;i++)h.line(jade,[s*.157,.406,-.172+i*.06],[s*.177,.523,-.172+i*.07],.008)
    for(let i=-3;i<=3;i++)h.line(jade,[i*.052,.406,-.172+s*.121],[i*.059,.523,-.172+s*.141],.008)
  }
  for(let i=-2;i<=2;i++)h.box(jade,i*.07,.555,-.031,.015,.077,.015,.005)
  h.box(jade,0,.593,-.031,.295,.016,.017,.006)
  h.box(black,0,.56,-.019,.047,.064,.012,.005)
  badge(pivot,'532','#ffda55','#17191a',0,.56,-.011,.046,.028,undefined,'small')
  // Wide pressed mudguards wrapping around the wheels.
  for(const rearWheel of [true,false]){
    const arc=k=>[0,(rearWheel ? .335:0)+.36*sin(k), (rearWheel ? .54:0)+.36*cos(k)]
    const start=rearWheel?-.12:.72,end=rearWheel?2.85:2.07
    for(let i=0;i<32;i++){
      const a=arc(start+(end-start)*i/32),b=arc(start+(end-start)*(i+1)/32)
      const dy=b[1]-a[1],dz=b[2]-a[2]
      ;(rearWheel?f:h).box(jade,0,(a[1]+b[1])/2,(a[2]+b[2])/2,.082,.014,Math.hypot(dy,dz)+.002,0,[-Math.atan2(dy,dz),0,0])
    }
  }
  f.box(0xba2521,0,.426,.89,.064,.077,.018,.008,[-.25,0,0])
  badge(frame,'GD·532','#fff7cd','#206059',0,.53,.846,.074,.026,[-.57,0,0],true)
  if(display)for(const s of [-1,1]){
    const z=.073-s*.133,y=.304+s*.083
    f.line(black,[s*.083,.304,.073],[s*.09,y,z],.018)
    for(const t of [-1,1]){
      f.box(black,s*.143,y,z+t*.039,.118,.023,.012)
      f.box(black,s*.143+t*.054,y,z,.012,.023,.08)
    }
    f.box(black,s*.143,y,z,.115,.019,.015)
    f.box(gold,s*.143,y,z+.046,.071,.012,.004)
  }
  const paint=[f.finish(),h.finish()].map(mesh=>paintPanels(mesh,jade,gold,pine,0xfefefe))
  const yellow=Number.parseInt(stock('bike').color,16)
  for(const s of [-1,1])badge(signs,'美团单车','#282015','#ffcc00',s*.04,.604,-.33,.152,.034,[.98,s*PI/2,0])
  let brand
  function repaint(hex){
    const active=hex===yellow
    signs.visible=active
    brand=active?'美团单车':'共享单车'
    for(const apply of paint)apply(hex)
  }
  repaint(yellow)
  return {root,cockpit:rider?.cockpit,repaint,get brand(){return brand},
    animate(a){
      frame.rotation.z=a.lean
      pivot.rotation.y=a.steer
      front.rotation.x=rear.rotation.x=-a.distance/wheelRadius
      rider?.animate(a)
    }}
}
