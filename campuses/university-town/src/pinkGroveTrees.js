import * as T from 'three'
import {InstanceBatch,paint,randomSource} from './materials.js'
import {buildGroveBraces} from './pinkGroveBraces.js'
import {buildCloseBlooms} from './pinkGroveBlooms.js'
import {buildDistantBlooms} from './pinkGrovePetals.js'
import {groveTrunk,growCrown} from './pinkGroveStructure.js'

function bark(){
  const rnd=randomSource(51557)
  return paint(384,768,(c,w,h)=>{
    c.fillStyle='#dbcac2'
    c.fillRect(0,0,w,h)
    for(let i=0;i<8600;i++){
      const x=w*rnd(),y=h*rnd(),len=3+rnd()**4*104
      c.lineWidth=.6+rnd()**3*5
      c.strokeStyle=rnd()<.58?'#59352d28':'#fff4da43'
      c.beginPath()
      c.moveTo(x,y)
      c.quadraticCurveTo(x+5*rnd(),y+.44*len,x+5*rnd()-2,y+len)
      c.stroke()
    }
  })
}

// Continuous tapered tubes share a ring at each change of direction. Carry
// the local frame along a limb to avoid seams where the bough bends upward.
function woodwork(sides){
  const points=[],uv=[],colors=[],indices=[]
  const normal=new T.Vector3(),binormal=new T.Vector3(),axis=new T.Vector3(),p=new T.Vector3()
  function add(line,radii,ink,white=false){
    let height=0
    normal.set(1,0,0)
    for(let j=0;j<line.length;j++){
      const here=line[j],last=line[j-1]??here,next=line[j+1]??here
      height+=here.distanceTo(last)
      axis.subVectors(next,last).normalize()
      if(Math.abs(normal.dot(axis))>.98)normal.set(0,0,1)
      binormal.crossVectors(axis,normal).normalize()
      normal.crossVectors(binormal,axis)
      for(let k=0;k<=sides;k++){
        const i=points.length/3,a=k*Math.PI*2/sides
        const r=radii[j]*(1+.047*Math.cos(3*a+j*.68)+.028*Math.sin(5*a-j))
        p.copy(here).addScaledVector(normal,Math.cos(a)*r).addScaledVector(binormal,Math.sin(a)*r)
        if(white&&j===line.length-1)p.y+=.02*Math.sin(4*a)+.023*Math.cos(3*a)
        points.push(p.x,p.y,p.z)
        uv.push(k/sides,height*.62)
        colors.push(ink.r,ink.g,ink.b)
        if(j>0&&k>0){
          const prev=i-sides-1
          indices.push(prev-1,prev,i,i,i-1,prev-1)
        }
      }
    }
    // Cap the ends so thin shoots cannot leave a gap in a larger branch.
    const end=points.length/3-sides-1,start=end-(line.length-1)*(sides+1)
    for(let k=1;k<sides-1;k++){
      indices.push(start,start+k+1,start+k,end,end+k,end+k+1)
    }
  }
  function mesh(material){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(points,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.setIndex(indices)
    g.computeVertexNormals()
    return new T.Mesh(g,material)
  }
  return {add,mesh}
}

export function buildPinkGroveTrees(scene,trees,night,lens){
  const group=new T.Group()
  group.name='教六 · 粉花林'
  group.userData.skipFlightCollision=true
  scene.add(group)
  const wood=woodwork(7),shoots=woodwork(4),trunks=woodwork(14)
  const twigs=new InstanceBatch(new T.CylinderGeometry(.58,1,1,3,1,true),new T.MeshLambertMaterial())
  const pose=new T.Object3D(),up=new T.Vector3(0,1,0),axis=new T.Vector3()
  const supports=[],flowers=[],extent=new T.Box3()
  const white=new T.Color(0xfffcf6).multiplyScalar(1.36)
  for(const tree of trees){
    const trunk=groveTrunk(tree)
    const {base,wash,anchor,fork,radius,seed}=trunk
    extent.expandByPoint(base)
    extent.expandByPoint(new T.Vector3(tree.x,tree.y+tree.h,tree.z))
    const ink=new T.Color([0x896b63,0x906e5e,0x786059,0x846453][seed&3])
    // Let the wash overlap the darker wood, with a hand-brushed upper edge.
    const root=base.clone().setY(base.y-.18)
    const shoulder=anchor.clone().lerp(fork,.67)
    const junction=fork.clone().setY(fork.y+.067)
    trunks.add([root,base,wash,anchor,shoulder,fork,junction],
      [1.39,1.23,1.07,1,1.025,.95,.58].map(n=>n*radius),ink)
    trunks.add([root,base,wash],[1.43,1.29,1.14].map(n=>n*radius),white,true)
    if(tree.brace)supports.push(trunk)
    growCrown(trunk,(line,radii)=>{
      const segments=radii[0]<=.016?shoots:wood
      segments.add(line,radii,ink)
    },(start,end,r)=>{
      axis.subVectors(end,start)
      pose.position.copy(start).lerp(end,.5)
      pose.scale.set(r,axis.length()+.006,r)
      pose.quaternion.setFromUnitVectors(up,axis.normalize())
      pose.updateMatrix()
      twigs.add(pose.matrix,ink)
    },flower=>flowers.push(flower))
  }
  function attach(mesh,name){
    mesh.name=group.name+' · '+name
    mesh.castShadow=mesh.receiveShadow=true
    group.add(mesh)
    return mesh
  }
  const barkMaterial=new T.MeshLambertMaterial({map:bark(),vertexColors:true})
  attach(trunks.mesh(barkMaterial),'白刷树干')
  attach(wood.mesh(barkMaterial),'分叉骨架枝')
  const sprays=attach(shoots.mesh(barkMaterial),'细枝')
  const fine=attach(twigs.mesh(),'枝梢')
  const poles=buildGroveBraces(group,supports)
  const distant=buildDistantBlooms(group,flowers,night)
  const close=buildCloseBlooms(group,flowers)

  const camera=new T.Vector3(),frustum=new T.Frustum(),projection=new T.Matrix4()
  function prepare(view){
    camera.set(view.x,view.y??(view.ground??0)+1.62,view.z)
    const zoom=.613/Math.tan((view.fov??63)*Math.PI/360)
    const distance=extent.distanceToPoint(camera)
    fine.visible=sprays.visible=distance<(fine.visible?62:54)*zoom
    const range=distance<13?Math.min(8.3,6.4*zoom):0
    if(range&&lens){
      lens.updateMatrixWorld()
      frustum.setFromProjectionMatrix(projection.multiplyMatrices(lens.projectionMatrix,lens.matrixWorldInverse))
    }
    distant(camera,range)
    close(camera,range,lens?frustum:null)
  }
  // Test the footprint of each inclined tube, leaving the spaces between
  // neighbouring braces walkable. Never block the whole crown or its shadow.
  function blocked(x,z,r){
    return poles.some(({foot,top})=>{
      const dx=top.x-foot.x,dz=top.z-foot.z
      const u=x-foot.x,v=z-foot.z
      const t=T.MathUtils.clamp((dx*u+dz*v)/(dx*dx+dz*dz),0,1)
      return (u-dx*t)**2+(v-dz*t)**2<(r+.04)**2
    })
  }
  return {prepare,blocked}
}
