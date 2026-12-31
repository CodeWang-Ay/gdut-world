import * as T from 'three'
import {hallKit} from './campusHallKit.js'
import {randomSource} from './materials.js'
import {buildProps} from './props.js'
import {paintCrossing} from './crossingPaint.js'
import {teachingNodes} from './teachingRoads.js'
import {crossingSurface,registerCrossingSlabs} from './crossingSurface.js'
import {crossingName,speedTables} from './crossingPlan.js'

const [cx,cz]=teachingNodes.art

function surface(group,paving){
  const slabs=[
    [-42,-41,42,8,.044],[-30,8,-18,16,.095],[-18,8,15,16,.044],[15,8,36,16,.095],
    [-30,16,-13.25,50,.095],[-6.5,16,6.5,50,.044],[15,16,25,50,.095]
  ]
  const mesh=crossingSurface(paintCrossing,slabs,speedTables,[-48,-44,96,96])
  mesh.name='挑战路 · 弧形骑行道与三面斑马线'
  group.add(mesh)
  registerCrossingSlabs(paving,slabs,cx,cz)
}

// Slim planting strips and the blue-green seats alternate in length.
// The west row breaks at the cultural centre car park entrance.
function squares(k){
  const {box,out,solid,shadow}=k
  for(const [x,z,d] of [[-15.6,-35.2,6],[-15.6,-24.8,8.4]]){
    out(0xe4e2d6,x,.19,z,3.1,.31,d)
    box(0x47634c,x,.35,z,2.82,.05,d-.32)
    for(let i=-d/2+.52;i<d/2;i+=.78)for(const dx of [-.9,0,.9])
      k.ell(i>0?0x517747:0x5c834d,x+dx,.48,z+i,1.08,.61,1.16)
    solid(x,z,3.1,d)
  }
  for(const side of [-1,1]){
    const x=side>0?20.26:-22.36
    for(const [z,dir] of [[16.7,1],[44.9,-1]]){
      const limit=side<0?(dir===1?7.3:12):12.65
      for(let j=-2;j<=2;j++){
        const u=x+j*.83,len=limit-[2.1,.47,1.45,0,2.7][j+2]
        const v=z+dir*len/2
        box(j%2?0x696448:0x898a79,u,.11,v,.66,.03,len)
        if(j!==dir)continue
        const seat=len*.72
        box(0x535a59,u,.287,v,.54,.37,seat-.4)
        for(const offset of [-.208,0,.208])box(0x27b7c9,u+offset,.526,v,.193,.097,seat)
        solid(u,v,.63,seat)
        shadow(u,.138,v,1.56,seat*1.31)
      }
    }
    for(const z of [14.32,46.37]){
      box(0xd7d3bb,x,.15,z,3.58,.145,3.58)
      box(0x71803d,x,.234,z,3.16,.038,3.16)
      shadow(x,.119,z,8.25,7.3)
      solid(x,z,.56,.56)
    }
  }
}

function parkedBikes(k){
  const rnd=randomSource(605),bikes=[]
  function row(x,z,n,blue=false){
    for(let i=0;i<n;i++){
      const u=x+(rnd()-.5)*.34,v=z+i*.84+rnd()*.14
      bikes.push({x:u,z:v,yaw:(rnd()-.5)*.53+(x>20?Math.PI:0),blue})
      k.parkedSolid('bike',u,v,1.7,.58)
    }
  }
  row(13.5,20,5);row(13.5,24.8,3)
  row(13.51,31.45,5);row(13.6,35.9,1);row(13.53,42,4)
  row(-11.5,20.5,3);row(-11.6,35.4,2)
  row(23.59,16.1,9);row(-29,10,4,true)
  row(27.8,10.25,5);row(28,14.9,1,true)
  row(37.6,9,4)
  const rack=new T.Group()
  rack.name='挑战路 · 路边共享单车'
  rack.position.y=.095;k.group.add(rack)
  buildProps(rack,{bikes})
}

function streetFurniture(k){
  const {box,solid,cyl,line}=k
  // A two-sided street name at the inside of the plaza, off the blue lane.
  const x=15.35,z=-12.75
  for(const dx of [-1.63,1.63]){
    cyl(0x627578,x+dx,1.87,z,.103,3.74,.103)
    cyl(0xb4b6af,x+dx,.32,z,.26,.64,.26)
    solid(x+dx,z,.26,.26)
  }
  box(0xf5f3e8,x,3.24,z,4.31,1.04,.129)
  for(const side of [-1,1])
    k.sign(x,3.24,z+.069*side,4.2,.94,side>0?0:Math.PI,crossingName,'挑战路   ×   环教北路','#116168','#fff9df')
  for(const [x,z,dx,dz] of [[-6.85,17.77,.28,-1.34],[-27,-10.4,1.41,.5],[34,-9.35,-1.34,.45],[18.86,31,-1.43,0]]){
    cyl(0x9aa5a2,x,3.19,z,.14,6.32,.14)
    line(0xabb2ac,[x,6.15,z],[x+dx,6.58,z+dz],.07)
    box(0xfaf2cc,x+dx,6.52,z+dz,1.13,.106,.44,Math.atan2(-dz,dx))
    solid(x,z,.21,.21)
  }
}

export function buildWorldCrossing(scene,paving){
  const k=hallKit(scene,crossingName,cx,cz)
  surface(k.group,paving)
  squares(k);parkedBikes(k);streetFurniture(k)
  // Tree well on the paved approach to the west stair of 教六.
  k.box(0xd7d3bb,33.6,.15,10.35,2.48,.145,2.48)
  k.box(0x71803d,33.6,.234,10.35,2.14,.038,2.14)
  k.shadow(33.6,.119,10.35,8.25,7.3)
  k.finish()
  const trees=[[-22.36,14.32,8.8],[20.26,14.32,9.3],[-22.36,46.37,9.7],[20.26,46.37,9.5],
    [-16.7,-11.7,9.3],[-23.6,-10.85,7.9],[-19.85,9.75,6.7],[-26,7.68,6.9],
    [-32.2,-10.5,10.5],[-35.3,-16.7,11],[-33,-25,10.1],
    [33.6,10.35,10.8],[53.3,10.5,11.7],[61.5,11.1,10.8],[66.8,9.2,9.45]]
    .map(([x,z,h])=>({x:x+cx,z:z+cz,y:.082,h}))
  for(const {x,z} of trees)k.solid(x-cx,z-cz,.47,.47)
  return {trees,blocked:(x,z,r)=>x>cx-40-r&&x<cx+68+r&&Math.abs(z-cz)<52+r&&k.blocked(x-cx,z-cz,r)}
}
