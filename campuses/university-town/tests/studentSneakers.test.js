import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {studentSneaker} from '../src/studentSneakers.js'

test('主角左右鞋的前掌和后跟同时着地，鞋尖上翘，抬脚时各自绕脚踝旋转',()=>{
  const legs=new Group()
  const ray=new Raycaster(new Vector3(),new Vector3(0,1,0))
  const shoes=[-1,1].map(side=>{
    const shoe=studentSneaker(legs,side)
    shoe.position.set(side*.094,.09,0)
    shoe.updateMatrixWorld()
    const box=new Box3().setFromObject(shoe,true)
    assert(Math.abs(box.min.y)<1e-6)
    assert(box.min.z<-.19&&box.max.z>.065)
    const bottom=(x,z)=>{
      ray.ray.origin.set(shoe.position.x+x,-.1,z)
      return ray.intersectObject(shoe)[0].point.y
    }
    for(const x of [-.044,.044])for(const z of [-.148,.05])
      assert(Math.abs(bottom(x,z))<1e-6)
    assert(bottom(0,-.2)>.008)
    return shoe
  })
  shoes[0].position.y+=.2
  shoes[0].rotation.x=-.3
  assert(new Box3().setFromObject(shoes[0],true).min.y>.1)
  assert(Math.abs(new Box3().setFromObject(shoes[1],true).min.y)<1e-6)
})
