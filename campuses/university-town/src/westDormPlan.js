import {canalAt,canalObstacle} from './canalBridges.js'
import {westSites,westLayouts} from './westDirectory.js'
import {arcadeGate} from './dormArcade.js'
import {DEPTH,SIDE_RUN,SIDE_SPAN} from './galleries.js'
import {endStairHeight} from './westPaths.js'
import {STOREY,TOP,buildingRoomAt,floorNumber} from './eastPaths.js'

const mid=DEPTH/2
const step={mid,flight:0,turn:SIDE_RUN,end:SIDE_SPAN}
function stair(name,edge,flight,dir){
  const turn=flight+dir*SIDE_RUN,end=flight+dir*SIDE_SPAN
  return {name,dir,edge,center:(edge+flight)/2,flight,turn,end,half:(turn+end)/2,
    up:mid+dir*1.4,down:mid-dir*1.4}
}
function row({block,walk,streetAt},deck){
  const [x,z,w,d,,name]=block,layout=westLayouts.get(name)
  const {limit,twin}=layout
  const roomEdge=(limit+.5)*4.7,edge=roomEdge+4.7,terrace=(roomEdge+edge)/2
  const offset=edge*.26
  const cores=twin?[stair('西中梯',-offset+1.8,-offset-1.8,-1),stair('东中梯',offset-1.8,offset+1.8,1)]:
    [stair('中梯',1.8,-1.8,-1)]
  const stairs=[stair('西梯',-edge,-roomEdge,1),...cores,stair('东梯',edge,roomEdge,-1)]
  const wells=[],courtColumns=[],posts=[]
  for(let j=1;j<stairs.length;j++){
    const a=stairs[j-1],b=stairs[j],l=Math.max(a.end,a.edge),r=Math.min(b.end,b.edge)
    wells.push([l,r])
    let count=Math.round((r-l)/4.7)
    if(l<0&&r>0&&count%2===0)count++ // Keep the entrance axis clear.
    for(let i=0;i<=count;i++)courtColumns.push(l+.13+(r-l-.26)*i/count)
  }
  for(let i=-limit-.5;i<=limit+.5;i++)for(const z of [.42,DEPTH-.42])posts.push([i*4.7,z])
  for(const side of [-1,1]){
    // The two east–west crossings meet the open face of the end landing.
    const span=(side>0?['西七','西九']:['西一','西三']).includes(name)?4.65:2.8
    for(const z of [.42,mid-span,mid+span,DEPTH-.42])posts.push([side*(edge-.21),z])
  }
  const sx=w/(2*edge),sz=d/DEPTH,n=z-d/2,s=z+d/2
  const X=u=>x+u*sx,Z=v=>n+v*sz
  const local=p=>({...p,area:'east',building:name,x:(p.x-x)/sx,z:(p.z-n)/sz})
  return {name,x,z,n,s,l:x-w/2,r:x+w/2,sx,sz,X,Z,local,...layout,roomEdge,edge,terrace,
    deck,wells,courtColumns,posts,stairs,streetAt,entryZ:walk[0][1]+Math.sign(walk[1][1]-z)*.6,galleries:[Z(9.5),Z(17.9)],road:[...walk[1],0]}
}

const sites=westSites.filter(b=>westLayouts.has(b.label))
export const westCourtRows=sites.slice(0,9).map(b=>row(b,2*STOREY))
export const westRows=sites.slice(9).map(b=>row(b,STOREY))
export const allWestRows=[...westCourtRows,...westRows]
const [one,,,,,six,seven]=westCourtRows

