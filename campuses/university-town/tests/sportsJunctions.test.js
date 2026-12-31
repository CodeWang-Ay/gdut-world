import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {segments} from '../src/campusPlan.js'
import {bikeSurface} from '../src/bikeSurface.js'
import {forkSign} from '../src/sportsPlan.js'
import {buildSportsJunctions,sportsEnds} from '../src/sportsJunctions.js'

const materials={pavement:new MeshBasicMaterial(),curb:new MeshBasicMaterial(),paintLine:new MeshBasicMaterial()}
const scene=new Group(),paving=bikeSurface()
buildSportsJunctions(scene,materials,paving)
scene.updateMatrixWorld(true)
const down=new Vector3(0,-1,0)
const hit=(x,z)=>new Raycaster(new Vector3(x,2,z),down).intersectObject(scene)[0]
const roads=segments.filter(s=>sportsEnds(s))

test('体育区三角岛四个入口的路缘、白线和人行道对准直路两侧',()=>{
  let entrances=0
  for(const s of roads){
    const {start,end}=sportsEnds(s)
    if(start&&end){
      assert.equal(start+end,s.length)
      continue
    }
    entrances++
    const dx=(s.u-s.x)/s.length,dz=(s.v-s.z)/s.length
    // Probe just inside each cut, away from the common triangle edge.
    const t=start?start-.06:s.length-end+.06
    for(const sign of [-1,1])for(const [offset,mat] of [
      [-.52,materials.paintLine],[.116,materials.curb],[s.verge-.08,materials.pavement]
    ]){
      const d=sign*(s.width/2+offset),x=s.x+dx*t+dz*d,z=s.z+dz*t-dx*d
      const ray=hit(x,z)
      assert.equal(ray?.object.material,mat,s.a+' → '+s.b+' '+d)
      if(offset>0)assert(Math.abs(ray.point.y-paving.lift(x,z,0,0))<1e-6)
    }
  }
  assert.equal(entrances,4)
})

test('体育区三岔口导向牌落在岛面上，三条分流车道的两边均无凸起地砖',()=>{
  const {x,z,yaw}=forkSign
  for(const d of [-1.16,1.16]){
    const u=x+d*Math.cos(yaw),v=z-d*Math.sin(yaw)
    assert(Math.abs(hit(u,v).point.y-.075)<1e-6)
    assert(Math.abs(paving.lift(u,v,0,0)-.075)<1e-6)
  }
  for(const s of roads){
    const dx=(s.u-s.x)/s.length,dz=(s.v-s.z)/s.length
    for(let t=0;t<s.length;t+=.2)for(const sign of [-1,0,1]){
      const d=sign*(s.width/2-.4)
      assert.equal(paving.lift(s.x+dx*t+dz*d,s.z+dz*t-dx*d,0,0),0,s.a+' → '+s.b)
    }
  }
})

test('三角岛和四条外侧白线沿弧线连续，路面标线不被铺砖盖住',()=>{
  const stripe=scene.children.find(m=>m.material===materials.paintLine&&!m.isInstancedMesh)
  const {attributes:{position:pos},index}=stripe.geometry
  // Every cross-section is used by two faces, except at a road opening.
  // The island's first and last sections coincide, making a closed loop.
  const sections=new Map()
  for(let i=0;i<pos.count;i+=2){
    const x=(pos.getX(i)+pos.getX(i+1))/2,z=(pos.getZ(i)+pos.getZ(i+1))/2
    assert.equal(paving.lift(x,z,0,0),0)
  }
  for(let i=0;i<index.count;i+=3){
    const [,mid]=[0,1,2].map(j=>index.getX(i+j)).sort((a,b)=>a-b)
    const v=mid-mid%2 // The middle vertex belongs to the pair spanning the stripe.
    const key=[pos.getX(v),pos.getZ(v)].join(',')
    sections.set(key,(sections.get(key)??0)+1)
  }
  assert.equal([...sections.values()].filter(n=>n===1).length,8)
})
