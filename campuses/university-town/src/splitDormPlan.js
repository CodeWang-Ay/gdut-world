import {arcadeGate} from './dormArcade.js'
import {enclosure} from './dormEnclosure.js'
import {EAST_DECK} from './eastPaths.js'
import {splitSites,splitWings,splitAxis,splitScale} from './eastDirectory.js'
import {DEPTH,SIDE_RUN,SIDE_SPAN} from './galleries.js'
import {STOREY,FIFTH,TOP,buildingRoomAt,floorNumber} from './eastPaths.js'
import {endStairHeight} from './westPaths.js'
import {eastNodes} from './eastRoads.js'

// X follows the common door grid, Z runs from the north balcony to the south.
// Keep a single room and stair frame across the two disjoint slabs.
const mid=DEPTH/2,halfBay=2.35,halfBridge=3.5,endPostOffset=2.84
const [west,east]=splitWings
const step={mid,flight:0,turn:SIDE_RUN,end:SIDE_SPAN}
function stair(name,edge,dir){
  const flight=edge+dir*3.6,end=flight+dir*SIDE_SPAN
  return {name,dir,edge,center:(edge+flight)/2,flight,end,turn:flight+dir*SIDE_RUN,
    half:flight+dir*(SIDE_RUN+SIDE_SPAN)/2,up:mid+dir*1.4,down:mid-dir*1.4}
}
export const splitPlans=splitWings.map(wing=>{
  const {left,right,first,last}=wing,long=wing===west
  const stairs=[stair('西梯',left,1)]
  if(long)stairs.push(stair('中梯',-37,1))
  stairs.push(stair('东梯',right,-1))
  const wells=long?[[stairs[0].end,stairs[1].edge],[stairs[1].end,-23.5],[-20.7,stairs[2].end]]
    :[[stairs[0].end,stairs[1].end]]
  const columns=[]
  for(const [a,b] of wells){
    const count=Math.ceil((b-a)/4.7)
    for(let j=0;j<=count;j++)columns.push(a+.14+(b-a-.28)*j/count)
  }
  const posts=[]
  for(const x of [left+.18,right-.18]){
    const facing=long?x>left+.18:x<right-.18
    const offset=facing?(halfBridge-.13)*DEPTH/splitSites[0][3]:endPostOffset
    for(const z of [.33,mid-offset,mid+offset,DEPTH-.33])posts.push([x,z])
  }
  for(let bay=first-.5;bay<=last+.5;bay++)for(const z of [.38,DEPTH-.38])posts.push([bay*4.7,z])
  return {...wing,stairs,wells,columns,posts,terraces:[left+halfBay/2,right-halfBay/2]}
})
const streets=[['n4','n8'],['westLower','east45'],['n3','n10']]
export const splitRows=splitSites.map(([x,z,w,d,,name],i)=>{
  const sx=splitScale,sz=d/DEPTH,n=z-d/2,s=z+d/2
  const X=u=>x+u*sx,Z=v=>n+v*sz
  const local=p=>({...p,area:'east',building:name,x:(p.x-x)/sx,z:(p.z-n)/sz})
  const [[u,a],[v,b]]=streets[i].map(key=>eastNodes[key])
  const road=[splitAxis,a+(b-a)*(splitAxis-u)/(v-u),0]
  const bridge={left:X(west.right),right:X(east.left),north:z-halfBridge,south:z+halfBridge}
  return {name,x,z,l:x-w/2,r:x+w/2,n,s,X,Z,sx,sz,local,road,bridge,galleries:[Z(9.5),Z(17.9)]}
})
const [eleven,ten,nine]=splitRows
export const elevenCourt=enclosure()
// Leave the space between the existing west stair columns open below the wing sign.
elevenCourt.along(eleven.l,eleven.n,eleven.Z(mid-endPostOffset))
elevenCourt.along(eleven.l,eleven.Z(mid+endPostOffset),eleven.s)
elevenCourt.along(eleven.r,eleven.n,eleven.s)
for(const side of [-1,1]){
  elevenCourt.across(side<0?eleven.n:eleven.s,eleven.l,eleven.r,[
    {at:splitAxis,half:4,side,label:side<0?'东十一　北门':'东十一　南门'}
  ])
}
// Connect both end terraces of each wing between East 10 and East 9.
// The cross street runs below them. East 11 has no such connection.
export const splitLinks=splitPlans.flatMap(wing=>[wing.left,wing.right-halfBay]).map(u=>{
  const axis=ten.X(u+halfBay/2),side=u===splitPlans[0].left?-1:u===splitPlans[1].right-halfBay?1:0
  const left=ten.X(u)+Math.min(side,0)*2.4,right=ten.X(u+halfBay)+Math.max(side,0)*2.4
  const span={left,right,north:side?ten.n:ten.s,south:side?nine.s:nine.n}
  return {left,right,axis,side,span,north:ten.s,south:nine.n}
})
// Both rows now exit onto the street in the shared courtyard.
nine.road=ten.road
const [[ax,az],[bx,bz]]=[eastNodes.westLower,eastNodes.east45]
export const courtGates=[ten.l,ten.r].map(x=>({x,z:az+(bz-az)*(x-ax)/(bx-ax),half:4}))
// The outside piers support the full third-storey gallery. Keep the
// vehicle gates aligned with the transverse street between the two rows.
export const courtEntrances=courtGates.map(({x,z,half})=>{
  const side=x<ten.x?-1:1,link=splitLinks.find(l=>l.side===side)
  const edge=side<0?link.left:link.right
  const piers=[]
  for(const j of [-1,1]){
    for(const dz of [half,8.55,14.48,20.68,26.16])piers.push([edge-side*.53,z+j*dz])
    piers.push([x-side*1.54,z+j*half])
  }
  return {x,z,side,edge,piers,gate:arcadeGate(x,z,half,side,nine.n-z)}
})
export const courtWalls=[
  ...[ten.n,nine.s].map(z=>[ten.l,z,ten.r,z]),
  ...courtGates.flatMap(({x})=>[[x,ten.n,x,ten.s],[x,nine.n,x,nine.s]])
]
// The gate bays close the gap between the straight walls on either side.
const courtReturns=courtEntrances.flatMap(({x,z,gate})=>[[x,ten.s,x,z-gate.outer],[x,z+gate.outer,x,nine.n]])
const boundaryWalls=[...courtWalls,...courtReturns]
export function courtWallAt(x,z,r=.235){
  if(x<ten.l-r-2.4||x>ten.r+r+2.4||z<eleven.n-r-.3||z>nine.s+r+.3)return false
  if(z<=eleven.s+r+.3)return elevenCourt.blocked(x,z,r)
  for(const entry of courtEntrances){
    if(Math.abs(x-entry.x)>4+r)continue
    if(entry.gate.blocked(x,z,r)||entry.piers.some(([u,v])=>Math.hypot(x-u,z-v)<.32+r))return true
  }
  return boundaryWalls.some(([a,b,u,v])=>x>=a-r-.21&&x<=u+r+.21&&z>=b-r-.21&&z<=v+r+.21)
}
export const splitSpots=splitRows.map(({name,z},i)=>({
  area:'campus',label:name+' · 三楼天桥',viewId:'east'+(11-i),
  x:splitAxis+2.8,z,ground:EAST_DECK,yaw:Math.PI/2,pitch:-.05
}))
export const splitDoorSpot={area:'campus',label:'东九 · 西翼 522 门前',viewId:'east9-522',
  x:nine.X(-4.7),z:nine.Z(9.85),ground:FIFTH,yaw:0,pitch:-.06}
