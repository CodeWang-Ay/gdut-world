import * as T from 'three'
import {boatNumber} from './rowingDock.js'
import {makeRowboat} from './rowboatModel.js'
import {buildRowingWake} from './rowingWake.js'

const {sin,cos,abs,hypot}=Math
const {damp,clamp}=T.MathUtils
const angle=a=>Math.atan2(sin(a),cos(a))
const separation=(a,b)=>hypot(a.x-b.x,a.z-b.z)

// Compare the keel with the hulls that stay at their moorings.
// The same test handles turning in place and backing into the berth.
function clearBerths(berths,x,z,yaw,slot,ignore=-1){
  for(let i=0;i<berths.length;i++){
    const berth=berths[i]
    if(i===slot||i===ignore||abs(z-berth.z)>4.1||abs(x-berth.x)>4.1)continue
    const sx=sin(berth.yaw),sz=cos(berth.yaw)
    for(let n=-3;n<=3;n++){
      const dx=x-berth.x+.4*n*sin(yaw),dz=z-berth.z+.4*n*cos(yaw)
      const side=dx*sz-dz*sx,along=dx*sx+dz*sz
      if(hypot(side,Math.max(0,abs(along)-1.2))<1.55)return false
    }
  }
  return true
}

export function buildRowingController(scene,night,{
  berths,stations,dockHeight,boardingPlace,fitsLake,water,
  dockCenter=berths[0],bridgeCamera,power=2,onStation
}){
  if(!Number.isFinite(power)||power<=0)throw new RangeError('Rowing power must be positive and finite')
  if(stations&&(stations.length!==berths.length||stations.some(name=>typeof name!=='string'||!name.trim())))
    throw new RangeError('Each berth must have a station name')
  // A slip in a separate cove can share the station name but not its routes.
  const destinations=berths.map((from,i)=>{
    if(!stations||from.localOnly)return []
    return berths.flatMap((to,j)=>to.localOnly||stations[i]===stations[j]?[]:[j])
  })
  // Keep the original maximum travel per collision probe at higher speeds.
  // Stroke cadence and handling rise more gently than the cruising speed.
  const maxStep=1/(60*power),response=Math.sqrt(power),sprint=4.45*power
  const fleet=new T.Group()
  fleet.name='湖上栈桥 · 手划船'
  fleet.userData.isPlayerVehicle=true
  fleet.userData.skipFlightCollision=true
  scene.add(fleet)
  const boats=berths.map((_,i)=>makeRowboat(fleet,i))
  const wake=buildRowingWake(scene,night,water)
  const pose={occupied:false,phase:0,power:0,steer:0,reverse:false,first:false}
  const trail=[]
  let lastLanding=null,visited=null,checked=null
  let slot=-1,speed=0,heading=0,follow=0,spin=0,time=0,stopping=false,returning=false,first=false
  function rock(root,i){
    const pitch=i===slot ? .007*pose.power*sin(pose.phase*Math.PI*2) : 0
    root.position.y=water+.011*sin(2.51*time+i*1.29)+.004*sin(4.05*time-i)
    root.rotation.set(.006*sin(time*2+i)+pitch,i===slot?heading:berths[i].yaw,.012*sin(1.86*time+2.3*i),'YXZ')
  }
  function moor(i){
    const boat=boats[i]
    boat.root.position.set(berths[i].x,water,berths[i].z)
    boat.animate(pose)
    rock(boat.root,i)
  }
  function reset(){
    const old=slot
    slot=-1
    visited=checked=null
    lastLanding=null
    fleet.userData.underway=first=returning=stopping=false
    spin=speed=heading=follow=0
    trail.length=0
    Object.assign(pose,{occupied:false,phase:0,power:0,steer:0,reverse:false,first:false})
    if(old>=0)moor(old)
    wake.reset()
  }
  boats.forEach((_,i)=>moor(i))
  function prepare(view,clock){
    time=clock
    fleet.visible=slot>=0||(stations?berths.some(b=>separation(view,b)<340):separation(view,dockCenter)<340)
    if(fleet.visible)boats.forEach(({root},i)=>rock(root,i))
  }
  function position(p){
    const boat=boats[slot]
    p.ground=water
    p.yaw=heading
    boat.root.position.set(p.x,water,p.z)
    rock(boat.root,slot)
    boat.animate(pose)
  }
  function board(p){
    const i=boardingPlace(p)
    if(slot>=0||i<0)return false
    slot=i
    lastLanding=null
    fleet.userData.underway=pose.occupied=true
    const {x,z,yaw}=berths[i]
    heading=follow=yaw
    Object.assign(p,{x,z,pitch:0})
    position(p)
    trail.push({x,z,yaw})
    onStation?.(stations[i],stations[i])
    return true
  }
  function land(p,i=slot){
    const {x,landX=x,landZ,yaw,ground=dockHeight}=berths[i]
    Object.assign(p,{x:landX,z:landZ,yaw,pitch:-.35,ground})
    reset()
    lastLanding=stations?.[i]??null
  }
  function destination(p){
    if(slot<0||returning)return -1
    // Physics, the action button and the route hint query the same approach.
    if(checked&&checked.x===p.x&&checked.z===p.z&&checked.heading===heading)return checked.target
    let nearest=-1,range=6
    for(const i of destinations[slot]){
      const b=berths[i]
      const distance=separation(p,b)
      if(distance>range)continue
      // Only land from the water side. The destination boat stays moored,
      // so ignore just its hull for the reachability test, never while rowing.
      if((p.x-b.x)*sin(b.yaw)+(p.z-b.z)*cos(b.yaw)>.35)continue
      if(approachYaw(p,i)===null)continue
      nearest=i
      range=distance
    }
    checked={x:p.x,z:p.z,heading,target:nearest}
    return nearest
  }
  function landingAt(p){
    return stations?.[destination(p)]??null
  }
  function action(p,show,message){
    const target=destination(p)
    if(slot<0){
      const i=boardingPlace(p)
      if(i<0)return false
      show('上船 · '+boatNumber(i)+' 号',()=>{
        if(!board(p))return
        const controls=globalThis.matchMedia?.('(pointer:coarse)').matches?
          '摇杆划船转向，快划可加速，点“返航下船”回码头':'W / S 前后划　A / D 转向　Shift 快划　空格停船　E 返航'
        message(destinations[slot].length?controls+'　到站可下船':controls)
      })
    }else if(target>=0){
      show('靠岸下船',()=>{
        if(destination(p)===target)land(p,target)
      })
    }else{
      show(returning?'取消返航':separation(p,trail[0])<3?'靠岸下船':'返航下船',()=>{
        const distance=separation(p,trail[0])
        if(!returning&&distance<.6&&abs(sin(heading-berths[slot].yaw))<.4)return land(p)
        returning=!returning
        if(returning&&distance<5)approach(p)
        speed=spin=0
      })
    }
    return true
  }
  function fits(x,z,yaw,ignore){
    return clearBerths(berths,x,z,yaw,slot,ignore)&&fitsLake(x,z,yaw)
  }
  function approachYaw(p,index){
    const b=berths[index]
    let turn=angle(b.yaw-heading)
    if(cos(turn)<0)turn=angle(turn+Math.PI)
    for(let i=1;i<=64;i++){
      const t=i/64
      if(!fits(p.x+(b.x-p.x)*t,p.z+(b.z-p.z)*t,heading+t*turn,index))return null
    }
    return heading+turn
  }
  // When the player has already rowed back, ease straight into the
  // vacant slip if the whole approach is clear of the other boats.
  function approach(p){
    const yaw=approachYaw(p,slot)
    if(yaw===null)return
    trail[0].yaw=yaw
    trail.length=1
    trail.push({x:p.x,z:p.z,yaw:heading})
  }
  // Retain the collision-checked course, including pivots. Reversing the
  // course works around headlands and through narrow passages. Compress
  // straight stretches and stationary turns to their two endpoints.
  function record(p){
    const a=trail.at(-2),b=trail.at(-1)
    if(a&&p.x===b.x&&b.x===a.x&&p.z===b.z&&b.z===a.z){
      b.yaw=heading
    }else if(a&&a.yaw===heading&&b.yaw===heading&&
      (p.x-b.x)*(b.x-a.x)+(p.z-b.z)*(b.z-a.z)>0){
      b.x=p.x;b.z=p.z
    }else trail.push({x:p.x,z:p.z,yaw:heading})
  }
  function rowHome(p,dt){
    const beforeX=p.x,beforeZ=p.z
    while(dt>1e-7&&trail.length>1){
      const to=trail.at(-2)
      // Skip complete spins. Keep the direction of the checked arc for
      // the rest of a pivot, as the shorter arc may swing into the bank.
      const turn=(to.yaw-heading)%(2*Math.PI)
      const limit=Math.min(4.3*power,1.18+separation(p,trail[0])*.74*power)
      const duration=Math.max(separation(p,to)/limit,abs(turn)/(1.72*response),.00001)
      const part=Math.min(dt/duration,1)
      p.x+=(to.x-p.x)*part;p.z+=(to.z-p.z)*part
      heading+=turn*part
      dt-=duration*part
      if(part===1){heading=to.yaw;trail.pop()}
      else Object.assign(trail.at(-1),{x:p.x,z:p.z,yaw:heading})
    }
    pose.reverse=(p.x-beforeX)*sin(heading)+(p.z-beforeZ)*cos(heading)>0
  }
  function step(p,dx,dz,dt,fast,brake){
    if(slot<0||dt<=0)return
    if(returning&&(brake||abs(dx)+abs(dz)>.12)){
      returning=false;speed=spin=0
    }
    stopping=brake
    const drive=brake?0:clamp(-dz,-1,1)
    const steer=brake?0:clamp(dx,-1,1)
    const effort=returning?1:Math.max(abs(drive),.72*abs(steer))
    pose.power=damp(pose.power,effort,effort?8:4.6,dt)
    pose.steer=damp(pose.steer,steer,8,dt)
    if(drive)pose.reverse=drive<0
    if(returning){
      const x=p.x,z=p.z
      rowHome(p,dt)
      if(trail.length===1)return land(p)
      speed=hypot(p.x-x,p.z-z)/dt*(pose.reverse?-1:1)
    }
    let remaining=dt
    while(remaining>1e-7){
      const h=Math.min(remaining,maxStep)
      remaining-=h
      pose.phase=(pose.phase+h*(fast||returning ? .94 : .68)*response*Math.min(1,pose.power*3))%1
      if(returning)continue
      // A pair of oars can pivot the boat from rest. Each drive adds
      // momentum, and drag carries it through recovery and after release.
      spin=damp(spin,-steer*1.27*response/(1+abs(speed)*.092/power),7*response,h)
      const delta=spin*h
      const turning=abs(delta)>1e-5&&fits(p.x,p.z,heading+delta)
      if(turning)heading+=delta
      else spin=0
      const pulse=Math.max(0,sin(pose.phase*2*Math.PI))
      const target=drive*(drive<0?1.72*power:fast?sprint:3.08*power)
      const rate=brake?7.8:!drive ? .84 : drive*speed<0?2.4:.45+2.1*pulse
      speed=damp(speed,target,rate*response,h)
      if(abs(speed)<.009)speed=0
      const x=p.x-speed*h*sin(heading),z=p.z-speed*h*cos(heading)
      if(speed&&fits(x,z,heading)){p.x=x;p.z=z}
      else speed=0
      if(speed||turning)record(p)
    }
    follow+=angle(heading-follow)*(1-Math.exp(-dt*6))
    position(p)
    const station=landingAt(p)
    if(station&&station!==visited){
      visited=station
      onStation?.(station,stations[slot])
    }
    const {root,tips}=boats[slot]
    wake.update(dt,root,tips,speed,pose.power)
  }
  function view(p,exterior){
    const aboard=first&&!exterior
    if(aboard!==pose.first){
      pose.first=aboard
      boats[slot].animate(pose)
    }
    if(aboard)return {...p,y:water+1.28,pitch:clamp(p.pitch-.16,-.84,.48)}
    const sx=sin(follow),sz=cos(follow)
    const {distance=5.75,clear=1}=bridgeCamera?.(p,sx,sz)??{}
    const distanceToDock=stations?Math.min(...berths.map(b=>separation(p,b))):separation(p,berths[slot])
    const dock=1-T.MathUtils.smoothstep(distanceToDock,1,8)
    return {...p,x:p.x+sx*distance,z:p.z+sz*distance,
      y:water+1.95+clear*(1.1+dock*.64),yaw:follow,pitch:p.pitch-.12-clear*(.138+.092*dock)}
  }
  function toggleView(){
    first=!first
    return first
  }
  return {fleet,prepare,board,action,reset,step,view,toggleView,landingAt,speedLimit:Math.round(3.6*sprint),
    get activeStation(){return stations?.[slot]??null},
    get visited(){return visited!==null},
    get lastLanding(){return lastLanding},
    get slot(){return slot},
    get firstPerson(){return first},
    get active(){return slot>=0},get returning(){return returning},
    get speed(){return abs(speed)},
    get label(){return '手划船 · '+boatNumber(slot)+' 号'},
    get gear(){return speed<-.13?'倒':speed>.13?'划':'泊'},
    get braking(){return stopping}}
}
