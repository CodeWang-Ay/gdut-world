import test from 'node:test'
import assert from 'node:assert/strict'
import {labDirectory,mapPlaces,directoryMapTags,directoryTerms,collegeRows} from '../src/labDirectory.js'
import {collegeEntrances} from '../src/collegeEntrances.js'
import {computerViews} from '../src/computerPlan.js'
import {academicBlocks,academicLabel} from '../src/academicPlan.js'
import {teachingSites} from '../src/teachingDirectory.js'

test('实验室目录中的简称均对应独立的鸟瞰标签',()=>{
  const labels=[...academicBlocks.map(academicLabel),...teachingSites.map(s=>s.label),'综合楼']
  const keys=labDirectory.map(([key])=>key)
  assert.equal(new Set(keys).size,14)
  for(const key of keys)assert.equal(labels.filter(label=>label===key).length,1,key)
  assert.deepEqual(labDirectory.filter(([, ,names])=>names.includes('机电工程学院')).map(([key])=>key),['工二','实一'])
})

test('工一共用楼栋标签，两院各有大门，西厅和天井只列在计算机学院下',()=>{
  const [key,,names]=labDirectory.find(([key])=>key==='工一')
  assert.deepEqual(collegeRows(key,names,collegeEntrances),[
    ['计算机学院 · 大门',collegeEntrances.工一],
    ['计算机学院 · 内厅',computerViews[0]],
    ['计算机学院 · 内天井',computerViews[1]],
    ['信息工程学院 · 大门',collegeEntrances.工一东]
  ])
  assert.equal(directoryTerms('工一 · 信息工程学院 · 大门'),directoryTerms('工一 信息工程学院大门'))
})

test('土木与交通工程学院的入口与实验二楼栋匹配',()=>{
  const [key,,name]=labDirectory.find(([k])=>k==='实二')
  assert.deepEqual(collegeRows(key,name,collegeEntrances),[[name+' · 西门',collegeEntrances.实二],[name+' · 东门',collegeEntrances.实二东]])
  assert.equal(directoryTerms('SCTE'),directoryTerms(name))
})

test('工二、工四、实验楼和研究院分列东西门',()=>{
  for(const key of ['工二','工四','实一','实三','实四','结构实验中心','环境生态研究院','生物医药研究院']){
    const [,,name]=labDirectory.find(([k])=>key===k)
    assert.deepEqual(collegeRows(key,name,collegeEntrances),[
      [name+' · 西门',collegeEntrances[key+'西']??collegeEntrances[key]],[name+' · 东门',collegeEntrances[key+'东']]
    ])
  }
  assert.notEqual(collegeEntrances.工二.viewId,collegeEntrances.实一.viewId)
})

test('工三的两个学院共用大门，材料学院荣誉墙保留独立视角',()=>{
  const [key,,names]=labDirectory.find(([key])=>key==='工三')
  assert.deepEqual(collegeRows(key,names,collegeEntrances),[
    ['材料与能源学院 · 荣誉墙',collegeEntrances.工三],
    ['工学三号馆西门 · 材料与能源学院、环境科学与工程学院',collegeEntrances.工三门],
    ['工学三号馆东门 · 材料与能源学院、环境科学与工程学院',collegeEntrances.工三东],
    ['内厅',collegeEntrances.工三厅]
  ])
})

test('地图地点可通过已建模的附近入口到达，独立于研究生实验室归属',()=>{
  const keys=new Set([...academicBlocks.map(academicLabel),...teachingSites.map(s=>s.label),'东门','行政楼'])
  assert.equal(new Set(mapPlaces.map(row=>row[2])).size,10)
  for(const [key,,label,x,z] of mapPlaces){
    assert(keys.has(key),label)
    if(label!=='环境生态工程研究院')assert(Number.isFinite(x)&&Number.isFinite(z))
  }
  assert.equal(directoryTerms('实验 4号楼'),directoryTerms('实验四号楼'))
  assert.equal(directoryTerms('教一'),directoryTerms('教学1'))
  assert.equal(directoryTerms('工学二号馆'),directoryTerms('工2号馆'))
  assert.equal(directoryTerms('材料学院'),directoryTerms('材料与能源学院'))
})

test('隐藏指定楼栋的附加标签，保留目录和其他地图地点',()=>{
  const hidden=[...labDirectory,...mapPlaces.filter(row=>row.length>3)]
    .filter(row=>!directoryMapTags.includes(row))
  assert.deepEqual(hidden.map(row=>row[2]).sort(),[
    '计算机学院、信息工程学院','机电工程学院','机电工程学院','材料与能源学院、环境科学与工程学院',
    '轻工化工学院','土木与交通工程学院','工程技术与公共实验','物理与光电工程学院',
    '自动化学院','外国语学院','东1号楼'
  ].sort())
})