export const passagePalms=splitRows.slice(0,2).flatMap(b=>[
  [splitAxis-3.4,b.s+3.5,.87],[splitAxis+3.4,b.s+4.6,.96]
])
export const passagePost=(x,z,r)=>passagePalms.some(([u,v])=>Math.hypot(u-x,v-z)<r+.68)
const inRect=(x,z,b,r=0)=>x>=b.left-r&&x<=b.right+r&&z>=b.north-r&&z<=b.south+r
export const splitAt=(x,z)=>splitRows.find(b=>x>=b.l&&x<=b.r&&z>=b.n&&z<=b.s)
export const splitLinkAt=(x,z)=>splitLinks.find(a=>inRect(x,z,a.span))
const wingAt=u=>splitPlans.find(w=>u>=w.left&&u<=w.right)
const onRun=(a,u)=>a.dir*(u-a.flight)>=-1e-7&&a.dir*(u-a.end)<=.22
const besideStair=(a,u)=>a.dir*(u-a.edge)>=0&&a.dir*(u-a.end)<=0

export function overSplitWell(b,x,z){
  const u=(x-b.x)/b.sx
  return Math.abs(z-b.z)<3.05*b.sz&&wingAt(u)?.wells.some(([l,r])=>u>=l&&u<=r)
}
export function splitName(x,z,h){
  if(h===EAST_DECK&&splitLinkAt(x,z))return '东九 ↔ 东十 · 三楼连廊'
  const b=splitAt(x,z)
  if(!b)return
  const q=b.local({x,z,ground:h}),wing=wingAt(q.x)
  if(!wing)return b.name+(h?' · 三楼天桥':' · 桥下通道')
  const prefix=b.name+' · '+wing.name+' ',room=buildingRoomAt(q)
  if(room&&room.z<8.36)return prefix+room.number+(room.z<2.13?(room.x>.85?' 独立卫生间':' 阳台'):'')
  if(room&&Math.abs(room.x)<1.1)return prefix+room.number+' 门前'
  const stair=Math.abs(q.z-mid)<2.8&&wing.stairs.find(a=>besideStair(a,q.x))
  return prefix+(stair?stair.name+' · ':'')+floorNumber(h)+' 楼'+(stair?'':h?'走廊':'架空层')
}

