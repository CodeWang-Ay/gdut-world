import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {buildEastMouth,cycleTurns,eastMouthSpan,onEastMouth} from '../src/eastMouth.js'
import {eastNodes} from '../src/eastRoads.js'
import {crossingHeight} from '../src/eastGrade.js'
import {bikeSurface} from '../src/bikeSurface.js'

const group=new Group(),paving=bikeSurface(),stencils=[]
const materials={pavement:new MeshBasicMaterial(),curb:new MeshBasicMaterial(),
  paintLine:new MeshBasicMaterial(),yellow:new MeshBasicMaterial()}
cycleTurns({group,line:(_,a,b)=>stencils.push(a,b)})
buildEastMouth(group,materials,paving)
group.updateMatrixWorld(true)
const down=new Vector3(0,-1,0)
const surface=(x,z)=>new Raycaster(new Vector3(x,2,z),down).intersectObjects(group.children)[0]

test('东九南门两侧自行车标志都露在蓝道上，砖铺退到白边外侧',()=>{
  assert(stencils.some(([x])=>x>1000)&&stencils.some(([x])=>x<1000))
  for(const [x,y,z] of stencils){
    const hit=surface(x,z)
    assert.equal(hit.object.name,'东九南门 · 骑行道双弯')
    const color=hit.object.geometry.attributes.color
    assert(color.getZ(hit.face.a)>.45&&color.getX(hit.face.a)<.1)
    assert(hit.point.y<y)
    assert.equal(paving.lift(x,z,0,0),0)
  }
})

test('东九横街斜坡上，正对丁字口的铺砖和路缘连续，两端与普通人行道同宽同高',()=>{
  for(const [u,v] of [eastNodes.n3,eastNodes.southReturn]){
    const length=Math.hypot(u-1000,v-346),c=(u-1000)/length,s=(v-346)/length
    for(let i=0;i<=eastMouthSpan*10;i++){
      const d=i/10-.001
      for(const [o,material,h] of [[-4,materials.pavement,.089],[-3.115,materials.curb,.116]]){
        // Project vertically along local Z so both halves can be sampled
        // continuously across the mitre, including its centre.
        const x=1000+c*d,z=346+s*d+o
        const hit=surface(x,z)
        assert.equal(hit?.object.material,material)
        assert(Math.abs(hit.point.y-crossingHeight(x,z)-h)<.01)
      }
    }
    const x=1000+c*(eastMouthSpan-.01),z=346+s*(eastMouthSpan-.01)
    for(const side of [-1,1]){
      const dx=x-Math.sign(c)*s*side*4,dz=z+Math.abs(c)*side*4
      assert.equal(surface(dx,dz)?.object.material,materials.pavement)
      assert(Math.abs(paving.lift(dx,dz,0,0)-.089)<.001)
    }
  }
})

test('东九弯内可通车，转向虚线止于南侧斑马线前',()=>{
  for(const side of [-1,1]){
    assert(onEastMouth(1000+side*6,351,.7))
    assert(!onEastMouth(1000+side*8,353,.7))
    assert(!onEastMouth(1000+side*5,361))
  }
  const marks=group.children.find(o=>o.material===materials.yellow)
  const p=marks.geometry.attributes.position
  for(let i=0;i<p.count;i++)assert(p.getZ(i)<353)
})
