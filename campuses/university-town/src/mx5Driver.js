import * as T from 'three'
import {node,parts,patch,finish} from './vehicleParts.js'
import {uniformTop,uniformLeg,uniformSleeve,studentFace,wristwatch,navy} from './studentUniform.js'

const V=(...p)=>new T.Vector3(...p),up=V(0,1,0)
const skin=0xdca985,hair=0x302622

function student(cab,x){
  const body=node(cab,'广工学生',x,0,0)
  const top=uniformTop(body)
  top.position.set(0,.435,.309)
  top.rotation.x=.219
  const b=parts(body,'驾驶员 · 头颈与安全带',0)
  b.line(skin,[0,.87,.399],[0,1.015,.378],.064,.068,20)
  const head=node(body,'驾驶员 · 头部',0,1.058,.378)
  const h=parts(head,'驾驶员 · 短发',0)
  h.oval(skin,0,0,0,.222,.264,.22)
  h.oval(hair,0,.04,.031,.236,.226,.211)
  h.oval(hair,.006,.101,-.05,.217,.107,.147,[.04,.05,.065])
  for(const s of [-1,1]){
    h.oval(skin,s*.106,-.005,0,.035,.067,.043)
    h.oval(hair,s*.098,.044,-.016,.033,.094,.071,[.32,0,0])
    const x=.1*s
    uniformLeg(body,s)(V(x,.441,.307),V(1.04*x,.46,-.046),V(x,.292,-.294))
    b.box(0xe9edf0,x,.286,-.345,.094,.091,.215,.037,[-.24,0,0])
    b.box(navy,x,.255,-.337,.099,.026,.21,.011,[-.24,0,0])
  }
  h.finish().material.roughness=.86
  studentFace(head,skin,0,0)

  const belt=new T.CatmullRomCurve3([[-.267,.798,.583],[-.152,.918,.41],[-.126,.925,.341],
    [-.113,.89,.284],[-.067,.781,.24],[.024,.663,.215],[.136,.514,.225],[.217,.423,.409]].map(p=>V(...p)))
  patch(b,0x26282c,26,1,(u,v)=>{
    const p=belt.getPoint(u),a=v-.5
    return [p.x+.036*a,p.y+.027*a*T.MathUtils.smoothstep(u,.25,.49),p.z]
  })
  finish(b).material.roughness=.83
  return {body,head}
}

// The palms and curled fingers live directly on the wheel. Solve both arms
// in cabin space so steering never slides the hands over the leather.
function grip(wheel){
  const b=parts(wheel,'驾驶员双手',0)
  for(const s of [-1,1]){
    b.oval(skin,s*.177,0,.024,.067,.09,.056)
    b.oval(skin,s*.182,-.019,.039,.067,.067,.055)
    b.oval(skin,s*.156,.023,.028,.029,.06,.033,[.33,0,-s*.48])
    for(let i=0;i<4;i++){
      const y=.03-i*.019,x=Math.sqrt(.166**2-y*y)
      b.oval(skin,s*(x+.024),y,.002,.026,.021,.058)
      b.oval(skin,s*(x+.003),y,-.019,.052,.021,.025)
    }
  }
  const hands=b.finish()
  hands.material.roughness=.77
  hands.userData.driver=true
}

// Seat offsets move the student's hips, head and shoulders together. The
// steering column stays fixed to the dashboard in the car's own coordinates.
export function mx5Driver(cab,wheel,seatY=0,seatZ=0){
  const column=wheel.parent,x=column.position.x
  cab=node(cab,'驾驶员')
  cab.userData.driver=true
  cab.position.set(0,seatY,seatZ)
  const {body,head}=student(cab,x)
  const watch=wristwatch(cab)
  grip(wheel)
  const arms=[-1,1].map(s=>{
    const arm=parts(cab,'驾驶员 · 前臂',0)
    arm.line(skin,[0,0,0],[0,1,0],.046,.032,16)
    arm.oval(skin,0,0,0,.092,.341,.092)
    arm.oval(skin,0,1,0,.066,.224,.066)
    return {s,forearm:arm.finish(),sleeve:uniformSleeve(body,s,skin),
      shoulder:V(s*.189,.828,.392)}
  })
  const hand=V(),axis=V(),out=V(),elbow=V()
  function animate(){
    head.rotation.y=wheel.rotation.z*.13
    for(const {s,forearm,sleeve,shoulder} of arms){
      hand.set(s*.179,-.017,.042).applyQuaternion(wheel.quaternion)
        .applyQuaternion(column.quaternion).add(column.position)
      hand.x-=x;hand.y-=seatY;hand.z-=seatZ
      axis.subVectors(hand,shoulder)
      const bend=Math.sqrt(Math.max(0,.267**2-axis.lengthSq()*.25))
      axis.normalize()
      out.set(s*.24,-1,.14)
      out.addScaledVector(axis,-out.dot(axis)).normalize()
      elbow.copy(shoulder).lerp(hand,.5).addScaledVector(out,bend)
      sleeve(shoulder,elbow)
      hand.x+=x;elbow.x+=x
      axis.subVectors(hand,elbow)
      forearm.position.copy(elbow)
      forearm.scale.y=axis.length()
      forearm.quaternion.setFromUnitVectors(up,axis.normalize())
      if(s<0)watch(elbow,hand)
    }
  }
  return {animate,cockpit(inside){body.visible=!inside}}
}

// On the saloons the detailed dashboard is culled in the chase view. Keep
// the animated grip and the student on a separate, matching steering column.
export function saloonDriver(parent,cabin,y,z){
  const wheel=cabin.getObjectByName('方向盘')
  const mount=node(parent,'驾驶员 · 转向柱')
  mount.position.copy(wheel.parent.position)
  mount.quaternion.copy(wheel.parent.quaternion)
  const rim=node(mount,'随动握位')
  const driver=mx5Driver(parent,rim,y,z)
  return {
    cockpit:driver.cockpit,
    animate(){
      rim.quaternion.copy(wheel.quaternion)
      driver.animate()
    }
  }
}