export function splitHeight(x,z,h,r,rooms){
  if(!h&&courtWallAt(x,z,r))return null
  const margin=.18+r
  // Extend the deck test just inside the openings in the end railings.
  if(h===EAST_DECK){
    const platform=splitLinkAt(x,z)
    if(platform?.side&&(z<ten.s-margin||z>nine.n+margin)){
      const {left,right,side}=platform
      if(z<ten.n+margin||z>nine.s-margin)return null
      return (side<0?x>=left+margin:x<=right-margin)?EAST_DECK:null
    }
    const link=splitLinks.find(a=>inRect(x,z,a,margin))
    if(link)return x>=link.left+margin&&x<=link.right-margin?EAST_DECK:null
  }
  const b=splitAt(x,z)
  if(!b){
    if(h>=STOREY&&splitLinks.some(a=>inRect(x,z,a.span,.5)))return null
    if(!h&&passagePost(x,z,r))return null
    if(!h&&splitRows.some(a=>x>=a.l-r&&x<=a.r+r&&z>=a.n-r&&z<=a.s+r))return 0
    return
  }
  if(h<=EAST_DECK&&Math.abs(Math.abs(x-splitAxis)-(b.bridge.right-splitAxis-.26))<r+.2&&
      Math.abs(Math.abs(z-b.z)-(halfBridge-.13))<r+.2)return null
  if(h===EAST_DECK&&inRect(x,z,b.bridge,margin))
    return Math.abs(z-b.z)<=halfBridge-margin?EAST_DECK:null
  const q=b.local({x,z,ground:h}),{x:u,z:v}=q,wing=wingAt(u)
  if(!wing)return h?null:0
  if(h){
    if((u-wing.left)*b.sx<margin||(wing.right-u)*b.sx<margin||z<b.n+margin||z>b.s-margin)return null
  }else if(wing.posts.some(([px,pz])=>Math.abs(u-px)*b.sx<r+.16&&Math.abs(v-pz)*b.sz<r+.14))return null
  const between=Math.abs(v-mid)<3.05
  if(between){
    const a=wing.stairs.find(a=>onRun(a,u))
    if(a)return endStairHeight(a.dir*(u-a.flight),mid+a.dir*(v-mid),h,STOREY,TOP,step)
  }
  const level=Math.round(h/STOREY)*STOREY
  if(Math.abs(level-h)>.18||level<0||level>TOP)return null
  if(!level){
    if(Math.abs(Math.abs(v-mid)-2.76)*b.sz<r+.08&&wing.columns.some(px=>Math.abs(u-px)*b.sx<r+.12))return null
    return 0
  }
  if(between&&wing.wells.some(([a,c])=>u>a-.32&&u<c+.32))return null
  if(v<8.36||v>DEPTH-8.36){
    if(u<wing.left+halfBay-.3||u>wing.right-halfBay+.3)return level
    const room=buildingRoomAt(q)
    return room?rooms?.height(room,b.name)??null:null
  }
  return level
}

