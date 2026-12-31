import {arcadeGate,dormBanner} from './dormArcade.js'
import {courtEntrances,courtWallAt,passagePost,splitAt,splitLinkAt,splitHeight,splitName,splitRoute} from './splitDormPlan.js'
import {westAt,westDeckAt,westName,westRoute,westHeight,westGates} from './westDormPlan.js'
import {enclosure} from './dormEnclosure.js'
import {buildEnclosure,dormFence,eastEightBooth} from './dormFence.js'
import {northCourt,northWallAt,northAt,nearNorthLink,northHeight,northName,northRoute} from './northDormPlan.js'
import {brickCourt,brickAt,brickLink,brickName,brickHeight,brickRoute,brickPost,buildBrickDorms} from './brickDorms.js'
import {parkingPlan,buildParking} from './bikeParking.js'
import {hallKit} from './campusHallKit.js'
import {eastNodes,eastApproach} from './eastRoads.js'
import {eastBuildings,eastEightNorth,eastRowDepth,isCourtyardDorm,stairViewX} from './eastDirectory.js'
import {dormRoomAt,FLOORS,STOREY,EAST_DECK,TOP,LINK_X,floorNumber} from './eastPaths.js'
import {WEST,endStairHeight} from './westPaths.js'
import {dormX,campusDormZ} from './campusDorm.js'
import {courtyardFrame,courtyardHeight,courtyardTemplate,addCourtyard,courtyardApproach} from './courtyardDorm.js'
import {SIDE_SPAN,DEPTH,EAST} from './galleries.js'

// Both links continue from East 8’s third-floor terraces. Street
// traffic crosses beneath them. Only the individual stair towers rise to 7F.
const axis=dormX+LINK_X,west=axis-2.2,east=axis+2.2
const north=eastEightNorth,start=north+eastRowDepth
const back=west-SIDE_SPAN
export const residences=eastBuildings.filter(b=>/^东[四五六七]$/.test(b[5])).map(([x,z,w,d,,name])=>{
  const court=isCourtyardDorm(name)
  const n=z-d/2,s=z+d/2,l=x-w/2
  const sz=d/DEPTH,X=u=>dormX+u,Z=v=>n+sz*v
  const frame=court?courtyardFrame(name):null
  const bays=court?frame.bays:[parkingPlan(name,l,back,n,s-2.5)]
  const galleries=court?frame.galleries.map(Z):[s-1.25]
  const local=p=>({...p,area:'east',building:name,x:p.x-dormX,z:(p.z-n)/sz})
  return {name,z,n,s,l,r:back,court,frame,sx:1,sz,X,Z,bays,galleries,local,entry:stairViewX(name,x+w/2)}
})
// The upper balconies are set back behind both street-facing edges.
const eastRim=east+1.65
const outer=residences[0].l,inner=dormX+WEST.center-2.35
const upperWest=dormX+WEST.edge,westAxis=(upperWest+inner)/2
const last=residences.at(-1).s
export const linkDecks=[
  {left:outer,right:inner,north,south:last,side:-1},
  {left:west,right:eastRim,north,south:last,side:1}
]
const deckAt=(x,z,h)=>h===EAST_DECK&&linkDecks.find(d=>x>=d.left&&x<=d.right&&z>=d.north&&z<=d.south)
const homeAt=z=>residences.find(b=>z>=b.n&&z<=b.s)
export const linkSpot={x:axis,z:last-2,ground:EAST_DECK,yaw:0,pitch:-.08,area:'campus',label:'东四 · 三楼天桥'}
export const westRoomEdge=inner
export const westLinkSpot={...linkSpot,x:(outer+inner)/2,label:'东四 · 三楼西侧天桥'}
export function residenceAt(x,z){
  if(x<500)return westAt(x,z)
  if(x<905)return northAt(x,z)
  if(x<outer)return splitAt(x,z)
  if(x>eastRim)return brickAt(x,z)
  if(x>=residences[0].l&&x<=east&&z>=residences[0].n&&z<=last)return homeAt(z)
}
export function atResidence(x,z){
  return !!residenceAt(x,z)
}
export function onLink(x,z,h){
  if(x<500)return h>0&&(!!westAt(x,z)||!!westDeckAt(x,z,h))
  if(x<905)return h>0&&(!!northAt(x,z)||h===EAST_DECK&&nearNorthLink(x,z))
  if(x<outer)return h>0&&(!!splitAt(x,z)||h===EAST_DECK&&!!splitLinkAt(x,z))
  if(x>eastRim)return h>0&&!!(brickAt(x,z)||brickLink(x,z,h))
  return !!deckAt(x,z,h)||h>0&&x>=upperWest&&x<=east&&!!homeAt(z)
}
export function residenceName(x,z,h){
  if(x<500)return westName(x,z,h)
  if(x<905)return northName(x,z,h)
  if(x<outer)return splitName(x,z,h)
  if(x>eastRim)return brickName(x,z,h)
  const deck=deckAt(x,z,h)
  if(deck)return (z<start?'东八':homeAt(z)?.name??'东区')+(deck.side<0?' · 三楼西侧天桥':' · 三楼东侧天桥')
  if(!atResidence(x,z))return
  const b=homeAt(z)
  if(b.court){
    const v=(z-b.n)/b.sz
    if(!h&&b.bays.some(a=>x>=a.left&&x<=a.right&&v>=a.north&&v<=a.south))return b.name+' · 自行车停放区'
    const room=dormRoomAt(x-dormX,v,h)
    if(room&&room.z<8.36)return b.name+' · '+room.number+(room.z<2.13?(room.x>.85?' 淋浴间':' 阳台'):'')
    if(room&&Math.abs(room.x)<1.1)return b.name+' · '+room.number+' 门前'
    const stair=Math.abs(z-b.z)<2.8*b.sz&&Math.abs(h/STOREY-Math.round(h/STOREY))>.001
    return b.name+' · '+floorNumber(h)+' 楼'+(stair?'楼梯':'走廊')
  }
  if(!h&&x<back)return b.name+' · 自行车停放区'
  return b.name+' · '+floorNumber(h)+' 楼'+(x<west&&Math.abs(z-b.z)<2.8?'楼梯':'走廊')
}