// Each compound runs south to north. Follow the stepped east façade
// back to the narrower block before crossing the street under the bridge.
export const westFences=[],westGates=[]
function enclose(rows){
  const across=(l,r,z)=>{
    if(r>l)westFences.push({x:(l+r)/2,z,w:r-l,d:.22})
  }
  const along=(x,n,s,railing=false)=>westFences.push({x,z:(n+s)/2,w:railing?.34:.22,d:s-n,railing})
  across(rows[0].l,rows[0].r,rows[0].s)
  across(rows.at(-1).l,rows.at(-1).r,rows.at(-1).n)
  for(const [i,b] of rows.entries()){
    const north=rows[i+1]
    for(const x of [b.l,b.r]){
      along(x,b.n,b.s)
      if(!north)continue
      const z=north.streetAt(x),side=x===b.l?-1:1
      const extent=Math.min(z-north.s,b.n-z)
      // West 6–7 straddles the 8.4 m through road. Keep the tips of the
      // open leaves off the asphalt and both bike gates on the sidewalks.
      const half=Math.min(b===six?5.05:4.5,extent-3)
      const label=b.name+' · '+north.name+(side<0?'　西门':'　东门')
      // Stop at the existing curved kerbs and keep the bike markings
      // inside the two West 6–7 gates. Other approaches taper to the street.
      let apron=5.3,walkEdge=['西二','西八','西十一'].includes(b.name)?4.85:4.42
      if(b===six){
        apron=0
        walkEdge=7.35
      }else if(b.name==='西三'&&side>0)apron=2.55
      else if(rows[0]===westCourtRows[4])apron=3.8+side*.5
      const gate=arcadeGate(x,z,half,side,extent,{
        north:north.s,south:b.n,label,deck:b.deck,apron,walkEdge
      })
      along(x,north.s,z-gate.outer,true)
      along(x,z+gate.outer,b.n,true)
      const viewId='west'+(allWestRows.indexOf(b)+1)+(side<0?'-west':'-east')
      westGates.push({...gate,half,viewId})
    }
    if(north)across(b.r,north.r,north.s)
  }
}
enclose(westCourtRows.slice(0,4))
enclose(westCourtRows.slice(4))
enclose(westRows)

export function westFenceBlocked(x,z,r){
  if(x<144-r)return canalObstacle(x,z,r)
  if(x>489+r||z<96-r||z>320+r)return false
  return westPiers.some(a=>Math.abs(x-a.x)<=a.w/2+r&&Math.abs(z-a.z)<=a.d/2+r)||
    westFences.some(a=>Math.abs(x-a.x)<=a.w/2+r&&Math.abs(z-a.z)<=a.d/2+r)||
    westGates.some(gate=>gate.blocked(x,z,r))
}

