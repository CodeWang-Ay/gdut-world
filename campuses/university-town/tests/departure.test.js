import test from 'node:test'
import assert from 'node:assert/strict'
import {buildings,roomOptions,positionOf} from '../src/departure.js'
import {buildingRoomAt,FLOORS,roomHeight} from '../src/eastPaths.js'
import {residenceAt,residenceHeight} from '../src/eastBridges.js'
import {dormX,localDormZ} from '../src/campusDorm.js'

test('every selectable dorm maps back to the correct furnished room and floor',()=>{
  assert.equal(buildings.length,32)
  for(const name of buildings)for(let floor=2;floor<=FLOORS;floor++){
    const choices=roomOptions(name,floor)
    assert.equal(choices.length===0,['西十三','西十四','西十五','西十六','西十七','西十八'].includes(name))
    assert.equal(new Set(choices.map(p=>p.number)).size,choices.length)
    for(const p of choices){
      const {x,z,ground,label}=p
      const local=name==='东八'?{x:x-dormX,z:localDormZ(z),ground}:residenceAt(x,z).local(p)
      assert.equal(local.building??'东八',name,label)
      const bay=buildingRoomAt(local)
      assert.equal(bay?.number,p.number,label)
      assert.equal(Math.floor(p.number/100),floor,label)
      assert.equal(Math.cos(p.yaw),bay.sign,label)
      assert.equal(roomHeight(bay,{open:true},[]),ground,label)
      if(name!=='东八'){
        const rooms={height:(room,building)=>building===name&&room.number===p.number?ground:null}
        assert.equal(residenceHeight(x,z,ground,.235,rooms),ground,label)
      }
    }
  }
})

test('only real dorm floors and doors are selectable',()=>{
  assert.deepEqual(roomOptions('东八',1),[])
  assert.deepEqual(roomOptions('东八',8),[])
  assert.ok(roomOptions('东八',5).some(p=>p.number===532))
  assert.equal(roomOptions('西二',3).length,roomOptions('西二',4).length-1)
})

test('saved points retain the pose but discard transient state and invalid coordinates',()=>{
  const point={x:1120,z:250,ground:3.3,yaw:1,pitch:-.12}
  assert.deepEqual(positionOf({...point,label:'旧房间',lab:true}),{...point,area:'campus'})
  for(const bad of [null,{}, {...point,x:Infinity},{...point,z:'50'},{...point,ground:400}])
    assert.equal(positionOf(bad),undefined)
})