// Leave a stair in progress via the nearest full landing in the direction
// of travel. The two halves occupy opposite sides of the central rail.
export function residenceRoute(p,toEight){
  if(p.x<500)return westRoute(p)
  if(p.x<905)return northRoute(p)
  if(p.x<outer)return splitRoute(p)
  if(p.x>eastRim)return brickRoute(p)
  if(!onLink(p.x,p.z,p.ground)&&!atResidence(p.x,p.z))return
  // Hand navigation back to East 8 once inside its original terrace.
  if(p.z<start&&p.x>=upperWest&&p.x<=east+.2)return
  const path=[],target=toEight?EAST_DECK/STOREY:0
  // The pavement outside the west balcony is separated by its railing.
  if(!p.ground&&p.x<upperWest&&homeAt(p.z)?.court)return
  const b=homeAt(p.z)??residences.reduce((a,b)=>Math.abs(p.z-a.z)<Math.abs(p.z-b.z)?a:b)
  const turn=b.court?dormX+(EAST.turn+EAST.end)/2:back+.96,n=b.Z(12.3),s=b.Z(15.1)
  let level=Math.round(p.ground/STOREY)
  if(p.ground>=STOREY&&p.x<=inner){
    if(toEight&&p.ground===EAST_DECK)return [[westAxis,campusDormZ(17.9),EAST_DECK]]
    const cross=b.galleries.at(-1)
    path.push([westAxis,cross,p.ground],[axis,cross,p.ground])
  }else if(p.ground===EAST_DECK&&p.x>east){
    if(!toEight)path.push([axis,b.z,EAST_DECK])
  }else if(b.court&&p.x<west){
    const way=courtyardApproach(b.frame,{...p,z:(p.z-b.n)/b.sz},target,axis)
    path.push(...way.map(([x,z,h])=>[x,b.Z(z),h]))
    level=Math.round(way.at(-1)[2]/STOREY)
  }else if(!p.ground&&p.x<back){
    const [bay]=b.bays,mid=(bay.north+bay.south)/2
    const slot=Math.round((p.x-bay.left)/bay.pitch)
    const gap=bay.left+slot*bay.pitch+(slot===8?-.95:.95)
    if(p.z<bay.south){
      if(p.z<bay.north+3.5)path.push([p.x,mid,0])
      if(p.z<bay.south-3.5)path.push([gap,mid,0],[gap,b.s-1.3,0])
      else path.push([p.x,b.s-1.3,0])
    }
    path.push([axis,b.s-1.3,0])
  }else if(p.x<west&&Math.abs(p.z-b.z)<2.8){
    const base=Math.floor(p.ground/STOREY+.00001)
    const up=base<target
    level=base+(up?1:0)
    if((p.z<b.z)===up||p.x<turn+.8){
      const h=(base+.5)*STOREY
      if(p.x>=turn+.8)path.push([turn,up?n:s,h])
      path.push([turn,up?s:n,h])
    }
    path.push([axis,up?s:n,level*STOREY])
  }else if(p.x<west)path.push([axis,p.z,p.ground])
  else if(!homeAt(p.z))path.push([axis,p.z,p.ground])
  while(level!==target){
    const up=level<target,half=(level+(up?.5:-.5))*STOREY
    path.push([axis,up?n:s,level*STOREY],[turn,up?n:s,half],[turn,up?s:n,half])
    level+=up?1:-1
    path.push([axis,up?s:n,level*STOREY])
  }
  if(toEight)path.push([axis,campusDormZ(17.9),EAST_DECK])
  else if(b===seven)path.push([axis,eastNodes.eastBay[1],0],[...eastNodes.eastBay,0])
  else if(b===six)path.push([axis,gardenMid,0],...eastApproach(gardenMid).map(([x,z])=>[x,z,0]))
  else path.push([axis,driveZ,0],[...eastNodes.eastLink45,0])
  return path
}