// Leave by the nearest staircase in the current wing. The common exit
// follows the centre of the passage to the next transverse street.
export function splitRoute(p){
  const link=p.ground===EAST_DECK&&splitLinkAt(p.x,p.z)
  const b=link?(p.z<(ten.s+nine.n)/2?ten:nine):splitAt(p.x,p.z)
  if(!b)return
  const path=[],push=(u,v,h)=>path.push([b.X(u),b.Z(v),h])
  const q=b.local(p)
  let {x,z,ground:h}=q
  if(link){
    x=(link.axis-b.x)/b.sx
    if(link.side)push(x,z,h)
    z=b===ten?17.9:9.5
    push(x,z,h)
  }
  let wing=wingAt(x)
  if(!wing&&h){
    wing=splitPlans[Number(p.x>splitAxis)]
    // Align with the opening before moving past the two bridge piers.
    x=wing.terraces[Number(p.x<=splitAxis)]
    if(Math.abs(z-mid)>4.2){
      z=mid+Math.sign(z-mid)*4.2
      push(q.x,z,h)
    }
    push(x,z,h)
  }
  if(wing){
    if(!h&&Math.min(x-wing.left,wing.right-x)<.8){
      x=wing.terraces[Number(x>wing.right-.8)]
      push(x,z,0)
    }
    const room=buildingRoomAt(q)
    if(room&&room.z<8.36){
      x=room.cx
      const at=v=>room.sign>0?v:DEPTH-v
      if(room.z<2.13){
        if(room.x>.85)push(x+room.sign*1.48,at(1.1),h)
        push(x,at(1.1),h)
      }
      if(room.z<7.5)push(x,at(7.5),h)
    }
    const between=Math.abs(z-mid)<3.05
    const run=between&&wing.stairs.find(a=>onRun(a,x))
    const a=run||wing.stairs.reduce((a,c)=>Math.abs(a.center-x)<Math.abs(c.center-x)?a:c)
    if(run){
      const level=Math.floor(h/STOREY+1e-7),half=(level+.5)*STOREY
      if(Math.abs(h-level*STOREY)<.00001)push(a.center,z,h)
      else{
        if((z-mid)*a.dir<0||Math.abs(h-half)<.00001){
          push(a.half,Math.abs(h-half)<.00001?z:a.down,half)
          push(a.half,a.up,half)
        }
        h=level*STOREY
        push(a.center,a.up,h)
      }
      x=a.center
    }else{
      const gallery=z<mid?9.5:17.9
      if(!h&&between){
        const post=wing.columns.find(c=>Math.abs(c-x)<.46)
        if(post!==undefined){
          x=post+(Math.sign(x-post)||1)*.56
          push(x,z,0)
        }
      }
      push(x,gallery,h)
      if(h||gallery===9.5)push(a.center,gallery,h)
    }
    for(let i=Math.round(h/STOREY);i>0;i--){
      const half=(i-.5)*STOREY
      push(a.center,a.down,i*STOREY)
      push(a.half,a.down,half)
      push(a.half,a.up,half)
      push(a.center,a.up,(i-1)*STOREY)
    }
    if(run||h||z<mid)push(a.center,17.9,0)
    path.push([splitAxis,b.Z(17.9),0])
  }else path.push([splitAxis,p.z,0])
  path.push([splitAxis,b===nine?b.n-.6:b.s+.6,0],b.road)
  return path
}
