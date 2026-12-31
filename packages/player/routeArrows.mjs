import {BufferGeometry,Float32BufferAttribute,InstancedMesh,Matrix4,MeshBasicMaterial} from 'three'

// Reuse one set of road markings for every leg. Project each chevron onto
// the local lane, including the slopes on either side of a raised threshold.
export function routeArrows(scene,nav,walking=false){
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute([
    -.78,0,.28, 0,0,-.6, .78,0,.28, .78,0,.81, 0,0,-.07, -.78,0,.81
  ],3))
  geometry.setIndex([0,4,1,0,5,4,1,4,2,2,4,3])
  const mesh=new InstancedMesh(geometry,new MeshBasicMaterial({color:0xffcd3d,toneMapped:false}),12)
  mesh.name=walking?'导航 · 路面方向':'竞速 · 路面方向'
  mesh.frustumCulled=false
  const transform=new Matrix4()
  scene.add(mesh)
  function draw(p,path){
    let {x,z}=p,remaining=6,count=0
    for(const [u,v] of path){
      const dx=u-x,dz=v-z,distance=Math.hypot(dx,dz)
      while(remaining<=distance&&count<12){
        const a=x+dx*remaining/distance,b=z+dz*remaining/distance
        const h=walking?nav.level(a,b,p.y,.1):nav.driveLevel(a,b,undefined,.36)
        if(h!==null){
          transform.makeRotationY(Math.atan2(-dx,-dz)).setPosition(a,h+.075,b)
          mesh.setMatrixAt(count++,transform)
        }
        remaining+=7
      }
      if(count===12)break
      remaining-=distance
      x=u;z=v
    }
    mesh.count=count
    mesh.instanceMatrix.needsUpdate=true
  }
  function dispose(){
    mesh.removeFromParent()
    mesh.dispose()
    mesh.geometry.dispose()
    mesh.material.dispose()
  }
  return {draw,dispose}
}