// The East 8 arcade already carries the east beam. Its
// west counterpart ends just before the pull-in at the foot of the slope.
const westBeam=outer+.72
const piers=Array.from({length:5},(_,i)=>[westBeam,north+.45+i*(eastRowDepth-.9)/4])
// Align each west gate with its approach from the street.
const fenceX=dormX+WEST.rail
const driveZ=eastNodes.east45[1],driveHalf=3.3
const [seven,six,five,four]=residences
const booth=eastEightBooth(east,eastNodes.eastBay[1])
// Check both sides of the curb in campus metres, including the pavement
// just outside the scaled courtyard footprint.
const parkingFences=residences.flatMap(b=>b.bays.filter(a=>a.fence).map(a=>({
  left:a.left,right:a.right,z:b.Z(a.fence.z),halfDepth:.11*b.sz
})))
const gardenMid=(seven.s+six.n)/2
const eastFenceX=east-.12
const eastRuns=residences.map(b=>[b===seven?b.n-.12:b.n,b.s])
// The street between East 5 and 6 is a public crossing, with no gates.
export const westCourt=enclosure(),eastCourt=enclosure()
for(const [z,s,pair,half] of [
  [eastNodes.westBay[1],seven.n,'东七 · 东八',3.75],
  [gardenMid,six.n,'东六 · 东七',3.04],
  [driveZ,four.n,'东四 · 东五',driveHalf]
]){
  const entry=westCourt.arcade(arcadeGate(fenceX,z,driveHalf-.26,-1,s-z,
    z===driveZ?{shelter:true}:{label:pair+'　西门'}))
  const gardenStart=z===gardenMid?eastApproach(z)[0][0]-4.2:undefined
  eastCourt.arcade(arcadeGate(z===eastNodes.eastBay[1]?east:eastFenceX,z,half,1,s-z,
    {openOut:true,label:pair+'　东门',gardenStart,apron:z===driveZ?4.5:7.8}))
  for(const side of [-1,1])piers.push([westBeam,z+side*entry.post])
}
const gardenEdge=westCourt.gates.find(g=>g.z===gardenMid).outer
const gardenBeds=[[seven.s+.6,gardenMid-gardenEdge],[gardenMid+gardenEdge,six.n-.6]]
for(const z of [five.n,four.s])eastCourt.across(z,west,eastFenceX)
const sharedGates=[...westGates,...brickCourt.gates,...eastCourt.gates,...westCourt.gates,...northCourt.gates,
  ...courtEntrances.map(entry=>entry.gate)]
