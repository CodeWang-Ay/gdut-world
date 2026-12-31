import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Euler,Group,Raycaster,Vector3} from 'three'
import {collegeEntrances,collegeArrival,entranceLabel} from '../src/collegeEntrances.js'
import {informationPortal,spinePortals,civilWall,spineY,spineHeight,spineExit,spineBalconies} from '../src/academicSpine.js'
import {buildEngineeringQuad} from '../src/engineeringQuad.js'
import {bridgeExit,bridgeY,engineeringHeight,galleryY,halls,hallStops} from '../src/engineeringBridge.js'
import {computerPortal,thirdPortal,westPortals} from '../src/hallGalleries.js'
import {computerViews,computerFloors,courtStart,courtEnd,crossing} from '../src/computerPlan.js'
import {labEastPortals,labHeight} from '../src/labBridge.js'
import {labBuildings} from '../src/labPlan.js'
import {buildCampusHalls} from '../src/campusHalls.js'
import {buildSouthCourt} from '../src/southCourt.js'
import {secondFloor} from '../src/thirdGallery.js'
import {collegeDrive} from '../src/teachingRoads.js'

const scene=new Group()
const {computerLift,labInteriors}=buildEngineeringQuad(scene)
const campus=buildCampusHalls(scene)
const court=buildSouthCourt(scene,{height:()=>null,blocked:()=>false})
campus.reset(collegeEntrances.综合楼)
scene.updateMatrixWorld(true)

function checkView(p,name,range=8){
  assert.equal(p.area,'campus')
  assert.equal(entranceLabel(p),p.label)
  assert.equal(entranceLabel({...p,ground:0}),undefined)
  const direction=new Vector3(0,0,-1).applyEuler(new Euler(p.pitch,p.yaw,0,'YXZ'))
  const ray=new Raycaster(new Vector3(p.x,p.ground+1.62,p.z),direction,0,range)
  const hit=ray.intersectObject(scene)[0]
  assert.equal(hit?.object.parent.name,name,p.viewId+' faces '+hit?.object.name)
}

function walk(path,ground,height){
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i]
    const direction=new Vector3(u-x,0,v-z),length=direction.length()
    const ray=new Raycaster(new Vector3(x,ground+1.62,z),direction.normalize(),0,length)
    const hit=ray.intersectObject(scene)[0]
    assert(!hit,hit?.object.name+' at '+hit?.point.toArray())
    const steps=Math.max(1,Math.ceil(length/.12))
    for(let j=0;j<=steps;j++){
      const a=x+(u-x)*j/steps,b=z+(v-z)*j/steps
      assert.equal(height(a,b,ground),ground,'blocked at '+[a,b,ground])
    }
  }
}

function lobbyHeight(x,z,h){
  const floor=labInteriors.height(x,z,h)
  return floor===undefined?engineeringHeight(x,z,h,.235,computerLift):floor
}

for(const [key,name] of [['工一','工一 · 计算机学院形象墙'],['工三','工三 · 材料与能源学院荣誉墙']]){
  test(key+'二楼西厅可从连廊经展示墙走到内厅后侧',()=>{
    const p=collegeEntrances[key],{west,z,end}=halls.find(h=>h.short===key)
    assert.equal(p.ground,bridgeY)
    checkView(p,name)
    walk([[west+9,z],[p.x,p.z],[end+(key==='工三'?.3:2),z]],bridgeY,lobbyHeight)
  })
}

