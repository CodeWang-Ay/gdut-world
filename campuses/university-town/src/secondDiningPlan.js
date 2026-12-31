import {galleryRoutes} from './libraryWalk.js'
import {plinth,balcony,upperWalls} from './secondDiningLayout.js'
import {upperDoors} from './secondDiningPortals.js'
import {diningStairHeight,descendDiningStair,onDiningStair,stairHole} from './secondDiningStair.js'

export {plinth,balcony}
// Local +x points east, +z south. Facing the dining hall from the dorms,
// the entrances run left to right from the curved corner to the yellow stairs.
export const diningX=858,diningZ=290
export const bayAngle=Math.PI/48,wingEnd=8,southEnd=-12
export const curve=(r,a)=>[7+r*Math.sin(a),5+r*Math.cos(a)]
// The north-east corner steps back around the yellow stair. The first
// floor supports the gallery between the stair and the upper glazing.
export const north={back:10,corner:14,edge:-27,glass:-23,outer:35.95}
export const outline=r=>[[-33,-30],[north.corner,-30],[north.corner,north.edge],[7+r,north.edge],...Array.from({length:25},(_,i)=>curve(r,(24-i)*bayAngle)),
  [southEnd,5+r],[southEnd,wingEnd],[-33,wingEnd]]
const radius=(x,z)=>Math.hypot(Math.max(0,x-7),Math.max(0,z-5))
// The same tangent frame drives the open bays, door furniture, approach
// heights and map destinations. t runs to the visitor's right and d out.
function portal(number,angle,[x,z],distance){
  const sin=Math.sin(angle),cos=Math.cos(angle)
  const point=(t,d)=>[x+t*cos+d*sin,z-t*sin+d*cos]
  const local=(u,v)=>[(u-x)*cos-(v-z)*sin,(u-x)*sin+(v-z)*cos]
  const [u,v]=point(0,distance)
  const spot={label:'二饭 · '+number+'号门',x:diningX+u,z:diningZ+v,yaw:angle,pitch:.205,ground:0}
  return {number,angle,point,local,spot}
}
export const diningDoors=[
  portal(1,8*bayAngle,curve(26,8*bayAngle),10),
  portal(2,22*bayAngle,curve(26,22*bayAngle),8.2),
  portal(3,Math.PI/2,[33,-18],8)
]
export function doorAt(x,z){
  if(!atSecondDining(x,z))return
  return diningDoors.find(door=>{
    const [t,d]=door.local(x-diningX,z-diningZ)
    return d>=-.6&&d<11&&Math.abs(t)<5
  })
}
export function openBay(x,z){
  return diningDoors.some(door=>{
    const [t,d]=door.local(x,z)
    return Math.abs(d)<.6&&Math.abs(t)<3
  })
}
export function inAisle(x,z){
  return diningDoors.some(door=>{
    const [t,d]=door.local(x,z)
    return Math.abs(t)<2.4&&d<0&&x>=13
  })
}
// Flights ascend west from the recessed forecourt, parallel to East 12.
const width=4.5,clearance=1.5
export const stairs={z:north.edge-clearance-width/2,width,top:north.corner,steps:18,tread:.34,rest:1.76,base:0}
stairs.run=stairs.tread*stairs.steps
stairs.foot=stairs.top+2*stairs.run+stairs.rest
const s=stairs
const landing=(north.back+s.top)/2,passage=(north.edge+north.glass)/2
export const atSecondDining=(x,z)=>x>diningX-62&&x<diningX+51&&z>diningZ-40&&z<diningZ+49
function inDiningRoom(x,z){
  x-=diningX;z-=diningZ
  return x>=-33&&z>=(x>north.corner?north.edge:-30)&&(z<=wingEnd||x>=southEnd)&&radius(x,z)<=26
}
export function diningFloor(x,z){
  if(inDiningRoom(x,z))return plinth
  x-=diningX;z-=diningZ
  for(const door of diningDoors){
    const [t,d]=door.local(x,z)
    if(d<-.8||d>7)continue
    if(door.number===1&&t>=-6.2&&t<=-3.9)return plinth*Math.min(1,(7-d)/5.6)
    if(door.number===1?t>=-3.9&&t<=4.35:Math.abs(t)<=4.6)
      return plinth*Math.max(0,Math.min(1,(5.9-d)/1.6))
  }
  return 0
}

