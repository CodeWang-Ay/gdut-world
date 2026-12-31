import {Group} from 'three'
import {entrance,stepLevel,stepYaw} from './pinkGrovePlan.js'
import {buildProps} from './props.js'

const white=0xf4f3ec,alloy=0xbfc8cc,ink=0x27303c
const along=(x,y,z,yaw)=>{
  const s=Math.sin(yaw),c=Math.cos(yaw)
  return (u,h,v)=>[x+u*c+v*s,y+h,z-u*s+v*c]
}

function solarLamp(k,x,y,z,yaw){
  const point=along(x,y,z,yaw)
  k.solid(x,z,.22,.22)
  k.out(0xd1cfc5,x,y+.025,z,.36,.16,.36)
  k.column(white,x,y+.42,z,.21,.76,.21)
  k.column(white,x,y+3.36,z,.135,5.44,.135)
  k.line(white,point(0,5.5,0),point(0,5.96,1.46),.055)
  k.line(white,point(0,5.93,0),point(0,6.05,1.89),.058)
  k.out(white,...point(0,6.06,1.99),.38,.107,.87,yaw,-.058)
  k.box(0xfff3cc,...point(0,6,2.05),.28,.038,.63,yaw,-.058)

  // Separate brackets and a tilted array with a thin aluminium frame.
  const tilt=.48,s=Math.sin(tilt),c=Math.cos(tilt),azimuth=-.29
  const mount=along(...point(0,6.51,.65),azimuth)
  const panel=(u,h,v)=>mount(u,c*h-s*v,s*h+c*v)
  for(const side of [-1,1]){
    k.line(alloy,point(0,5.98,.29),panel(side*.33,-.038,-.21),.024)
    k.line(alloy,point(0,6,.88),panel(side*.33,-.038,.23),.024)
  }
  k.out(white,...panel(0,0,0),1.22,.068,.8,azimuth,tilt)
  k.out(0x8597a6,...panel(0,.035,0),1.16,.008,.74,azimuth,tilt)
  for(let i=0;i<8;i++)for(let j=0;j<5;j++)
    k.box((i+j)%3?0x284469:0x345174,...panel((i-3.5)*.144,.043,(j-2)*.146),.137,.012,.139,azimuth,tilt)
}

function cameraPost(k,x,y,z){
  k.solid(x,z,.34,.32)
  k.out(0xcbc8bd,x,y+.035,z,.46,.17,.46)
  k.column(white,x,y+2.01,z,.124,4.02,.124)
  k.out(white,x,y+2.52,z+.14,.38,.56,.22)
  k.box(0x9aa5ab,x,y+2.5,z+.256,.28,.17,.016)
  for(let i=0;i<4;i++){
    const yaw=.35+i*Math.PI/2,pt=along(x,y,z,yaw)
    k.line(white,pt(0,3.9,0),pt(0,3.9,.46),.041)
    k.column(alloy,...pt(0,3.98,.43),.071,.18,.071)
    k.out(white,...pt(0,4.08,.51),.18,.156,.365,yaw,.31)
    k.box(ink,...pt(0,4.024,.687),.145,.122,.025,yaw,.31)
    k.ell(0x516477,...pt(0,4.024,.701),.068,.068,.027,yaw,.31)
  }
}