test('从工一大门直达内天井，面向天井时左梯右电梯，中间与廊架下可穿行',()=>{
  const [{x,z,yaw},garden]=computerViews
  const height=(u,v,y)=>engineeringHeight(u,v,y,.235,computerLift)
  assert.equal(yaw,-Math.PI/2)
  const path=[[computerPortal.x-1.5,z],[x,z],[1355.75,z],[1355.75,garden.z],
    [garden.x,garden.z],[crossing,garden.z],[crossing,z+6.15],[courtEnd+1.75,z+6.15]]
  walk(path,bridgeY,height)
  walk(path.reverse(),bridgeY,height)
  walk([[x,z],[1345,z],[1345,z-4.45],[1346.5,z-4.45]],bridgeY,height)
  assert(height(1346.7,z-4.45,bridgeY)>bridgeY)
  walk([[1345,z],[1345,z+3.42]],bridgeY,height)
  assert.equal(height(1346.5,z+3.42,bridgeY),null)
  // Aim at the right leaf, clear of the narrow seam between the doors.
  const eye=new Vector3(1345,bridgeY+1.62,z+3.6)
  const door=new Raycaster(eye,new Vector3(1,0,0)).intersectObject(scene)[0]
  assert.equal(door.object.name,'工一 · 2F 客梯门')
  assert.equal(height(1355.5,z,0),undefined)
})

test('工一三楼接西廊，所有上层都能绕过内梯和电梯到天井两侧',()=>{
  const {z}=computerPortal
  walk([[1332,z],[1344.5,z]],galleryY,engineeringHeight)
  for(const y of computerFloors.slice(1)){
    for(const s of [-1,1]){
      const aisle=z+s*6.15
      walk([[1344.5,z],[1344.5,aisle],[courtEnd+1.75,aisle],[courtEnd+1.75,z]],y,engineeringHeight)
    }
    assert.equal(engineeringHeight(1355.5,z,y),null)
  }
})

test('材料与计算机两处展示墙可经工二西厅双向直达，沿途无柱或栏杆阻隔',()=>{
  const {工三:materials,工一:computer}=collegeEntrances
  const path=[[materials.x,materials.z],...hallStops.slice(1).map(({x,z})=>[x,z]),[computer.x,computer.z]]
  walk(path,bridgeY,engineeringHeight)
  walk(path.reverse(),bridgeY,engineeringHeight)
})

test('材料学院台座挡住二楼行人，三楼同一位置仍可通行',()=>{
  const {end,z}=halls.find(h=>h.short==='工三'),x=end-3.25
  assert.equal(engineeringHeight(x,z+3.6,bridgeY),bridgeY)
  assert.equal(engineeringHeight(x,z+3.94,bridgeY),null)
  assert.equal(engineeringHeight(x,z+3.94,galleryY),galleryY)
})

test('工三环境学院墙和电梯门共面，站在门口透过左侧玻璃可正视院名',()=>{
  const wall=scene.getObjectByName('工三 · 环境科学与工程学院形象墙')
  const lift=scene.getObjectByName('工三 · 电梯厅 · 不锈钢层门')
  const p=collegeEntrances.工三门
  const eye=new Vector3(p.x,p.ground+1.62,p.z)
  const a=wall.getWorldPosition(new Vector3()),b=lift.getWorldPosition(new Vector3())
  assert(Math.abs(a.x-b.x)<.001&&a.z<b.z)
  for(const part of [wall,lift]){
    assert(part.getWorldDirection(new Vector3()).x<-.999)
    const target=part.localToWorld(new Vector3(0,part===wall?.93:0,0))
    const hits=new Raycaster(eye,target.sub(eye).normalize(),0,15).intersectObject(scene)
    assert.equal(hits.find(h=>!h.object.material.transparent)?.object.name,part.name)
  }
  const {x,z}=thirdPortal
  const path=[[p.x,p.z],[x+3,z],[x+3,a.z],[a.x-1,a.z],[b.x-1,b.z]]
  walk(path,bridgeY,engineeringHeight)
  walk(path.reverse(),bridgeY,engineeringHeight)
  assert.equal(engineeringHeight(x+3,a.z,galleryY),null)
})

test('工三二楼西厅两翼幕墙从地面接至梁底，窗前不残留桥沿和护栏',()=>{
  const {x,z,hall}=thirdPortal
  for(const dz of [-17.5,-13.6,-9.5,5.5,11.5,17.5]){
    for(const y of [.16,.42,.96,1.15,2.4,galleryY-bridgeY-.8]){
      const ray=new Raycaster(new Vector3(x-1,bridgeY+y,z+dz),new Vector3(1,0,0),0,1.1)
      assert.equal(ray.intersectObject(scene)[0]?.object.name,'工三 · 西厅玻璃幕墙',[dz,y].join(','))
    }
    assert.equal(lobbyHeight(x,z+dz,bridgeY),null)
  }
  walk([[x-1,hall.north+1],[x-1,hall.south-1]],bridgeY,lobbyHeight)
})