// Only the connecting storey projects beyond the original walls. Keep
// the room/stair line fixed, and run one straight outer rim past West 1–4.
// West and east sides of the East 4–8 gallery have different widths.
const westWidth=6.55,eastWidth=6.05
const firstGroup=westCourtRows.slice(0,4)
const commonWest=Math.min(...firstGroup.map(b=>b.X(-b.roomEdge)))-westWidth
for(const b of allWestRows){
  const l=b.X(-b.roomEdge),r=b.X(b.roomEdge)
  b.terraces=[
    {side:-1,left:firstGroup.includes(b)?commonWest:l-westWidth,right:l,north:b.n,south:b.s},
    {side:1,left:r,right:r+eastWidth,north:b.n,south:b.s}
  ]
}
function span(northern,southern,side){
  // At the stepped east frontage the north end enters an existing bay.
  // Only the part opposite the wall needs a return rail.
  const bay=side>0&&northern.passage,deck=northern.deck
  const [west,east]=southern.terraces
  const left=side<0?west.left:east.left
  const right=side<0?Math.min(west.right,northern.terraces[0].right):east.right
  const entryRight=bay?northern.X((bay+.5)*4.7):right
  return {left,right,entryRight,north:northern.s,south:southern.n,deck,side,northern,southern,
    name:southern.name+' ↔ '+northern.name+(deck===STOREY?' · 二楼天桥':' · 三楼天桥')}
}
// Keep the two facing rails at their original positions. The southern
// crossing wraps around the corner of West 1, beyond its shorter façade.
function cross(west,east,inner,dir){
  const north=dir<0?inner-eastWidth:inner,south=north+eastWidth
  const a=west.terraces[1],b=east.terraces[0]
  b.south=Math.max(b.south,south)
  return {left:a.right,right:b.left,north,south,deck:west.deck,west,east,
    name:west.name+' ↔ '+east.name+' · 三楼天桥'+(dir>0?'（南桥）':'')}
}
export const westLinks=westRows.slice(1).map((b,i)=>span(b,westRows[i],1))
const pairs=rows=>rows.slice(1).flatMap((b,i)=>[-1,1].map(side=>span(b,rows[i],side)))
const southCross=cross(seven,one,one.s-2.5-1.65,1)
const northCross=(west,east)=>cross(west,east,(west.z+east.z)/2+1.94,-1)
export const westCourtLinks=[
  ...pairs(firstGroup),...pairs(westCourtRows.slice(4)),
  northCross(seven,one),southCross,northCross(westCourtRows[8],westCourtRows[2])
]
const supportedLinks=westCourtLinks.filter(a=>a.southern===six||a===southCross)
export const westPiers=supportedLinks.flatMap(link=>{
  const x=link.west?(link.west.r+link.east.l)/2:(link.left+link.right)/2,z=(link.north+link.south)/2
  if(link===southCross)return [-1,1].map(side=>({x:x+side*5.4,z,w:.94,d:1.06,link}))
  // Carry the bridge behind the fence returns, clear of the open bike gates.
  const gate=westGates.find(g=>g.x>=link.left&&g.x<=link.right&&g.z>link.north&&g.z<link.south)
  return [-1,1].map(side=>({x,z:gate.z+side*(gate.outer+.55),w:1.06,d:.94,link}))
})
export const westLaneLinks=westRows.slice(1).map((b,i)=>span(b,westRows[i],-1))
export const allWestLinks=[...westCourtLinks,...westLinks,...westLaneLinks]
export const westAt=(x,z)=>allWestRows.find(b=>x>=b.l&&x<=b.r&&z>=b.n&&z<=b.s)
// The projected strips are elevated surfaces only. Keep westAt and the
// ground fences on the original footprint, including the road underneath.
const decks=[...allWestLinks]
for(const b of allWestRows){
  const [w,e]=b.terraces
  const host={owner:b,deck:b.deck}
  decks.push({...w,...host,right:b.l},{...e,...host,left:b.r})
  if(w.south>b.s)decks.push({...w,...host,north:b.s})
}
export const westLinkAt=(x,z,r=0)=>canalAt(x,z,r)||decks.find(a=>x>=a.left-r&&x<=a.right+r&&z>=a.north-r&&z<=a.south+r)
export function westDeckAt(x,z,h,r=0){
  const a=h>0&&westLinkAt(x,z,r)
  if(a?.canal&&h<=STOREY)return a
  if(a&&a.deck===h)return a
}
export function nearestWestEnd(a,x,z){
  if(a.canal)return
  if(a.owner)return a.owner
  if(a.west)return x<(a.left+a.right)/2?a.west:a.east
  return z<(a.north+a.south)/2?a.northern:a.southern
}
const between=v=>Math.abs(v-mid)<3.05
const onRun=(a,u)=>a.dir*(u-a.flight)>=-1e-7&&a.dir*(u-a.end)<=.22
const inWell=(b,u,margin)=>b.wells.some(([l,r])=>u>=l-margin&&u<=r+margin)
export function overWestWell(b,x,z){
  return Math.abs(z-b.z)<3.05*b.sz&&inWell(b,(x-b.x)/b.sx,0)
}

export function westDormHint({x,z,ground}){
  const link=westDeckAt(x,z,ground)
  if(link?.canal)return link.turn?'南端向西下楼梯，桥北是西十四':'沿东侧连廊往北，在西十六旁下楼梯'
  if(link&&!link.owner)return link.west?'向西到'+link.west.name+'，向东到'+link.east.name:
    '向北到'+link.northern.name+'，向南到'+link.southern.name
  const b=link?.owner??westAt(x,z)
  if(!b)return
  if(!ground)return b.twin?'入口两侧都有中梯，上到三楼可走天桥':'从入口直行到中梯，向西上楼，在半层平台折返'
  const room=buildingRoomAt(b.local({x,z,ground}))
  if(room&&room.z<8.36){
    if(room.z<2.13)return room.x>.85?'沿原路穿过阳台，回到寝室':'面向室外，右侧是独立卫生间'
    return '四人寝 · 靠近书桌或床梯按 E，穿过阳台门可到独卫'
  }
  if(ground!==b.deck)return '从中梯或两端楼梯上下楼，天桥在'+floorNumber(b.deck)+'楼'
  return b.deck===STOREY?'东西两侧天桥连通西十至西十二，靠近寝室门按 E 开门':'沿三楼走廊看指示牌过桥，靠近寝室门按 E 开门'
}

