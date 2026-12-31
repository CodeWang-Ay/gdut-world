import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {buildRoom532} from '../src/room532.js'
import {createEastRooms} from '../src/eastRooms.js'
import {dormRoomAt,STOREY,TOP} from '../src/eastPaths.js'
import {DEPTH} from '../src/galleries.js'
import {northBayLimit,northDorms} from '../src/eastDirectory.js'

test('East 12 and 13 straddle the centre line while East 14 has one central room',()=>{
  assert.equal(northBayLimit('东七'),undefined)
  for(const name of ['东十二','东十三','东十四']){
    const limit=northBayLimit(name),short=name==='东十四'
    assert.equal(limit,short?8:8.5)
    for(const sign of [-1,1]){
      const middle=dormRoomAt(sign*.1,9.5,STOREY,limit)
      assert(Math.abs(middle.cx-(short?0:sign*2.35))<1e-9)
      assert.equal(middle.number,short?232:232+sign)
      const x=limit*4.7*sign
      assert.equal(dormRoomAt(x,9.5,STOREY),undefined)
      assert.equal(dormRoomAt(x,9.5,STOREY,limit).number,232+2*limit*sign)
      assert.equal(dormRoomAt(x,DEPTH-9.5,TOP,limit).number,731+2*limit*sign)
      assert.equal(dormRoomAt(x+sign*2.36,9.5,STOREY,limit),undefined)
    }
  }
})

test('the shared four-bed room gains a walk-in WC only at East 12–14',t=>{
  const gradient=()=>({addColorStop(){}})
  const ctx=new Proxy({getImageData:()=>({data:[]}),createLinearGradient:gradient,
    createRadialGradient:gradient},{get:(o,k)=>o[k]??(()=>{})})
  const previous=globalThis.document
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  t.after(()=>{if(previous)globalThis.document=previous
    else delete globalThis.document})
  const quarters=new Group(),dorm=new Group()
  const {colliders}=buildRoom532(quarters)
  const rooms=createEastRooms(dorm,quarters,()=>{},colliders)
  let suite
  for(const building of [...northDorms.map(b=>b[5]),'东七','东十二']){
    const home=new Group(),privateBath=building!=='东七',limit=northBayLimit(building)
    rooms.register(building,home,()=>{})
    for(const sign of [1,-1]){
      const cx=sign*(limit??7)*4.7,ground=sign===1?STOREY:TOP
      const z=v=>sign===1?v:DEPTH-v
      const at=(u,v)=>rooms.height(dormRoomAt(cx+sign*u,z(v),ground,limit),building)
      assert.equal(at(0,8),null)
      const p={x:cx,z:z(9.5),building,ground,yaw:sign===1?0:Math.PI}
      assert(rooms.action(p,(_,run)=>run()))
      for(let i=0;i<4;i++)assert(home.getObjectByName('棉质床品 '+i))
      const bath=home.getObjectByName('独立卫生间')
      suite??=bath
      assert.equal(bath,suite)
      assert.equal(bath.visible,privateBath)
      for(let v=8.3;v>1;v-=.1)assert.equal(at(0,v),ground)
      for(let u=0;u<1.7;u+=.1)assert.equal(at(u,1.08),ground)
      assert.equal(at(1.57,1.52),ground)
      assert.equal(at(.87,1.82),null)
      assert.equal(at(2.08,1.52),privateBath?null:ground)
      assert.equal(at(1.45,1.79),privateBath?null:ground)
      if(privateBath){
        home.updateMatrixWorld()
        const ray=new Raycaster(new Vector3(cx+1.57*sign,ground+1,z(1.52)),new Vector3(0,-1,0))
        const pan=ray.intersectObject(bath)[0].point.y-ground
        assert(pan>.08&&pan<.12)
      }
    }
  }
  assert.equal(quarters.getObjectByName('独立卫生间'),undefined)
})