test('工三玻璃门中间可双向通行，值班台、座椅及防滑牌有独立碰撞',()=>{
  const {x,z,hall}=thirdPortal
  for(const p of [collegeEntrances.工三门,collegeArrival(collegeEntrances.工三门,390/844),collegeEntrances.工三厅]){
    assert.equal(entranceLabel(p),p.label)
    const path=[[p.x,p.z],[x+3,z],[hall.end+.3,z]]
    walk(path,bridgeY,lobbyHeight)
    walk(path.reverse(),bridgeY,lobbyHeight)
  }
  for(const offset of [-2,2,-3.43,3.43]){
    const ray=new Raycaster(new Vector3(x-2,bridgeY+1.62,z+offset),new Vector3(1,0,0),0,2.5)
    const name=Math.abs(offset)<3?'工三 · 平移玻璃门与高窗':'工三 · 双语门楣与两院竖牌'
    assert.equal(ray.intersectObject(scene)[0]?.object.name,name)
  }
  for(const [d,u] of [[.6,-2.93],[1.53,-3.59],[.4,4],[0,-2],[0,2]]){
    assert.equal(engineeringHeight(x+d,z+u,bridgeY),null)
    assert.equal(engineeringHeight(x+d,z+u,galleryY),galleryY)
  }
  for(const [d,u] of [[.83,-5],[4.5,-7],[5.9,3.1],[.82,3.1]]){
    const p={x:x+d,z:z+u,ground:bridgeY}
    const path=bridgeExit(p)
    const until=path.findIndex(([a,b])=>a<x&&b===z)
    assert(until>=0)
    walk([[p.x,p.z],...path.slice(0,until+1)],bridgeY,lobbyHeight)
  }
})

test('工一与综合楼二楼入口同轴相对，穿过广场可从电梯走到实验室门前',()=>{
  const automation=scene.getObjectByName('自动化学院 · 东门')
  const computer=scene.getObjectByName('工一 · 计算机学院形象墙')
  const {x,z}=computerPortal
  assert.equal(bridgeY,secondFloor)
  assert.equal(automation.getWorldPosition(new Vector3()).z,z)
  assert(automation.getWorldDirection(new Vector3()).x>.999)
  assert(computer.getWorldDirection(new Vector3()).x<-.999)
  assert.equal(engineeringHeight(x,z+3,bridgeY),null)
  assert.equal(engineeringHeight(x,z+3,galleryY),galleryY)
  const path=[[1220,z],[halls.at(-1).end+2,z]]
  const level=(x,z,h)=>{
    const inside=campus.complexHeight(x,z,h)
    if(inside!==undefined)return inside
    const lobby=engineeringHeight(x,z,h)
    return lobby===undefined?court.height(x,z,h):lobby
  }
  walk(path,secondFloor,level)
  walk(path.reverse(),secondFloor,level)
})

test('计算机学院整面院徽墙前没有栏杆、旧楼板或标牌遮挡',()=>{
  const view=collegeEntrances.工一
  const eyes=[[view.x,view.z],[1285,computerPortal.z],[collegeEntrances.综合楼.x,computerPortal.z]]
  const wall=scene.getObjectByName('工一 · 计算机学院形象墙')
  for(const [u,v] of eyes)for(const x of [-4,0,4])for(const y of [.1,1,1.45,1.52,1.6,1.83,2.8,3.68,4.58,5.3]){
    const eye=new Vector3(u,secondFloor+1.62,v)
    const dir=wall.localToWorld(new Vector3(x,y,0)).sub(eye)
    const ray=new Raycaster(eye,dir.normalize())
    const hit=ray.intersectObject(scene)[0]
    assert.equal(hit?.object.parent.name,wall.name,'obstruction at '+hit?.point.toArray())
  }
})

