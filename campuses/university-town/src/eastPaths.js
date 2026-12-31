import {isSplitDorm,northBayLimit,splitNumber,splitBays} from './eastDirectory.js'
import {westLayouts} from './westDirectory.js'
import {roomNumber} from './east8.js'
import {east8Parking} from './bikeParking.js'
import {CROSS,EAST,MIDDLE,EAST_END,DEPTH,courtPosts} from './galleries.js'
import {stairBlocked} from './canteenPlan.js'
import {edgeX} from './eastBoundary.js'
import {WEST,nearWest,westHeight,endStairHeight} from './westPaths.js'
// Metres in the East 8 frame. The centre of the sealed north facade is (0,0).
// Height distinguishes stacked rooms and opposing flights at the same X,Z.
export const STOREY=3.3
export const EAST_DECK=2*STOREY
export const FLOORS=7,TOP=(FLOORS-1)*STOREY
export const FIFTH=4*STOREY
export const CANTEEN_Z=-24
export const LINK_X=37.45, EXIT_Z=33.15, ROAD_Z=-9.65, LANE_X=45.5
export const LINK_END=EXIT_Z+3.05
// Beyond the last wall and columns the paving has no enclosed sides.
// Include the player radius around the outside of the paved footprint.
export const inPassage=z=>z>DEPTH+.4&&z<LINK_END+.4
export const inLink=(x,z)=>x>34.65 && x<40.16 && z>0
export const onLane=(x,z)=>x>=40.16 && z>=0
export const isEastStair=(x,z)=>x>=EAST.end&&x<=EAST.flight&&z>10.65&&z<16.75
export const floorNumber=y=>1+Math.round(y/STOREY)
const parcels=[-5.95,-10.8,-24.95,16.1,26.8].map(x=>[x-.42,x+.42,8.12,8.70])
export const within=(x,z,items,radius)=>items.some(([left,right,near,far])=>
  x>left-radius&&x<right+radius&&z>near-radius&&z<far+radius)

// On the ground storey both sides of the stair are paved right across.
// Upstairs the courts are open to the sky, with a guarded bridge beside
// the stairs and another return at the east end.
export function galleryHeight(x,z,previous,hasParcels=true){
  if(z>10.65&&z<16.75&&x>MIDDLE.flight-.25&&x<MIDDLE.end+.25)
    return endStairHeight(x,z,previous,STOREY,TOP,MIDDLE)
  if(z>10.65&&z<16.75&&x>EAST.end-.25&&x<EAST.flight+.25)
    return endStairHeight(WEST.flight+EAST.flight-x,DEPTH-z,previous,STOREY,TOP)
  const level=Math.round(previous/STOREY)*STOREY
  if(Math.abs(level-previous)>.19)return null
  if(z<=10.65){
    if(hasParcels&&level===FIFTH&&within(x,z,parcels,.18))return null
    return level
  }
  if(z>=16.75)return level
  if(x<CROSS+.29||x>MIDDLE.end&&x<EAST.end){
    if(level>0||x< -29.41)return null
    for(const [px,pz,drain] of courtPosts){
      if(Math.abs(x-px)<.38&&Math.abs(z-pz)<.35)return null
      if(drain&&Math.hypot(x-px-.07,z-pz-drain*.252)<.27)return null
    }
  }
  return level
}
// Both rows use the 532 frame. The odd row faces the opposite gallery.
export function dormRoomAt(x,z,ground,northLimit){
  if(!(ground>=STOREY&&ground<=TOP)||z<0||z>DEPTH||z>10.83&&z<16.57)return
  // Round from the first bay so even and odd rows share the same door grid.
  const limit=northLimit??7
  const floor=floorNumber(ground),bay=Math.round(x/4.7+limit)-limit
  if(Math.abs(bay)>limit||Math.abs(ground-(floor-1)*STOREY)>.001)return
  const back=z>DEPTH/2,sign=back?-1:1,cx=bay*4.7
  return {number:roomNumber(floor,bay,back,northLimit!=null),cx,ground,sign,x:sign*(x-cx),z:back?DEPTH-z:z}
}
// The two wings share a door atlas. Skip the terraces and the gap when
// numbering rooms, including those on the opposite (rotated) gallery.
export function buildingRoomAt({x,z,ground,building}){
  const west=westLayouts.get(building)
  if(west){
    const bay=dormRoomAt(x,z,ground,west.limit)
    if(west.passage&&ground===2*STOREY&&bay?.sign===-1&&bay.cx===west.passage*4.7)return
    return bay
  }
  if(!isSplitDorm(building))return dormRoomAt(x,z,ground,northBayLimit(building))
  const bay=Math.round(x/4.7)
  if(!splitBays.includes(bay))return
  const room=dormRoomAt(x,z,ground,splitBays.at(-1))
  if(room)room.number=splitNumber(floorNumber(ground),bay,room.sign<0)
  return room
}
export function roomHeight(bay,leaf,colliders){
  if(!leaf||bay.z<.25||Math.abs(bay.x)>2.15)return null
  if(leaf.open&&bay.z>6.76&&Math.abs(bay.x+.644+.532*(8.095-bay.z))<.245)return null
  if(bay.z>7.83&&(Math.abs(bay.x)>.427||!leaf.open))return null
  return within(bay.x,bay.z,colliders,.18)?null:bay.ground
}
export function createEastPaths({room,canteen,street,door,west,rooms}){
  return function groundAt(x,z,previous=0){
    if(x< -42||z< -74||z>46)return null
    // Match the diagonal fence and the recessed campus gate on the road.
    const gateApproach=Math.abs(z-ROAD_Z)<=4.31
    if(x>edgeX(z)-(gateApproach?1.8:.78)||x>51&&!gateApproach)return null
    if(!previous&&inPassage(z)&&x<40.16)return 0
    if(z>-.72 && x>=EAST_END){
      if(previous===0){
        if(x>=40.16)return within(x,z,street.colliders,.23)?null:0
        if(x>=38.99)return null
        if(x>=35.94)return z>.43&&z<=LINK_END?0:null
      }else if(x>=35.52){
        if(x>39.17||z<.45||z>DEPTH-.45&&(previous!==EAST_DECK||z>LINK_END||x<35.79))return null
        return previous
      }
      return z>=8.36&&z<=19.04?previous:null
    }
    if(previous===0&&x>WEST.flight&&z>=0&&(z<8.36||z>19.04)){
      if(Math.abs(x)>EAST_END-.34||z<.49)return null
      return east8Parking[z<8.36?0:1].blocked(x,z)?null:0
    }
    if(previous>0&&(z<8.36||z>19.04)){
      const bay=dormRoomAt(x,z,previous)
      if(bay){
        const leaf=bay.number===532?door:rooms?.doorFor(bay.number)
        return roomHeight(bay,leaf,room.colliders)
      }
    }
    if(nearWest(x,z))return westHeight(x,z,previous,west,STOREY,TOP)
    if(z>=8.36&&z<=19.04)return galleryHeight(x,z,previous)
    if(z>19.04)return null
    // No north-facing entrance, even in the central bay of the first floor.
    if(z>-.72)return null
    if(z<CANTEEN_Z+7){
      const local=z-CANTEEN_Z
      if(stairBlocked(x,local,previous))return null
      if(within(x,local,canteen.colliders,.216))return null
      const y=canteen.heightAt(x,local,previous)
      if(y==null||Math.abs(y-previous)>.265)return null
      if(y>.01||local<=0)return y
    }
    if(within(x,z,street.colliders,.23))return null
    return 0
  }
}
