import {drivingControls} from './driving.js'
import {roamStore} from '../../campuses/university-town/src/raidInstance.js'
import {Group} from 'three'
import {buildRides,makeBike,vehicleFits,parkedSize} from '../../campuses/university-town/src/rides.js'
import {updateFinish} from '../../campuses/university-town/src/vehicleFinish.js'

const {hypot,sin,cos,abs,min,max,atan2,PI}=Math

// Keep the atlas walker's y coordinate as its floor. The shared drive
// model calls this ground and reserves y for camera and suspension heights.
export function createVehicles({scene,nav,emblems={unlocked:true},night,rowing,gatePose=nav.gatePose,indoors=nav.indoors}){
  const group=new Group()
  group.name='校园载具'
  scene.add(group)
  const drive=(x,z,r,h)=>nav.driveLevel(x,z,h,r)!==null
  const terrain={
    allowed:drive,
    height:(x,z,h)=>nav.level(x,z,h,0,true)??h,
    camera:(x,z,r,h)=>nav.level(x,z,h,r)!==null
  }
  const rides=buildRides(group,undefined,rowing,night,emblems,terrain)
  const offroad=(x,z,r,h)=>nav.driveLevel(x,z,h,r,true)!==null
  const driving=drivingControls(rides,drive,offroad,returnPoints,roamStore)
  const surface=id=>id==='bike'?drive:driving.canDrive
  let parked,bike
  function clearPark(){
    nav.park(null)
    if(parked?.id==='bike')bike.root.visible=false
    else if(parked)rides.previewCar(null)
    parked=null
  }
  function park(pose){
    parked=pose
    nav.park(pose)
    if(pose.id==='bike'){
      bike??=makeBike(group,true)
      updateFinish(bike,'bike',pose.finish)
      bike.root.position.set(pose.x,pose.y,pose.z)
      bike.root.rotation.set(pose.pitch,pose.yaw,0,'YXZ')
      bike.root.visible=true
    }else rides.previewCar(pose)
  }
  function nearby(p){
    if(!parked||rides.kind||abs(parked.ground-p.y)>1.1)return null
    const dx=p.x-parked.x,dz=p.z-parked.z,s=sin(parked.yaw),c=cos(parked.yaw)
    const {halfWidth,halfLength}=parked
    if(hypot(max(0,abs(dx*c-dz*s)-halfWidth),max(0,abs(dx*s+dz*c)-halfLength))>1.8)return null
    return parked.id==='bike'?'bike':'car'
  }
  function* returnPoints(p){
    const point=roadStart(rides.car,p,true)
    if(point)yield point
  }
  function candidate(id,x,z,yaw,forward=2,allowed=drive){
    const ground=nav.driveLevel(x,z,undefined,id==='bike'?.36:1,allowed!==drive&&driving.offroad)
    if(ground===null)return
    const point={x,z,ground,yaw,pitch:0}
    if(vehicleFits(id,point,allowed)&&(!forward||vehicleFits(id,point,allowed,forward)))return point
  }
  function roadStart(id,p,recover){
    if(!recover&&indoors?.(p))return
    const entry=!recover&&gatePose?.(p)
    if(entry){
      const gate=candidate(id,...entry)
      if(gate)return gate
    }
    if(!recover){
      const here=candidate(id,p.x,p.z,p.yaw)
      if(here&&abs(here.ground-p.y)<.25)return here
    }
    // Project onto the nearest usable street, checking both ends of the
    // actual vehicle and enough free space to pull out. Never spawn indoors.
    const options=[]
    for(const {x,z,dx,dz,L,width} of nav.segments){
      if(id!=='bike'&&width<2.25)continue
      const t=max(0,min(1,((p.x-x)*dx+(p.z-z)*dz)/L))
      const u=x+t*dx,v=z+t*dz,d=hypot(p.x-u,p.z-v)
      if(!recover&&d>(nav.pickupRange??85))continue
      const angle=atan2(dx,dz)
      options.push({x:u,z:v,d,yaw:angle+(cos(angle-p.yaw)<0?PI:0)})
    }
    options.sort((a,b)=>a.d-b.d)
    for(const q of options){
      for(const offset of [0,3,-3,6,-6]){
        const x=q.x+offset*sin(q.yaw),z=q.z+offset*cos(q.yaw)
        const point=candidate(id,x,z,q.yaw)??candidate(id,x,z,q.yaw+PI)
        if(point)return point
      }
    }
  }
  function mount(type,p,recover=false){
    if(rowing?.active||type!=='bike'&&type!=='car')return false
    const id=type==='bike'?'bike':rides.garageCar
    const pickup=!recover&&nearby(p)===type&&id===parked.id
    const point=pickup?candidate(id,parked.x,parked.z,parked.yaw,0,surface(id)):roadStart(id,p,recover)
    if(!point)return false
    const before=parked
    clearPark()
    if(!rides.mount(type,point,surface(id))){
      if(before)park(before)
      return false
    }
    Object.assign(p,point,{y:point.ground})
    return true
  }
  function dismount(p){
    if(!rides.kind||rowing?.active)return false
    const pose={x:p.x,z:p.z,yaw:p.yaw,ground:p.ground,...rides.parkedPose}
    Object.assign(pose,parkedSize(pose.id))
    // The centre of a car can be on a different step than a proposed
    // landing. Check the path to the door as well as the landing itself.
    function walk(x,z,r,h){
      const dx=x-p.x,dz=z-p.z,n=Math.ceil(hypot(dx,dz)/.19)
      for(let i=1;i<=n;i++){
        const floor=nav.level(p.x+dx*i/n,p.z+dz*i/n,h,r)
        if(floor===null||abs(floor-p.ground)>.3)return false
        h=floor
      }
      return true
    }
    if(!rides.dismount(p,walk))return false
    p.y=p.ground
    park(pose)
    return true
  }
  function selectCar(id,p){
    if(!rides.canSelectCar(id))return false
    if(rides.kind!=='car')return rides.selectCar(id)
    if(!p||!vehicleFits(id,p,surface(id)))return false
    return rides.selectCar(id,p,surface(id))
  }
  function recall(p){
    const type=rides.kind||(parked?.id==='bike'?'bike':'car')
    return mount(type,p,true)
  }
  function step(p,dx,dz,dt,fast,brake){
    if(!rides.kind)return 0
    const speed=rides.step(p,dx,dz,dt,fast,brake)
    p.y=p.ground
    return speed
  }
  // A challenge has its own temporary vehicle. Restore at the exact original
  // spot instead of running the normal gate/nearest-road pickup algorithm.
  function resume(p,state){
    rides.selectCar(state.car)
    if(!state.kind){
      if(state.parked)park(state.parked)
      return true
    }
    if(!rides.mount(state.kind,p,surface(state.kind)))return false
    if(state.cockpit)rides.toggleView()
    if(state.gear)rides.selectSpeedGear(state.gear)
    if(state.kind==='car'&&state.lights!==rides.headlights)rides.toggleHeadlights()
    p.y=p.ground
    return true
  }
  function suspend(){
    const state={kind:rides.kind,parked,car:rides.garageCar,cockpit:rides.cockpit,
      gear:rides.speedGear,lights:rides.headlights}
    reset()
    return state
  }
  function reset(){
    clearPark()
    rides.reset()
  }
  return {rides,driving,mount,dismount,selectCar,suspend,resume,step,view:p=>rides.view(p),nearby,recall,reset}
}
