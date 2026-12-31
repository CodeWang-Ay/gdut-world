import {enclosure} from './dormEnclosure.js'
import {arcadeGate} from './dormArcade.js'
import {EAST_DECK} from './eastPaths.js'
import {northDorms,northBayLimit} from './eastDirectory.js'
import {DEPTH,SIDE_RUN,SIDE_SPAN} from './galleries.js'
import {endStairHeight} from './westPaths.js'
import {STOREY,TOP,dormRoomAt,floorNumber} from './eastPaths.js'
import {eastNodes} from './eastRoads.js'

// Use the furnished room's metre grid for both wings. Each end has a full
// bay of open terrace. The two staircases run away from the central well.
const mid=DEPTH/2,flight=15.85
export const northStair={inner:12.35,center:14.1,flight,turn:flight+SIDE_RUN,end:flight+SIDE_SPAN,mid}
function layout(name){
  const limit=northBayLimit(name),roomEdge=(limit+.5)*4.7,edge=roomEdge+4.7
  const {inner,center,end}=northStair
  const wells=[[-roomEdge,-end],[-inner,inner],[end,roomEdge]]
  const courtColumns=[],posts=[]
  for(const [a,b] of wells){
    const bays=Math.round((b-a)/4.7)
    for(let j=0;j<=bays;j++)courtColumns.push(a+.13+j*(b-a-.26)/bays)
  }
  for(let i=-limit-.5;i<=limit+.5;i++){
    // On even rows a partition is centred on each entry and stair approach.
    // Frame those openings with a pair of columns instead of blocking them.
    const x=i*4.7,opening=i===0||Math.abs(Math.abs(x)-center)<.01
    const columns=opening?[x-1.95,x+1.95]:[x]
    for(const u of columns)for(const z of [.42,DEPTH-.42])posts.push([u,z])
  }
  for(const side of [-1,1])for(const v of [.42,10.9,16.5,DEPTH-.42])
    posts.push([side*(edge-.21),v])
  return {limit,roomEdge,edge,terrace:(roomEdge+edge)/2,wells,courtColumns,posts}
}
const streets=[['n0','n6'],['westMid','midWest'],['westMid','midWest']]
export const northRows=northDorms.map(([x,z,w,d,,name],i)=>{
  const plan=layout(name)
  const sx=w/(2*plan.edge),sz=d/DEPTH,n=z-d/2,s=z+d/2
  const X=u=>x+u*sx,Z=v=>n+v*sz
  const local=p=>({...p,area:'east',building:name,x:(p.x-x)/sx,z:(p.z-n)/sz})
  const [[l,a],[r,b]]=streets[i].map(key=>eastNodes[key])
  const streetAt=u=>a+(b-a)*(u-l)/(r-l)
  return {...plan,name,x,z,streetAt,entryZ:i===2?n-.6:s+.6,l:x-w/2,r:x+w/2,n,s,sx,sz,X,Z,local,galleries:[Z(9.5),Z(17.9)],
    road:[x,streetAt(x),0]}
})
const [fourteen,thirteen,twelve]=northRows
export const northCourt=enclosure()
northCourt.across(fourteen.n,fourteen.l,fourteen.r)
northCourt.across(fourteen.s,thirteen.l,fourteen.l)
northCourt.across(twelve.s,twelve.l,twelve.r)
for(const side of [-1,1]){
  const x=side<0?thirteen.l:thirteen.r
  if(side<0)northCourt.along(fourteen.l,fourteen.n,fourteen.s)
  let start=side<0?fourteen.s:fourteen.n
  for(const [b,next,post] of [[fourteen,thirteen,4.5],[thirteen,twelve,3.2]]){
    const z=b.streetAt(x),extent=Math.min(z-b.s,next.n-z)
    const label=b.name+' · '+next.name+(side<0?'　西门':'　东门')
    northCourt.along(x,start,z-extent)
    // The northwest entrance is directly on the junction. Keep its bike
    // stencils inside the courtyard and stop the other aprons at the curb.
    const apron=side<0&&b===fourteen?0:3
    northCourt.arcade(arcadeGate(x,z,post,side,extent,{label,apron,covered:side<0&&b===thirteen}))
    start=z+extent
  }
  northCourt.along(x,start,twelve.s)
}
export const northWallAt=(x,z,r=.235)=>x>=thirteen.l-r-.3&&x<=thirteen.r+r+.3&&
  z>=fourteen.n-r-.3&&z<=twelve.s+r+.3&&northCourt.blocked(x,z,r)
