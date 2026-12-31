import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Color,Group,Matrix4,Vector3} from 'three'
import {parkCar,renderParkedCars} from '../src/parkedCars.js'

const visibleMeshes=scene=>scene.children[0].children.filter(mesh=>mesh.visible)
const matrix=(mesh,i=0)=>{
  const value=new Matrix4()
  mesh.getMatrixAt(i,value)
  return value
}

test('A parking row records local poses without baking a stationary duplicate into the scenery',()=>{
  const row=new Group()
  row.position.set(100,0,300)
  const first=parkCar(row,{x:1,z:4,yaw:Math.PI,color:0x626262})
  const second=parkCar(row,{x:4,z:4,y:.15,id:'m4'})
  assert.deepEqual(row.userData.parkedCars,[first,second])
  assert.deepEqual([first.x,first.y,first.z,first.yaw],[1,0,4,Math.PI])
  assert.equal(second.yaw,0)
  assert.equal(row.children.length,0)
})

test('Driving away and returning moves the same paint, wheels and contact shadow to a fresh bounding volume',()=>{
  const scene=new Group()
  const cars=[0xe6d82e,0x164da9].map((color,i)=>({x:i*3,z:5,color,id:'m4'}))
  const redraw=renderParkedCars(scene,cars)
  const before=visibleMeshes(scene)
  assert.equal(before.length,3)
  assert.ok(before.every(m=>m.isInstancedMesh&&m.count===2))
  redraw([])
  assert.equal(visibleMeshes(scene).length,0)
  redraw([{...cars[1],x:500,y:8,z:315,yaw:Math.PI/2}])
  const after=visibleMeshes(scene)
  assert.ok(before.every(m=>after.includes(m)))
  for(const mesh of after){
    assert.equal(mesh.count,1)
    const pose=matrix(mesh),pos=new Vector3().setFromMatrixPosition(pose)
    assert.equal(pos.x,500)
    assert.equal(pos.z,315)
    assert.ok(pos.y>=8&&pos.y<8.02)
    assert.ok(mesh.boundingSphere.containsPoint(pos))
    assert.ok(new Vector3(0,0,-1).transformDirection(pose).x<-.999)
  }
  const paint=new Color()
  after.find(m=>m.instanceColor).getColorAt(0,paint)
  assert.equal(paint.getHex(),cars[1].color)
})

test('Parked cars grow shared instance buffers and reuse the original geometry across model switches',()=>{
  const scene=new Group(),redraw=renderParkedCars(scene,[])
  const ids=['a5','su7','m4','e300','mx5','ae86','fsae']
  const list=ids.map((id,i)=>({x:i*3,z:1,id}))
  redraw(list)
  const templates=visibleMeshes(scene).map(m=>m.geometry)
  assert.equal(templates.length,ids.length*2+1)
  for(const g of templates)assert.ok(Number.isFinite(g.boundingSphere.radius))
  const many=Array.from({length:121},(_,i)=>({...list[i%ids.length],z:i*6}))
  redraw(many)
  const grown=visibleMeshes(scene)
  assert.equal(grown.length,templates.length)
  assert.ok(grown.every(m=>templates.includes(m.geometry)&&m.count<=m.instanceMatrix.count))
  assert.equal(grown.reduce((n,m)=>n+m.count,0),3*many.length)
  redraw([list[3]])
  assert.equal(visibleMeshes(scene).length,3)
})