export const nearDormGate=(x,z)=>sharedGates.some(g=>Math.abs(x-g.x)<6&&Math.abs(z-g.z)<g.outer)
// Share post positions between the model and the ground collision check.
// Parking already supplies the western corner post at each north end.
for(const [i,b] of residences.entries()){
  for(const z of [b.n+.2,b.s-.2])piers.push([eastFenceX,z])
  for(const x of [inner-.12,west+.12])piers.push([x,b.n],[x,b.s])
  piers.push([westBeam,b.s])
  if(b.court)piers.push([westBeam,b.n],[westBeam,b.z])
  if(!i)continue
  const n=residences[i-1].s,bays=Math.ceil((b.n-n)/6)
  for(let j=1;j<bays;j++){
    const z=n+(b.n-n)*j/bays
    if(Math.abs(z-eastNodes.n8[1])<=4.7||westCourt.gates.some(g=>Math.abs(z-g.z)<g.outer))continue
    for(const x of [westBeam,inner-.12,west+.12,east-.12])piers.push([x,z])
  }
}
export function bridgePost(x,z,r){
  if(booth.blocked(x,z,r))return true
  if(courtWallAt(x,z,r)||northWallAt(x,z,r))return true
  if(x>990&&x<1006&&z>268&&z<311)return passagePost(x,z,r)
  if(x>=west-r&&x<east+4+r&&eastCourt.blocked(x,z,r))return true
  if(x>eastRim+2)return brickPost(x,z,r)
  if(z<north-r||z>last+.3+r||x<outer-.5-r||x>east+.3+r)return false
  if(parkingFences.some(f=>Math.abs(z-f.z)<=f.halfDepth+r&&x>=f.left-r&&x<=f.right+r))return true
  if(Math.abs(x-eastFenceX)<.11+r&&eastRuns.some(([n,s])=>z>=n-r&&z<=s+r))return true
  if(Math.abs(z-six.s)<.11+r&&x>=west-r&&x<=eastFenceX+r)return true
  if(westCourt.blocked(x,z,r))return true
  if(Math.abs(x-outer)<.49+r&&gardenBeds.some(([n,s])=>z>n-r&&z<s+r))return true
  return piers.some(([u,v])=>Math.abs(u-x)<.22+r&&Math.abs(v-z)<.22+r)
}
// undefined delegates to the normal campus surface, null stops the step.
export function residenceHeight(x,z,h=0,r=.235,rooms){
  if(x<905){
    if(x<500)return westHeight(x,z,h,r,rooms)
    if(x>=800&&z>=135&&z<=228)return northHeight(x,z,h,r,rooms)
    return
  }
  if(x>=929&&x<=1031&&z>=249&&z<=last+1)return splitHeight(x,z,h,r,rooms)
  if(x>eastRim+2)return brickHeight(x,z,h,r,rooms)
  if(z<north-.5||z>last+.5||x<outer-.5||x>eastRim+.5)return
  // One rectangle on each side, including the two projecting balconies
  // at East 8. Leave the inner openings to the dorm and stair controllers.
  if(h===EAST_DECK){
    const margin=.22+r
    if(x<=inner-margin||x>=west+margin){
      if(x<outer+margin||x>eastRim-margin||z<north+margin||z>last-margin)return null
      return EAST_DECK
    }
    if(z>=start&&x<=inner+.4){
      const cross=residences.some(b=>b.court?Math.abs(z-b.z)<=5.34*b.sz:z>=b.s-2.5+r&&z<=b.s-margin)
      return cross?EAST_DECK:null
    }
  }
  if(z<start-.45||x>east+1.5)return
  if(!h&&bridgePost(x,z,r))return null
  // Carry walkers across the building footprint margin into the shared driveway.
  if(!h&&Math.abs(x-axis)<2.2-r&&(
    z<seven.n&&z>=seven.n-r||z<six.n&&z>=six.n-r||z>seven.s&&z<=seven.s+r||
    z>five.s&&z<=five.s+r||z<four.n&&z>=four.n-r
  ))return 0
  const b=homeAt(z)
  if(b?.court)return courtyardHeight(b.frame,x,(z-b.n)/b.sz,h,r,rooms)
  if(!h&&x>=outer&&x<back){
    const row=residences.find(b=>z>=b.n-r&&z<=b.s+r)
    if(row){
      const bayZ=row.court?(z-row.n)/row.sz:z
      return row.bays.some(bay=>bay.blocked(x,bayZ,r))?null:0
    }
  }
  if(!b){
    if(!h)return
    if(z>last||h!==EAST_DECK||Math.abs(x-axis)>1.96-r)return null
    return EAST_DECK
  }
  if(!h&&x>east&&Math.abs(z-b.z)<2.32)return 0
  if(x>east||x<b.l)return h?null:undefined
  const dz=z-b.z
  if(x<west&&x>=back&&Math.abs(dz)<2.8){
    return endStairHeight(WEST.flight+west-x,WEST.mid-dz,h,STOREY,TOP)
  }
  const y=Math.round(h/STOREY)*STOREY
  if(Math.abs(y-h)>.18||y>TOP)return null
  if(x>=west){
    if(y===0&&Math.abs(dz)<2.32)return 0
    if(x>east-.2-r||x<west+.2+r&&Math.abs(dz)>2.34&&z<b.s-2.5+r)return null
    if(z<b.n+.22+r||z>b.s-.22-r){
      if(y!==EAST_DECK||x<west+.2+r||z>last-.22-r)return null
    }
    return y
  }
  if(y>0&&y!==EAST_DECK&&x>=upperWest+.22+r&&x<=inner-r&&z>=b.n+.22+r&&z<=b.s-.22-r)return y
  if(z>=b.s-2.5+r&&z<=b.s-.22-r&&x>(y>0?upperWest:b.l)+.2+r)return y
  return null
}

