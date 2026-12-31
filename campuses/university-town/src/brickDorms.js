import {arcadeGate,dormBanner} from './dormArcade.js'
import {eastBuildings,eastStairHalf,isBrickDorm,stairViewX} from './eastDirectory.js'
import {enclosure} from './dormEnclosure.js'
import {buildEnclosure,dormFence,eastStairLintel} from './dormFence.js'
import {eastNodes} from './eastRoads.js'
import {dormX} from './campusDorm.js'
import {hallKit} from './campusHallKit.js'
import {dormExterior} from './dormLighting.js'
import {addCourtyard,courtyardFrame,courtyardApproach,courtyardHeight} from './courtyardDorm.js'
import {DEPTH,EAST,EAST_END} from './galleries.js'
import {WEST} from './westPaths.js'
import {STOREY,EAST_DECK,LINK_X,dormRoomAt,floorNumber} from './eastPaths.js'

// All meshes, room actions and walking queries use the same East 8 metre
// grid. Only the transform between the building and the site differs.
export const brickDorms=eastBuildings.filter(b=>isBrickDorm(b[5])).map(([x,z,w,d,,name])=>{
  const sx=w/82,sz=d/DEPTH,n=z-d/2,s=z+d/2,l=x-w/2,r=x+w/2
  const origin=r-39.8*sx
  const X=u=>origin+u*sx,Z=v=>n+v*sz
  const local=p=>({...p,area:'east',building:name,x:(p.x-origin)/sx,z:(p.z-n)/sz})
  const frame=courtyardFrame(name,true)
  // The east grille follows the balcony, not the wider third-floor deck.
  const fence={west:X(WEST.rail),east:X(LINK_X+2.08),half:name==='东三'?eastStairHalf*sz:0}
  return {name,l,r,n,s,z,sx,sz,X,Z,local,frame,fence,entry:stairViewX(name,r),entryZ:name==='东三'?z:eastNodes.eastTip[1],galleries:frame.galleries.map(Z)}
})
const [three,two,one]=brickDorms
const westEdge=three.l-3.1,westWall=two.X(WEST.center-2.35)
const eastWall=two.X(EAST_END)
const driveZ=eastNodes.eastTip[1],driveHalf=3.3
const gardenZ=(three.s+two.n)/2,gardenStart=eastNodes.walk[0]+5.5
export const brickCourt=enclosure()
const gardenGate=brickCourt.arcade(arcadeGate(two.fence.west,gardenZ,driveHalf-.26,-1,two.n-gardenZ,
  {shelter:true,gardenStart}))
brickCourt.arcade(arcadeGate(two.fence.west,driveZ,driveHalf-.26,-1,one.n-driveZ,{label:'东一 · 东二　西门'}))
brickCourt.arcade(arcadeGate(two.fence.east,driveZ,driveHalf,1,one.n-driveZ,{openOut:true,label:'东一 · 东二　东门'}))
// Only the passage beside the east stair opens onto the shared street.
const facesDrive=(b,side)=>b===two&&side>0||b===one&&side<0
export const brickDecks=[
  {left:westEdge,right:westWall,north:three.n,south:one.s,side:-1,rows:brickDorms},
  {left:eastWall,right:two.r+1.5,north:two.n,south:one.s,side:1,rows:[two,one]},
  // East 3 has its own east landing, with a closed south rail.
  {left:three.X(EAST_END),right:three.r,north:three.n,south:three.s,side:1,rows:[three]}
]
export function brickAt(x,z){
  if(x>=westEdge&&x<=one.r+1.5)return brickDorms.find(b=>z>=b.n&&z<=b.s&&x<=b.r+(b===three?0:1.5))
}
export function brickLink(x,z,h){
  if(h===EAST_DECK&&x>=westEdge&&x<=one.r+1.5)
    return brickDecks.find(a=>x>=a.left&&x<=a.right&&z>=a.north&&z<=a.south)
}
export function brickName(x,z,h){
  const b=brickAt(x,z),deck=brickLink(x,z,h)
  if(deck)return (b?.name??'东区')+(deck.side<0?' · 三楼西侧天桥':deck.rows.length===1?' · 三楼东侧平台':' · 三楼东侧天桥')
  if(!b)return
  const q=b.local({x,z}),room=dormRoomAt(q.x,q.z,h)
  if(room&&room.z<8.36)return b.name+' · '+room.number+(room.z<2.13?(room.x>.85?' 淋浴间':' 阳台'):'')
  if(room&&Math.abs(room.x)<1.1)return b.name+' · '+room.number+' 门前'
  if(!h&&(q.z<8.36||q.z>19.04))return b.name+' · 自行车停放区'
  return b.name+' · '+floorNumber(h)+' 楼'+(Math.abs(h/STOREY-Math.round(h/STOREY))>.001?'楼梯':'走廊')
}
const piers=[]
for(const a of brickDecks)for(const b of a.rows)
  for(const z of [b.n+.42,b.s-.42])for(const x of [a.left+.24,a.right-.24])piers.push([x,z])
