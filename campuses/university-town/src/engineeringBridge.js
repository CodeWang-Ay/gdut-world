import {halls,hallAxis,landingWest,bridgeY,galleryY,galleryStairs,eastSide,atPier,underLanding,aisleApproach,galleryHeight,galleryExit,buildGalleries,westPortals,thirdPortal} from './hallGalleries.js'
import {thirdLobbyTurn} from './thirdLobby.js'
import {thirdFlights} from './thirdFlights.js'
export {halls,bridgeY,galleryY,galleryStairs,galleryOutline} from './hallGalleries.js'
import * as T from 'three'
import {hallWest,academicGaps} from './academicPlan.js'
import {galleryAxis,galleryEast} from './teachingShift.js'
import {plazaStone,stripeCourt} from './southPaving.js'
import {courtEast} from './southPlazaPlan.js'
import {techDoorZ,teachingEdge,teachingCourts,westFlight,eastFlight,teachingExit,buildTeachingArcade} from './teachingArcade.js'
import {lectureWall,lectureHall,lectureDoor} from './lectureHall.js'
import {twinBuildings,twinEntryHalf} from './twinPlan.js'
import {inside} from './campusPlan.js'
import {inComputerHall,computerHeight,computerLocation,computerExit} from './computerWalk.js'

// Full-width junction with the curved parking terrace beside 工二.
export const courtJoin={x:1289,north:930,south:952.5}
// The transverse walks meet both third floors at grade. The two long
// galleries alongside the southern court take up the change in elevation.
const [[west,upper],,[east,lower]]=teachingCourts[1]
export function deckHeight(z){
  if(z<=upper)return 8
  if(z>=lower)return bridgeY
  return 8+(bridgeY-8)*(z-upper)/(lower-upper)
}
const north=westFlight.z
const first=halls.at(-1),second=halls.at(-2),fourth=halls[0]
const walkEast=eastSide[0][0]
// The extra bay at 工三 and the court between 工二 and 工一 belong
// to the lower deck. The upper gallery remains on its original grid.
const gap=academicGaps.at(-1)
const lowerEast=eastSide.map(([x,z])=>{
  if(z===thirdPortal.z-4.5)return [x,thirdPortal.north]
  if(x===thirdFlights.west&&Math.abs(z-thirdPortal.z)<2)return [thirdFlights.start,z]
  return [x,z]
})
lowerEast.splice(lowerEast.findIndex(([,z])=>z>gap.south),0,
  [walkEast,gap.north],[courtEast,gap.north],[courtEast,gap.south],[walkEast,gap.south])
// The same gallery runs due south from 科技楼 along both classroom
// entrances, over 知行大道 and into the west lobby of 工四.
export const plazaLink={x:galleryAxis,west:hallWest,east:galleryEast,z:north,end:fourth.north}
const stairWest=plazaLink.west-eastFlight.w
export const bridgeStairs=[eastFlight,westFlight]
for(const s of bridgeStairs){
  s.run=s.count*s.tread
  s.length=s.run*s.flights+s.rest*(s.flights-1)
  s.foot=s.z+s.dir*s.length
  s.rise=(bridgeY-s.base)/s.flights
}

// The same continuous outline cuts the paving, positions the guardrails
// and defines the collision boundary. Each hall opens into its west lobby.
// The deck widens inside 工四 without making a cross span over 求是路.
export const bridgeOutline=[[plazaLink.west,north],[stairWest,north],...teachingEdge,
  [galleryEast,fourth.north],[walkEast,fourth.north],...lowerEast,
  [walkEast,first.south],[hallWest,first.south],[hallWest,courtJoin.south],
  [courtJoin.x,courtJoin.south],[courtJoin.x,courtJoin.north],
  // The court already fills the west side of 工一 and the south end
  // of 工二. Start the exposed edge where the plaza ends.
  [landingWest,courtJoin.north],[landingWest,second.north],[hallWest,second.north],
  ...halls.slice(0,-2).toReversed().flatMap(({north,south})=>[
    [hallWest,south],[landingWest,south],[landingWest,north],[hallWest,north]
  ])]
const edges=[bridgeOutline,...teachingCourts].flatMap(loop=>
  loop.map(([x,z],i)=>[x,z,...loop[(i+1)%loop.length]]))
  // Both the west lobby and the 工二 return run flush into the plaza.
  .filter(([x,z,u,v])=>!((z===first.south||z===courtJoin.south)&&v===z||x===hallWest&&u===x&&v===courtJoin.south))
  .filter(([x,z,u,v])=>!(x===courtJoin.x&&u===x&&z===courtJoin.south&&v===courtJoin.north))
  .filter(([x,z,u,v])=>!bridgeStairs.some(s=>z===s.z&&v===s.z&&(x+u)/2===s.x))
  .flatMap(([x,z,u,v])=>{
    const door=twinBuildings.find(t=>x===t.a&&u===t.a&&z<t.entry&&v>t.entry)
    return door?[[x,z,x,door.entry-twinEntryHalf],[x,door.entry+twinEntryHalf,u,v]]:[[x,z,u,v]]
  })