test('工一西厅门内外及南北两翼的实际地面与综合楼二楼齐平',()=>{
  const {x,z}=computerPortal
  const points=[x-4,x-.1,x+.1,x+3,x+8,1320,1350,1390,1426].map(u=>[u,z])
  for(const side of [-1,1]){
    for(const u of [x-.6,x+.6,x+6,1320,1345,1388])points.push([u,z+side*11])
  }
  for(const [u,v] of points){
    const ray=new Raycaster(new Vector3(u,secondFloor+2.3,v),new Vector3(0,-1,0),0,3)
    const hit=ray.intersectObject(scene)[0]
    assert(Math.abs(hit?.point.y-secondFloor)<.001,'floor at '+[u,v]+' was '+hit?.point.y)
  }
})

test('工一西厅保留左侧幕墙、门上玻璃和右侧窄边窗',()=>{
  const {x,z}=computerPortal
  for(const dz of [-11,-6,.4,3.17]){
    for(const y of [secondFloor+4.6,galleryY-.72,...(Math.abs(dz)>3?[secondFloor+.69]:[])]){
      const hit=new Raycaster(new Vector3(x-2,y,z+dz),new Vector3(1,0,0),0,2.5).intersectObject(scene)[0]
      assert.equal(hit?.object.name,'工一 · 西厅玻璃幕墙','height '+y+' at '+dz)
    }
  }
})

test('工一院徽墙从门旁铺到右侧立柱，圆形院徽直径约占墙高四分之一',()=>{
  const {x,z,wall}=computerPortal
  const display=scene.getObjectByName('工一 · 计算机学院形象墙')
  for(const dz of [4.15,6,11,15,17.7]){
    assert.equal(entranceLabel({x:x-3,z:z+dz,ground:secondFloor}),collegeEntrances.工一.label)
    for(const y of [secondFloor+.2,secondFloor+4.6,galleryY-.78]){
      const ray=new Raycaster(new Vector3(x-2,y,z+dz),new Vector3(1,0,0),0,2.5)
      const hit=ray.intersectObject(scene)[0]
      assert.equal(hit?.object.parent.name,display.name,'wall at '+[dz,y])
      assert.equal(ray.intersectObject(scene.getObjectByName('工一 · 西厅玻璃幕墙')).length,0)
    }
  }
  const pos=display.getObjectByName('青灰背板、白管与院徽底座').geometry.attributes.position
  const xs=[],ys=[]
  for(let i=0;i<pos.count;i++){
    if(pos.getZ(i)<.1)continue // projecting face of the medallion
    xs.push(pos.getX(i))
    ys.push(pos.getY(i))
  }
  const diameter=Math.max(...xs)-Math.min(...xs)
  assert.ok(diameter>1.4&&diameter<1.65)
  assert.ok(Math.abs(diameter-(Math.max(...ys)-Math.min(...ys)))<.002)
  assert.ok(Math.max(...ys)<wall.height&&Math.min(...ys)>wall.height*.64)
})

test('工一双开门留出平整通道，门扇两侧的导航不会穿玻璃',()=>{
  const {x,z,half}=computerPortal
  for(const side of [-1,1]){
    const v=z+side*2
    walk([[x-1,v],[x+4,v]],bridgeY,engineeringHeight)
    assert.equal(engineeringHeight(x+1,z+side*half,bridgeY),null)
    assert.equal(engineeringHeight(x+1,z+side*half,galleryY),galleryY)
    const p={x:x+1,z:z+side*3.5,ground:bridgeY}
    const exit=bridgeExit(p).slice(0,3)
    assert(exit.at(-1)[0]<x)
    walk([[p.x,p.z],...exit],bridgeY,engineeringHeight)
  }
})

test('综合楼电梯停在二楼时，临湖车道仍在地面',()=>{
  assert.equal(campus.complexLift.level,1)
  const path=Object.values(collegeDrive)
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[u,v]=path[i]
    for(const offset of [-2.25,2.25])for(let z=b;z<=v;z+=.25){
      const x=a+(u-a)*(z-b)/(v-b)+offset
      assert.equal(campus.onLevel({x,z,ground:0}),0)
      assert.equal(campus.blocked(x,z,.235,0),false)
    }
  }
})

