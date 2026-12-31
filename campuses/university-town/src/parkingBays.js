import {segments} from './campusPlan.js'
import {boxKit} from './materials.js'

// Original street, car bay, bike bay. Signed fractions select a side and
// distance along the kerb. Tight streets use the next suitable side street.
const sites=[
  ['bend-dorm',.63,-.36],
  ['dorm-walk',-.5,.36],
  ['dorm-n14',-.63,-.36],
  ['n7-canteen',.32,.43],
  ['canteen-bend',.28,.68],
  ['n6-market',.63,-.36],
  ['n0-n6',-.63,-.36,'westUpper-faculty'],
  ['n8-walk',.5,.36,'dorm-walk'],
  ['eastBranch-eastTip',.5,-.36,'eastTip-loopJunction'],
  ['n10-under',-.5,.5],
  ['clinicCross-n7',-.63,.36],
  ['westUpper-faculty',-.5,-.36],
  ['courtE-west2',.82,-.36,'west2-third2'],
  ['west2-third2',-.63,.36,'third2-third1'],
  ['west13-courtSW',.63,-.36],
  ['west14-courtW',-.5,-.36,'courtW-courtSW'],
  ['west15-courtNW',-.24,.36],
  ['fourthNorth-fourthSide',-.76,-.36],
  ['sixthWest-west6',-.63,-.36],
  ['fifthWest-west5',.63,.36],
  ['west-north',.63,.36],
  ['gym2-gym',.63,.36],
  ['gym-gym3',.63,.36],
  ['nTrack-stand',-.63,-.36],
  ['w7-w8',.18,-.36],
  ['villageTop-village',-.63,.36,'groveMid-w9','groveMid-w9'],
  ['villageLane-villageEast',.63,.36,'southC-c','southC-c'],
  ['art-art2',-.63,.36],
  ['art2-mid',-.63,-.36],
  ['libWest-valley',.63,-.36],
  ['valley-cross',.63,.36],
  ['road1-road7',-.43,.36],
  ['road7-cross',.63,-.68],
  ['cross-rail',.63,.36],
  ['rail-lib',-.63,.36],
  ['lib-libEast',.63,-.36],
  ['libEast-lane2',-.63,-.36],
  ['lane2-lane3',.63,.36],
  ['techRamp-techVerge',.63,.36],
  ['road1-qNorth',.63,-.36],
  ['qNorth-road2',-.5,.36],
  ['qNorth-qApproach',.63,-.5],
  ['cross-qCross',.32,-.36],
  ['qCross-qHall',.63,-.36],
  ['qEng4-eng2',.63,.36],
  ['qEng3-eng3',.63,.36],
  ['eng3-eng9',.63,.36],
  ['qEng2-eng4',.63,-.36],
  ['road4-eng8',.63,-.36],
  ['eng9-eng10',-.5,.5],
  ['qEnd-drive',.76,.82],
  ['northArc-road3',.63,-.36],
  ['woods-southTrack',.63,.36],
  ['tree-fork',.5,-.68,'tree-fork','tree-turn'],
  ['southC-c',.5,.24],
  ['pool-poolBend',.24,-.68,'pool-southC']
]

const lanes=new Map(segments.map(s=>[s.a+'-'+s.b,s]))
function bay(road,t,bike){
  const s=lanes.get(road)
  const sx=(s.z-s.v)*Math.sign(t)/s.length,sz=(s.u-s.x)*Math.sign(t)/s.length
  const width=bike?1.16:3,length=bike?2.4:6
  const setback=length/2+.1+s.verge
  const x=s.x+(s.u-s.x)*Math.abs(t)+sx*(s.width/2+setback)
  const z=s.z+(s.v-s.z)*Math.abs(t)+sz*(s.width/2+setback)
  return {x,z,sx,sz,yaw:Math.atan2(sx,sz),width,length,setback,bike}
}
export const parkingBays=sites.map(([key,c,b,car=key,bike=key])=>({
  original:lanes.get(key),car:bay(car,c,false),bike:bay(bike,b,true)
}))

// The drive apron extends from the back of the stall to the asphalt.
// Only relax the road boundary here. All solid obstacles still apply.
export function inParkingBay(x,z){
  for(const {car} of parkingBays){
    const dx=x-car.x,dz=z-car.z
    if(Math.abs(dx)>8||Math.abs(dz)>8)continue
    const along=dx*car.sx+dz*car.sz
    if(along<=car.length/2&&along>=-car.setback&&Math.abs(dx*car.sz-dz*car.sx)<2.5)return true
  }
  return false
}

// Flat, permanent pads sit beyond the pavement, open on the street side.
// Register the surface for wheels as well as the parked models.
export function buildParkingBays(scene,paving){
  const {box,done}=boxKit(scene)
  for(const {car,bike} of parkingBays)for(const v of [car,bike]){
    const {x,z,sx,sz,width:w,length:d,yaw}=v
    const top=.107,stripe='#faf8e5'
    paving.add(x,z,w,d,top,yaw)
    box(v.bike?'#588c81':'#778188',x,.043,z,w,.128,d,yaw)
    const line=(u,t,a,b)=>box(stripe,x+u*sz+t*sx,top+.003,z-u*sx+t*sz,a,.006,b,yaw)
    for(const side of [-1,1]){
      line(side*(w/2-.09),0,.068,d-.18)
      line(side*(w/2-.18),.09-d/2,.24,.068)
    }
    line(0,d/2-.09,w-.18,.068)
  }
  done()
}