function onSlab(x,z){
  if(!inside(x,z,bridgeOutline)||teachingCourts.some(loop=>inside(x,z,loop)))return false
  if(z<=608&&x<1233.9)return false
  return true
}
const nearEdge=(x,z,r)=>edges.some(([a,b,u,v])=>x>=Math.min(a,u)-r&&x<=Math.max(a,u)+r&&
  z>=Math.min(b,v)-r&&z<=Math.max(b,v)+r)
const along=(s,z)=>(z-s.z)*s.dir
const stairAt=(x,z)=>bridgeStairs.find(s=>Math.abs(x-s.x)<=s.w/2&&along(s,z)>=0&&along(s,z)<=s.length+.001)
// Take the east flight from its landing and the adjoining 工四 gallery.
const teachingSide=(x,z)=>z<lower||z<north&&x<stairWest||stairAt(x,z)===westFlight
function surface(s,z){
  const d=along(s,z),span=s.run+s.rest
  const i=Math.min(s.flights-1,Math.floor(d/span))
  return Math.max(s.base,bridgeY-(i+Math.min(1,(d-i*span)/s.run))*s.rise)
}
export function onEngineeringBridge(x,z,h){
  if(inComputerHall(x,z,h))return true
  if(!h||x<1231||x>first.end+4||z<techDoorZ||z>first.south)return false
  const gallery=galleryHeight(x,z,h,0)
  if(gallery!==undefined)return gallery!==null&&Math.abs(gallery-h)<.01
  if(Math.abs(h-deckHeight(z))<.01&&onSlab(x,z))return true
  const s=stairAt(x,z)
  return !!s&&Math.abs(h-surface(s,z))<.01
}

// Cars, pedestrians below the slab and people on the upper deck may have
// identical plan coordinates. Enter a flight only via its own landing.
export function engineeringHeight(x,z,h=0,r=.235,lift){
  if(inComputerHall(x,z,h))return computerHeight(x,z,h,r,lift)
  if(x<1230||x>first.end+4||z<techDoorZ-1||z>=first.south||z>westFlight.foot+1&&x<1281)return
  const gallery=galleryHeight(x,z,h,r)
  if(gallery!==undefined)return gallery
  // Walk up to the first riser without hitting the ground-level stair
  // foundation a body radius before the tread.
  if(!h&&bridgeStairs.some(a=>!a.base&&Math.abs(x-a.x)<a.w/2-r-.18&&
    along(a,z)>=a.length&&along(a,z)<=a.length+r))return 0
  const s=stairAt(x,z)
  if(s&&h>=s.base-.01){
    if(Math.abs(x-s.x)>s.w/2-.18-r)return null
    const y=surface(s,z)
    return Math.abs(y-h)<.22?y:null
  }
  // The adjoining level plaza owns the west side and the southern seam.
  if(x<hallWest&&z>=courtJoin.south)return
  if(x<courtJoin.x&&z>=courtJoin.north&&z<=courtJoin.south)return
  if(h>bridgeY-.22){
    // Match the clearance on both sides of the teaching hall jambs.
    const entrance=twinBuildings.some(b=>Math.abs(x-b.a)<1&&Math.abs(z-b.entry)<twinEntryHalf)
    if(!onSlab(x,z)||atPier(x,z,r)||nearEdge(x,z,r+(entrance ? .125 : .2)))return null
    const y=deckHeight(z)
    return Math.abs(y-h)<.22?y:null
  }
  if(h>0&&h<bridgeY){
    for(const a of bridgeStairs){
      if(Math.abs(x-a.x)>a.w/2+.6||along(a,z)<-.5||along(a,z)>a.length+.5)continue
      if(along(a,z)>a.length&&Math.abs(h-a.base)<.22)return a.base
      return null
    }
  }
}

export const engineeringStart={area:'campus',x:hallAxis,z:academicGaps.at(-1).mid,ground:bridgeY,yaw:0,pitch:-.06,label:'工一至工四 · 双层天桥'}
export const hallStops=halls.map(({z,short,west})=>({
  ...engineeringStart,x:hallAxis,z,yaw:-Math.PI/2,pitch:.035,label:short,west
}))