test('从工一和广场看自动化学院门牌，立柱让开院名',()=>{
  const wall=scene.getObjectByName('自动化学院 · 东门')
  // At the far portal a plaza pier overlaps the university prefix.
  // Check the full wordmark up close and the faculty name from across the plaza.
  for(const x of [1256,1285,computerPortal.x])for(const u of x===computerPortal.x?[-8.5,-7.3,-6]:[-11,-9.3,-8.5,-6]){
    const eye=new Vector3(x,secondFloor+1.62,computerPortal.z)
    const dir=wall.localToWorld(new Vector3(u,2.55,0)).sub(eye)
    const hit=new Raycaster(eye,dir.normalize()).intersectObject(scene)[0]
    assert.equal(hit?.object.parent.name,wall.name,'obstruction at '+hit?.point.toArray())
  }
})

test('自动化学院东门视点朝向门面，二楼连廊直通综合楼电梯',()=>{
  const p=collegeEntrances.综合楼
  assert.equal(p.ground,secondFloor)
  assert.equal(p.yaw,Math.PI/2)
  checkView(p,'自动化学院 · 双开门',14)
  walk([[1252,997],[1252,1006.8]],secondFloor,court.height)
  walk([[p.x,p.z],[p.x,997],[1220,997]],secondFloor,(x,z,h)=>{
    const y=campus.complexHeight(x,z,h)
    return y===undefined?court.height(x,z,h):y
  })
  assert(campus.complexLift.inside({x:1220,z:997}))
})

test('工二西厅机电形象墙正面无遮挡，门扇两侧可经中间通道进出',()=>{
  const p=collegeEntrances.工二
  const {z,end}=halls.find(h=>h.short==='工二')
  const name='工二 · 机电工程学院形象墙'
  checkView(p,name)
  const display=scene.getObjectByName(name),eye=new Vector3(p.x,p.ground+1.62,p.z)
  for(const x of [-6.7,-5,-1,0,4,6.7])for(const y of [.14,1.16,1.62,3.15,4.65,5.44]){
    const dir=display.localToWorld(new Vector3(x,y,0)).sub(eye).normalize()
    const hit=new Raycaster(eye,dir,0,14).intersectObject(scene)[0]
    assert.equal(hit?.object.parent.name,name,'obstruction at '+hit?.point.toArray())
  }
  const path=[[p.x,p.z],[p.x,z],[end+2,z]]
  walk(path,bridgeY,engineeringHeight)
  walk(path.reverse(),bridgeY,engineeringHeight)
  assert.equal(engineeringHeight(end-6.5,z+3.1,bridgeY),null)
  assert.equal(engineeringHeight(end-5.5,z+2.55,bridgeY),null)
  assert.equal(engineeringHeight(end-5.5,z+2.55,galleryY),galleryY)
  for(const side of [-1,1]){
    const start={x:end-5.5,z:z+side*3.5,ground:bridgeY}
    walk([[start.x,start.z],...bridgeExit(start).slice(0,3)],bridgeY,engineeringHeight)
  }
})