export function stairRise(x){
  const t=s.foot-x
  return s.base+(balcony-s.base)/2*(Math.min(1,Math.max(0,t/s.run))+Math.min(1,Math.max(0,(t-s.run-s.rest)/s.run)))
}
export function atStairFoot(x,z){
  return Math.abs(z-diningZ-s.z)<s.width/2&&x>=diningX+s.foot&&x<diningX+s.foot+11
}
function insideUpper(x,z,margin=0){
  return x>=-33+margin&&z>=north.glass+margin&&(x>=southEnd+margin||z<=wingEnd-margin)&&radius(x,z)<=26-margin
}
export function inUpperDining(x,z,h){
  return h===balcony&&insideUpper(x-diningX,z-diningZ)
}
export function diningLocation({x,z,ground}){
  if(!upstairsAt(x,z,ground))return
  if(onDiningStair(x-diningX,z-diningZ,ground))return '二饭 · 室内楼梯'
  if(inUpperDining(x,z,ground))return '二饭 · 二楼餐厅'
  return ground>=balcony?'二饭 · 二楼外廊':'二饭 · 外楼梯'
}
export function upstairsAt(x,z,h){
  if(!atSecondDining(x,z)||!(h>0))return false
  x-=diningX;z-=diningZ
  if(x<=north.outer&&Math.abs(h-balcony)<.22)return true
  if(h>plinth&&onDiningStair(x,z,h))return true
  return x>s.top&&x<s.foot&&Math.abs(z-s.z)<s.width/2&&Math.abs(h-stairRise(x))<.22
}

export function galleryHeight(x,z,h,r=.235){
  if(!atSecondDining(x,z))return
  x-=diningX;z-=diningZ
  const stair=diningStairHeight(x,z,h,r)
  if(stair!==undefined)return stair
  const side=Math.abs(z-s.z),margin=r+.19
  if(x>s.top&&x<s.foot&&side<s.width/2+r){
    // Walk under the high end from the north, never snap up to the flight.
    if(h<=plinth&&x<s.top+3.5-r)return
    if(side>s.width/2-margin)return null
    const y=stairRise(x)
    return Math.abs(h-y)<.22?y:null
  }
  if(h<=plinth||x>=s.foot&&h<balcony-.22)return
  if(Math.abs(h-balcony)>.22)return null
  for(const door of upperDoors){
    const dx=x-door.x,dz=z-door.z,east=door.angle===Math.PI/2
    if(Math.abs(east?dx:dz)<.42+r&&Math.abs(east?dz:dx)<1.5-r)return balcony
  }
  if(insideUpper(x,z)){
    if(!insideUpper(x,z,r+.24))return null
    for(const [a,b,c,d] of upperWalls)if(x>a-r&&x<b+r&&z>c-r&&z<d+r)return null
    return balcony
  }
  if(z<north.glass+margin){
    if(x<33+margin&&z>north.glass-margin-.05)return null
    if(x<north.back+margin||x>north.outer-margin)return null
    if(Math.abs(x-north.corner-.61)<.34+r&&Math.abs(z-north.edge-.18)<.34+r)return null
    if(z>=north.edge+margin)return balcony
    // Turn left at the head of the stairs, then back east along the
    // glazing. Keep the inside corner clear of the stair parapet.
    if(z<s.z-s.width/2+margin||x>s.top)return null
    if(x>s.top-margin&&z>s.z+s.width/2-margin)return null
    return balcony
  }
  if(x<=southEnd+margin||radius(x,z)<26+margin+.18)return null
  return radius(x,z)<=28.95-margin?balcony:null
}

