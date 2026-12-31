import {Quaternion,Vector3} from 'three'
import {parkCar} from './parkedCars.js'

const foot=541,head=573,level=3.6,north=554,south=559.3
// Leave an empty bay between neighbours to pull out towards the west ramp.
const bays=[583.25,594.25,605.25,616.25,632.75,643.75]
const colors=[0xf2f1eb,0x273640,0xc7ced0,0xfafaf6,0x303b42,0xe6e4de]
const grade=x=>level*Math.max(0,Math.min(1,(x-foot)/(head-foot)))
const approachTop=.034,rampTop=.015
export const poolPaving=x=>x<foot?approachTop:x<head?rampTop:0

// A car's bumper probes have the centre's previous elevation. Allow the
// difference along the slope without moving traffic from the road below.
export function poolDrive(x,z,prev=0,r=0,checkBays=r>0){
  if(x<489||x>665||z<551||z>563||prev>4.1)return
  if(x>=head&&prev<.4)return
  if(x>=foot&&x<head&&prev<.4&&grade(x)>2.65)return
  if(z<north+r+.1||z>south-r-.1||x>662-r-.2){
    if(prev>.4||x>=foot&&x<head&&z>=north-r&&z<=south+r)return null
    return
  }
  const h=grade(x)
  if(Math.abs(h-prev)>.45)return null
  // Height probes and the campus fleet use the deck beneath the parked cars.
  if(checkBays&&z>=557.25-r&&bays.some(u=>Math.abs(x-u)<2.27+r))return null
  return h
}
export function poolRampWalk(x,z,prev,r){
  if(x<foot||x>=head||z<north-r||z>south+r||prev>4.1)return
  if(prev<.24&&grade(x)>2.65)return
  return z>north+r&&z<south-r&&Math.abs(grade(x)-prev)<.245?grade(x):null
}
export function buildPoolDrive(k,upper,rail){
  const {box,out,line}=k,grey=0x696059,white=0xf7f5e7
  k.floor([[489,north],[foot,north],[foot,south],[489,south]],approachTop,'#797572')
  const tilt=new Quaternion().setFromAxisAngle(new Vector3(0,0,1),Math.atan2(level,head-foot))
  out(grey,(head+foot)/2,level/2+rampTop-.155,556.65,Math.hypot(head-foot,level),.31,south-north,tilt)
  for(const z of [north,south]){
    rail(foot,z,head,z,0,level)
    line(white,[foot,.035,z+(z===north?.22:-.22)],[head,level+.035,z+(z===north?.22:-.22)],.041)
    for(let x=547;x<569;x+=7)k.column(0xd4cfc2,x,grade(x)/2,z, .38,grade(x)-.17,.38)
  }
  for(let x=497;x<568;x+=12){
    const y=grade(x)+.052
    for(const side of [-1,1])line(white,[x,y,556],[x-1,grade(x-1)+.052,556+side*.52],.06)
  }
  k.sign(foot,1.1,559.5,4,.8,0,'泳池二层车道 →','POOL  ·  2F')
  for(let x=575;x<655;x+=5.5)box(white,x,level+.024,558.1,.074,.012,2.35)
  for(let i=0;i<bays.length;i++){
    const x=bays[i],z=558.05
    parkCar(upper.group,{x,y:level,z,yaw:Math.PI/2,color:colors[i]})
    upper.parkedSolid('car',x,z,4.54,1.86,level)
  }
}
