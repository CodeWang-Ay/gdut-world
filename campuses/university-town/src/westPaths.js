import {DEPTH,EAST_END,SIDE_RUN,SIDE_SPAN} from './galleries.js'
// Both the western and central stair start towards the east.
// Positive Z faces the odd-numbered row.
export const WEST={center:-37.6,edge:-42.34,flight:-EAST_END,turn:-EAST_END+SIDE_RUN,end:-EAST_END+SIDE_SPAN,mid:DEPTH/2,
  evenWall:8.1,oddWall:19.3,rail:-42.16,quilt:13.85,rack:10.56}
export const columns=[[-35.76,10.91],[-35.76,16.49],[-39.59,10.91],[-39.59,16.49]]
export const nearWest=(x,z)=>x<=WEST.end && z>-.72
export const isWestStair=(x,z)=>x>=WEST.flight && x<=WEST.end && z>10.65 && z<16.75
export const isTerrace=(x,z)=>x< -39.97 && z>=0 && z<=DEPTH
export function restroomSide(x,z){
  if(Math.abs(x-WEST.center)>2.35)return null
  if(z>=0&&z<WEST.evenWall)return 'even'
  if(z>WEST.oddWall&&z<2*WEST.mid)return 'odd'
  return null
}
export function roomLocal(x,z,side){
  const sign=side==='odd'?-1:1
  return {x:(x-WEST.center)*sign,z:WEST.mid+(z-WEST.mid)*sign}
}
export const washroomDoor=(x,z)=>Math.abs(x-WEST.center)<.448 && (Math.abs(z-WEST.evenWall)<.32||Math.abs(z-WEST.oddWall)<.32)

// All three stairs use this frame. The east stair is rotated by 180 degrees
// so that its up flight is on the even side when approaching from outside.
export function endStairHeight(x,z,previous,storey,top,step=WEST){
  if(z<11.36||z>16.04||x>step.end-.33)return null
  if(x<step.turn+.30&&Math.abs(z-step.mid)<.35)return null
  const north=z<step.mid
  const t=Math.min(1,Math.max(0,(x-step.flight)/(step.turn-step.flight)))
  const offset=(north?-1:1)*t*storey/2
  const y=storey*Math.round((previous-offset)/storey)+offset
  if(y<-.001||y>top+.001||Math.abs(y-previous)>.18)return null
  if((north&&previous===0)||(!north&&previous===top))return null
  return y
}

export function westHeight(x,z,previous,west,storey,top,interiors=true){
  const step=WEST
  if(isWestStair(x,z))return endStairHeight(x,z,previous,storey,top)
  const floor=storey*Math.round(previous/storey)
  if(Math.abs(floor-previous)>.19)return null
  // The shared balcony passes the outside walls of both washrooms.
  if(x< -39.95){
    if(x<step.rail+.27||z<.43||z>DEPTH-.43&&(floor!==2*storey||z>DEPTH))return null
    if((z<8.36||z>19.04)&&x> -40.19)return null
    if(interiors&&floor===4*storey&&x< -41.04&&Math.abs(z-step.rack)<.94)return null
  }else if(z<8.36||z>19.04){
    if(!interiors)return null
    const side=z<8.36?'even':'odd'
    const local=roomLocal(x,z,side)
    if(local.z<.29||Math.abs(local.x)>2.09)return null
    if(local.z>=7.78&&!washroomDoor(x,z))return null
    if(west?.blocked(local.x,local.z))return null
    return floor
  }
  if(x>step.flight && z>10.65 && z<16.75)return null
  if(x<=step.flight){
    for(const [px,pz] of columns)if(Math.hypot(px-x,pz-z)<.466)return null
    if(x>step.flight-.25&&z>10.65&&z<16.75)return endStairHeight(x,z,previous,storey,top)
  }
  return floor
}
