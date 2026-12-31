import {Ray,Vector3,Box3} from 'three'

// Atlas buildings, roofs and tree crowns are merged indexed triangles, not
// box primitives. Reuse the walk renderer's tile bounds, including distant
// tiles culled from the current view. Do not raycast the sky or HUD meshes.
export function dropSurface(nav,tiles,context){
  const surfaces=[...tiles.root.children,...context.children].filter(mesh=>
    mesh.isMesh&&!mesh.userData.indoor&&mesh.geometry.index&&mesh!==context.userData.sky
  ).map(mesh=>{
    const g=mesh.geometry
    if(!g.boundingBox)g.computeBoundingBox()
    return {box:g.boundingBox,ids:g.index.array,pos:g.attributes.position.array}
  }).filter(({box})=>box.max.y>.4)
  const ray=new Ray(),dest=new Vector3(),at=new Vector3(),region=new Box3()
  const a=new Vector3(),b=new Vector3(),c=new Vector3()
  function trace(origin,dx,dy,dz){
    const length=Math.hypot(dx,dy,dz)
    if(!length)return 1
    ray.origin.copy(origin)
    ray.direction.set(dx,dy,dz).divideScalar(length)
    dest.copy(ray.origin).addScaledVector(ray.direction,length)
    region.min.copy(ray.origin).min(dest)
    region.max.copy(ray.origin).max(dest)
    let hit=length
    for(const {box,ids,pos} of surfaces){
      if(!region.intersectsBox(box)||!ray.intersectsBox(box))continue
      for(let i=0;i<ids.length;i+=3){
        const j=ids[i]*3,k=ids[i+1]*3,l=ids[i+2]*3
        if(Math.max(pos[j+1],pos[k+1],pos[l+1])<region.min.y||
           Math.min(pos[j+1],pos[k+1],pos[l+1])>region.max.y||
           Math.max(pos[j],pos[k],pos[l])<region.min.x||Math.min(pos[j],pos[k],pos[l])>region.max.x||
           Math.max(pos[j+2],pos[k+2],pos[l+2])<region.min.z||Math.min(pos[j+2],pos[k+2],pos[l+2])>region.max.z)continue
        a.fromArray(pos,j);b.fromArray(pos,k);c.fromArray(pos,l)
        if(ray.intersectTriangle(a,b,c,false,at))hit=Math.min(hit,at.distanceTo(ray.origin))
      }
    }
    return hit/length
  }
  // The surrounding city (or Jieyang's ridge) is a single mesh spanning
  // the map. Only its parts above the campus skyline can limit the camera.
  const roof=Math.max(0,...tiles.root.children.map(m=>m.geometry?.boundingBox?.max.y??0))
  const towers=new Map()
  for(const {box,ids,pos} of surfaces){
    if(box.max.y<=roof)continue
    for(let i=0;i<ids.length;i+=3){
      const j=ids[i]*3,k=ids[i+1]*3,l=ids[i+2]*3
      if(Math.max(pos[j+1],pos[k+1],pos[l+1])<=roof)continue
      // Group by the walking grid's 42 m cells, retaining whole triangles.
      const key=Math.floor(pos[j]/42)+','+Math.floor(pos[j+2]/42)
      if(!towers.has(key))towers.set(key,new Box3())
      const bounds=towers.get(key)
      bounds.expandByPoint(a.fromArray(pos,j))
      bounds.expandByPoint(b.fromArray(pos,k))
      bounds.expandByPoint(c.fromArray(pos,l))
    }
  }
  function clearance(s,eye){
    let gap=s.y-roof
    if(gap<=0||!towers.size)return gap
    // Keep the entire chase arm clear even when looking towards a tower.
    const arm=Math.hypot(eye.x-s.x,eye.y-s.y,eye.z-s.z)
    for(const box of towers.values())gap=Math.min(gap,box.distanceToPoint(eye)-arm)
    return gap
  }
  return {trace,clearance,ground:(x,z)=>nav.level(x,z)??0}
}

// Score the original point of contact, then resume walking at the nearest
// exposed patch of land with a usable exit. Never put the player inside a
// closed building, below a bridge, on a roof, or in a lake.
export function safeLanding(nav,trace,impact,course){
  const {x,z,yaw}=impact
  function clear(u,v){
    const y=nav.level(u,v)
    if(!Number.isFinite(y))return
    if(trace({x:u,y:course.ceiling,z:v},0,y+1.15-course.ceiling,0)<1)return
    if(![[.6,0],[-.6,0],[0,.6],[0,-.6]].some(([dx,dz])=>
      Number.isFinite(nav.level(u+dx,v+dz,y))))return
    return {x:u,y,z:v,yaw,pitch:-.12}
  }
  const here=clear(x,z)
  if(here)return here
  for(const r of [1,2,3,5,8,12,18,26,36,50,68,90,122]){
    const samples=r<5?8:r<18?16:32
    for(let i=0;i<samples;i++){
      const a=i*2*Math.PI/samples
      const p=clear(x+Math.cos(a)*r,z+Math.sin(a)*r)
      if(p)return p
    }
  }
  return {...course.bullseye,yaw,pitch:-.12}
}
