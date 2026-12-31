import * as T from 'three'
import {boundary,onRingRoad,project} from './campusPlan.js'
import {openFence,nantingGate} from './westRoads.js'
import {campusGates,westEastGate,westWestGate,northwestGate,southGate} from './campusGates.js'
import {westGatePosts} from './westDirectory.js'
import {eastWestGate,northGate,northeastGate,northeastBooth} from './eastGatePlan.js'
import {parkRim} from './parkPlan.js'
import {deckAt,ringPoint} from './ringDeck.js'
import {boxKit,paint} from './materials.js'
import {onForecourt,plazaFloor} from './southPlazaPlan.js'
import {bands} from './southPlazaGrid.js'

// The playable boundary includes 广美路 and the canal. Start the outer
// run on the dorm bank at 西区西门 and stop at the road below the bend.
const rim=boundary.flatMap(p=>{
  const [x,z]=p
  if(x===12&&z===198)return [westWestGate.posts[1],westWestGate.world(9,0),[35.5,241],[38.6,206],[46.7,167]]
  if(x===42&&z===122)return [[62.8,130],[77.5,106]]
  if(x===21&&z===352)return [[134,474]]
  return [p]
})
function roadOpening(x,z){
  return onRingRoad(x,z,-.9)||x>1310&&Math.abs(z-(deckAt(x)?.z??-100))<23
}

// Keep contiguous runs for collision checks. Draw the bays in one batch
// independently of street markings, which disappear in the aerial view.
export const fenceRuns=[]
let southeastJoin,eastNorthCorner,eastSouthCorner,westNorthCorner
for(let i=1;i<rim.length;i++){
  const a=rim[i-1],b=rim[i]
  if(openFence(a,b)||a===westGatePosts[0]||campusGates.some(g=>a===g.posts[0]))continue
  const atWestNorthGate=b===westGatePosts[0]||a===westGatePosts[1]
  // The booth itself closes the perimeter. Leave its street windows clear.
  const startPoint=a===northeastGate.posts[1]?northeastGate.world(northeastBooth.x+northeastBooth.w/2,0):a
  const dx=b[0]-startPoint[0],dz=b[1]-startPoint[1],length=Math.hypot(dx,dz)
  const intervals=Math.ceil(length*2)
  const at=t=>[startPoint[0]+dx*t,startPoint[1]+dz*t]
  let start=0
  for(let k=0;k<=intervals;k++){
    if(k<intervals&&(atWestNorthGate||!roadOpening(...at((k+.5)/intervals))))continue
    if((k-start)*length/intervals>1){
      const [x,z]=at(start/intervals),[u,v]=at(k/intervals)
      if(u===1361&&v===320)southeastJoin=[x,z]
      if(b===northGate.posts[0])eastNorthCorner??=[x,z]
      if(a===northeastGate.posts[1])eastSouthCorner=[u,v]
      if(b===parkRim[0])westNorthCorner=[u,v]
      // End the portable run at the far edge of the ninth paving strip.
      if(b[0]===1375&&b[1]===1163){
        const [p,q]=at((bands.at(-1)-a[0])/dx)
        fenceRuns.push({x,z,u:p,v:q,length:Math.hypot(p-x,q-z)},
          {x:p,z:q,u,v,length:Math.hypot(u-p,v-q),portable:true})
      }else fenceRuns.push({x,z,u,v,length:Math.hypot(u-x,v-z),portable:b===southGate.posts[0]})
    }
    start=k+1
  }
}

// Close the residential side of 广工二路 and 中环西路. Join the actual
// clipped ends of the perimeter, leaving the west gate returns intact.
function joinFence(points,runs=fenceRuns){
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i]
    runs.push({x,z,u,v,length:Math.hypot(u-x,v-z)})
  }
}
const verge=x=>ringPoint(x,-22)
joinFence([eastNorthCorner,[822,35],[812,66],[805.5,84],[794,128],[788,154],eastWestGate.world(19,0)])
joinFence([eastWestGate.world(-19,0),[780,346],verge(780),verge(798),verge(840),verge(883),verge(988)])
joinFence([verge(1012),verge(1050),verge(1093),verge(1130),verge(1176),verge(1220),
  verge(1263),verge(1280),verge(1303),verge(1320),verge(1336),eastSouthCorner])