// One student takes a vertical photo, another waves, a third sits on the bank.
function visitor(k,height,x,z,yaw,coat,pose){
  const y=height(x,z),pt=along(x,y,z,yaw)
  const skin=0xf1b990,hair=0x302729,jeans=0x2e3445
  const seated=pose==='sit',photo=pose==='photo'
  const at=(u,h,v)=>pt(u,seated?h-.72:h,v)
  k.shadow(x,y+.018,z,.86,.68)
  k.ell(coat,...at(0,1.116,0),.473,.614,.329,yaw)
  k.cyl(coat,...at(0,1.003,0),.456,.304,.349,yaw)
  k.cyl(skin,...at(0,1.411,0),.142,.152,.142)
  k.ell(skin,...at(0,1.559,.024),.288,.33,.293,yaw)
  k.ell(hair,...at(0,1.63,-.03),.322,.263,.33,yaw)
  if(photo){
    k.ell(hair,...at(0,1.71,-.151),.163,.163,.16)
    k.box(ink,...at(0,1.53,.476),.092,.178,.023,yaw)
    k.box(0x8db4cc,...at(0,1.53,.463),.078,.163,.005,yaw)
    k.ell(ink,...at(0,1.124,-.202),.386,.49,.225,yaw)
  }else{
    k.ell(0xffe3b1,...at(0,1.697,0),.354,.207,.356,yaw)
    k.cyl(0xffebb7,...at(0,1.653,.023),.514,.027,.512,yaw)
    k.cyl(0x995037,...at(0,1.691,0),.363,.049,.362,yaw)
  }
  for(const side of [-1,1]){
    k.ell(ink,...at(.052*side,1.571,.157),.021,.034,.02,yaw)
    const u=.119*side,v=seated?.65:.074*side
    const [a,,b]=pt(u,0,v),floor=height(a,b)-y
    const ankle=pt(u,.107+floor,v)
    const knee=pt(u*1.22,seated?.406:.464,seated?.41:v*.54)
    k.line(jeans,at(u,.932,0),knee,.094)
    k.line(jeans,knee,ankle,.077)
    k.ell(white,...pt(u,floor+.072,v+.054),.161,.148,.292,yaw)
    const wave=pose==='wave'&&side>0
    const elbow=photo?at(.247*side,1.243,.256):wave?at(.417,1.37,.071):at(.253*side,1.04,.134)
    const hand=photo?at(.073*side,1.49,.457):wave?at(.474,1.66,.123):at(.226*side,.856,.304)
    k.line(coat,at(.148*side,1.277,0),elbow,.081)
    k.line(coat,elbow,hand,.057)
    k.ell(skin,...hand,.1,.133,.104,yaw)
    if(photo)k.line(ink,at(.149*side,1.341,-.11),at(.148*side,1.097,.111),.026)
  }
}

export function buildPinkGroveProps(k,height){
  for(const [x,z,yaw] of [[1088,440.6,Math.PI/2],[1091.28,429.2,Math.PI/2],[1064.3,443.3,0]])
    solarLamp(k,x,height(x,z),z,yaw)
  cameraPost(k,1081,height(1081,444),444)

  // Align the parked bike to the grade between its two tyre contacts.
  const bike=new Group(),x=1090,z=438.6
  const front=height(x,z-.54),back=height(x,z+.54)
  bike.position.set(x,(front+back)/2,z)
  bike.rotation.x=Math.atan2(front-back,1.08)
  k.group.add(bike)
  buildProps(bike,{bikes:[{x:0,z:0,yaw:Math.PI/2}]})
  k.parkedSolid('bike',x,z,.55,1.72)

  const parked=new Group()
  parked.position.set(1089.35,.094,443.29)
  parked.rotation.y=-.29
  k.group.add(parked)
  buildProps(parked,{bikes:[{x:0,z:0,yaw:Math.PI/2,blue:true}]})
  k.parkedSolid('bike',1089.35,443.29,.57,1.67)

  // The paving widens at the lower landing. Keep visitors to the sides
  // and leave the entire centre line open between the two stair flights.
  const landing=()=>stepLevel(8)+.128
  visitor(k,landing,...entrance(7.45,-.76),stepYaw+Math.PI,0x202839,'photo')
  visitor(k,landing,...entrance(8.35,.73),stepYaw-1.38,0xfff7e9,'look')
  visitor(k,height,1084.43,436.11,.53,0x942d40,'photo')
  visitor(k,height,1063.9,437.7,-.32,0x64879b,'wave')
  visitor(k,height,1078.1,430.58,1.31,0xf9efdf,'photo')

  const pose=Math.atan2(-1.35,-1.05)
  visitor(k,height,1080.6,439.3,pose,0x483c4c,'photo')
  visitor(k,height,1079.25,438.25,pose-Math.PI,0xd92e42,'wave')
  visitor(k,height,1090,433.8,-1.2,0xfcf4e4,'sit')
}