export function westName(x,z,h){
  const link=westDeckAt(x,z,h)
  if(link?.owner)return link.owner.name+' · '+floorNumber(h)+' 楼连廊'
  if(link)return link.name
  const b=westAt(x,z)
  if(!b)return
  const q=b.local({x,z,ground:h}),room=buildingRoomAt(q),prefix=b.name+' · '
  if(room&&room.z<8.36)return prefix+room.number+(room.z<2.13?(room.x>.85?' 独立卫生间':' 阳台'):'')
  if(room&&Math.abs(room.x)<1.1)return prefix+room.number+' 门前'
  const a=between(q.z)&&b.stairs.find(a=>a.dir*(q.x-a.edge)>=0&&a.dir*(q.x-a.end)<=0)
  return prefix+(a?a.name+' · ':'')+floorNumber(h)+' 楼'+(a?'':!h?'架空层':Math.abs(q.x)>b.roomEdge?'连廊':'走廊')
}

export function westHeight(x,z,h=0,r=.235,rooms){
  const canal=canalAt(x,z,.5)
  if(canal){
    const level=canal.height(x,z,h,r)
    if(level!==undefined)return level
  }
  if(h<STOREY-.3&&westFenceBlocked(x,z,r))return null
  const margin=.19+r
  const link=westDeckAt(x,z,h)
  if(link&&!link.owner){
    if(link.west)return z>=link.north+margin&&z<=link.south-margin?h:null
    const right=z<link.north+margin?link.entryRight:link.right
    return x>=link.left+margin&&x<=right-margin?h:null
  }
  const b=link?.owner??westAt(x,z)
  if(!b){
    if(h&&westLinkAt(x,z,.5))return null
    if(!h&&allWestRows.some(a=>x>=a.l-r&&x<=a.r+r&&z>=a.n-r&&z<=a.s+r))return 0
    return
  }
  const {posts,courtColumns,stairs,roomEdge,passage}=b
  const u=(x-b.x)/b.sx,v=(z-b.n)/b.sz
  if(h===b.deck){
    const a=b.terraces[x<b.x?0:1]
    const outside=a.side<0?x<a.left+margin:x>a.right-margin
    if(outside&&!allWestLinks.some(l=>(l.west===b&&a.side>0||l.east===b&&a.side<0)&&
      z>=l.north+margin&&z<=l.south-margin))return null
    if(z<a.north+margin||z>a.south-margin){
      const open=allWestLinks.some(l=>!l.west&&(z<b.z?l.southern===b:l.northern===b)&&
        x>=l.left+margin&&x<=(z<b.z?l.right:l.entryRight)-margin)
      if(!open)return null
    }
    if(a.south>b.s&&z>b.s-margin&&x>a.right-margin)return null
    if(link?.owner)return h
  }else if(h){
    if(x<b.l+margin||x>b.r-margin||z<b.n+margin||z>b.s-margin)return null
  }else if(posts.some(([px,pz])=>Math.abs(u-px)*b.sx<r+.18&&Math.abs(v-pz)*b.sz<r+.2))return null
  if(Math.abs(Math.abs(v-mid)-2.76)*b.sz<r+.08&&courtColumns.some(px=>Math.abs(u-px)*b.sx<r+.12))return null
  if(between(v)){
    const a=stairs.find(a=>onRun(a,u))
    if(a)return endStairHeight(a.dir*(u-a.flight),mid+a.dir*(v-mid),h,STOREY,TOP,step)
    if(h&&inWell(b,u,.32))return null
  }
  const level=Math.round(h/STOREY)*STOREY
  if(Math.abs(level-h)>.18||level<0||level>TOP)return null
  if(!level||v>=8.36&&v<=DEPTH-8.36)return level
  if(Math.abs(u)>roomEdge+.27)return level
  if(passage&&level===b.deck&&v>mid&&Math.abs(u-passage*4.7)<2.35-margin/b.sx)return level
  const room=buildingRoomAt({x:u,z:v,ground:level,building:b.name})
  return room?rooms?.height(room,b.name)??null:null
}

