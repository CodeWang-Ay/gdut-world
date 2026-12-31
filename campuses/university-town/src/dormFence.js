import {hallKit} from './campusHallKit.js'
import {WEST} from './westPaths.js'

// The steelwork is dimensioned from the East 8 canteen frontage. The
// corner posts meet the two short returns on the west terrace.
export function dormFence(box,x,z,span,{alongZ=false,top=3.06,distant=false,base,barrier}={}){
  const curb=base??.18,mid=(curb+top)/2,height=top-curb
  const bays=Math.max(1,Math.round((span-.14)/2.345))
  const pitch=(span-.14)/bays,divisions=distant?2:Math.round(pitch/.168)
  function part(color,u,y,width,h,depth){
    if(alongZ)box(color,x,y,z+u,depth,h,width)
    else box(color,x+u,y,z,width,h,depth)
  }
  if(base===undefined)part(0xfaf2dc,0,curb/2,span,curb,.22)
  if(barrier)barrier(x,top/2,z,alongZ ? .08 : span,top,alongZ ? span : .08)
  for(const y of [curb+.05,1.08,2.19,top-.05])part(0x346963,0,y,span,.064,.074)
  for(let j=0;j<=bays;j++){
    const u=(j-bays/2)*pitch
    part(0x295750,u,mid,.082,height,.092)
    if(!distant)for(const y of [curb+.035,top-.035])part(0x366960,u,y,.145,.07,.142)
    if(j<bays)for(let i=1;i<divisions;i++)
      part(0x42786d,u+i*pitch/divisions,mid,distant ? .08 : .032,height,.04)
  }
}

// The sign sits on the street face of the lintel, above the clear opening.
export function eastStairLintel({out,sign},x,z,name){
  out(0xf5efdc,x,2.66,z,.5,.84,5.4)
  out(0x347166,x+.28,2.66,z,.08,.7,5.15)
  sign(x+.33,2.66,z,5,.65,Math.PI/2,name+'栋　东楼梯','1 — 7 F')
}

export function westFence(box,{distant=false,sharedDeck=true,barrier}={}){
  const end=WEST.center-2.35
  // The bridge soffit is at 3.01 m. The dorm floor is raised 27 mm.
  const top=sharedDeck?3.01-(distant?0:.027):3.06
  const options={top,distant,base:distant?undefined:.162,barrier}
  dormFence(box,WEST.rail,WEST.mid,2*WEST.mid,{...options,alongZ:true})
  for(const z of [.13,2*WEST.mid-.13])
    dormFence(box,(WEST.rail+end)/2,z,end-WEST.rail,options)
}

// The guard booth stays north of the shared East 7–8 entrance, beyond
// the outer bicycle gate and just short of the dormitory facade.
export function eastEightBooth(x,z){
  const cx=x+1.2,cz=z-7.48,width=2.14
  function blocked(px,pz,r){
    return Math.abs(px-cx)<1.15+r&&Math.abs(pz-cz)<width/2+.05+r
  }
  function build({box,out,sign,shadow}){
    const white=0xece9d9,blue=0x1574aa
    shadow(cx,.05,cz,3.8,4)
    out(0x858e8b,cx,.1,cz,2.3,.2,width+.1)
    out(0xd4dbd8,cx,.59,cz,2.19,.82,width)
    out(0x326574,cx,1.78,cz,2.15,1.58,width-.045)
    for(const s of [-1,1]){
      for(const h of [1,2.55]){
        box(white,cx+s*1.1,h,cz,.076,.071,width)
        box(white,cx,h,cz+s*width/2,2.24,.071,.076)
      }
      for(const d of [-1,0,1]){
        box(white,cx+s*1.1,1.78,cz+d*width/2,.072,1.58,.068)
        box(white,cx+d*1.1,1.78,cz+s*width/2,.065,1.58,.072)
      }
      box(0x578594,cx+s*1.08,2.32,cz,.017,.34,width-.08)
    }
    out(blue,cx,2.67,cz,2.55,.22,width+.29)
    box(0x60bde3,cx,2.8,cz,2.59,.052,width+.33)
    sign(cx+1.28,2.67,cz,1.48,.208,Math.PI/2,'值 班 岗 亭','','#116598','#fff4b5')
  }
  return {blocked,build}
}

export function buildCourtFence(scene,name,plan){
  const k=hallKit(scene,name,0,0),panels=hallKit(scene,name+'碰撞',0,0)
  panels.group.visible=false
  buildEnclosure(k,panels,plan)
  k.finish()
  panels.finish()
}

// Fit the lintel under the first slab, including where the wall passes
// under a balcony. The solid flight panel spans the gaps between pickets.
export function buildEnclosure(k,panels,{walls,gates}){
  const cream=0xfff7e4,jade=0x245c60
  const barrier=(...args)=>panels.out(0,...args)
  for(const {x,z,alongZ,length,railing} of walls){
    if(railing)continue
    dormFence(k.box,x,z,length,{alongZ,top:2.98,barrier})
    k.out(cream,x,3,z,alongZ?.24:length,.08,alongZ?length:.24)
  }
  for(const gate of gates){
    if(gate.build){gate.build(k,barrier);continue}
    const {x,z,alongZ,half,label,side}=gate
    function part(color,t,y,w,h,d){
      k.out(color,alongZ?x:x+t,y,alongZ?z+t:z,alongZ?d:w,h,alongZ?w:d)
    }
    for(const t of [-half,half]){
      part(cream,t,1.46,.44,2.92,.5)
      part(0x968f80,t,.27,.46,.54,.52)
      part(0xe2b36e,t,.58,.46,.08,.52)
    }
    part(jade,0,2.75,2*half+.5,.48,.56)
    part(cream,0,3,2*half+.65,.08,.68)
    const yaw=alongZ?side*Math.PI/2:side>0?0:Math.PI
    for(const angle of [yaw,yaw+Math.PI])
      k.sign(x+.29*Math.sin(angle),2.75,z+.29*Math.cos(angle),4.2,.44,angle,label,'','#245c60')
  }
}
