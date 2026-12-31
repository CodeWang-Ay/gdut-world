import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {buildEngineeringQuad} from '../src/engineeringQuad.js'
import {labBuildings} from '../src/labPlan.js'
import {courtBridgeEnd} from '../src/academicPlan.js'

const scene=new Group()
buildEngineeringQuad(scene)
scene.updateMatrixWorld(true)
const wings=labBuildings.filter(b=>!b.office&&!b.science)

function across(b,l,s,x,h=1.62){
  const p=new Vector3(x,l.y+h,b.z+s*5.2)
  return new Raycaster(p,new Vector3(0,0,s),0,2.45).intersectObject(scene)[0]
}

test('工一至工四、实一至实四两翼端部从中庭看到窗墙，不能直接看到外窗',()=>{
  for(const b of wings)for(const l of b.levels)for(const s of [-1,1]){
    // The lower wings step in farther than the upper floors. The last
    // room in some lab wings ends directly against the 12 cm reveal.
    let west=b.eng?1338:1492,east=b.eng?1449.3:1595.4
    if(l.floor===2){
      west=b.eng?1339.6:1495.7
      if(b.key==='工三')west=1341.4
    }
    if(!b.eng&&l.floor===4)west=1492.25
    if(!b.eng&&l.floor%2===0)east=1594.55
    for(const x of [west,east]){
      const hit=across(b,l,s,x)
      assert.ok(hit&&Math.abs(hit.distance-2.1)<.23,[b.key,l.floor,s,x,hit?.distance].join(','))
    }
  }
})

test('露台旁不足一个开间的余段封到梁底，露台自身和实验室正门仍通透',()=>{
  for(const [key,floor,x] of [['工三',2,1346],['工一',3,1446],['实三',5,1498]]){
    const b=wings.find(t=>t.key===key),l=b.levels[floor-2]
    const [a,c]=l.gaps.at(-1)
    for(const s of [-1,1]){
      for(const h of [.39,1.62,l.ceil-.05])assert.ok(across(b,l,s,x,h),[key,x,s,h].join(','))
      assert.ok(!across(b,l,s,(a+c)/2))
      const room=l.rooms.find(r=>r.side===s)
      assert.ok(!across(b,l,s,room.x))
    }
  }
})

test('工一三楼桥口不封，计算机学院原窗保留，工三二楼北侧电梯厅不被截断',()=>{
  const first=wings.find(b=>b.first)
  assert.ok(!across(first,first.levels[1],1,courtBridgeEnd.east-.45))
  for(const s of [-1,1])
    assert.match(across(first,first.levels[1],s,1344).object.name,/工一 · 内厅与天井/)
  const third=wings.find(b=>b.key==='工三')
  const p=new Vector3(1334,third.floors[0]+1.62,third.z-7.7)
  const hit=new Raycaster(p,new Vector3(1,0,0),0,6).intersectObject(scene)[0]
  assert.match(hit.object.name,/环境科学与工程学院形象墙/)
})

test('实验楼东端窗墙接到门厅，工二退台外侧整段保留护栏',()=>{
  for(const b of wings.filter(b=>!b.eng))for(const l of b.levels){
    for(const s of [-1,1])assert.ok(across(b,l,s,b.east-2),b.key+' '+l.floor+'F')
  }
  const b=wings.find(b=>b.key==='工二')
  for(const l of b.levels.slice(2,5))for(const s of [-1,1]){
    for(const x of [1346,1349,1351]){
      assert.ok(across(b,l,s,x,.95))
      assert.ok(!across(b,l,s,x))
    }
  }
})