const gardenPiers=[-1,1].map(side=>[westEdge+.58,gardenZ+side*gardenGate.post])
export function brickPost(x,z,r){
  if(x<westEdge-2||x>one.r+4+r||z<three.n-2||z>one.s+2)return false
  if(gardenPiers.some(([u,v])=>Math.hypot(x-u,z-v)<.28+r))return true
  if(brickCourt.blocked(x,z,r))return true
  for(const b of brickDorms){
    const {east,west,half}=b.fence
    if(z<b.n-r-.11||z>b.s+r+.11||x<west-r-.11||x>east+r+.22)continue
    if(x<=west+r+.11)return true
    if(z<=b.n+r+.11||z>=b.s-r-.11){
      if(!facesDrive(b,Math.sign(z-b.z))||x<=eastWall+r+.11)return true
    }
    const dz=Math.abs(z-b.z)
    if(Math.abs(x-east)<=.11+r&&dz>=half-r)return true
    if(half&&Math.abs(x-east)<=.22+r&&Math.abs(dz-half)<=.22+r)return true
  }
  return piers.some(([u,v])=>Math.abs(x-u)<r+.19&&Math.abs(z-v)<r+.19)
}
export function brickHeight(x,z,h,r,rooms){
  if(x<westEdge-.5||x>one.r+2||z<three.n-.5||z>one.s+.5)return
  const b=brickAt(x,z),deck=brickLink(x,z,h),margin=.2+r
  if(deck){
    if(z<deck.north+margin||z>deck.south-margin)return null
    if(deck.side<0?x<deck.left+margin:x>deck.right-margin)return null
    if(!b||(z<b.n+margin||z>b.s-margin)){
      if(deck.side<0?x>deck.right-margin:x<deck.left+margin)return null
    }
    if(deck.side<0&&b&&x>b.X(WEST.center-2.35)-margin&&Math.abs(z-b.z)>5.34*b.sz)return null
    return EAST_DECK
  }
  if(!h&&brickPost(x,z,r))return null
  if(!b){
    if(!h&&x>eastWall&&x<two.fence.east&&z>two.s&&z<one.n&&Math.min(z-two.s,one.n-z)<=r)return 0
    if(!h&&x>three.r&&x<three.r+1&&z>=three.n&&z<=three.s)return 0
    return h?null:undefined
  }
  const q=b.local({x,z})
  if(!h&&q.x<WEST.edge)return
  if(!h&&q.x<WEST.edge+.45)return null
  if(!h&&q.x>=EAST_END)return 0
  return courtyardHeight(b.frame,dormX+q.x,q.z,h,r,rooms)
}

// The two bridge systems are separate. Descend the nearest connected
// building's east stair and rejoin the public road network at grade.
export function brickRoute(p){
  const deck=brickLink(p.x,p.z,p.ground)
  const b=brickAt(p.x,p.z)??deck?.rows.reduce((a,b)=>Math.abs(p.z-a.z)<Math.abs(p.z-b.z)?a:b)
  if(!b||(!p.ground&&(p.x<b.l||p.x>b.r)))return
  const q=b.local(p),axis=dormX+LINK_X
  const path=deck||q.x<WEST.center-2.35
    ?[[dormX+q.x,9.5,q.ground],[axis,9.5,q.ground]]
    :courtyardApproach(b.frame,{...q,x:dormX+q.x},0,axis)
  const turn=dormX+(EAST.turn+EAST.end)/2
  for(let i=Math.round(path.at(-1)[2]/STOREY);i>0;i--){
    path.push([axis,15.1,i*STOREY],[turn,15.1,(i-.5)*STOREY],
      [turn,12.3,(i-.5)*STOREY],[axis,12.3,(i-1)*STOREY])
  }
  path.push([axis,DEPTH/2,0])
  const route=path.map(([x,z,h])=>[b.X(x-dormX),b.Z(z),h])
  if(b!==three)route.push([b.X(LINK_X),driveZ,0])
  return [...route,[b.entry,b.entryZ,0],
    [...(b===three?eastNodes.n14:eastNodes.eastTip),0]]
}

