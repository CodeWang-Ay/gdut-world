import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Color,Box3,Raycaster,Vector3} from 'three'
import {buildCampusLife} from '../src/campusLife.js'
import {makeBike} from '../src/rides.js'
import {makeRowboat} from '../src/rowboatModel.js'

function checkOutfit(actor){
  for(const side of ['左','右'])
    assert.equal(actor.getObjectsByProperty('name','Nike · '+side+'脚运动鞋').length,1)
  const sleeves=actor.getObjectsByProperty('name','广工校服 · 红肩拼袖')
  const legs=actor.getObjectsByProperty('name','广工校服 · 侧条运动长裤')
  assert.equal(sleeves.length,2)
  assert.equal(legs.length,2)
  for(const mesh of [...sleeves,...legs]){
    const {color,position}=mesh.geometry.attributes
    const colors=new Set(),c=new Color()
    for(let i=0;i<color.count;i++)colors.add(c.fromBufferAttribute(color,i).getHex())
    for(const tint of [0xf8fbff,0xff1650,legs.includes(mesh)?0x1c2d59:0x243e7b])assert(colors.has(tint))
    assert(position.array.every(Number.isFinite))
  }
  const face=actor.getObjectByName('主角 · 五官与细框眼镜')
  actor.updateWorldMatrix(true,true)
  // Cast through the mouth and both corners. The skin must not hide the smile.
  for(const x of [-.03,0,.03]){
    const from=face.localToWorld(new Vector3(x,x?-.049:-.059,-.22))
    const ray=new Raycaster(from,new Vector3(0,0,1).transformDirection(face.matrixWorld))
    const [hit]=ray.intersectObject(actor)
    assert(hit?.object===face,'mouth is missing or inside the head')
    const colour=new Color().fromBufferAttribute(face.geometry.attributes.color,hit.face.a)
    assert.equal(colour.getHex(),0x692e2b)
  }
  assert(actor.getObjectByName('浅色表带'))
  return legs
}

test('the player alone wears the GDUT shirt, crest on the left, with moving trouser stripes',()=>{
  const scene=new Group(),life=buildCampusLife(scene)
  const suit=scene.getObjectByName('玩家 · 广工校服')
  const p={x:0,z:0,ground:0,yaw:0}
  life.avatar(p,true)
  assert(suit.visible)
  assert(!scene.getObjectByName('玩家 · 背包与服饰'))
  assert(scene.getObjectByName('同学 · 背包与服饰'))
  const badge=suit.getObjectByName('左胸 · 广东工业大学校徽')
  scene.updateMatrixWorld(true)
  const box=new Box3().setFromObject(badge)
  assert(box.max.x<0&&box.max.z<0&&box.min.y>1.1)
  const [leg]=checkOutfit(suit),positions=leg.geometry.attributes.position
  const before=positions.array.slice()
  for(let i=0;i<24;i++){
    p.z-=.1
    life.avatar(p,true)
  }
  assert.equal(positions,leg.geometry.attributes.position)
  assert(positions.array.some((v,i)=>Math.abs(v-before[i])>.1))
  checkOutfit(suit)
  life.avatar(p,false)
  assert(!suit.visible)
})

test('the cyclist and rower keep the uniform when their limbs bend',()=>{
  const scene=new Group(),bike=makeBike(scene),boat=makeRowboat(scene)
  bike.cockpit(false)
  bike.animate({lean:.1,distance:2,steer:.2,pedal:1.5})
  const cyclist=bike.root.getObjectByName('广工学生')
  checkOutfit(cyclist)
  assert(cyclist.getObjectByName('左胸 · 广东工业大学校徽'))
  boat.animate({occupied:true,phase:.4,power:1})
  const rower=boat.root.getObjectByName('划船同学')
  checkOutfit(rower)
  assert(rower.getObjectByName('救生衣与校服'))
  bike.cockpit(true)
  boat.animate({occupied:true,first:true})
  assert(!cyclist.visible&&!rower.visible)
})