const spineDisplays={
  工三东:'工三东厅 · 材料与能源学院荣誉墙',
  实三:'实三 · 工程技术与公共实验形象墙',
  工二东:'工二东厅 · 机电工程学院形象墙',
  工四东:'工四东厅 · 轻工化工学院荣誉墙',
  实一:'实一 · 机电工程学院形象墙',
  实二:'实二 · 土木与交通工程学院形象墙',
  理学院:'理学馆 · 集成电路创新研究院'
}
for(const {key,x,z,hall,wall,half,dir} of spinePortals){
  const name=spineDisplays[key],p=collegeEntrances[key]
  test(key+'形象墙按工一布局正对天桥，贴地立在玻璃门右侧，正面无遮挡',()=>{
    const display=scene.getObjectByName(name)
    const reference=scene.getObjectByName('工一 · 计算机学院形象墙')
    const normal=reference.getWorldDirection(new Vector3()).multiplyScalar(dir)
    assert(display.getWorldDirection(new Vector3()).distanceTo(normal)<.001)
    assert(display.getWorldPosition(new Vector3()).distanceTo(new Vector3(x,spineY,wall.z))<.15)
    assert.equal(dir>0?wall.north-z:z-wall.south,computerPortal.wall.north-computerPortal.z)
    assert(scene.getObjectByName(hall.short+' · '+(dir>0?'西厅':'东厅')+'玻璃幕墙'))
    assert.equal(p.yaw,-dir*Math.PI/2)
    assert.equal(half,computerPortal.half)
    for(const view of [p,collegeArrival(p,880/495,495),collegeArrival(p,.46)]){
      checkView(view,name,13)
      const eye=new Vector3(view.x,spineY+1.62,view.z)
      for(const u of [-4,0,4])for(const h of [.12,.32,1.6,4.28]){
        const sight=new Vector3(wall.x,spineY+h,wall.z+u).sub(eye).normalize()
        const hit=new Raycaster(eye,sight,0,16).intersectObject(scene)[0]
        assert.equal(hit?.object.parent.name,name,'遮挡 '+[u,h,hit?.object.name])
      }
      walk([[view.x,view.z],...spineExit(view).slice(0,2)],spineY,spineHeight)
    }
  })
  test(key+'玻璃门可双向通行，墙和门扇仅阻挡二楼',()=>{
    for(const offset of [-1,0,1]){
      const path=[[p.x,p.z],[p.x,z+offset],[x+dir*11,z+offset]]
      walk(path,spineY,spineHeight)
      walk(path.reverse(),spineY,spineHeight)
    }
    for(const [a,b] of [[x,wall.z],[x,z+3],[x+dir,z+half],[x+dir,z-half]]){
      assert.equal(spineHeight(a,b,spineY),null)
      assert.equal(spineHeight(a,b,0),undefined)
    }
  })
}

test('工二与实一共用天桥，原地转身可识别对面的门',()=>{
  const p=collegeEntrances.工二东
  assert.equal(entranceLabel({...p,yaw:-p.yaw}),collegeEntrances.实一.label)
  const {x,z}=spinePortals.find(p=>p.key==='工二东')
  const lab=spinePortals.find(p=>p.key==='实一')
  const path=[[x-11,z],[lab.x+11,z]]
  walk(path,spineY,spineHeight)
  walk(path.reverse(),spineY,spineHeight)
})

test('实验二院徽、院名与立体字正对天桥，离开时绕过红色台座',()=>{
  const p=collegeEntrances.实二,name=spineDisplays.实二
  const wall=scene.getObjectByName(name),{x,z}=civilWall
  for(const view of [p,collegeArrival(p,880/495,495),collegeArrival(p,.46)]){
    const eye=new Vector3(view.x,spineY+1.62,view.z)
    for(const [u,h,d] of [[-2.68,2.74,.08],[3,2.66,0],[0,.18,1.04],[1.6,.65,.8]]){
      const target=wall.localToWorld(new Vector3(u,h,d))
      const hit=new Raycaster(eye,target.clone().sub(eye).normalize(),0,16).intersectObject(scene)[0]
      assert.equal(hit?.object.parent.name,name,'院徽、院名或台座被遮挡')
      assert(Math.abs(hit.point.x-target.x)<.15)
    }
  }
  assert.equal(spineHeight(x-1.12,z,spineY),null)
  assert.equal(spineHeight(x-1.12,z,0),undefined)
  const start={x:x-1.12,z:z+3.4,ground:spineY}
  walk([[start.x,start.z],...spineExit(start).slice(0,3)],spineY,spineHeight)
})