export const northLink={left:twelve.l,right:twelve.X(-twelve.roomEdge),north:thirteen.s,south:twelve.n}
const {left,right,north,south}=northLink
export const northBridgeSpot={area:'campus',label:'东十二 → 东十三 · 三楼天桥',viewId:'north-link',
  x:(left+right)/2,z:south-1.2,ground:EAST_DECK,yaw:0,pitch:-.058}
export const northSpots=[northBridgeSpot,...northRows.map((b,i)=>({
  area:'campus',label:b.name+' · 一楼走廊',viewId:'east'+(14-i),
  x:b.x,z:b.galleries[1],ground:0,yaw:Math.PI/2,pitch:-.035
}))]
export const nearNorthLink=(x,z,r=0)=>x>=left-r&&x<=right+r&&z>=north-r&&z<=south+r
export const northAt=(x,z)=>northRows.find(b=>x>=b.l&&x<=b.r&&z>=b.n&&z<=b.s)
// A trailing camera can look over a gallery handrail without forcing the
// walker off the slab. Keep the walls and the two stair shafts solid.
export function overNorthWell(b,x,z){
  if(Math.abs(z-b.z)>3.05*b.sz)return false
  const u=(x-b.x)/b.sx
  return b.wells.some(([a,c])=>u>=a&&u<=c)
}

export function northName(x,z,h){
  if(h===EAST_DECK&&nearNorthLink(x,z))return '东十二 ↔ 东十三 · 三楼天桥'
  const b=northAt(x,z)
  if(!b)return
  const q=b.local({x,z}),room=dormRoomAt(q.x,q.z,h,b.limit)
  const prefix=b.name+' · '
  if(room&&room.z<8.36)return prefix+room.number+(room.z<2.13?(room.x>.85?' 独立卫生间':' 阳台'):'')
  if(room&&Math.abs(room.x)<1.1)return prefix+room.number+' 门前'
  if(Math.abs(q.z-mid)<2.8&&Math.abs(q.x)>=northStair.inner&&Math.abs(q.x)<=northStair.end)
    return prefix+(q.x<0?'西':'东')+'楼梯 · '+floorNumber(h)+' 楼'
  return prefix+floorNumber(h)+' 楼'+(Math.abs(q.x)>b.roomEdge?'连廊':'走廊')
}

// Leave the street below the deck to the campus walking and driving surface.
// A short apron outside the footprint bridges the solid vehicle boundary.
export function northHeight(x,z,h,r,rooms){
  if(!h&&northWallAt(x,z,r))return null
  const margin=.19+r
  if(h===EAST_DECK&&nearNorthLink(x,z,margin))
    return x>=left+margin&&x<=right-margin?EAST_DECK:null
  const b=northAt(x,z)
  if(!b){
    if(!h&&northRows.some(a=>x>=a.l-r&&x<=a.r+r&&z>=a.n-r&&z<=a.s+r))return 0
    if(h>=STOREY&&nearNorthLink(x,z,.5))return null
    return
  }
  const {x:u,z:v}=b.local({x,z}),a=Math.abs(u),side=Math.sign(u)
  const {roomEdge,posts,courtColumns}=b
  if(h){
    if(x<b.l+margin||x>b.r-margin||z<b.n+margin||z>b.s-margin)return null
  }else{
    if(posts.some(([px,pz])=>Math.abs(u-px)*b.sx<r+.2&&Math.abs(v-pz)*b.sz<r+.16))return null
    if(Math.abs(Math.abs(v-mid)-2.76)*b.sz<r+.08&&courtColumns.some(px=>Math.abs(u-px)*b.sx<r+.15))return null
  }

  const stair=northStair,between=Math.abs(v-mid)<3.05
  if(between&&a>=flight&&a<=stair.end+.25)
    return endStairHeight(a,mid+side*(v-mid),h,STOREY,TOP,stair)
  const level=Math.round(h/STOREY)*STOREY
  if(Math.abs(level-h)>.18||level<0||level>TOP)return null
  if(!level)return 0
  if(a>=roomEdge){
    if(between&&a<roomEdge+.14+r/b.sx)return null
    if(a<roomEdge+.27&&(v<8.36||v>19.04))return null
    return level
  }
  if(v<8.36||v>19.04){
    const room=dormRoomAt(u,v,level,b.limit)
    return room?rooms?.height(room,b.name)??null:null
  }
  if(between&&(a<stair.inner+.32||a>stair.end))return null
  return level
}