export function buildWestInfill(scene){
  const k=hallKit(scene,'东四至东八 · 西侧围栏与大门',0,0)
  const panels=hallKit(scene,'东四至东八 · 西侧围栏与大门碰撞',0,0)
  panels.group.visible=false
  buildEnclosure(k,panels,westCourt)
  dormBanner(k,outer-.16,driveZ)
  k.finish()
  panels.finish()
}

export function buildEastInfill(scene){
  const k=hallKit(scene,'东四至东七 · 东楼梯围栏',0,0)
  const panels=hallKit(scene,'东四至东七 · 东楼梯围栏碰撞',0,0)
  panels.group.visible=false
  // Meet the soffit of the raised dorm shell (3.074 m).
  const grille={top:STOREY-.22,barrier:(...args)=>panels.out(0,...args)}
  buildEnclosure(k,panels,eastCourt)
  booth.build(k)
  for(const [n,s] of eastRuns)
    dormFence(k.out,eastFenceX,(n+s)/2,s-n,{alongZ:true,...grille})
  dormFence(k.out,(west+eastFenceX)/2,six.s,eastFenceX-west,grille)
  k.finish()
  panels.finish()
}

export function buildEastBridges(scene,stair,rooms){
  const k=hallKit(scene,'东四至东八 · 三楼天桥',0,0)
  const {out,box,column,sign}=k
  const stone=0xe7dfcb,jade=0x347166,cream=0xf5efdc
  const rail=0x9ab8b3,cap=0xdbe6df
  const slab=(a,b,n,s,h)=>out(stone,(a+b)/2,h-.13,(n+s)/2,b-a,.32,s-n)
  function guard(x,z,u,v,h){
    const length=Math.hypot(x-u,z-v),count=Math.ceil(length/2.5)
    for(const dy of [.26,.52,.78,1.07])
      box(dy>1?cap:rail,(x+u)/2,h+dy,(z+v)/2,Math.abs(x-u)+.07,.068,Math.abs(z-v)+.07)
    for(let i=0;i<=count;i++)box(rail,x+(u-x)*i/count,h+.55,z+(v-z)*i/count,.078,1.1,.078)
  }
  // One slab, fascia and rail run per street. No join or step at a dorm
  // threshold. The upper balconies only shade the recessed side of the deck.
  const run=last-north,mid=(north+last)/2
  for(const {left:a,right:b,side} of linkDecks){
    const edge=side<0?a:b,x=edge-side*.16
    slab(a,b,north,last,EAST_DECK)
    k.floor([[a,north],[b,north],[b,last],[a,last]],EAST_DECK+.037,'#d2c6b5')
    out(cream,edge,EAST_DECK-.152,mid,.26,.54,run)
    box(0xbfb9a7,edge+side*.045,EAST_DECK-.428,mid,.18,.042,run)
    out(0xf5efda,x,EAST_DECK+.102,mid,.36,.15,run)
    // Match the pale horizontal tubes in the street photo. Keep the
    // post spacing constant across the openings between buildings.
    for(const dy of [.32,.57,.82,1.09])
      box(dy>1?cap:rail,x,EAST_DECK+dy,mid,.078,dy>1?.079:.055,run)
    const bays=Math.ceil(run/1.94)
    for(let i=0;i<=bays;i++){
      const z=north+.14+(run-.28)*i/bays
      box(rail,x,EAST_DECK+.63,z,.076,.96,.076)
      box(0x789891,x,EAST_DECK+.19,z,.125,.078,.135)
    }
    for(const z of [north+.14,last-.14])guard(a+.14,z,b-.14,z,EAST_DECK)
    // Shaded soffit and longitudinal beam behind the continuous rim.
    const beam=side<0?westBeam:east-.12
    out(stone,beam,EAST_DECK-.36,mid,.36,.25,run)
    for(let z=north+3;z<last;z+=5.5){
      if(westCourt.gates.some(g=>Math.abs(z-g.z)<4))continue // paired lights over the gate
      box(0xb2aa97,(a+b)/2,EAST_DECK-.31,z,1.62,.052,.24)
      box(0xfff4d7,(a+b)/2,EAST_DECK-.35,z,1.48,.038,.18)
    }
    const bannerZ=side<0?residences[0].z:gardenMid
    out(0xa63223,edge+side*.13,EAST_DECK+.59,bannerZ,.055,.68,10.4)
    sign(edge+side*.17,EAST_DECK+.59,bannerZ,10.3,.64,side*Math.PI/2,
      '广东工业大学　　东区学生宿舍','','#b53d2c','#ffda87')
    for(const {name,n} of [{name:'东八',n:north},...residences]){
      out(jade,x+side*.09,EAST_DECK+.64,n+4,.09,.72,3.36)
      sign(x+side*.14,EAST_DECK+.64,n+4,3.26,.64,side*Math.PI/2,name+'栋　3F')
    }
  }
  for(const [x,z] of piers){
    column(stone,x,3.17,z,.44,6.34,.44)
    column(cream,x,6.12,z,.56,.15,.56)
    column(0xb2ada1,x,.15,z,.51,.3,.51)
  }
  buildWestInfill(scene)
  buildEastInfill(scene)
  for(const [n,s] of gardenBeds){
    const z=(n+s)/2
    out(stone,outer,.12,z,.94,.24,s-n)
    box(0x456437,outer,.4,z,.84,.42,s-n-.08)
    for(let j=0;j<2*(s-n);j++){
      const v=n+.32+j*.49
      k.ell(j%3?0x6f9043:0x597f40,outer,.56+.05*Math.cos(j*4),v,.92,.48,.83)
    }
  }
  // Carry upper-floor posts on short return beams above the walk.
  // No support interrupts the usable width of either third-floor deck.
  function balconyPost(x,wall,z){
    const base=3*STOREY-.29,top=FLOORS*STOREY
    out(cream,(x+wall)/2,base-.1,z,Math.abs(wall-x)+.34,.24,.34)
    column(cream,x,(base+top)/2,z,.32,top-base,.32)
  }
  // The inside rails stop at the cross galleries and stair entrances.
  let n=start
  const template=courtyardTemplate(),updates=[buildBrickDorms(scene,template,rooms)]
  for(const b of residences){
    guard(inner-.12,n,inner-.12,b.n,EAST_DECK)
    guard(west+.12,n,west+.12,b.n,EAST_DECK)
    n=b.s
    const plaqueZ=b.court?b.n+4:b.z
    out(jade,inner-.14,EAST_DECK+1.67,plaqueZ,.32,.68,2.19)
    sign(inner-.31,EAST_DECK+1.67,plaqueZ,2.12,.64,-Math.PI/2,b.name+'栋　3F')
    if(b.court){
      updates.push(addCourtyard(scene,template,b,rooms))
      slab(west,east,b.n,b.s,0)
      k.floor([[west,b.n],[east,b.n],[east,b.s],[west,b.s]],.037,'#c9c8bc')
      for(const v of [b.n+.2,b.s-.2])
        out(cream,axis,2.88,v,east-west,.25,.34)
      continue
    }
    const parking=buildParking(scene,b.bays[0])
    updates.push(p=>parking(p.x,p.z,p.aerial||p.y>12))
    // The upper floors wrap around each end behind the projecting deck.
    const railX=upperWest+.14
    for(let i=1;i<FLOORS;i++){
      const h=i*STOREY
      if(h===EAST_DECK)continue
      slab(upperWest,inner,b.n,b.s,h)
      guard(railX,b.n+.12,railX,b.s-.12,h)
      guard(railX,b.n+.12,inner,b.n+.12,h)
      out(cream,upperWest,h-.085,b.z,.18,.38,b.s-b.n)
    }
    slab(upperWest,inner,b.n,b.s,23.36)
    for(const v of [b.n+.24,b.z,b.s-.24])balconyPost(railX,inner,v)
    const {l,z,s,name}=b
    const stairs=stair.clone()
    stairs.name=name+' · 东楼梯'
    stairs.position.set(west+WEST.flight,.027,z+WEST.mid)
    scene.add(stairs)
    // Enclose the north side of the stair, leaving a 2.5 m gallery south.
    out(stone,(back+west)/2,11.55,(b.n+z-2.8)/2,west-back,23.1,z-2.8-b.n)
    out(stone,(back+west)/2,11.55,(z+2.8+s-2.5)/2,west-back,23.1,s-2.5-z-2.8)
    for(let i=0;i<FLOORS;i++){
      const h=i*STOREY
      if(h!==EAST_DECK)slab(west,east,b.n,s,h)
      for(const side of [-1,1]){
        const v=side<0?b.n:s-2.5
        box(0x518379,west+.02,h+.28,(v+z+side*2.8)/2,.055,.48,Math.abs(v-z)-2.8)
      }
      for(const x of [west+.08,east-.13])
        box(0xe3d4bc,x,h+2.905,z,.27,.21,s-b.n)
      box(0xfff8d9,axis,h+2.997,z,1.3,.054,.29)
      slab(i===0?l:inner,west,s-2.5,s,h)
      if(h===EAST_DECK)k.floor([[inner,s-2.5],[west,s-2.5],[west,s],[inner,s]],h+.037,'#d2c6b5')
      if(!i)guard(l+.12,s-2.5,l+.12,s-.12,h)
      if(i)guard(h===EAST_DECK?inner:upperWest+.12,s-.12,west+.12,s-.12,h)
      if(i&&h!==EAST_DECK)guard(east-.12,b.n,east-.12,s,h)
      if(h!==EAST_DECK)guard(west+.12,b.n+.12,east-.12,b.n+.12,h)
      if(h!==EAST_DECK)guard(west+.12,s-.12,east-.12,s-.12,h)
      if(i)for(let x=inner+2.5;x<back-1;x+=4.75){
        box(0x345351,x,h+1.22,s-2.47,1.17,2.38,.16)
        box(0x548982,x,h+1.18,s-2.37,1,2.21,.07)
        box(0xf4ecd1,x,h+2.03,s-2.31,.47,.21,.05)
      }
      sign(west+.04,h+2.38,z+3.37,1.02,.47,Math.PI/2,name+' '+(i+1)+'F')
    }
    slab(back,east,b.n,s,23.36)
    slab(inner,back,s-2.5,s,23.36)
    for(const v of [b.n+.2,z-2.71,z+2.71,s-.2])balconyPost(east-.12,west,v)
    for(let x=inner+.2;x<west;x+=4.75)column(cream,x,11.56+STOREY/2,s-.13,.23,23.12-STOREY,.23)
  }
  k.finish()
  return p=>{for(const update of updates)update(p)}
}
