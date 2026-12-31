import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {goldEmblems} from '../src/goldEmblems.js'

const plaza={id:'plaza',area:'campus',x:100,z:30,ground:0}
const balcony={id:'balcony',area:'campus',x:102,z:31,ground:7.2}

test('Medals share double-sided artwork and appear on the correct level only while nearby',()=>{
  const scene=new Group(),medals=goldEmblems(scene,[plaza,balcony])
  const root=scene.getObjectByName('隐藏校徽')
  const [lower,upper]=root.children
  assert(root.userData.skipFlightCollision)
  const faces=root.getObjectsByProperty('name','广工校徽 · 双面金印')
  assert.equal(faces[0].material,faces[1].material)
  assert.equal(faces[0].geometry,faces[1].geometry)
  for(const s of [-1,1]){
    const ray=new Raycaster(new Vector3(s*.1,0,s),new Vector3(0,0,-s))
    const [face]=ray.intersectObject(faces[0])
    assert(face.uv.x>.5,'lettering stays upright from either side')
  }
  assert.equal(medals.update(.1,null),false)
  const near={...balcony,z:34}
  assert(medals.update(.1,near))
  assert(upper.visible&&!lower.visible)
  const start=upper.position.y
  assert(Math.abs(start-balcony.ground-1.28)<.08)
  medals.update(.3,near)
  assert.notEqual(upper.position.y,start)
  const far={...near,x:300}
  assert(medals.update(.1,far))
  assert(!root.visible&&!upper.visible)
  assert.equal(medals.update(.1,far),false)
  medals.sync(new Set(['plaza']))
  assert.equal(medals.update(.1,plaza),false)
  assert.equal(medals.collect('plaza'),false)
  assert.equal(medals.collect('unknown'),false)
})

test('Collecting once spawns one brief localized burst and requests a final clear frame',()=>{
  const scene=new Group(),medals=goldEmblems(scene,[balcony])
  const near={...balcony,z:33}
  medals.update(.2,near)
  const badge=scene.getObjectByName('金色校徽 · balcony')
  assert(medals.collect('balcony'))
  medals.sync(new Set(['balcony']))
  assert.equal(medals.collect('balcony'),false)
  const dust=scene.getObjectsByProperty('type','Points')
  assert.equal(dust.length,1)
  assert(!badge.visible&&dust[0].visible)
  assert(dust[0].position.equals(badge.position))
  const points=dust[0].geometry.attributes.position
  const start=points.array.slice()
  assert(medals.update(.2,near))
  assert.notDeepEqual(points.array,start)
  assert(points.array.every(Number.isFinite))
  assert(medals.update(1.5,near))
  assert(!dust[0].visible)
  assert.equal(medals.update(.2,near),false)
  medals.sync(new Set())
  assert(medals.update(.2,near))
  assert(badge.visible)
  assert(medals.update(.1,null))
  assert.equal(medals.update(.1,null),false)
})
