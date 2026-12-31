import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Matrix4,Raycaster,Vector3,Scene,FogExp2,Color,HemisphereLight,DirectionalLight} from 'three'
import {skyDome} from '../src/campusSky.js'
import {buildWeather} from '../src/campusWeather.js'
import {adminDriveAxis as axis} from '../src/administrationPlan.js'
import {alignDriveVehicle,driveRoute} from '../src/administrationDrive.js'
import {buildAdministration} from '../src/administration.js'
import {administrationStart} from '../src/administrationInterior.js'
import {outdoor} from '../src/campus.js'
import {junctions,routeTo} from '../src/campusPlan.js'
import {buildSouthCourt} from '../src/southCourt.js'
import {stepHeight,stepWest} from '../src/southSteps.js'
import {buildRides} from '../src/rides.js'

const scene=new Group(),court=buildSouthCourt(scene,{height:stepHeight,blocked:()=>false})
buildAdministration(scene)
scene.updateMatrixWorld(true)
const cast=(obj,x,y,z,dx,dy,dz,d)=>new Raycaster(new Vector3(x,y,z),new Vector3(dx,dy,dz),.001,d).intersectObject(obj)[0]

test('临湖十跨保持等距，广场楼梯两柱对齐第一格花坛并与正面柱同径，穿楼段居中',()=>{
  // Sample the actual meshes from both builders above the fifth-floor terrace.
  const matrix=new Matrix4()
  for(let i=0;i<=12;i++){
    const x=i<=10?1172.12+8.72*i:[1266.24,1274.96][i-11]
    const hit=cast(scene,x,24.8,1088.72,0,0,-1,1)
    assert(hit?.object.isInstancedMesh,'缺少第 '+(i+1)+' 根柱')
    hit.object.getMatrixAt(hit.instanceId,matrix)
    matrix.premultiply(hit.object.matrixWorld)
    const m=matrix.elements
    assert(Math.abs(m[12]-x)<.001&&Math.abs(m[14]-1087.72)<.001)
    assert(Math.abs(m[0]-1.41)<.001&&Math.abs(m[10]-1.41)<.001)
  }
  for(const key of ['lane5','underHall','outlet','adminExit'])assert.equal(junctions[key][0],1250.6)
  for(const key of ['collegeExit','lakeEnd','southGate'])assert.equal(junctions[key][0],1248)
})

test('行政楼前后中柱与圆形底座阻挡人车，两侧车道和二楼东门仍可通行',()=>{
  for(const z of [1051,1087.72]){
    for(const [r,kind] of [[.235,null],[.36,'bike'],[1.11,'car']]){
      assert(!outdoor(axis,z,r,kind))
      assert.equal(court.height(axis,z,0,r),null)
      assert(!outdoor(axis+.86+r,z,r,kind))
      assert(outdoor(axis+.93+r,z,r,kind))
    }
    for(const y of [.15,1.6,3.4])assert(cast(scene,axis-2,y,z,1,0,0,2))
  }
  assert.equal(court.height(axis,1070,4.6),4.6)
  for(const offset of [-3.4,-2.25,2.25,3.4]){
    const x=axis+offset
    assert(!cast(scene,x,1.55,1038,0,0,1,58))
    for(let z=1038;z<=1096;z+=.25){
      assert(outdoor(x,z,1.11,'car'))
      assert.equal(court.height(x,z,0,1.11),0)
    }
  }
})

test('临湖第八至十格挑空到后廊，退台外沿不能悬空行走',()=>{
  for(const x of [1237.52,1246.24,axis,1254.96]){
    assert(!cast(scene,x,1.8,1085,0,1,0,10.6),'protruding slab at '+x)
    for(const y of [4.6,9.2])assert.equal(court.height(x,1085,y),null)
  }
  for(const x of [1246.24,1248,1254.96])for(const y of [4.6,9.2]){
    assert.equal(court.height(x,1078.5,y),y)
    assert.equal(court.height(x,1080.24,y),null)
    // The join tapers from the 1.153 m facade rail to the .98 m plaza rail.
    const top=[.98,1.02,1.06,1.1,1.14].some(h=>cast(scene,x,y+h,1079,0,0,1,1.6))
    assert(top,'missing return rail at '+[x,y])
  }
})

