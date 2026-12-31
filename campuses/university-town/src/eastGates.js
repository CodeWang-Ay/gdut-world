import {hallKit} from './campusHallKit.js'
import {eastGates,eastWestGate,northeastGate} from './eastGatePlan.js'
import {buildNortheastPost} from './northeastPost.js'
import {gateLockers,buildGateLockers} from './gateLockers.js'
import {buildWestEastPost} from './westEastPost.js'
import {campusGates,southGate,westEastGate} from './campusGates.js'
import {buildSouthPylon} from './southPylon.js'

const stone=0xe2d6ba,slate=0x526468,teal=0x16484a,gold=0xd1a75e,ivory=0xfff4d8

function guardPost({out,box,sign,shadow}){
  const x=7.18,z=1.72
  shadow(x,.086,z,5.5,5.4)
  out(slate,x,.11,z,3,.22,2.88)
  out(stone,x,.61,z,2.88,.83,2.76)
  out(teal,x,1.04,z,2.98,.1,2.85)
  box(0x426671,x,1.78,z,2.81,1.42,2.7)
  for(const side of [-1,1]){
    for(const t of [-1.41,-.46,.46,1.41])box(ivory,x+t,1.8,z+side*1.36,.065,1.53,.075)
    for(const d of [-.48,.48])box(ivory,x+side*1.41,1.8,z+d,.075,1.53,.065)
    for(const y of [1.35,2.24]){
      box(teal,x,y,z+side*1.356,2.84,.042,.04)
      box(teal,x+side*1.408,y,z,.04,.042,2.75)
    }
  }
  out(stone,x,2.59,z,2.92,.26,2.78)
  out(teal,x,2.82,z,3.37,.21,3.16)
  out(ivory,x,2.96,z,3.42,.076,3.21)
  sign(x,.68,z+1.389,2.15,.43,0,'校 园 安 保')
}

export const buildEastGates=scene=>buildCampusGates(scene,eastGates)
export function buildCampusGates(scene,gates=campusGates,paving){
  let northeast
  for(const gate of gates){
    const kit=hallKit(scene,gate.label,...gate.center)
    kit.group.rotation.y=gate.yaw
    if(gateLockers[gate.key])buildGateLockers(kit,gateLockers[gate.key])
    if(gate===northeastGate){
      northeast=buildNortheastPost(kit,paving)
      kit.finish()
      continue
    }
    if(gate===westEastGate){
      buildWestEastPost(kit)
      kit.finish()
      continue
    }
    const {out,box,cyl,sign,shadow}=kit
    const span=2*gate.half
    // Two clear lanes with the sliding grilles folded against the piers.
    for(const side of [-1,1]){
      const x=side*gate.half,leaf=side*(gate.half-.38)
      shadow(x,.086,0,4,3.5)
      out(stone,x,2.42,0,1.18,4.84,1.32)
      out(slate,x,.32,0,1.4,.64,1.56)
      for(const y of [.68,3.9,4.24])out(gold,x,y,0,1.23,.06,1.39)
      for(const face of [-1,1]){
        box(teal,x,2.3,face*.667,.78,2.87,.052)
        for(const t of [-.18,0,.18])box(gold,x+t,2.3,.7*face,.048,t?1.7:2.18,.04)
        box(ivory,x,3.62,.71*face,.68,.14,.09)
      }
      for(const y of [.22,.48,1.69,1.91])out(teal,leaf,y,1.87,.135,.073,2.56)
      for(let j=0;j<13;j++){
        const d=.7+j*.2
        out(teal,leaf,1.1,d,.062,1.76,.062)
        box(gold,leaf,2,d,.07,.085,.07)
      }
      cyl(slate,leaf,.11,3,.17,.22,.17)
      // On the west side a short return separates the inner road from 广工二路.
      if(gate===eastWestGate){
        out(stone,12*side,.28,0,14,.56,.35)
        for(let n=7;n<=19;n+=3)out(stone,side*n,1.03,0,.39,2.06,.39)
        for(const y of [.9,1.58,1.86])out(teal,12*side,y,0,14,.065,.065)
      }
    }
    // A shallow roof over the opening, with different wayfinding on each face.
    out(teal,0,4.92,0,span+1.9,1.14,1.48)
    out(stone,0,4.35,0,span+2.08,.15,1.84)
    out(gold,0,4.47,0,span+1.94,.055,1.52)
    out(stone,0,5.54,0,span+2.65,.19,2.34)
    out(teal,0,5.71,0,span+2.84,.16,2.53)
    out(gold,0,5.82,0,span+2.85,.055,2.54)
    sign(0,4.985,.746,5.03,.96,0,gate.label,'出校方向   ↑   '+gate.avenue)
    sign(0,4.985,-.746,5.03,.96,Math.PI,'广东工业大学','大学城校区   ·   '+gate.label)
    for(const side of [-1,1]){
      box(ivory,side*2.39,4.26,0,1.4,.044,.28)
      for(const y of [4.91,5.03])box(gold,side*4.2,y,.75,2.46,.025,.032)
    }
    const plaque=-gate.half-2.29
    out(stone,plaque,1,0,3.65,2,.58)
    out(slate,plaque,.22,0,3.72,.44,.66)
    out(slate,plaque,2,0,3.73,.13,.69)
    sign(plaque,1.22,.3,3.24,.67,0,'广东工业大学','大学城校区   ·   '+gate.label)
    // The south approach already has a staffed island and a lakeside canopy.
    if(gate===southGate)buildSouthPylon(kit.group)
    else guardPost(kit)
    kit.finish()
  }
  return northeast
}
