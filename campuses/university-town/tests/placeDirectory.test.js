import test from 'node:test'
import assert from 'node:assert/strict'
import {placeDirectory,matchingPlaces} from '../src/placeDirectory.js'
import {collegeEntrances} from '../src/collegeEntrances.js'
import {computerViews} from '../src/computerPlan.js'
import {westStarts} from '../src/westDestinations.js'
import {southGate} from '../src/campusGates.js'
import {junctions} from '../src/campusPlan.js'
import {northSpots} from '../src/northDormPlan.js'

const spots=[
  {label:'东八东侧通道',key:'dorm',name:'东八'},
  {label:'第一饭堂',key:'canteen',name:'一饭'},
  {label:'图书馆正门',key:'lib',name:'图书馆'},
  {label:'东区商业中心 · 超市',key:'market',name:'东区超市'},
  {label:'南门',key:southGate.key,name:'南门'},
  {label:'东区北门',key:'northGate',gateRegion:'east',name:'北门'}
]
const room={label:'东八 · 532'},frontDesk={label:'点餐窗口',viewId:'canteen-order',routeKey:'canteen'}
const upper={label:'4F 后侧阳台门'},market={label:'超市 · 二楼货架',routeKey:'market'}
const directory=placeDirectory(spots,[room,frontDesk,market,...northSpots],[upper],Object.values(collegeEntrances).concat(computerViews))

test('全校搜索保留原地点顺序，直达与导航共用检索结果和别名',()=>{
  assert.deepEqual(directory.campus.slice(0,spots.length).map(o=>o.spot),spots)
  for(const [query,expected] of [['一饭',spots[1]],['图书馆中庭',spots[2]],['东八一楼走廊',spots[0]],
    [' 计算机 学院 ',collegeEntrances.工一],['4f',upper],['东八532',room],['西十一 532',westStarts[1]],
    ['机电工程学院',collegeEntrances.工二],['工二 机电学院大门',collegeEntrances.工二],
    ['工二东门',collegeEntrances.工二东],['工二西门',collegeEntrances.工二],
    ['工四东门',collegeEntrances.工四东],['工四西门',collegeEntrances.工四],
    ['轻化学院东门',collegeEntrances.工四东],['机电学院东门',collegeEntrances.工二东],
    ['实验一 机电工程学院',collegeEntrances.实一],['实1机电学院',collegeEntrances.实一],
    ['信息工程学院',collegeEntrances.工一东],['工一 信息工程学院大门',collegeEntrances.工一东],
    ['集成电路学院',collegeEntrances.理学院],['集成电路创新研究院',collegeEntrances.理学院],
    ['实验四号楼',collegeEntrances.实四],['实验教学部',collegeEntrances.实四],
    ['轻工化工学院',collegeEntrances.工四],['工四轻化学院',collegeEntrances.工四],
    ['信息学院',collegeEntrances.工一东],
    ['土木与交通工程学院',collegeEntrances.实二],['实验二 土木学院',collegeEntrances.实二],
    ['土交学院',collegeEntrances.实二],['SCTE',collegeEntrances.实二],
    ['东８ ５３２',room],['西11 532',westStarts[1]],['材料学院',collegeEntrances.工三],['计算机学院内天井',computerViews[1]]]){
    assert.equal(matchingPlaces(directory.campus,query)[0]?.spot,expected,query)
  }
  assert.equal(matchingPlaces(directory.campus,'不存在的地方').length,0)
  assert.equal(matchingPlaces(directory.campus,'北门').length,1)
  assert.equal(matchingPlaces(directory.library,'一饭').length,0)
  const atrium={label:'图书馆中庭'}
  const {campus}=placeDirectory(spots,[],[atrium,upper],[])
  assert.deepEqual(matchingPlaces(campus,'图书馆中庭').map(row=>row.spot),[atrium,spots[2]])
})
test('工三大门与荣誉墙各自可搜索、直达并步行导航',()=>{
  for(const [id,queries] of [
    ['engineering-3-entrance',['工三大门','工学三号馆','工三材料学院大门','环境科学与工程学院','环境学院']],
    ['engineering-3-lobby',['工三内厅','工三门厅','工学三号馆内厅']],
    ['materials-entrance',['材料学院','材料与能源学院','材料学院荣誉墙','工三荣誉墙']]
  ])for(const query of queries){
    const [entry]=matchingPlaces(directory.campus,query)
    assert.equal(entry?.spot.viewId,id,query)
    assert.equal(entry.route.key,'qCross')
  }
})
test('室内视角保留精确直达点，并标明实际导航终点',()=>{
  for(const [spot,key,via] of [[room,'dorm','东八一楼走廊'],[upper,'lib','图书馆中庭'],[frontDesk,'canteen','一饭门前'],[market,'market','超市入口']]){
    const item=directory.campus.find(e=>e.spot===spot)
    assert.equal(item.route.key,key)
    assert.equal(item.via,via)
    assert.equal(spot.key,undefined)
  }
})
test('所有模式都使用实际路网，西区和学院的直达点不被路口坐标覆盖',()=>{
  for(const list of Object.values(directory))for(const {spot,route} of list){
    assert(junctions[route.key],spot.label)
    if(spot.viewId?.startsWith('west')||spot.viewId?.endsWith('entrance')){
      assert.equal(spot.key,undefined)
      assert.deepEqual(route.trail[0].slice(0,2),junctions[route.key])
      assert.equal(route.name,spot.label)
    }
  }
})

test('工一保留原分区，其余工学馆、实验楼和研究楼均可按东西门检索',()=>{
  for(const name of ['工二','工三','工四','实一','实二','实三','实四','理学馆','结构实验中心','环境生态研究院','生物医药研究院']){
    const doors=['东门','西门'].map(side=>matchingPlaces(directory.campus,name+side)[0]?.spot)
    assert(doors.every(Boolean),name)
    assert.notEqual(doors[0].viewId,doors[1].viewId)
  }
  assert.equal(collegeEntrances.工一.viewId,'computer-entrance')
  assert.equal(collegeEntrances.工一东.viewId,'information-entrance')
})