test('临湖门厅和车道灯随昼夜开关，灯光范围不阻挡门口视线',()=>{
  const world=new Scene()
  world.background=new Color()
  world.fog=new FogExp2()
  world.add(new HemisphereLight(),new DirectionalLight())
  buildAdministration(world)
  buildSouthCourt(world,{height:stepHeight,blocked:()=>false})
  world.updateMatrixWorld(true)
  const weather=buildWeather(world,skyDome(world))
  for(const night of [false,true,false]){
    weather.set('clear',night)
    for(const label of ['临湖门厅夜灯','车道夜灯']){
      const lights=world.getObjectByName('行政楼 · '+label)
      assert.equal(lights.visible,night)
      assert(!cast(lights,1237.52,1.15,1085,0,0,-1,7))
    }
  }
})

test('临湖入口的限高牌贴在右车道梁上，限速牌立在车道东侧',()=>{
  const height=cast(scene,1252.85,4.2,1088,0,0,-1,8)
  assert.equal(height?.object.name,'行政楼 · 限高 3.8m')
  assert(Math.abs(height.point.z-1080.4)<.02)
  const speed=cast(scene,1255.71,2.38,1097,0,0,-1,7)
  assert.equal(speed?.object.name,'行政楼 · 校园路段 15')
  assert.equal(court.height(1255.71,1090.82,0),null)
  const {x,z,ground}=administrationStart('admin-sign')
  assert.equal(court.height(x,z,ground),0)
  assert(outdoor(x,z,.235,null))
})

test('从临湖侧看左出右入，南北箭头、上车朝向和导航线一致',()=>{
  const arrows=scene.getObjectByName('行政楼 · 创新大道双向箭头')
  for(const s of [-1,1]){
    const x=axis+s*2.25,z=s>0?1108:1038,goal=s>0?'lane5':'drive'
    for(const v of [1045,1095]){
      assert(cast(arrows,x+.4,1,v-s*.85,0,-1,0,1))
      assert(!cast(arrows,x+.4,1,v+s*.85,0,-1,0,1))
    }
    const p={x:axis,z:1070,yaw:s>0?0:Math.PI}
    alignDriveVehicle(p)
    assert.equal(p.x,x)
    assert.equal(Math.cos(p.yaw),s)
    for(const [a,b] of [[s>0?junctions.drive[0]:axis,z],[x,1087.72],[x,1051],[2*axis-x,1087.72],[2*axis-x,1051]]){
      const route=driveRoute({x:a,z:b},routeTo(a,b,goal,0,true))
      let [u,v]=[a,b]
      for(const [endX,endZ] of route){
        if(b===z&&endZ>1040&&endZ<1096)assert.equal(endX,x)
        for(let i=0;i<=100;i++){
          assert(outdoor(u+(endX-u)*i/100,v+(endZ-v)*i/100,1.11,'car'))
        }
        u=endX;v=endZ
      }
    }
  }
})

test('汽车和自行车双向驶过中柱',()=>{
  for(const type of ['car','bike'])for(const s of [-1,1]){
    const ride=buildRides(new Group())
    const p={x:axis+s*2.25,z:s>0?1100:1040,yaw:s>0?0:Math.PI,ground:0}
    assert(ride.mount(type,p,(x,z,r)=>outdoor(x,z,r,type)&&court.height(x,z,0,r)===0))
    for(let j=0;j<1200&&(p.z-1070)*s> -29;j++)ride.step(p,0,-1,1/60,true,false)
    assert((p.z-1070)*s<=-29)
  }
})

test('广场西侧护栏和绿篱连续通往正面大台阶，沿路没有旗杆',()=>{
  assert.equal(scene.getObjectByName('行政楼 · 临路台阶彩旗'),undefined)
  assert(!cast(scene,stepWest+.48,7.65,1102,0,0,-1,11))
  for(const z of [1081,1089,1091,1096,1101,1108,1116]){
    assert(cast(scene,stepWest-.5,5.58,z,1,0,0,.6),'missing rail at '+z)
    assert.equal(court.height(stepWest+.48,z,4.6),null)
    assert.equal(court.height(1260.61,z,4.6),4.6)
  }
})

test('创新大道东侧人行道平坦通畅，导航箭头贴地，二楼没有外挑梯口',()=>{
  for(const x of [1256.2,1256.9,1257.6]){
    for(let z=1090;z<=1102;z+=.25){
      assert.equal(court.height(x,z,0),0)
      assert.equal(court.arrowY(x,z,0),0)
      assert.equal(court.height(x,z,4.6),null)
      assert(outdoor(x,z,.36,'bike'))
    }
    for(const y of [1,2.3,4.5])assert(!cast(scene,x,y,1102,0,0,-1,12))
  }
  assert(outdoor(1254.75,1096,1.11,'car'))
  assert(!cast(scene,1255,3.58,1103,0,0,1,10))
})
