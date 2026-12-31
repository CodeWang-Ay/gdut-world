import {DynamicDrawUsage,Group,LOD,Matrix4} from 'three'
import {bikeBatches,buildProps} from './props.js'

// Hide an individual frame or shadow without changing any other instance
// index. Preserve its translation so the rack's bounds don't grow to (0,0,0).
function hideInstance(mesh,i){
  mesh.instanceMatrix.array.fill(0,i*16,i*16+12)
  mesh.instanceMatrix.needsUpdate=true
}

export function collectParkedBikes(scene){
  const records=[],pose=new Matrix4()
  scene.traverse(mesh=>{
    mesh.userData.releaseBikeSolids?.()
    const batch=bikeBatches.get(mesh)
    if(!batch)return
    // Baked sun shadows don't follow a bike once it's taken. Its three
    // contact shadows belong to this instance, even in mixed prop batches.
    mesh.castShadow=false
    mesh.updateWorldMatrix(true,false)
    const {blue,ao,start,size}=batch
    mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    ao.instanceMatrix.setUsage(DynamicDrawUsage)
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,pose)
      const e=pose.premultiply(mesh.matrixWorld).elements
      if(!e[0]&&!e[2])continue
      // The prop faces +X, while the ride controller drives along -Z.
      records.push({x:e[12],y:e[13],z:e[14],yaw:Math.atan2(-e[0],-e[2]),blue,
        hide(){
          hideInstance(mesh,i)
          for(let j=0;j<size;j++)hideInstance(ao,start+i*size+j)
        }
      })
    }
  })
  return records
}

// Keep the detailed spokes in nearby tiles and rebuild just the changed tiles
// on a pickup/drop. Widely dispersed original racks can also use this LOD.
export function renderParkedBikes(scene,records,{relocated=true}={}){
  const tiles=new Map(),span=64
  function redraw(records){
    const next=new Map()
    for(const {x,y=0,z,yaw,pitch=0,blue,color} of records){
      const cx=(Math.floor(x/span)+.5)*span,cz=(Math.floor(z/span)+.5)*span
      const key=cx+','+cz
      if(!next.has(key))next.set(key,{cx,cz,bikes:[]})
      const green=color===0x15847d
      next.get(key).bikes.push({x:x-cx,y,z:z-cz,yaw:yaw+Math.PI/2,pitch,blue:!green&&!!blue,green})
    }
    for(const tile of next.values())tile.signature=JSON.stringify(tile.bikes)
    for(const [key,{lod,rack,signature}] of tiles){
      if(next.get(key)?.signature===signature){next.delete(key);continue}
      scene.remove(lod)
      // Geometry and contact texture are shared with the original racks.
      const materials=new Set()
      for(const mesh of rack.children){mesh.dispose();materials.add(mesh.material)}
      for(const material of materials)material.dispose()
      tiles.delete(key)
    }
    for(const [key,{cx,cz,bikes,signature}] of next){
      const lod=new LOD(),rack=new Group()
      lod.name='校园 · 停放单车'
      lod.position.set(cx,0,cz)
      buildProps(rack,{bikes,relocated})
      for(const mesh of rack.children){
        mesh.castShadow=false
        mesh.instanceMatrix.setUsage(DynamicDrawUsage)
      }
      lod.addLevel(rack,0)
      lod.addLevel(new Group(),120,.1)
      scene.add(lod)
      tiles.set(key,{lod,rack,signature})
    }
  }
  redraw(records)
  return redraw
}
