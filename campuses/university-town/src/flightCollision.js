import {Box3,Matrix4,Mesh,Raycaster,Vector3} from 'three'
import {buildMeshCollision} from '../../../packages/atlas/flight-collision.mjs'
import {flightGround,traceTerrain} from './flightTerrain.js'

const radius=.32,cell=24,skin=.001
const axes=['x','y','z']
const tile=x=>Math.floor(x/cell)

// Sweep the whole frame, including boosted movement. The inverse rows are
// the face normals, also valid for the sheared blocks used on staircases.
function component(v,inverse,i){
  return inverse?inverse[i]*v.x+inverse[i+4]*v.y+inverse[i+8]*v.z:v[axes[i]]
}
function sweepBox(item,start,delta,limit,normal){
  const {bounds,inverse}=item
  let enter=-Infinity,exit=Infinity,face,sign
  for(let i=0;i<3;i++){
    const axis=axes[i]
    const p=component(start,inverse,i)+(inverse?inverse[i+12]:0)
    const d=component(delta,inverse,i)
    const lo=bounds.min[axis]-p,hi=bounds.max[axis]-p
    if(Math.abs(d)<1e-10){
      if(lo>0||hi<0)return limit
      continue
    }
    const near=(d>0?lo:hi)/d,far=(d>0?hi:lo)/d
    if(near>enter){enter=near;face=i;sign=d>0?-1:1}
    exit=Math.min(exit,far)
    if(exit<enter||enter>=limit||exit<0)return limit
  }
  // A walking player may start closer to a wall than the flight clearance.
  // Allow escape and parallel motion, but never cross the nearest face.
  if(enter<0){
    let closest=Infinity,inward=false
    for(let i=0;i<3;i++){
      const axis=axes[i]
      const p=component(start,inverse,i)+(inverse?inverse[i+12]:0)
      const lo=p-bounds.min[axis],hi=bounds.max[axis]-p
      const scale=inverse?Math.hypot(inverse[i],inverse[i+4],inverse[i+8]):1
      const distance=Math.min(lo,hi)/scale
      if(distance>=closest)continue
      closest=distance
      face=i;sign=lo<hi?-1:1
      const d=component(delta,inverse,i)
      inward=d*sign < -1e-10
    }
    if(!inward||limit===0)return limit
    enter=0
  }
  if(inverse)normal.set(inverse[face],inverse[face+4],inverse[face+8]).normalize().multiplyScalar(sign)
  else normal.set(0,0,0).setComponent(face,sign)
  return enter
}