export function buildBrickDorms(scene,template,rooms){
  const updates=brickDorms.map(b=>addCourtyard(scene,template,b,rooms))
  const k=dormExterior(scene,'东一至东三 · 三楼天桥',0,0)
  const {out,box,column,sign}=k
  const clay=0xce8769,cream=0xece7d9,metal=0x435960
  const panels=hallKit(scene,'东一至东三 · 东楼梯围栏碰撞',0,0)
  panels.group.visible=false
  const grille={top:STOREY-.22,barrier:(...args)=>panels.out(0,...args)}
  buildEnclosure(k,panels,brickCourt)
  dormBanner(k,westEdge-.15,gardenZ)
  for(const [x,z] of gardenPiers){
    column(cream,x,3.2,z,.5,6.4,.5)
    column(0xdac9ac,x,.2,z,.56,.4,.56)
    column(cream,x,6.21,z,.64,.2,.64)
  }
  for(const b of brickDorms){
    const {east,half}=b.fence,inner=b.X(EAST_END)
    if(!half)dormFence(out,east,b.z,b.s-b.n,{...grille,alongZ:true})
    for(const side of [-1,1]){
      const end=side<0?b.n:b.s,post=b.z+side*half
      if(!facesDrive(b,side))dormFence(out,(east+inner)/2,end-side*.08*b.sz,east-inner,grille)
      if(!half)continue
      dormFence(out,east,(end+post)/2,Math.abs(end-post),{...grille,alongZ:true})
      out(cream,east,grille.top/2,post,.44,grille.top,.44)
      out(clay,east,.15,post,.46,.3,.46)
    }
    if(half)eastStairLintel(k,east,b.z,b.name)
  }
  panels.finish()
  function rail(x,z,u,v){
    const count=Math.ceil(Math.hypot(u-x,v-z)/2)
    for(const y of [.32,.58,.84,1.1])
      box(metal,(x+u)/2,EAST_DECK+y,(z+v)/2,Math.abs(x-u)+.06,.057,Math.abs(z-v)+.06)
    for(let i=0;i<=count;i++)box(cream,x+(u-x)*i/count,EAST_DECK+.56,z+(v-z)*i/count,.09,1.12,.09)
  }
  for(const {left,right,north,south,side,rows} of brickDecks){
    const edge=side<0?left:right,rim=edge-side*.13,inner=side<0?right:left
    const cx=(left+right)/2,cz=(north+south)/2
    out(cream,cx,EAST_DECK-.125,cz,right-left,.31,south-north)
    out(side<0?cream:clay,edge,EAST_DECK-.12,cz,.21,.46,south-north)
    rail(rim,north+.12,rim,south-.12)
    for(const z of [north+.12,south-.12])rail(left+.13,z,right-.13,z)
    for(let i=1;i<rows.length;i++)rail(inner,rows[i-1].s,inner,rows[i].n)
    for(const b of rows){
      sign(edge+side*.13,EAST_DECK+.66,b.z,5.2,.96,side*Math.PI/2,b.name+'栋　3F','','#435960')
      if(side===1){
        out(cream,cx,-.06,b.z,right-left,.17,b.s-b.n)
        k.floor([[left,b.n],[right,b.n],[right,b.s],[left,b.s]],.037,'#c9c8bc')
      }
    }
  }
  for(const [x,z] of piers){
    column(cream,x,3.2,z,.36,6.4,.36)
    column(clay,x,.36,z,.39,.72,.39)
  }
  k.finish()
  return p=>{for(const update of updates)update(p)}
}
