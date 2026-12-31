import {northeastGate as gate,northeastWidth,northeastBooth as booth} from './eastGatePlan.js'

export const northeastIsland={width:1,length:7}
// Centre each lane between the yellow island marking and the white edge line.
const edge=northeastWidth/2
const inner=northeastIsland.width/2+.09,outer=edge-.52
export const northeastLane=(inner+outer)/2,northeastLaneWidth=outer-inner
const approach=northeastIsland.length/2+2

// The map pin stays over the gate. Walkers can finish in either opening.
export function northeastDistance(p){
  const [t,d]=gate.local(p.x,p.z)
  return Math.hypot(Math.abs(t)-northeastLane,d)
}

export function alignNortheastVehicle(p){
  const [t,d]=gate.local(p.x,p.z)
  if(Math.abs(t)>northeastWidth/2||d< -gate.depth||d>13)return
  const heading=Math.cos(p.yaw-gate.yaw)
  // Leave traffic following the cross street at eastFork alone.
  if(d>approach&&Math.abs(heading)<.7)return
  const side=Math.abs(t)>1?Math.sign(t):heading>=0?1:-1
  const [x,z]=gate.world(side*northeastLane,d)
  Object.assign(p,{x,z,yaw:gate.yaw+(side>0?0:Math.PI)})
}

// Preserve the shared centreline for routing. Split only the final guidance
// and keep players already alongside the island on their current side.
export function northeastRoute(p,path){
  const result=[]
  let [t,d]=gate.local(p.x,p.z)
  for(const point of path){
    const [u,v]=gate.local(...point)
    if(Math.abs(u)<gate.half&&Math.min(d,v)<approach&&Math.max(d,v)>-approach){
      const direction=d>=v?1:-1
      const alongside=Math.abs(d)<=approach&&Math.abs(t)>northeastIsland.width/2
      const side=alongside?Math.sign(t):Math.sign(d)||direction
      const lane=side*northeastLane
      if(Math.abs(d)<=approach&&Math.abs(t)<northeastLane-.1){
        result.push(gate.world(lane,d))
        t=lane
      }
      for(const edge of [direction*approach,-direction*approach]){
        if((edge-d)*(edge-v)<0)result.push(gate.world(lane,edge))
      }
      if(Math.abs(v)<=approach){
        if(Math.hypot(t-lane,d-v)>.1)result.push(gate.world(lane,v))
        t=lane;d=v
        continue
      }
    }
    result.push(point);t=u;d=v
  }
  return result
}

// Keep the equipment and its collision shapes on the two pavements.
export const sheds=[
  {x:booth.x+1.15,z:-1.81,half:1.35,color:0x386bc3},
  {x:booth.x-1.6,z:-1.81,half:1.35,color:0x609fd7},
  {x:-edge-2.12,z:-6.2,half:1.76,color:0x7a81b8}
]
export const wall={x:booth.x+booth.w/2+2.65,z:-.44,w:5.3,d:.32}
export const desk={x:-edge-2.27,z:-6.42,w:1.58,d:.74}
export const board={x:-edge-.86,z:-7.15,w:.83,d:.59}
export const endPost={x:-gate.half,z:0,w:.73,d:.73}
export const cone={x:edge+.62,z:-3.65,w:.36,d:.36}
const solids=[booth,wall,desk,board,endPost,cone,{x:desk.x,z:desk.z+.72,w:.5,d:.48},
  {x:0,z:0,w:northeastIsland.width,d:northeastIsland.length}]
for(const {x,z,half} of sheds){
  const leg=half-.09
  for(const s of [-1,1])for(const v of [-1,1])solids.push({x:x+s*leg,z:z+v*leg,w:.09,d:.09})
  if(x>0)solids.push({x,z:z-leg,w:2.34,d:.35})
}
export function northeastPostBlocked(x,z,r){
  return solids.some(a=>Math.abs(x-a.x)<a.w/2+r&&Math.abs(z-a.z)<a.d/2+r)
}
