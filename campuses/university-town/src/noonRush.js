import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {randomSource} from './materials.js'
import {teachingNodes} from './teachingRoads.js'
import {crossingLift} from './crossingPlan.js'

const [cx,cz]=teachingNodes.art
const {sin,cos,PI}=Math

// Distances are local metres. Distribute riders in travel time so queues
// compress before the zebra stripes and stretch as they leave the junction.
export function rushLanes(){
  const lanes=[]
  function lane(points,gap){
    const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)))
    const path=curve.getSpacedPoints(Math.ceil(curve.getLength()*3))
    let duration=0
    const samples=path.map((p,i)=>{
      const prev=path[Math.max(0,i-1)],next=path[Math.min(i+1,path.length-1)]
      const speed=1.42+2.75*T.MathUtils.smoothstep(p.length(),10,40)
      duration+=prev.distanceTo(p)/speed
      return {x:p.x,z:p.z,time:duration,yaw:Math.atan2(prev.x-next.x,prev.z-next.z)}
    })
    lanes.push({samples,duration,count:Math.floor(duration/gap)})
  }
  for(let i=0;i<10;i++){
    const x=-3.66+i*1.01
    const approach=[[x,50],[x,29],[x,13]]
    if(i<2)lane([...approach,[x-1,6+i],[-11,1+i],[-25,-.4+i],[-42,-1.9+i]],1.5)
    else if(i<7)lane([...approach,[x,.5],[x+.65,-16],[x+.5,-41]],1.43)
    else{
      const z=1+(i-7)*1.08
      lane([...approach,[x+1,6+(i-7)],[13,z],[26,z],[42,z*.85]],1.49)
    }
  }
  for(let i=0;i<2;i++){
    const x=-5.65+i
    lane([[x,-41],[x,-15],[x-1.4,-4],[x-1.4,4],[x,15],[x,50]],2.6)
    lane([[42,-1-i*1.4],[17,-1-i*1.4],[0,-1.5-i*1.4],[-22,-2.5-i*1.4],[-42,-3.6-i*1.4]],2.55)
  }
  lane([[-42,-.2],[-20,2],[-10,3],[0,4.9],[15,4.45],[42,4.6]],3.2)
  // Follow the blue tracks around the planted medians, clear of the
  // stationary bikes at x=13.5 and the lamp at the west speed table.
  for(let i=0;i<2;i++){
    const x=15.9+i*1.13
    lane([[x,50],[x,19],[14+i,12],[8+i,6],[5+i,-4],[5.3+i,-18],[5.4+i,-41]],1.58)
    lane([[-14.1-i*1.2,50],[-14.1-i*1.2,17],[-15.9-i,9],[-22,5.55-i*1.2],[-39,4-i*1.2]],2.2)
    lane([[35,6.1+i*1.3],[20,6.1+i*1.3],[10,3+i],[0,-3+i],[-3.6+i,-13],[-3.6+i,-41]],2.03)
    lane([[-7-i,-41],[-8-i,-19],[-11-i,-11],[-18,-7.3-i*1.2],[-29,-7.4-i*1.2]],2.45)
  }
  lane([[34,-6.6],[18,-6.6],[11,-9],[8,-17],[7.5,-41]],2.15)
  return lanes
}

// Assemble one low-poly mesh per independently coloured or moving part.
// Local forward is -Z. Both legs share a crank phase offset by half a turn.
function cyclist(){
  const fixed=[],shirt=[],frame=[]
  const ink=0x242735,skin=0xe4aa80
  function add(parts,g,color,x,y,z){
    g.translate(x,y,z)
    const c=new T.Color(color),rgb=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
    for(let i=0;i<rgb.count;i++)rgb.setXYZ(i,c.r,c.g,c.b)
    g.setAttribute('color',rgb)
    parts.push(g.index?g.toNonIndexed():g)
  }
  function bar(parts,color,a,b,r){
    const v=new T.Vector3(...a),d=new T.Vector3(...b).sub(v)
    const g=new T.CylinderGeometry(r,r,d.length(),5)
    v.addScaledVector(d,.5)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()))
    add(parts,g,color,...v)
  }
  const white=0xffffff
  for(const z of [-.52,.52]){
    add(fixed,new T.TorusGeometry(.31,.029,4,16).rotateY(PI/2),ink,0,.34,z)
    for(const a of [0,PI/3,2*PI/3]){
      const y=.3*cos(a),d=.3*sin(a)
      bar(fixed,0x9fa7ad,[0,.34-y,z-d],[0,.34+y,z+d],.007)
    }
  }
  const saddle=[0,.88,.16],crank=[0,.33,.01],neck=[0,.84,-.41],rear=[0,.34,.52]
  for(const [a,b] of [[rear,saddle],[rear,crank],[crank,saddle],[crank,neck],[saddle,neck],[[0,.34,-.52],[0,1.02,-.37]]])
    bar(frame,white,a,b,.026)
  bar(fixed,ink,[-.29,1.02,-.37],[.29,1.02,-.37],.021)
  add(fixed,new T.BoxGeometry(.32,.21,.22),0x535960,0,.84,-.62)
  add(shirt,new T.BoxGeometry(.39,.52,.26).rotateX(-.32),white,0,1.167,.07)
  add(fixed,new T.BoxGeometry(.32,.39,.16).rotateX(-.32),0x343949,0,1.2,.27)
  add(fixed,new T.SphereGeometry(.139,8,6),skin,0,1.56,-.075)
  add(fixed,new T.SphereGeometry(.151,8,5,0,2*PI,0,1.78).rotateX(.26),0x261f23,0,1.6,-.06)
  for(const s of [-1,1]){
    bar(shirt,white,[s*.17,1.36,0],[s*.25,1.18,-.14],.078)
    bar(fixed,skin,[s*.25,1.18,-.14],[s*.25,1.02,-.37],.052)
  }
  return [fixed,shirt,frame].map(parts=>mergeGeometries(parts))
}