// Leave via the nearer end of a bridge. Keep the route in the current
// gallery until it reaches a full landing, even when starting in a room.
export function westRoute(p){
  const link=westDeckAt(p.x,p.z,p.ground)
  if(link?.canal)return link.exit(p.x,p.z)
  if(link&&!link.owner){
    const b=nearestWestEnd(link,p.x,p.z)
    const x=link.west?b.X(b===link.west?b.terrace:-b.terrace):(link.left+link.entryRight)/2
    const z=link.west?(link.north+link.south)/2:b===link.northern?b.s-.75:b.n+.75
    const axis=link.west?[p.x,z,p.ground]:[x,p.z,p.ground]
    return [axis,[x,z,p.ground],...westRoute({x,z,ground:p.ground})]
  }
  const b=link?.owner??westAt(p.x,p.z)
  if(!b)return
  const {stairs,roomEdge,terrace,courtColumns}=b
  let {x,z,ground:h}=b.local(p)
  const north=b.entryZ<b.n,exitGallery=north?9.5:17.9
  if(!h&&(north?z<=9.5:z>=17.9)&&Math.abs(x)<1.75)return [[b.x,b.entryZ,0],b.road]
  const path=[],push=(u,v,y)=>path.push([b.X(u),b.Z(v),y])
  const run=between(z)&&stairs.find(a=>onRun(a,x))
  const a=run||stairs.reduce((a,c)=>Math.abs(a.center-x)<Math.abs(c.center-x)?a:c)
  if(run){
    // If the player has started the upper half of a flight, return to its
    // half landing before crossing the centre rail and heading down.
    const level=Math.floor(h/STOREY+1e-7),half=(level+.5)*STOREY
    if(Math.abs(h-level*STOREY)<1e-6)push(a.center,z,h)
    else{
      const flat=Math.abs(h-half)<1e-6
      if(flat||(z-mid)*a.dir<0){
        push(a.half,flat?z:a.down,half)
        push(a.half,a.up,half)
      }
      h=level*STOREY
      push(a.center,a.up,h)
    }
  }else{
    const gallery=z<mid?9.5:17.9,room=buildingRoomAt(b.local(p))
    if(room&&room.z<8.36){
      x=room.cx
      const at=v=>room.sign>0?v:DEPTH-v
      if(room.z<2.13){
        // Clear the cistern and line up with the shower opening before
        // crossing the balcony. The south row is rotated through 180°.
        if(room.x>.85){
          const aisle=room.z<1.1?Math.min(room.x,1.56):room.x
          if(room.x>aisle)push(x+room.sign*aisle,z,h)
          push(x+room.sign*aisle,at(1.1),h)
        }
        push(x,at(1.1),h)
      }
      if(room.z<6.76)push(x,at(7.5),h)
      else if(Math.abs(room.x)>.12)push(x,z,h)
    }else if(Math.abs(x)>roomEdge){
      x=Math.sign(x)*terrace
      push(x,z,h)
    }else if(!h&&between(z)){
      const post=courtColumns.find(c=>Math.abs(c-x)<.46)
      if(post!==undefined){
        x=post+(Math.sign(x-post)||1)*.56
        push(x,z,0)
      }
    }
    push(x,gallery,h)
    if(h||gallery!==exitGallery)push(a.center,gallery,h)
  }
  for(let i=Math.round(h/STOREY);i>0;i--){
    const half=(i-.5)*STOREY
    push(a.center,a.down,i*STOREY)
    push(a.half,a.down,half)
    push(a.half,a.up,half)
    push(a.center,a.up,(i-1)*STOREY)
  }
  if(run||h||(north?z>=mid:z<mid))push(a.center,exitGallery,0)
  push(0,exitGallery,0)
  path.push([b.x,b.entryZ,0],b.road)
  return path
}