export function buildFlightCollision(scene){
  const pending=new Set()
  const surfaces=[]
  const grid=new Map(),matrix=new Matrix4(),size=new Vector3(),box=new Box3()
  function insert(mesh,door){
    const geometry=mesh.geometry
    if(!geometry.boundingBox)geometry.computeBoundingBox()
    const local=geometry.boundingBox
    box.copy(local).applyMatrix4(matrix)
    if(box.max.y<1.4||box.min.y>1801)return
    const e=matrix.elements
    local.getSize(size)
    const w=size.x*Math.hypot(e[0],e[1],e[2]),h=size.y*Math.hypot(e[4],e[5],e[6]),d=size.z*Math.hypot(e[8],e[9],e[10])
    // Ignore thin trim, wires, railing bars and tiny decorative instances.
    if((w>.28)+(h>.28)+(d>.28)<2||Math.min(w,h,d)<.001)return
    const item={low:box.min.y-radius,high:box.max.y+radius}
    if(door)item.door=door
    if(geometry.type==='ExtrudeGeometry'){
      // Preserve holes and curved outlines in decks and bridge slabs.
      item.surface=new Mesh(geometry,mesh.material)
      item.surface.matrixWorld.copy(matrix)
    }else if(e[1]||e[2]||e[4]||e[6]||e[8]||e[9]){
      const inv=matrix.clone().invert().elements
      item.inverse=inv
      item.bounds=local.clone()
      for(let i=0;i<3;i++){
        const padding=radius*Math.hypot(inv[i],inv[i+4],inv[i+8])
        item.bounds.min[axes[i]]-=padding
        item.bounds.max[axes[i]]+=padding
      }
    }else item.bounds=box.clone().expandByScalar(radius)
    box.expandByScalar(radius)
    for(let x=tile(box.min.x);x<=tile(box.max.x);x++)for(let z=tile(box.min.z);z<=tile(box.max.z);z++){
      const key=x+128*z
      if(!grid.has(key))grid.set(key,[])
      grid.get(key).push(item)
    }
  }
  function visit(node){
    if(node.userData.flightLazy&&!node.children.length)pending.add(node)
    if(node.isCamera||node.userData.skipFlightCollision||node.userData.isPlayerVehicle||['玩家','校园 · 同学','广工 · 共享单车'].includes(node.name))return
    if(node.isMesh&&node.userData.flightSurface){
      // Only opt-in static meshes. Never change the local render buffers.
      const g=node.geometry,position=g.attributes.position.clone().applyMatrix4(node.matrixWorld)
      surfaces.push({box:new Box3().setFromBufferAttribute(position),vertices:position.array,indices:g.index.array})
    }else if(node.isMesh&&['BoxGeometry','CylinderGeometry','ExtrudeGeometry'].includes(node.geometry.type)){
      if(node.isInstancedMesh){
        for(let i=0;i<node.count;i++){
          const {flightDoors,closedMatrices}=node.userData
          if(flightDoors)matrix.fromArray(closedMatrices,i*16)
          else node.getMatrixAt(i,matrix)
          matrix.premultiply(node.matrixWorld)
          insert(node,flightDoors?.[i>>1])
        }
      }else{
        matrix.copy(node.matrixWorld)
        insert(node)
      }
    }
    node.children.forEach(visit)
  }
  scene.updateMatrixWorld(true)
  visit(scene)
  const meshCollision=buildMeshCollision(surfaces,radius)

  const start=new Vector3(),delta=new Vector3(),normal=new Vector3(),ray=new Raycaster()
  function begin(pose,dx,dy,dz){
    for(const group of pending){
      if(!group.children.length)continue
      group.updateWorldMatrix(true,true)
      visit(group)
      pending.delete(group)
    }
    start.copy(pose)
    delta.set(dx,dy,dz)
  }
  // A sweep returns the first contact along the segment. The movement
  // resolver also uses its normal to slide along the remaining distance.
  function sweep(){
    const length=delta.length()
    const low=Math.min(start.y,start.y+delta.y),high=Math.max(start.y,start.y+delta.y)
    let t=meshCollision.trace(start,delta.x,delta.y,delta.z,normal)
    const x0=tile(Math.min(start.x,start.x+delta.x)),x1=tile(Math.max(start.x,start.x+delta.x))
    const z0=tile(Math.min(start.z,start.z+delta.z)),z1=tile(Math.max(start.z,start.z+delta.z))
    for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){
      const items=grid.get(x+128*z)
      if(!items)continue
      for(const item of items){
        if(item.door?.progress===1)continue
        if(item.low>high||item.high<low)continue
        if(!item.surface){
          t=sweepBox(item,start,delta,t,normal)
          continue
        }
        ray.ray.origin.copy(start)
        ray.ray.direction.copy(delta).normalize()
        ray.far=length*t+radius
        const hit=ray.intersectObject(item.surface,false)[0]
        if(hit){
          const n=hit.face.normal.transformDirection(item.surface.matrixWorld)
          const approach=-n.dot(ray.ray.direction)
          if(approach>0){
            const time=Math.max(0,hit.distance-radius/approach)/length
            if(time<t){t=time;normal.copy(n)}
          }
        }
      }
    }
    return t
  }

  function moveFlight(pose,dx,dy,dz){
    begin(pose,dx,dy,dz)
    for(let pass=0;pass<4&&delta.lengthSq()>1e-12;pass++){
      // A slide against an inclined net can point down into the turf.
      // Apply the floor to each remaining leg before testing obstacles.
      const ground=flightGround(start.x+delta.x,start.z+delta.z)
      if(ground>0)delta.y=Math.max(delta.y,ground+.33-start.y)
      const t=sweep()
      start.addScaledVector(delta,t)
      if(t===1)break
      start.addScaledVector(normal,skin)
      delta.multiplyScalar(1-t).projectOnPlane(normal)
    }
    // A wall can shorten the leg and leave the aircraft higher on a bank.
    const ground=flightGround(start.x,start.z)
    if(ground>0)start.y=Math.max(start.y,ground+.33)
    pose.x=start.x;pose.y=start.y;pose.z=start.z
  }
  // Keep a chase camera on the line between its target and requested
  // position. Sliding here would let it see around a wall or a corner.
  moveFlight.trace=(pose,dx,dy,dz)=>{
    begin(pose,dx,dy,dz)
    return delta.lengthSq()>1e-12?traceTerrain(start,delta,sweep()):1
  }
  return moveFlight
}
