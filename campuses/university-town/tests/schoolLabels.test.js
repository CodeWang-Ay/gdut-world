import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {schoolDensity,schoolLayout,panoramaLayout} from '../src/schoolLabels.js'
import {above,orbitFrame,schoolOrbit} from '../src/campusUI.js'
import {teachingSites} from '../src/teachingDirectory.js'
import {academicBlocks,academicLabel} from '../src/academicPlan.js'
import {eastBuildings,eastEightSite} from '../src/eastDirectory.js'
import {westSites} from '../src/westDirectory.js'

function checkBoxes(boxes,width,height){
  for(const [i,a] of boxes.entries()){
    assert.ok(a.cx>=a.w/2&&a.cy>=a.h/2&&a.cx+a.w/2<=width&&a.cy+a.h/2<=height,a.name)
    for(const b of boxes.slice(0,i)){
      assert.ok(Math.abs(a.cx-b.cx)>=(a.w+b.w)/2||Math.abs(a.cy-b.cy)>=(a.h+b.h)/2,
        a.name+' overlaps '+b.name)
    }
  }
}

test('the unzoomed campus fits both sets of dorm numbers, teaching rows and labs',()=>{
  const sites=[
    ...teachingSites.map(s=>[s.label,s.x,s.z,s.height,'building']),
    ...academicBlocks.map(b=>[academicLabel(b),b[0],b[1],30,'building']),
    ...westSites.map(s=>[s.label,s.x,s.z,s.height,s.block[4]==='hall'?'building':'dorm']),
    ...eastBuildings.filter(b=>b[4]==='dorm').map(b=>[b[5],b[0],b[1],24,'dorm']),
    ['东八',1106,eastEightSite[1],24,'dorm']
  ]
  for(const [w,h] of [[1280,720],[1440,860],[1680,948],[1920,1080]]){
    const o=schoolOrbit(),v=above(o,w/h)
    const scale=h/orbitFrame(o,w/h,h).span
    assert.ok(schoolDensity(scale).detailed)
    const camera=new PerspectiveCamera(v.fov,w/h,80,12000)
    camera.position.set(v.x,v.y,v.z)
    camera.rotation.set(v.pitch,v.yaw,0,'YXZ')
    camera.updateMatrixWorld()
    const points=sites.map(([name,x,z,y,kind])=>{
      const p=new Vector3(x,y,z).project(camera)
      return {x:(p.x+1)*w/2,y:(1-p.y)*h/2,name,kind}
    })
    const boxes=schoolLayout(points,w,h,scale,[{left:36,top:82,right:840,bottom:122}])
    checkBoxes(boxes,w,h)
    assert.deepEqual(boxes.map(b=>b.name),points.map(p=>p.name))
  }
})

test('small displays can expand groups, and labels stay clear of controls and off-screen roofs',()=>{
  assert.equal(schoolDensity(.26).detailed,false)
  assert.equal(schoolDensity(.78).detailed,true)
  const places=[
    {name:'西区生活区',x:152,y:104,kind:'region'},
    {name:'网球场',x:192,y:233,kind:'place'},
    {name:'游泳池',x:200,y:242,kind:'place'},
    {name:'南田径场',x:235,y:372,kind:'place'},
    {name:'行政楼',x:402,y:249,kind:'place'}
  ]
  const boxes=schoolLayout(places,390,844,.26,[{left:14,top:67,right:211,bottom:108}])
  assert.deepEqual(boxes.map(b=>b.name),places.slice(0,-1).map(p=>p.name))
  assert.ok(boxes[0].cy-boxes[0].h/2>108)
  checkBoxes(boxes,390,844)
})

function checkPanorama(boxes,width,height){
  checkBoxes(boxes,width,height)
  for(const b of boxes){
    if(b.kind==='region')continue
    assert.equal(b.cx,b.x,b.name)
    assert.ok(b.gap>0&&b.cy+b.h/2<b.y,b.name+' must be above its pin')
    assert.ok(Math.abs(b.cy+b.h/2+b.gap-b.y)<.01,b.name+' detached')
    for(const other of boxes){
      if(other===b)continue
      assert.ok(Math.abs(other.cx-b.x)>other.w/2+1||other.cy+other.h/2<=b.cy+b.h/2||
        other.cy-other.h/2>=b.y,b.name+' leader crosses '+other.name)
    }
  }
}

test('panorama reserves the junction before nearby landmarks and defers dorm numbers',()=>{
  const points=[
    {name:'东八',x:280,y:234,kind:'dorm'},
    {name:'图书馆',x:210,y:300,kind:'place'},
    {name:'十字路口',x:158,y:298,kind:'place'},
    {name:'三饭',x:80,y:110,kind:'building'},
    {name:'运动区',x:195,y:412,kind:'region'}
  ]
  for(const [w,h] of [[390,844],[1417,641]]){
    const boxes=panoramaLayout(points,w,h)
    checkPanorama(boxes,w,h)
    assert.deepEqual(boxes.map(b=>b.name),['十字路口','图书馆','运动区','三饭'])
    assert.equal(boxes[0].kind,'major')
  }
})

test('a toolbar blocking the entire column never pushes a label below its pin',()=>{
  const points=[
    {name:'十字路口',x:670,y:334,kind:'place'},
    {name:'图书馆',x:680,y:373,kind:'place'},
    {name:'三饭',x:356,y:259,kind:'building'}
  ]
  const toolbar={left:346,right:366,top:180,bottom:246}
  const boxes=panoramaLayout(points,1416,810,[toolbar])
  checkPanorama(boxes,1416,810)
  assert.deepEqual(boxes.map(b=>b.name),['十字路口','图书馆'])
})

test('tilted panorama keeps the dining hall, tennis courts and south plaza above their pins',()=>{
  const points=[
    ['西区生活区',545,330,'region'],['教学区',1130,484,'region'],
    ['体育馆',642,426],['三饭',610,385],['网球场',575,431],['南亭门',529,466],
    ['十字路口',927,460],['图书馆',937,500],['综合楼',933,568],
    ['南门',906,644],['南门广场',969,626],['湖上栈桥',857,602],
    ['教一',1169,505],['中央天桥',1157,585],['理学院',1186,602]
  ].map(([name,x,y,kind='place'])=>({name,x,y,kind}))
  const boxes=panoramaLayout(points,1672,960)
  checkPanorama(boxes,1672,960)
  assert.deepEqual(new Set(boxes.map(b=>b.name)),new Set(points.map(p=>p.name)))
})

test('the south gate leaves room for both neighbouring roofs in the default panorama',()=>{
  const points=[
    {name:'综合楼',x:895,y:598},
    {name:'行政楼',x:897,y:636},
    {name:'南门',x:927,y:721}
  ]
  const boxes=panoramaLayout(points,1416,810)
  checkPanorama(boxes,1416,810)
  assert.equal(boxes.length,points.length)
})