export const diningViews={
  'erfan-south':diningDoors[0].spot,
  'erfan-east':diningDoors[1].spot,
  'erfan-third':diningDoors[2].spot,
  'erfan-stairs':{label:'二饭 · 外楼梯',x:diningX+s.foot+10,z:diningZ+s.z,yaw:Math.PI/2,pitch:.18,ground:0},
  'erfan-gallery':{label:'二饭 · 二楼外廊',x:892.5,z:279,yaw:Math.PI,pitch:-.08,ground:balcony},
  'erfan-upstairs':{label:'二饭 · 二楼餐厅',diningUpper:true,x:diningX-3.72,z:diningZ+11.3,yaw:0,pitch:-.04,ground:balcony},
  'erfan-inner-stairs':{label:'二饭 · 室内楼梯',diningUpper:true,x:diningX-19.8,z:diningZ-1,yaw:Math.PI/2,pitch:.19,ground:plinth},
  'erfan-hall':{label:'二饭 · 用餐区',x:878,z:300,yaw:.82,pitch:.043,ground:plinth}
}
// Head for the north door from any seating aisle. The stair well and
// recessed west wing are voids even where the lower floor is walkable.
const [[west,lo],,[lip,hi]]=stairHole
const [entry]=upperDoors
const toGallery=galleryRoutes(32.8,30.8,[...upperWalls,[west,lip,lo,hi],
  [-33,southEnd+.24,wingEnd-.24,31],[-33,33,-31,north.glass+.24]],
  {north:[entry.x,entry.z+1]},.4)
export function diningExit({x,z,ground}){
  if(!upstairsAt(x,z,ground))return
  x-=diningX;z-=diningZ
  const path=[]
  const go=(u,v,h=balcony)=>path.push([diningX+u,diningZ+v,h])
  if(onDiningStair(x,z,ground)){
    for(const step of descendDiningStair(x,z,ground))go(...step)
    // Cross the first-floor aisle to door 2, staying east of the lower flight.
    const door=diningDoors[1],d=(13-door.point(0,0)[0])/Math.sin(door.angle)
    go(lip+1.5,1.1,plinth);go(13,1.1,plinth);go(...door.point(0,d),plinth)
    for(const offset of [4.3,5.9,8.2])go(...door.point(0,offset),offset<5?plinth:0)
    return path
  }
  if(insideUpper(x,z)){
    // Move off a threshold before plotting a diagonal route past its jambs.
    for(const door of upperDoors){
      const dx=Math.sin(door.angle),dz=Math.cos(door.angle)
      if(Math.abs((x-door.x)*dx+(z-door.z)*dz)<.61&&Math.abs((x-door.x)*dz-(z-door.z)*dx)<1.5){
        x=door.x-dx;z=door.z-dz;go(x,z)
        break
      }
    }
    const route=toGallery([x,z],'north')
    if(!route)return
    for(const point of route)go(...point)
    x=entry.x;z=passage;go(x,z)
  }
  const onFlight=x>s.top&&z<north.edge
  if(!onFlight){
    if(z>5){
      if(x<7)go(7,32.5)
      for(let a=Math.atan2(Math.max(0,x-7),z-5);a<Math.PI/2;a+=.16)go(...curve(27.5,a))
      go(34.5,5)
    }
    if(z>=north.glass){
      if(z<=5)go(34.5,z)
      go(34.5,passage)
    }
    if(z>=north.edge){
      if(z<north.glass&&z!==passage)go(x,passage)
      go(landing,passage)
    }
    go(landing,s.z)
  }
  for(const u of [s.top,s.top+s.run,s.foot-s.run,s.foot])
    if(!onFlight||x<=u)go(u,s.z,stairRise(u))
  go(s.foot+1,s.z,0)
  return path
}