export function bridgeLocation(x,z,h){
  if(inComputerHall(x,z,h))return computerLocation(x,z,h)
  if(!onEngineeringBridge(x,z,h))return
  if(h>bridgeY+.01&&z>=fourth.north){
    const stair=galleryStairs.findIndex(s=>z>=s.z&&z<=s.foot&&Math.abs(x-s.x)<=s.w/2)
    if(stair>=0)return halls[stair].short+' · 西厅楼梯'
    const hall=halls.find(a=>Math.abs(z-a.z)<=4.5)
    return hall?hall.title+' · 三楼西厅':'工学馆 · 三楼西侧连廊'
  }
  if(Math.abs(x-lectureHall.x)<lectureHall.half&&z>=lectureHall.south-lectureHall.recess&&z<608)return lectureDoor.label
  if(teachingSide(x,z))return h<bridgeY-.01?'大教室 · 广场西梯':'大教室 · 教学区连廊'
  if(h<bridgeY-.01)return '大教室 · 广场东梯'
  const hall=lowerHall(z)
  if(!hall)return '工学馆 · 二楼天桥'
  return hall.title+(x>=landingWest?' · 二楼西厅':' · 二楼天桥')
}

const lowerHall=z=>halls.find(h=>z>=(h===thirdPortal.hall?thirdPortal.north:h.z-4.5)&&z<=h.z+4.5)

// Leave via a real stair before handing the route back to the road graph.
// Turn under the 工四 half-landing, then follow the kerb to the plaza.
export function bridgeExit({x,z,ground}){
  if(!onEngineeringBridge(x,z,ground))return
  if(inComputerHall(x,z,ground)){
    const path=computerExit({x,z,ground})
    const [u,v]=path.at(-1)
    return path.concat(bridgeExit({x:u,z:v,ground:bridgeY}))
  }
  const descent=galleryExit(x,z,ground)
  if(descent){
    const [u,v]=descent.at(-1)
    return descent.concat(bridgeExit({x:u,z:v,ground:bridgeY}))
  }
  const teaching=teachingSide(x,z)
  const steps=teaching?westFlight:eastFlight
  const path=[],landing=(lower+north)/2
  const go=(a,b)=>{
    const [u,v]=path.at(-1)??[x,z]
    if(u===a&&v===b)return
    for(const bend of v<b?[upper,lower]:[lower,upper]){
      if((bend-v)*(bend-b)<0)path.push([u+(a-u)*(bend-v)/(b-v),bend,deckHeight(bend)])
    }
    path.push([a,b,deckHeight(b)])
  }
  const onFlight=stairAt(x,z)===steps,from=onFlight?z:steps.z
  if(!onFlight&&teaching){
    for(const [u,v] of teachingExit(x,z))go(u,v)
  }else if(!onFlight){
    const entry=galleryStairs[0]
    if(z>=entry.bend){
      // Enter the longitudinal aisle through the centre of the west hall.
      const hall=lowerHall(z)
      if(x>walkEast&&hall){
        // Pass the furniture at 工三 or the open leaves of the other halls.
        const portal=westPortals.find(p=>p.hall===hall)
        let turn
        if(hall===thirdPortal.hall)turn=thirdLobbyTurn(thirdPortal,x,z)
        if(portal&&x<walkEast+portal.half+.65&&Math.abs(z-hall.z)>portal.half)turn=walkEast+portal.half+.65
        if(turn)go(turn,z)
        go(turn??x,hall.z)
      }
      const [u,v]=path.at(-1)??[x,z]
      path.push(...aisleApproach(u,v,bridgeY))
      go(hallAxis,entry.turnZ)
      go(plazaLink.x,entry.turnZ)
    }else if(z>=fourth.north){
      for(const [u,v] of underLanding(entry,x,z,plazaLink.x))go(u,v)
    }else if(z>=north)go(plazaLink.x,z)
    go(z>=north?plazaLink.x:x,landing)
    go(steps.x,landing)
    go(steps.x,steps.z)
  }
  // Each half landing stays level even if the guide starts mid-flight.
  for(let i=0;i<steps.flights;i++){
    const end=steps.z+steps.dir*(i*(steps.run+steps.rest)+steps.run)
    const h=Math.max(0,bridgeY-(i+1)*steps.rise)
    if(along(steps,from)<along(steps,end))path.push([steps.x,end,h])
    const rest=end+steps.dir*steps.rest
    if(i+1<steps.flights&&along(steps,from)<along(steps,rest))path.push([steps.x,rest,h])
  }
  // Keep the east turn in the cross aisle just south of the z=688 piers.
  const leave=teaching?steps.foot+2:689.2
  path.push([steps.x,leave,0],[teaching?1248:plazaLink.x,leave,0])
  return path
}

