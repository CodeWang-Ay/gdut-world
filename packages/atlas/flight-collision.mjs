import {Box3,Triangle,Vector3} from 'three'

const skin=.001,blockSize=24*3
const {min,max}=Math

// The atlases merge whole buildings, sometimes entire streets, into one
// indexed world-space mesh. Consecutive faces still belong to nearby parts.
// Bound small runs of faces without copying or reordering the render buffers.
function indexBlocks(vertices,indices){
  const bounds=new Float32Array(6*Math.ceil(indices.length/blockSize))
  for(let first=0,k=0;first<indices.length;first+=blockSize,k+=6){
    const end=min(first+blockSize,indices.length)
    let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity
    for(let i=first;i<end;i++){
      const j=indices[i]*3,x=vertices[j],y=vertices[j+1],z=vertices[j+2]
      x0=min(x0,x);x1=max(x1,x)
      y0=min(y0,y);y1=max(y1,y)
      z0=min(z0,z);z1=max(z1,z)
    }
    bounds[k]=x0;bounds[k+1]=y0;bounds[k+2]=z0
    bounds[k+3]=x1;bounds[k+4]=y1;bounds[k+5]=z1
  }
  return bounds
}

export function buildFlightCollision(camp,context){
  const meshes=[]
  // The sky follows the lens. Only the static campus and surrounding city
  // use these world-space buffers, not the player, labels or leaf sprites.
  for(const root of [camp,context]){
    if(!root)continue
    for(const mesh of root.children){
      if(!mesh.isMesh||mesh===root.userData.sky||mesh.isInstancedMesh)continue
      const g=mesh.geometry
      if(!g.boundingBox)g.computeBoundingBox()
      meshes.push({box:g.boundingBox,vertices:g.attributes.position.array,indices:g.index.array})
    }
  }
  // The outer rotor tip is 0.35 m from the centre, including bank and pitch.
  return buildMeshCollision(meshes,.36)
}

// Indexed surfaces in world space. University Town also uses this sweep
// for its fabric roofs and nets, alongside its existing solid colliders.
export function buildMeshCollision(meshes,radius){
  const region=new Box3(),triangle=new Triangle()
  const {a,b,c}=triangle
  function nearby(visit){
    const {min:lo,max:hi}=region
    for(const mesh of meshes){
      if(!region.intersectsBox(mesh.box))continue
      const {vertices,indices}=mesh
      const blocks=mesh.blocks??=indexBlocks(vertices,indices)
      for(let k=0;k<blocks.length;k+=6){
        if(blocks[k]>hi.x||blocks[k+3]<lo.x||blocks[k+1]>hi.y||blocks[k+4]<lo.y||
           blocks[k+2]>hi.z||blocks[k+5]<lo.z)continue
        const first=k/6*blockSize,end=min(first+blockSize,indices.length)
        for(let i=first;i<end;i+=3){
          a.fromArray(vertices,indices[i]*3)
          b.fromArray(vertices,indices[i+1]*3)
          c.fromArray(vertices,indices[i+2]*3)
          if(min(a.x,b.x,c.x)>hi.x||max(a.x,b.x,c.x)<lo.x||
             min(a.y,b.y,c.y)>hi.y||max(a.y,b.y,c.y)<lo.y||
             min(a.z,b.z,c.z)>hi.z||max(a.z,b.z,c.z)<lo.z)continue
          visit()
        }
      }
    }
  }

  const start=new Vector3(),delta=new Vector3(),normal=new Vector3()
  const point=new Vector3(),closest=new Vector3(),axis=new Vector3()
  let limit
  // Conservative advancement against both sides, edges and vertices. The
  // plane at the closest point separates the entire triangle from the sphere.
  // A crossing cannot happen before the sphere reaches that plane, even if
  // one boosted frame spans a whole room. Round grazing contacts down.
  function contact(){
    let t=0
    for(let i=0;i<12&&t<limit;i++){
      point.copy(start).addScaledVector(delta,t)
      triangle.closestPointToPoint(point,closest)
      axis.subVectors(point,closest)
      const d=axis.length()
      if(!(d>1e-10))return
      axis.divideScalar(d)
      const closing=-axis.dot(delta)
      if(closing<=1e-9)return
      if(d<=radius+1e-6||i===11){
        limit=t
        normal.copy(axis)
        return
      }
      t+=(d-radius)/closing
    }
  }
  function sweep(){
    region.min.copy(start).add(delta)
    region.max.copy(region.min).max(start)
    region.min.min(start)
    region.expandByScalar(radius)
    limit=1
    nearby(contact)
    return limit
  }
  function move(pose,dx,dy,dz){
    const floor=min(pose.y,1.8)
    start.copy(pose)
    delta.set(dx,dy,dz)
    for(let pass=0;pass<4&&delta.lengthSq()>1e-12;pass++){
      const t=sweep()
      start.addScaledVector(delta,t)
      if(t===1)break
      start.addScaledVector(normal,skin)
      delta.multiplyScalar(1-t).projectOnPlane(normal)
      // Deflection on a sloped surface must respect the flight floor too.
      start.y=max(start.y,floor)
      delta.y=max(delta.y,floor-start.y)
    }
    pose.x=start.x;pose.y=start.y;pose.z=start.z
  }
  // The boom retracts on its own line. Sliding the eye could peek around
  // a corner and draw the foreground aircraft through the intervening wall.
  move.trace=(pose,dx,dy,dz,hitNormal)=>{
    start.copy(pose)
    delta.set(dx,dy,dz)
    const t=delta.lengthSq()>1e-12?sweep():1
    if(t<1&&hitNormal)hitNormal.copy(normal)
    return t
  }
  // The walker can stand closer to foliage or a wall than the rotors fit.
  // Nudge the launch point out along the nearest surface, sweeping each
  // correction so a tight corner can never send the drone through a wall.
  move.place=pose=>{
    const origin=new Vector3().copy(pose)
    for(let pass=0;pass<8;pass++){
      point.copy(pose)
      region.set(point,point).expandByScalar(radius)
      let gap=radius
      nearby(()=>{
        triangle.closestPointToPoint(point,closest)
        const d=point.distanceTo(closest)
        if(d<gap){
          gap=d
          axis.subVectors(point,closest)
        }
      })
      if(gap>=radius)return true
      if(gap<1e-10)return false
      axis.multiplyScalar((radius+skin-gap)/gap)
      move(pose,axis.x,axis.y,axis.z)
      if(origin.distanceToSquared(pose)>.25)return false
    }
    return false
  }
  move.roof=Math.max(...meshes.map(mesh=>mesh.box.max.y))
  return move
}