// Finish a partial flight downhill, then choose the nearer staircase.
// Returning through the door jamb and the centre of each landing avoids
// drawing a shortcut across the beds, stair rail or a light well.
export function northRoute(p){
  const bridge=p.ground===EAST_DECK&&nearNorthLink(p.x,p.z)
  const b=bridge?(p.z<(north+south)/2?thirteen:twelve):northAt(p.x,p.z)
  if(!b)return
  let {x,z,ground:h}=b.local(p)
  const exit=b===twelve?9.5:17.9
  if(!h&&(b===twelve?z<=exit:z>=exit)&&Math.abs(x)<1.75)return [[b.x,b.entryZ,0],b.road]
  const path=[],push=(u,v,y)=>path.push([b.X(u),b.Z(v),y])
  const step=northStair,side=x<0?-1:1,landing=side*step.center
  const down=mid-side*1.4,up=mid+side*1.4,turn=side*(step.turn+step.end)/2
  const onFlight=Math.abs(h/STOREY-Math.round(h/STOREY))>.00001
  if(onFlight){
    const base=Math.floor(h/STOREY),half=(base+.5)*STOREY
    if((z-mid)*side<0||Math.abs(h-half)<.001){
      push(turn,Math.abs(h-half)<.001?z:down,half)
      push(turn,up,half)
    }
    h=base*STOREY
    push(landing,up,h)
  }else{
    const cross=z<mid?9.5:17.9
    const room=dormRoomAt(x,z,h,b.limit)
    if(room&&room.z<8.36){
      x=room.cx
      const at=v=>room.sign>0?v:DEPTH-v
      if(room.x>.85&&room.z<2.13&&Math.abs(room.z-1.1)>.2)push(x+room.sign*1.48,at(1.1),h)
      if(room.z<2.13)push(x,at(1.1),h)
      if(room.z<7.5)push(x,at(7.5),h)
    }
    if(Math.abs(x)>=b.roomEdge){
      x=side*b.terrace
      push(x,z,h)
    }else if(Math.abs(z-mid)<3.05){
      if(Math.abs(x)>=flight-1e-6&&Math.abs(x)<=step.end+.01)x=landing
      else if(!h){
        const post=b.courtColumns.find(u=>Math.abs(u-x)<.45)
        if(post!==undefined)x=post+(Math.sign(x-post)||Math.sign(post))*.64
      }
      push(x,z,h)
    }
    push(x,cross,h)
    if(h)push(landing,cross,h)
    else if(cross!==exit)push(0,cross,0)
  }
  for(let i=Math.round(h/STOREY);i>0;i--){
    const half=(i-.5)*STOREY
    push(landing,down,i*STOREY)
    push(turn,down,half)
    push(turn,up,half)
    push(landing,up,(i-1)*STOREY)
  }
  if(h||onFlight)push(landing,exit,0)
  push(0,exit,0)
  path.push([b.x,b.entryZ,0])
  path.push(b.road)
  return path
}