test('工一东厅正对中央天桥，信息工程学院院徽和两组铭牌前没有旧栏杆',()=>{
  const p=collegeEntrances.工一东,{x,z,wall}=informationPortal
  const name='工一 · 信息工程学院荣誉墙'
  checkView(p,name)
  assert.equal(p.ground,spineY)
  assert.equal(entranceLabel({...p,ground:bridgeY}),p.label)
  assert.equal(entranceLabel({...p,ground:galleryY}),undefined)
  const display=scene.getObjectByName(name)
  assert(display.getWorldDirection(new Vector3()).x>.999)
  const crest=display.getObjectByName('信息工程学院 · 圆形院徽')
  assert(crest.position.x>0&&crest.position.y>3.4)
  const eye=new Vector3(p.x,spineY+1.62,p.z)
  for(const v of [wall.north+.12,wall.z-1.45,wall.z,z-4.45,wall.south-.16]){
    for(const h of [.085,.19,.61,1.15,1.85,2.35,2.88,3.5,3.98]){
      const dir=new Vector3(x,spineY+h,v).sub(eye).normalize()
      const hit=new Raycaster(eye,dir,0,8).intersectObject(scene)[0]
      assert.equal(hit?.object.parent.name,name,'遮挡物 '+hit?.object.name+' at '+[v,h])
    }
  }
  // The plaque backs project 6 cm from the panel. Count distinct bays
  // along each row, from left to right as viewed from the central bridge.
  for(const [height,expected] of [[2.89,4],[2.36,9],[1.84,10]]){
    let n=0,previous=false
    for(let v=wall.south;v>=wall.north;v-=.015){
      const ray=new Raycaster(new Vector3(x+1,spineY+height,v),new Vector3(-1,0,0),0,.86)
      const raised=ray.intersectObject(display).length>0
      if(raised&&!previous)n++
      previous=raised
    }
    assert.equal(n,expected)
  }
})

test('工一东门两扇玻璃门向内开，墙前、门侧和竖屏落点都能走回中央天桥',()=>{
  const {x,z,half}=informationPortal,p=collegeEntrances.工一东
  const phone=collegeArrival(p,390/844)
  assert(phone.x>p.x)
  assert.equal(entranceLabel(phone),p.label)
  for(const start of [p,phone]){
    const path=[[start.x,start.z],[start.x,z],[x-10,z]]
    walk(path,spineY,spineHeight)
    walk(path.reverse(),spineY,spineHeight)
  }
  for(const s of [-1,1]){
    assert.equal(spineHeight(x,z+s*3.5,spineY),null)
    assert.equal(spineHeight(x-1,z+s*half,spineY),null)
    assert.equal(spineHeight(x-1,z+s*half,0),undefined)
    const y=spineBalconies[0].y
    assert.equal(spineHeight(x-1,z+s*half,y),y)
    walk([[x-3,z+s*2],[x+3,z+s*2]],spineY,spineHeight)
    const side={x:x-1,z:z+s*3.5,ground:spineY}
    walk([[side.x,side.z],...spineExit(side).slice(0,3)],spineY,spineHeight)
  }
})

test('从信息工程学院往返计算机学院，东厅、实验室回廊和内天井同高',()=>{
  const {east,z}=labBuildings.find(b=>b.first)
  const {工一:west,工一东:info}=collegeEntrances
  const height=(x,z,h)=>{
    const floor=labInteriors.height(x,z,h)
    if(floor!==undefined)return floor
    const west=engineeringHeight(x,z,h,.235,computerLift)
    return west===undefined?spineHeight(x,z,h):west
  }
  const aisle=z-6.15,a=courtStart+1.6,b=courtEnd+1.5
  const path=[[west.x,west.z],[west.x,z],[a,z],[a,aisle],[b,aisle],[b,z],[east-4,z]]
  walk(path,bridgeY,height)
  walk(path.reverse(),bridgeY,height)
  for(const dir of [1,-1]){
    let h=dir===1?bridgeY:spineY
    for(let i=0;i<=60;i++){
      const x=east-4+(dir===1?i:60-i)*.1
      const y=height(x,z,h)
      assert.equal(y,secondFloor,'东厅平层 '+[x,h,y])
      h=y
    }
    assert.equal(h,dir===1?spineY:bridgeY)
  }
  walk([[east+2,z],[info.x,z],[info.x,info.z]],spineY,spineHeight)
})

