import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {buildCampusLibrary} from '../src/campusLibrary.js'
import {buildFlightCollision} from '../src/flightCollision.js'
import {rotatePoint} from './libraryRotation.js'

function setup(){
  const scene=new Group()
  const lib=buildCampusLibrary(scene)
  scene.updateMatrixWorld(true)
  return {scene,lib,bal:lib.balconies}
}
const world=([x,z])=>rotatePoint(1115+x,726.2+z)

test('all four elevations have operable balcony doors with continuous access in both directions',()=>{
  const {scene,lib,bal}=setup()
  assert.equal(bal.doors.length,41)
  assert.equal(new Set(bal.doors.map(d=>[d.nx,d.nz].join())).size,4)
  for(const d of bal.doors){
    const {corner,u,v,point,bend,side,inner,floor,base,rail}=d
    const id=JSON.stringify([d.nx,d.nz,u,d.y])
    const at=b=>world(point(u,b))
    const action=b=>{
      const [x,z]=at(b)
      return lib.balconyAction({x,z,ground:base})
    }
    const inside=action(v-.65)
    assert.equal(inside.label,'打开阳台门',id)
    assert.equal(lib.height(...at(v),base),null,id)
    const [x,z]=at(v-.7),[a,b]=at(v+.7)
    const sight=new Raycaster(new Vector3(x,base+1.5,z),new Vector3(a-x,0,b-z).normalize(),0,1.4)
    assert.ok(sight.intersectObject(scene).length,id)
    assert.ok(inside.toggle())
    bal.tick(.28)
    assert.equal(d.progress,.5)
    assert.equal(lib.height(...at(v),base),null,id)
    bal.tick(.28)
    assert.equal(sight.intersectObject(scene).length,0,id)
    assert.equal(action(v).toggle(),false)
    const path=[corner?point(Math.sign(u)*(side-1),bend):point(u,inner-1),
      ...(corner?[point(u,bend)]:[]),point(u,v+.7)]
    function follow(points,h){
      for(let i=1;i<points.length;i++){
        const [x,z]=world(points[i-1]),[a,b]=world(points[i])
        const n=Math.ceil(Math.hypot(x-a,z-b)/.12)
        for(let j=0;j<=n;j++){
          const next=lib.height(x+(a-x)*j/n,z+(b-z)*j/n,h)
          assert.ok(Number.isFinite(next)&&Math.abs(next-h)<.25,id+' step '+j)
          h=next
        }
      }
      return h
    }
    assert.equal(follow(path,floor),base)
    assert.equal(lib.height(...at(rail),base),null,id)
    assert.ok(action(v+.7).toggle())
    bal.tick(1)
    assert.equal(lib.height(...at(v),base),null,id)
    assert.ok(action(v+.7).toggle())
    bal.tick(1)
    assert.equal(follow(path.reverse(),base),floor)
    assert.ok(inside.toggle())
    bal.tick(1)
  }
})

test('flight follows the moving door even if the collision index was built while open',()=>{
  const {scene,lib,bal}=setup()
  const p=lib.balconySpot
  lib.balconyAction(p).toggle()
  bal.tick(1)
  const move=buildFlightCollision(scene)
  const cross=()=>{
    const pose={x:1091,y:16,z:729.4}
    move(pose,-2,0,0)
    return pose.x
  }
  assert.equal(cross(),1089)
  lib.balconyAction(p).toggle()
  bal.tick(1)
  assert.ok(cross()>1090)
})