// 西区 follows 国医东路 to the east gate, then the north verge of
// 中环西路. The recessed turn below D栋 keeps the wall on the dry bank.
const nameWallEnd=gate=>gate.world(-gate.half-4.15,0)
joinFence([westNorthCorner,[497,88],[500,99],[485,157],[481.5,176],[470,223],nameWallEnd(westEastGate)])
joinFence([westEastGate.posts[1],westEastGate.world(9,0),[465,337],[463,344],[458,347],
  [436,350],[390,363],[343,382],[300,404],[254,430],[244,434],[240,432],
  [244,415],[239,402],[230,398],[221,398],[212,406],[206.7,407.61]])
// The two West Lake gangways pass through the existing fence at x=205 and x=57.
joinFence([[203.3,408.64],[179,416],[165,426],[151,429],
  [134,425],[108,405],[87,374],[76,342],[58.7,327.74]])
joinFence([[55.3,324.94],[53.8,323.7],[47.8,317.35],[40.7,284],
  [36.5,265],nameWallEnd(westWestGate)])

export const innerRoadFences=[]
const roadside=points=>joinFence(points,innerRoadFences)
// Keep the park side open along 国医东路、广工二路 and 中环西路.
// Only the campus side of each street has a fence.

// South bank, from the cricket ground to the northwest gate. The two
// ends of the opening meet the name wall and the opposite gate post.
roadside([[183,513],[258,472]])
roadside([[280,460],[318,439],[359,418],[403,401],[444,389],nameWallEnd(northwestGate)])
const south=(x,offset=18)=>ringPoint(x,offset).slice(0,2)
roadside([northwestGate.posts[1],south(510),south(560),south(620)])
// Both zebra crossings land on the public pavement outside the campus fence.
roadside([south(632),south(685,15),south(723,15),south(753),south(793),
  south(840),south(883),south(945),south(988)])
// The tech frontage road hugs the viaduct after the east underpass.
roadside([south(1012),south(1050),south(1080,14),...Array.from({length:26},(_,i)=>south(1090+i*10,14)),southeastJoin])

fenceRuns.push(...innerRoadFences)

export function fenceObstacle(x,z,r){
  const margin=r+.27
  return fenceRuns.some(s=>x>=Math.min(s.x,s.u)-margin&&x<=Math.max(s.x,s.u)+margin&&
    z>=Math.min(s.z,s.v)-margin&&z<=Math.max(s.z,s.v)+margin&&project(x,z,s).d<margin)
}

function plazaBarriers(parent){
  const group=new T.Group()
  group.name='南门广场 · 移动护栏'
  parent.add(group)
  const badge=new T.MeshLambertMaterial({map:paint(512,224,c=>{
    c.fillStyle='#dee2e3';c.fillRect(0,0,512,224)
    c.fillStyle='#1274c4';c.font='bold 107px sans-serif'
    c.textAlign='center';c.textBaseline='middle';c.fillText('广工安保',256,116)
  })})
  const stripe=new T.MeshLambertMaterial({map:paint(512,224,c=>{
    c.fillStyle='#ffbd25';c.fillRect(0,0,512,224)
    c.fillStyle='#272b30';c.transform(1,0,.5,1,0,0)
    for(let i=-180;i<512;i+=180)c.fillRect(i,0,86,224)
  })})
  for(const {x,z,u,v,length,portable} of fenceRuns){
    if(!portable)continue
    const row=new T.Group()
    row.position.set(u,0,v)
    row.rotation.y=Math.atan2(v-z,x-u)
    group.add(row)
    const {line,box,done}=boxKit(row)
    const steel='#a9b3b9',start=u===southGate.posts[0][0]?.72:0
    const n=Math.round((length-start)/2.4),step=(length-start)/n
    for(let i=0;i<n;i++){
      const m=start+(i+.5)*step,a=m-step/2+.04,b=m+step/2-.04
      const y=onForecourt(u+(x-u)*m/length,v+(z-v)*m/length)?plazaFloor:0
      const bottom=y+.23,top=y+1.09
      line(steel,[a+.07,top,0],[b-.07,top,0],.023)
      line(steel,[a,bottom,0],[b,bottom,0],.022)
      for(let j=1;j<15;j++){
        const t=a+(b-a)*j/15
        line(steel,[t,bottom,0],[t,top,0],.011)
      }
      for(const s of [-1,1]){
        const t=s<0?a:b
        line(steel,[t,bottom,0],[t,top-.07,0],.023)
        line(steel,[t,top-.07,0],[t-s*.07,top,0],.023)
        const leg=t-s*.23
        line(steel,[leg,y+.04,0],[leg,bottom,0],.024)
        line(steel,[leg,y+.04,-.29],[leg,y+.04,.29],.025)
        for(const d of [-.27,.27])box('#43484b',leg,y+.027,d,.066,.054,.08)
        box(badge,m,y+.7,s*.024,.51,.225,.018)
      }
      if(i%3===0)box(stripe,b-.23,y+.126,0,.54,.252,.34)
    }
    done()
  }
}