export function noonRush(scene){
  const root=new T.Group()
  root.position.set(cx,0,cz)
  root.name='世界的十字路口 · 12:00'
  const lanes=rushLanes(),n=lanes.reduce((sum,l)=>sum+l.count,0)
  const rng=randomSource(1200),obj=new T.Object3D()
  function batch(geometry,material,count=n){
    const mesh=new T.InstancedMesh(geometry,material,count)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.frustumCulled=false
    root.add(mesh)
    return mesh
  }
  const [body,top,bike]=cyclist().map(g=>batch(g,new T.MeshLambertMaterial({vertexColors:true})))
  const legs=batch(new T.CylinderGeometry(.061,.069,1,5),new T.MeshLambertMaterial({color:0x303548}),4*n)
  const shade=batch(new T.CircleGeometry(1,10).rotateX(-PI/2),new T.MeshBasicMaterial({color:0x151b24,transparent:true,opacity:.29,depthWrite:false}))
  const pick=a=>new T.Color(a[Math.floor(rng()*a.length)])
  let index=0
  for(const lane of lanes){
    const offset=rng()
    lane.riders=Array.from({length:lane.count},(_,i)=>{
      top.setColorAt(index,pick([0xffffff,0xfaf8ee,0xf1f4fd,0x282836,0x304362,0x719cc6,0x3b4044,0xd3c5ae,0xe19187,0x7eaf99]))
      bike.setColorAt(index++,pick([0xffc41a,0xffbf13,0x42bffe,0x36cbb1,0xa9b8bd,0x232931]))
      return {start:(i+offset+rng()*.14)*lane.duration/lane.count,phase:rng()*PI*2,size:.93+rng()*.13}
    })
  }
  scene.add(root)
  let time=0
  function update(dt){
    time+=dt
    let id=0
    for(const {samples,duration,riders} of lanes)for(const rider of riders){
      const t=(time+rider.start)%duration
      let lo=0,hi=samples.length-1
      while(hi-lo>1){
        const mid=(lo+hi)>>1
        if(samples[mid].time<t)lo=mid
        else hi=mid
      }
      const a=samples[lo],b=samples[hi],u=(t-a.time)/(b.time-a.time)
      const phase=rider.phase+time*4.5
      const yaw=a.yaw+u*Math.atan2(sin(b.yaw-a.yaw),cos(b.yaw-a.yaw))
      const sway=.205*sin(phase*.43)
      const x=a.x+(b.x-a.x)*u+cos(yaw)*sway,z=a.z+(b.z-a.z)*u-sin(yaw)*sway
      const y=.05+crossingLift(cx+x,cz+z)
      const scale=rider.size*T.MathUtils.smoothstep(Math.min(t,duration-t),0,1.4)
      obj.position.set(x,y,z)
      obj.rotation.set(0,yaw,0)
      obj.scale.set(.47*scale,1,1.02*scale)
      obj.updateMatrix()
      shade.setMatrixAt(id,obj.matrix)
      obj.scale.setScalar(scale)
      obj.updateMatrix()
      for(const mesh of [body,top,bike])mesh.setMatrixAt(id,obj.matrix)
      // Two-link knee solved from hip and moving pedal in the bike's YZ plane.
      for(let side=0;side<2;side++){
        const s=side*2-1,py=.33+s*.145*sin(phase),pz=.01+s*.145*cos(phase)
        const dy=py-.92,dz=pz-.16,h=Math.sqrt(.405**2/(dy*dy+dz*dz)-.25)
        const ky=.92+dy*.5-dz*h,kz=.16+dz*.5+dy*h
        for(let j=0;j<2;j++){
          const ay=j?py:.92,az=j?pz:.16
          const v=(az+kz)*.5,w=s*.114
          obj.position.set(x+scale*(cos(yaw)*w+sin(yaw)*v),y+scale*(ay+ky)*.5,z+scale*(cos(yaw)*v-sin(yaw)*w))
          obj.rotation.set(Math.atan2(kz-az,ky-ay),yaw,0,'YXZ')
          obj.scale.set(scale,.43*scale,scale)
          obj.updateMatrix()
          legs.setMatrixAt(id*4+side*2+j,obj.matrix)
        }
      }
      id++
    }
    for(const mesh of root.children)mesh.instanceMatrix.needsUpdate=true
  }
  return {root,update,count:n}
}