test('工四荣誉墙与工一同宽同高，朝西铺满正门右侧，保留四排十一列铭牌',()=>{
  const {x,z,half,wall}=westPortals.find(p=>p.hall.short==='工四')
  const display=scene.getObjectByName('工四 · 轻工化工学院荣誉墙')
  assert.equal(x,computerPortal.x)
  assert.equal(half,computerPortal.half)
  assert.equal(wall.north-z,computerPortal.wall.north-computerPortal.z)
  assert.equal(wall.width,computerPortal.wall.width)
  assert.equal(wall.height,computerPortal.wall.height)
  assert.equal(display.rotation.y,-Math.PI/2)
  assert.equal(display.position.z,wall.z)
  assert.equal(display.position.x,scene.getObjectByName('工一 · 计算机学院形象墙').position.x)
  for(const v of [wall.north+.15,wall.z,wall.south-.15]){
    assert.equal(entranceLabel({x:x-3,z:v,ground:bridgeY}),collegeEntrances.工四.label)
    for(const y of [.2,.96,wall.height-.2]){
      const ray=new Raycaster(new Vector3(x-2,bridgeY+y,v),new Vector3(1,0,0),0,2.5)
      assert.equal(ray.intersectObject(scene)[0]?.object.parent.name,display.name,'wall at '+[v,y])
    }
  }
  // Trace along the raised plaques at each row centre in the 1040 × 420 artwork.
  for(let i=0;i<4;i++){
    const h=.14+(420-110-23.5-i*52)*(wall.height-.14)/420
    const origin=display.localToWorld(new Vector3(-wall.width/2,h,.06))
    const ray=new Raycaster(origin,new Vector3(0,0,1),0,wall.width)
    assert.equal(ray.intersectObject(display).length,11)
  }
})

test('工四横竖屏视点均在西门外，面对荣誉墙并可经正门走到实验室',()=>{
  const p=collegeEntrances.工四,name='工四 · 轻工化工学院荣誉墙'
  const {x,z,hall}=westPortals.find(p=>p.hall.short==='工四')
  for(const view of [p,collegeArrival(p,.46)]){
    assert(view.x<x)
    checkView(view,name,15)
    const path=[[view.x,view.z],[view.x,z],[hall.end+1,z]]
    walk(path,bridgeY,lobbyHeight)
    walk(path.reverse(),bridgeY,lobbyHeight)
  }
})

test('实四玻璃门正中可进出，闸机和值班台两侧留出通道',()=>{
  const p=collegeEntrances.实四
  for(const start of [p,collegeArrival(p,.47)]){
    assert.equal(entranceLabel(start),p.label)
    walk([[start.x,p.z],[1494,p.z]],spineY,spineHeight)
  }
  for(const side of [-1,1]){
    assert.equal(spineHeight(1488,p.z+side*2.18,spineY),null)
    assert.equal(spineHeight(1486.2,p.z+side*1.34,spineY),null)
    assert.equal(spineHeight(1488,p.z+side*2.18,0),undefined)
  }
})

test('四栋实验楼东门朝向东侧天桥，入口视点和门内通道互通',()=>{
  const names={实一:'机电工程学院形象墙',实二:'土木与交通工程学院形象墙',实三:'工程技术与公共实验形象墙',实四:'物理与光电工程学院形象墙'}
  const height=(x,z,h)=>{
    const floor=labInteriors.height(x,z,h)
    return floor===undefined?labHeight(x,z,h):floor
  }
  for(const {x,z,hall,key,wall} of labEastPortals){
    const spot=collegeEntrances[key],name=hall.short+'东厅 · '+names[hall.short]
    const display=scene.getObjectByName(name)
    assert(display.getWorldDirection(new Vector3()).x>.999)
    assert.equal(scene.getObjectsByProperty('name',hall.short+' · 东厅玻璃幕墙').length,1)
    for(const view of [spot,collegeArrival(spot,.46)]){
      checkView(view,name,13)
      const path=[[view.x,view.z],[view.x,z],[x-4,z]]
      walk(path,spineY,height)
      walk(path.reverse(),spineY,height)
    }
    assert.equal(height(x-.8,z+2.55,spineY),null)
    assert.equal(height(x-.8,z-2.55,spineY),null)
    if(key==='实二东')assert.equal(height(wall.x+1,wall.z,spineY),null)
  }
})
