import {test} from 'node:test'
import assert from 'node:assert/strict'
import {labBuildings,labSpot,labStartAt} from '../src/labPlan.js'
import {matchLabRooms} from '../src/labAtlas.js'

const keys=query=>matchLabRooms(query).map(m=>m.building.key)
test('实验室导览从楼栋、专业或房名找房间，学院名不会误命中别院的实验室',()=>{
  assert.deepEqual(keys(''),labBuildings.map(b=>b.key))
  assert.deepEqual(keys('计算机学院'),['工一'])
  assert.deepEqual(keys('工学三号馆'),['工三'])
  assert.deepEqual(keys('材料学院'),['工三'])
  assert.deepEqual(keys('理学馆'),['理学院'])
  assert.deepEqual(keys('机电工程'),['工二','实一'])
  assert.deepEqual(keys('实验四 光学'),['实四'])
  assert.deepEqual(keys('结构实验中心 6F'),[])
})

test('实验室导览支持楼层和南北翼组合筛选',()=>{
  const [{building,rooms}]=matchLabRooms('实验 4号楼 5楼 北翼')
  assert.equal(building.key,'实四')
  assert(rooms.length)
  assert.deepEqual(rooms,building.rooms.filter(r=>r.floor===5&&r.side===-1))
})

test('四座工学馆和四栋实验楼的七八楼可按楼层、楼翼和房号检索',()=>{
  for(const query of ['七楼','7F','八层','8楼']){
    assert.deepEqual(keys(query),['工一','工二','工三','工四','实一','实二','实三','实四'])
  }
  for(const [query,key,side] of [['工学三号馆 八楼 南翼','工三',1],['实验四号楼 八楼 北翼','实四',-1]]){
    const [{building,rooms}]=matchLabRooms(query)
    assert.equal(building.key,key)
    assert(rooms.length)
    assert.deepEqual(rooms,building.rooms.filter(r=>r.floor===8&&r.side===side))
  }
  assert.equal(matchLabRooms('工一801')[0].rooms[0].viewId,'lab-1-801')
  assert.equal(matchLabRooms('实四801')[0].rooms[0].viewId,'lab-8-801')
})

test('每间实验室可用楼栋与房号精确定位，并能从走廊或室内进入',()=>{
  for(const b of labBuildings)for(const room of b.rooms){
    const hits=matchLabRooms(b.key+' '+room.code)
    assert.equal(hits.length,1)
    assert.deepEqual(hits[0].rooms,[room])
    const spot=labSpot(room),hall=labSpot(room,true)
    assert.deepEqual(labStartAt(spot.viewId),spot)
    assert.equal(hall.ground,spot.ground)
    assert((hall.z-room.z)*(spot.z-room.z)<0)
  }
  assert.equal(matchLabRooms('工一301')[0].rooms[0].code,'301')
})

test('地图里的实验室名称也能在室内导览中找到示意房间',()=>{
  for(const [query,key] of [['118虚拟现实与机器人实训室','实四'],['物联网','工二'],['分析测试中心','环境生态研究院']]){
    const [{building,rooms}]=matchLabRooms(query)
    assert.equal(building.key,key)
    assert.equal(rooms.length,1)
    assert(rooms[0].feature)
  }
})
