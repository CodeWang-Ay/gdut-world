import * as T from 'three'
import {boxKit} from './materials.js'
import {buildEast8} from './east8.js'
import {buildWestWing,westGroundRail} from './westWing.js'
import {buildDormStairs} from './westStair.js'
import {balconies} from './eastLink.js'
import {distantDorm,dormX,detailedDorm} from './campusDorm.js'
import {east8Parking,parkingFenceSides,parkingPlan,buildParking} from './bikeParking.js'
import {STOREY,TOP,galleryHeight,dormRoomAt} from './eastPaths.js'
import {WEST,westHeight} from './westPaths.js'
import {DEPTH,EAST_END,EAST,MIDDLE} from './galleries.js'

// Measure every repeat from the centre of the north façade, as in East 8.
export function courtyardBays(name,north){
  const frontage=parkingFenceSides(name)
  return east8Parking.map(({left,right,north:n,south:s},i)=>{
    const bay=parkingPlan(name+(i?'南区':'北区'),dormX+left,dormX+right,north+n,north+s)
    const side=i?1:-1
    if(frontage.includes(side))bay.fence={side,z:side<0?bay.north+.08:bay.south-.08}
    return bay
  })
}

export function courtyardFrame(name,brick=false){
  return {name,n:0,z:DEPTH/2,brick,bays:courtyardBays(name,0),galleries:[9.5,17.9]}
}

// Build the materials, tiled galleries, door atlas and stairs only once.
// The continuous third-floor decks and the open ground entrances belong
// to eastBridges. Only East 8 has the street gate.
export function courtyardTemplate(){
  const group=new T.Group()
  const bindShell=buildEast8(group,{shared:true})
  buildDormStairs(group)
  buildWestWing(group,true,false)
  const {box,line,done}=boxKit(group,16)
  balconies(box,line,true)
  done()
  // The brick buildings have no low beam below their west balconies.
  return {group,bindShell,west:westGroundRail(),brickWest:westGroundRail({sharedDeck:false})}
}

export function addCourtyard(scene,template,b,rooms){
  // Apply the footprint to the whole building, including parking and rooms.
  if(b.frame){
    const parent=new T.Group()
    parent.name=b.name+(b.frame.brick?' · 红砖宿舍':' · 宿舍院落')
    parent.position.set(b.X(-dormX),0,b.n)
    parent.scale.set(b.sx,1,b.sz)
    scene.add(parent)
    const update=addCourtyard(parent,template,b.frame,rooms)
    return p=>{
      const q=b.local(p)
      q.x+=dormX
      update(q)
    }
  }
  const near=template.group.clone()
  near.add((b.brick?template.brickWest:template.west).clone())
  near.name=b.name+' · 双排宿舍'
  near.traverse(o=>{o.name=o.name.replace('东八',b.name)})
  if(b.brick){
    // Colour only the cloned facade instances. The other buildings keep
    // their original buffers, even when a balcony is temporarily removed.
    const facade=near.getObjectByName(b.name+' · 宿舍立面')
    const tint=new T.Color()
    const palette=new Map([[0x65988d,0xce8769],[0x498683,0xce8769],[0xdd9074,0xce8769],
      [0x939586,0xa5a699],[0xfaf2dc,0xece7d9],[0xd5d4c7,0xece7d9]])
    for(let i=0;i<facade.count;i++){
      facade.getColorAt(i,tint)
      const color=palette.get(tint.getHex())
      if(color!==undefined)facade.setColorAt(i,tint.setHex(color))
    }
  }
  near.position.set(dormX,.027,b.n)
  scene.add(near)
  const far=distantDorm(scene,b.n,b.name,b.brick)
  rooms.register(b.name,near,template.bindShell(near),far)
  const parking=b.bays.map(plan=>buildParking(scene,plan))
  return p=>{
    near.visible=detailedDorm(p,b.z,90)
    far.visible=!near.visible
    for(const update of parking)update(p.x,p.z,p.aerial||p.y>12)
  }
}

// Use the same local stair runs, wells and column clearances as East 8.
// Both parking bays remain accessible from the inner galleries.
export function courtyardHeight(b,x,z,h,r,rooms){
  const u=x-dormX,v=z-b.n
  if(h&&(v<.22+r||v>DEPTH-.22-r||u<WEST.edge+.22+r))return null
  if(u>=EAST_END){
    if(!h&&(Math.abs(z-b.z)<2.32||u>39.65+r))return 0
    if(u>39.65-.2-r)return null
    return h
  }
  if(!h&&u<WEST.edge)return 0
  if(!h&&u>WEST.flight&&(v<8.36||v>19.04)){
    if(Math.abs(u)>EAST_END-.34)return null
    return b.bays.some(bay=>bay.blocked(x,z,r))?null:0
  }
  if(h&&(v<8.36||v>19.04)){
    const bay=dormRoomAt(u,v,h)
    if(bay)return rooms?.height(bay,b.name)??null
  }
  if(u<=WEST.end)return westHeight(u,v,h,null,STOREY,TOP,false)
  if(v<8.36||v>19.04)return null
  return galleryHeight(u,v,h,false)
}

// Finish an interrupted flight at its full landing, then follow a gallery.
// The east stair is the same switchback rotated through half a turn.
export function courtyardApproach(b,p,target,axis){
  let {x,z,ground:h}=p
  const path=[]
  const stair=[WEST,MIDDLE,EAST].find(a=>x-dormX>=Math.min(a.flight,a.end)&&x-dormX<=Math.max(a.flight,a.end))
  if(stair&&Math.abs(h/STOREY-Math.round(h/STOREY))>.00001){
    const base=Math.floor(h/STOREY),up=base<target
    const side=stair===EAST?-1:1
    const from=b.z+(up?1:-1)*side*1.4,to=2*b.z-from
    const turn=dormX+(stair.turn+stair.end)/2,half=(base+.5)*STOREY
    if(Math.abs(h-half)<.001||(z-b.z)*(from-b.z)>0){
      if(Math.abs(h-half)>.001)path.push([turn,from,half])
      path.push([turn,to,half])
    }
    x=dormX+stair.center
    z=to
    h=(base+Number(up))*STOREY
    path.push([x,z,h])
  }
  const cross=b.galleries[Number(z>b.z)]
  const room=dormRoomAt(x-dormX,z-b.n,h)
  if(room&&room.z<8.36){
    // Return to the centre aisle before going through the narrow doorway.
    x=dormX+room.cx
    if(room.z<2.13)path.push([x,b.z+room.sign*(1.12-DEPTH/2),h])
    if(room.z<7.5)path.push([x,b.z+room.sign*(7.5-DEPTH/2),h])
  }
  // Thread the gap beside a pillar before crossing a row of parked bikes.
  const bay=!h&&b.bays.find(a=>z>=a.north&&z<=a.south&&x>a.left&&x<a.right)
  if(bay){
    const mid=(bay.north+bay.south)/2,sign=Math.sign(cross-mid)
    if((z-mid)*sign<3.3){
      const slot=Math.round((x-bay.left)/bay.pitch)
      const gap=bay.left+slot*bay.pitch+(slot===8?-.95:.95)
      path.push([x,mid,0],[gap,mid,0])
      x=gap
    }
  }
  if(x>=dormX+EAST.flight&&Math.abs(z-b.z)<2.3)path.push([axis,z,h])
  else path.push([x,cross,h],[axis,cross,h])
  return path
}
