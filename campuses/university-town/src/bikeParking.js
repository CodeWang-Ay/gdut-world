import * as T from 'three'
import {hallKit} from './campusHallKit.js'
import {buildProps} from './props.js'
import {dormFence} from './dormFence.js'
import {isBrickDorm} from './eastDirectory.js'

// North is -Z. East 5 and 6 face each other across the same through street.
export function parkingFenceSides(name){
  if(isBrickDorm(name))return [-1,1]
  if(name==='东五'||name==='东八')return [-1]
  return name==='东六'||name==='东四'?[1]:[]
}

// Shared by the geometry, walking controller and ground-floor radar.
// Keep an aisle through the middle and a gap between every two racks.
export function parkingPlan(name,left,right,north,south){
  const pitch=(right-left)/8,center=(left+right)/2
  const pillars=[],racks=[],bikes=[]
  for(const side of [-1,1]){
    const edge=side<0?north:south
    for(let i=0;i<=8;i++){
      const x=left+i*pitch
      pillars.push([x+(i===0?.25:i===8?-.25:0),edge-side*.38])
      if(i===8)continue
      const z=edge-side*1.94,u=x+pitch/2
      racks.push([u,z,side])
      for(let j=-3;j<=3;j++){
        const seed=i*7+j+side+(north|0)
        if(seed%5===0||seed%13===0)continue
        bikes.push({x:u+j*.84,z:z+.09*Math.cos(seed),blue:seed%3===0,yaw:-side*Math.PI/2+.056*Math.sin(seed)})
      }
    }
  }
  const blocked=(x,z,r=.235)=>pillars.some(([u,v])=>Math.abs(u-x)<.235+r&&Math.abs(v-z)<.235+r)||
    racks.some(([u,v])=>Math.abs(u-x)<3.03+r&&Math.abs(v-z)<1.05+r)
  return {name,left,right,north,south,center,pitch,pillars,racks,bikes,blocked}
}
export const east8Parking=[parkingPlan('东八北区',-35.25,35.25,0,8.1),parkingPlan('东八南区',-35.25,35.25,19.3,27.4)]

export function buildParking(parent,plan){
  const {left,right,north,south,center,pillars,racks,bikes,name,fence}=plan
  const k=hallKit(parent,name+' · 自行车停放区',0,0)
  const {out,box,line,sign}=k
  const mid=(north+south)/2,w=right-left,d=south-north
  out(0xa5a59b,center,-.064,mid,w,.16,d)
  out(0xe0d9c8,center,3.18,mid,w,.24,d)
  if(fence){
    // Thin bars alone are ignored by free flight. Sweep the full panel.
    const panel=hallKit(k.group,name+' · 临街围栏碰撞',0,0)
    panel.group.visible=false
    dormFence(out,center,fence.z,w,{barrier:(...args)=>panel.out(0,...args)})
    panel.finish()
  }
  for(const [x,z] of pillars){
    out(0xe7e3d4,x,1.56,z,.46,3.12,.46)
    box(0x347c74,x,.49,z,.48,.98,.48)
    box(0xe9bd5a,x,1.03,z,.49,.068,.49)
    if(z<mid){
      out(0xd0c8b6,x,2.952,mid,.46,.27,d)
      box(0xfff8dc,x,2.793,mid,.17,.05,1.68)
    }
  }
  for(const [x,z,side] of racks){
    box(0x527e76,x,.021,z,6.12,.009,2.38)
    for(const s of [-1,1])box(0xf2e2a3,x,.029,z+s*1.18,6.15,.007,.065)
    const v=z+side*.78
    for(let i=-3.5;i<=3.5;i++){
      const u=x+i*.84
      box(0xfff2c7,u,.03,z,.047,.007,2.33)
      line(0x647171,[u,.04,v],[u,.54,v],.031)
    }
    line(0x738382,[x-2.94,.54,v],[x+2.94,.54,v],.046)
  }
  for(const side of [-1,1]){
    // Keep the sign outside the grille and clear of the middle column.
    // East 8's north grille is part of its standalone shell.
    const mounted=side===fence?.side||plan===east8Parking[0]&&side<0
    const z=mid+side*(d/2+(mounted?.07:-.37))
    out(0x185f59,center,2.47,z,4.24,.76,.14)
    sign(center,2.47,z+side*.08,4.18,.72,side>0?0:Math.PI,name+' · 自行车停放区','BICYCLE PARKING')
    const x=side>0?right-1:left+1
    box(0x185f59,x,2.51,mid,.1,.64,2.48)
    sign(x+side*.06,2.51,mid,2.46,.62,side*Math.PI/2,'自行车停放区')
  }
  k.finish()
  // Only render the detailed spokes and chains near the player.
  const row=new T.Group()
  row.name=name+' · 停放单车'
  row.position.y=.036
  buildProps(row,{bikes})
  for(const mesh of row.children)mesh.castShadow=false
  parent.add(row)
  return (x,z,aerial)=>{row.visible=!aerial&&Math.abs(x-center)<w/2+38&&Math.abs(z-mid)<32}
}