export function buildCampusFence(scene){
  const group=new T.Group()
  group.name='校园外围 · 通透式围栏'
  scene.add(group)
  plazaBarriers(group)
  const {box,done}=boxKit(group)
  const steel='#214e44',stone='#c6c1ae',cap='#ede4cf',foot='#737e78'
  const piers=new Set(),panels=[]
  function pier(x,z){
    const key=x.toFixed(2)+','+z.toFixed(2)
    if(piers.has(key))return
    piers.add(key)
    box(foot,x,.18,z,.61,.36,.61)
    box(stone,x,1.24,z,.48,1.8,.48)
    box(steel,x,2.15,z,.52,.07,.52)
    box(cap,x,2.24,z,.64,.12,.64)
  }
  for(const [x,z] of westGatePosts){
    box(stone,x,1.2,z,.84,2.4,.84)
    box(steel,x,2.43,z,.96,.12,.96)
  }
  // Start the first metal bay at the outside edge of each name panel.
  function trimSign(x,z,dx,dz){
    return Math.hypot(x-nantingGate.x,z-nantingGate.z)<5?[x+7.4*dx,z+7.4*dz]:[x,z]
  }
  for(const run of fenceRuns){
    if(run.portable)continue
    const sx=(run.u-run.x)/run.length,sz=(run.v-run.z)/run.length
    const [x,z]=trimSign(run.x,run.z,sx,sz),[u,v]=trimSign(run.u,run.v,-sx,-sz)
    const length=Math.hypot(u-x,v-z)
    const n=Math.ceil(length/5.6),yaw=Math.atan2(z-v,u-x)
    const dx=(u-x)/n,dz=(v-z)/n,w=length/n
    for(let i=0;i<=n;i++){
      const a=x+i*dx,b=z+i*dz
      pier(a,b)
      if(i===n)break
      const mx=a+dx/2,mz=b+dz/2
      box(foot,mx,.1,mz,w,.2,.45,yaw)
      box(stone,mx,.36,mz,w,.32,.35,yaw)
      box(cap,mx,.56,mz,w,.09,.44,yaw)
      for(const h of [.74,1.81,2])box(steel,mx,h,mz,w,.067,.085,yaw)
      box(steel,mx,1.34,mz,.095,1.49,.1,yaw)
      panels.push([mx,mz,yaw,w])
    }
  }
  done()
  // Cutout pickets keep the gaps transparent without tens of thousands of boxes.
  const map=paint(1024,32,c=>{
    for(let i=0;i<32;i++){
      c.fillStyle=steel;c.fillRect(32*i+12,0,8,32)
      c.fillStyle='#457365';c.fillRect(32*i+12,0,2,32)
    }
  })
  const mat=new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.36})
  const bars=new T.InstancedMesh(new T.PlaneGeometry(),mat,panels.length)
  const frame=new T.Object3D()
  panels.forEach(([x,z,yaw,w],i)=>{
    frame.position.set(x,1.385,z)
    frame.rotation.y=yaw
    frame.scale.set(w,1.39,1)
    frame.updateMatrix()
    bars.setMatrixAt(i,frame.matrix)
  })
  group.add(bars)
}
