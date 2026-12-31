import test from 'node:test'
import assert from 'node:assert/strict'
import {dormGateStarts,linkedStartLabel} from '../src/startLinks.js'
import {westGates,westFenceBlocked} from '../src/westDormPlan.js'

const context={
  campus:{
    library:{gateSpot:{label:'图书馆入口'}},
    spotByKey:new Map([['lib',{label:'图书馆正门'}],['college',{label:'学院大楼'}]]),
    dorm:{spots:[{viewId:'east-room',label:'东八宿舍'}]}
  },
  collegeStart:id=>id==='college'?{label:'学院入口'}:undefined,
  westStartById:new Map([['west-room',{label:'西区宿舍'}]])
}
const title=(id,query)=>linkedStartLabel(id,new URLSearchParams(query),context)

test('新旧赛道链接显示拉力赛名称，邀请链接仍显示好友挑战',()=>{
  assert.equal(title('ring-race','track=campus'),'东西区拉力赛')
  assert.equal(title('ring-race','track=tech'),'东西区拉力赛')
  assert.equal(title('ring-race','room=123'),'广工竞速俱乐部 · 好友挑战')
})

test('西区院门直达链接面向共用门，避开门柱和围栏',()=>{
  assert.equal(new Set(westGates.map(g=>g.viewId)).size,18)
  assert.equal(title('west6-west'),'西六 · 西七　西门')
  assert.equal(title('west6-east'),'西六 · 西七　东门')
  for(const {x,z,side,viewId,label} of westGates){
    const start=dormGateStarts.get(viewId)
    assert.equal(title(viewId),label)
    assert.equal(start.z,z)
    assert((start.x-x)*side>5)
    assert.equal(Math.sin(start.yaw),side)
    assert(!westFenceBlocked(start.x,z,.4))
  }
})

test('出发点链接根据教室、楼层、阳台和航拍参数选择名称',()=>{
  assert.equal(title('classroom','room=6-202'),'教六 202')
  assert.equal(title('classroom','room=unknown'),'教四 101')
  assert.equal(title('620','room=east'),'东侧大教室 · 48座')
  assert.equal(title('620'),'620')
  assert.equal(title('library-7f'),'图书馆 · 7F')
  assert.equal(title('library-8f'),'链接指定地点')
  assert.equal(title('sixth-balcony'),'综合楼 · 六楼临湖阳台')
  assert.equal(title('sixth-balcony-view','side=front'),'综合楼 · 六楼正面阳台')
  assert.equal(title('sixth-balcony','side=corner'),'综合楼 · 六楼东南角')
  assert.equal(title('flight','tour=promo'),'广工宣传片')
  assert.equal(title('flight','tour=scenic'),'舒缓航拍')
  assert.equal(title('flight','tour=landmark&t=12.5'),'地标航拍')
  assert.equal(title('flight'),'全校航拍')
})

test('出发点优先使用具体入口，其次匹配校园地点、宿舍和预设链接',()=>{
  assert.equal(title('library-gate'),'图书馆入口')
  assert.equal(title('college'),'学院入口')
  assert.equal(title('lib'),'图书馆正门')
  assert.equal(title('east-room'),'东八宿舍')
  assert.equal(title('west-room'),'西区宿舍')
  assert.equal(title('east910-gate'),'东九东十 · 国防生公寓东门')
  assert.equal(title('east910-west'),'东九东十 · 国防生公寓西门')
  assert.equal(title('east3-gate'),'东三西门')
  assert.equal(title('east4-gate'),'东四西门')
  assert.equal(title('east1-west'),'东一东二 · 西门')
  assert.equal(title('east6-west'),'东六东七 · 西门')
  assert.equal(title('east7-west'),'东七东八 · 西门')
  assert.equal(title('east1-east'),'东一东二 · 东门')
  assert.equal(title('east4-east'),'东四东五 · 东门')
  assert.equal(title('east6-east'),'东六东七 · 东门')
  assert.equal(title('east7-east'),'东七东八 · 东门')
  for(const [id,rows] of [[12,'东十二东十三'],[14,'东十三东十四']]){
    assert.equal(title('east'+id+'-west'),rows+' · 西门')
    assert.equal(title('east'+id+'-east'),rows+' · 东门')
  }
  assert.equal(title('east-link-view'),'东四至东八 · 三楼天桥')
  assert.equal(title('unknown'),'链接指定地点')
})
