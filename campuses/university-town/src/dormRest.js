import {MathUtils,Vector3} from 'three'
import {bunks} from './room532.js'
import {buildingRoomAt} from './eastPaths.js'
import {buildDormSleeper} from './dormSleeper.js'

// Both rows of rooms share the same furniture, rotated by half a turn.
// Use the actual furnished group for scaled buildings and opposite galleries.
export function roomContext(q,east){
  const building=q.building??'东八'
  const bay=buildingRoomAt(q)
  if(!bay||bay.z<2.13||bay.z>7.83||Math.abs(bay.x)>2.2)return
  const group=east.rooms.furnished(building,bay.number)
  if(!group)return
  const {x,z,number,sign}=bay
  const lightOn=east.rooms.lightOn(building,number)
  // Keep the whole doorway available for opening and closing the door.
  const atSwitch=x>.43&&Math.hypot(x-east.room.switchPoint.x,z-east.room.switchPoint.z)<.83
  const room={group,building,number,lightOn,atSwitch}
  // Near the centre of the aisle, looking left or right selects that side.
  const side=Math.sign(Math.abs(x)>.15?x:-Math.sin(q.yaw)*sign)||-1
  const bed=bunks.find(b=>b.side===side&&z>b.z-.72&&z<b.ladderZ+.53)
  if(!bed)return room
  const atLadder=Math.abs(z-bed.ladderZ)<.46
  const desk=east.room.seats[bed.id]
  const atDesk=Math.hypot(x-desk.x,z-desk.z)<1.09
  return {...room,bed,atLadder,atDesk,desk}
}

function worldPoint(group,x,y,z){
  return group.localToWorld(new Vector3(x,y,z))
}

export function deskPose({group,desk}){
  return {...worldPoint(group,desk.x,desk.y,desk.z),pitch:desk.pitch,yaw:desk.yaw+group.rotation.y}
}

export function dormRest(east){
  let current,sleeper
  function start({group,bed,building,number},skipClimb=false){
    sleeper??=buildDormSleeper()
    const covers=group.getObjectByName('棉质床品 '+bed.id)
    sleeper.makeBed(bed,covers.material.color)
    covers.visible=false
    group.add(sleeper.group)
    sleeper.group.position.set(bed.x,0,bed.z)
    current={group,bed,building,number,covers,time:skipClimb?1:0,firstPerson:false,pan:0,pitch:0}
    update(0)
    return {...worldPoint(group,bed.x,2.35,bed.z-.65),yaw:Math.PI+group.rotation.y,pitch:0}
  }
  function stop(){
    if(!current)return
    current.covers.visible=true
    sleeper.group.removeFromParent()
    current=null
  }
  function update(dt){
    if(!current)return
    current.time+=dt
    const {time,building,number}=current
    sleeper.update(time,east.rooms.lightOn(building,number),east.state.night)
  }
  function toggleView(){
    current.firstPerson=!current.firstPerson
    current.pan=current.pitch=0
    current.time=Math.max(current.time,1)
  }
  function look(dx,dy){
    const range=current.firstPerson?1.3:.42
    current.pan=MathUtils.clamp(current.pan-dx,-range,range)
    current.pitch=MathUtils.clamp(current.pitch-dy,-.23,current.firstPerson?1.25:.23)
  }
  function camera(p,aspect){
    const {group,bed,time,firstPerson,pan,pitch}=current
    const {side,x,z}=bed
    if(firstPerson){
      return {...p,...worldPoint(group,x,2.39,z-.48),yaw:p.yaw+pan,pitch:.065+pitch}
    }
    // Rise in the clear strip beside the ladder, then look across the rail.
    const climb=MathUtils.smoothstep(time,0,.72),settle=MathUtils.smoothstep(time,.38,1)
    const portrait=MathUtils.smoothstep(aspect,.5,1.4)
    const arm=.45+.65*portrait
    const eye=worldPoint(group,x-side*MathUtils.lerp(1.13,arm,settle),
      1.58+1.45*climb,z+MathUtils.lerp(.78,.72-.54*portrait,settle))
    const target=worldPoint(group,x,2.18,z+MathUtils.lerp(.63,-.29+.19*portrait,settle))
    const dir=target.sub(eye)
    return {...p,...eye,yaw:Math.atan2(-dir.x,-dir.z)+pan,
      pitch:Math.atan2(dir.y,Math.hypot(dir.x,dir.z))+pitch}
  }
  return {start,stop,update,toggleView,look,camera,get active(){return !!current}}
}