export function buildEngineeringBridge(k){
  const {group,out,box,line,solid}=k
  const cream=0xeee6d4,stone=0xc2b5a0,steel=0x627c7c,silver=0xd3dcda
  // Triangulate the level decks and each sloping strip separately so that
  // no long triangle can cut across a change of grade or a light well.
  const points=loop=>loop.map(([x,z])=>new T.Vector2(x,-z))
  const top=new T.Shape(points(bridgeOutline.filter(([,z])=>z<=upper)))
  for(const loop of teachingCourts)if(loop!==teachingCourts[1])top.holes.push(new T.Path(points(loop)))
  const bottom=new T.Shape(points(bridgeOutline.filter(([,z])=>z>=lower)))
  const strip=(a,b)=>new T.Shape(points([[a,upper],[b,upper],[b,lower],[a,lower]]))
  const shapes=[top,strip(1255.2,west),strip(east,galleryEast),bottom]
  const grade=mesh=>{
    const p=mesh.geometry.attributes.position
    for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+deckHeight(p.getZ(i))-bridgeY)
    mesh.geometry.computeVertexNormals()
  }
  const slab=new T.Mesh(new T.ExtrudeGeometry(shapes,{depth:.55,bevelEnabled:false}).rotateX(-Math.PI/2),
    new T.MeshLambertMaterial({color:stone}))
  slab.position.y=bridgeY-.57
  slab.name='工学馆天桥 · 连续桥板'
  slab.castShadow=slab.receiveShadow=true
  group.add(slab)
  grade(slab)
  grade(stripeCourt(k.paveShapes(shapes,bridgeY,plazaStone),{north:courtJoin.north,east:courtEast,outside:'#ded5c4'}))
  buildTeachingArcade(k,deckHeight)

  function guard(x,z,u,v,y,h=y){
    const length=Math.hypot(u-x,v-z),n=Math.ceil(length/2.12)
    const color=Math.min(z,v)>=fourth.north?0xf2f1ec:steel
    for(const t of [.42,.69,.96,1.15])
      line(t>1?silver:color,[x,y+t,z],[u,h+t,v],t>1?.057:.04)
    for(let j=0;j<=n;j++){
      const a=j/n
      box(color,x+(u-x)*a,y+(h-y)*a+.56,z+(v-z)*a,.089,1.15,.089)
    }
  }
  buildGalleries(k,guard)
  // Continuous light stone edge beams below blue-grey metal handrails.
  for(const [x,start,u,end] of edges){
    // Keep the guard on the exposed walkway between halls. Either end
    // can meet a glazed entrance, including the south edge of 工四.
    let z=start,v=end
    if(x===walkEast&&u===x){
      for(const hall of halls){
        if(z>=hall.north&&z<hall.south)z=hall.south
        if(v>hall.north&&v<=hall.south)v=hall.north
      }
      if(v<=z)continue
    }
    if(Math.max(x,u)>walkEast&&z>=fourth.north&&x!==courtEast&&u!==courtEast)continue // recessed lobby glazing
    if(lectureWall(x,z,u,v)||z===techDoorZ&&v===techDoorZ)continue // the entrance wall closes this edge
    const y=deckHeight(z),h=deckHeight(v)
    const dx=Math.abs(x-u),dz=Math.hypot(z-v,y-h),mid=(y+h)/2
    const tilt=y===h?0:Math.atan((y-h)/(v-z))
    out(cream,(x+u)/2,mid-.23,(z+v)/2,dx+.29,.84,dz+.29,0,tilt)
    box(0x957d68,(x+u)/2,mid-.63,(z+v)/2,dx+.31,.095,dz+.31,0,tilt)
    guard(x,z,u,v,y,h)
  }
  for(const s of bridgeStairs){
    const {x,z,w,base,dir,flights,count,rise,run,rest,tread}=s
    // Both ground flights land directly on the plaza's patterned paving.
    if(!base)solid(x,(s.foot+z)/2,w,s.length)
    for(let f=0;f<flights;f++){
      const a=z+dir*f*(run+rest),b=a+dir*run,y=bridgeY-f*rise
      for(let j=0;j<count;j++){
        const v=a+dir*(j+.5)*tread,h=y-rise*(j+1)/count
        out(0xb4b0a6,x,(base+h)/2-.055,v,w,h-base+.11,tread+.001)
        box(0xe1dbcc,x,h+.008,v,w,.028,tread)
        box(0x696963,x,h+.025,v+dir*(tread/2-.046),w-.2,.01,.044)
      }
      if(f<flights-1)out(cream,x,(base+y-rise)/2,b+dir*rest/2,w,y-rise-base,rest)
      for(const side of [-1,1]){
        // Mount the descending handrail on the stair face of the edge beam.
        const inset=s===eastFlight&&side===1 ? .18 : 0
        const u=x+side*(w/2-inset)
        guard(u,a,u,b,y,y-rise)
        if(inset&&!f)line(silver,[u,y+1.15,a],[plazaLink.west,y+1.15,a],.057)
        if(f<flights-1)guard(u,b,u,b+dir*rest,y-rise)
      }
    }
  }
}
