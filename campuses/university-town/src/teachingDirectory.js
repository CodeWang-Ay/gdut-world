import {lectureHall} from './lectureHall.js'
import {techBlocks,training} from './techPlan.js'
import {twinBuildings,twinEast,twinWalks} from './twinPlan.js'
import {valleyBlocks,rooms,rows} from './valleyPlan.js'

// Share the existing footprints with the renderer and collision map.
export {training}
const [second,first]=twinBuildings.map(({a,b,z,name})=>[(a+b)/2,z,b-a,49,'teaching',name])
export const teachingBlocks=[...techBlocks,second,first]

// Place the pin over the building and the visitor on a nearby walk.
function site([x,z,w,d,,label],row,height,stopX,stopZ,pitch=.24){
  const spot={area:'campus',label,x:stopX,z:stopZ,ground:0,yaw:stopZ<z?Math.PI:0,pitch}
  return {label,row,x,z,height,spot,halfWidth:w/2,halfDepth:Math.max(d/2,Math.abs(stopZ-z)+2)}
}

// Each pair of transverse wings makes one teaching building, on either
// side of the covered north-south walk through 工大创谷.
function courtyard(label,index){
  const [x,north,w,d]=valleyBlocks[index],south=valleyBlocks[index+2][1]
  const upper=index<2
  const entry=rooms.find(o=>o.z===(upper?south:north)&&o.level===0&&o.x<x&&o.x>x-w/4)
  const pin=site([x,(north+south)/2,w,south-north+d,'valley',label],
    upper?'north':'south',rows[index].n*4,entry.doors[1],upper?south+13:north-13)
  pin.spot.pitch=.02
  return pin
}
export const teachingSites=[
  courtyard('教六',0),courtyard('教四',1),site(second,'north',24,twinWalks[0],528,.04),
  courtyard('教五',4),courtyard('教三',5),site(first,'south',24,twinWalks[0],572,.04),
  site(teachingBlocks[0],'research',31,1154,445),
  site(training,'training',31,training[0],445),
  // The directory represents the group of lecture rooms. The ground
  // approach and the raised south entrance share the same centreline.
  site([lectureHall.x,(lectureHall.north+lectureHall.south)/2,36,46,'area','大教室'],
    'lecture',13,lectureHall.x,602,.09)
]

export function teachingSiteAt(x,z){
  if(x<1020||x>twinEast||z<370||z>642)return
  return teachingSites.find(s=>Math.abs(x-s.x)<s.halfWidth&&Math.abs(z-s.z)<s.halfDepth)
}
