import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {buildFlightCollision} from '../src/flightCollision.js'
import {launchDrone,stepDrone,droneView} from '../src/freeFlight.js'
import {buildSouthFields} from '../src/southFields.js'
import {buildSportsFence} from '../src/sportsFence.js'
import {buildSportsHill} from '../src/sportsHill.js'
import {hillHeight,SPORTS_Y} from '../src/sportsPlan.js'
import {buildCultureStand} from '../src/cultureStand.js'
import {westStadium} from '../src/westStadium.js'
import {stadium} from '../src/westRoads.js'

const scene=new Group()
buildSportsHill(scene)
buildSouthFields(scene)
buildSportsFence(scene)
buildCultureStand(scene)
westStadium(scene,stadium.x,stadium.z)
const fly=buildFlightCollision(scene)

test('南田径场、小足球场和临湖草坡持续下降后留在地面上，松手可再次起飞',()=>{
  for(const [x,z] of [[899,888],[925.5,881.5],[954,739],[925.5,980]]){
    const ground=hillHeight(x,z)
    for(const fps of [10,60]){
      const f=launchDrone({x,z,ground})
      for(let i=0;i<2*fps;i++)stepDrone(f,1/fps,0,0,-1,true,fly)
      assert.ok(Math.abs(f.pose.y-ground-.33)<1e-6,[x,z,ground,f.pose.y].join(','))
      assert.equal(f.speed,0)
      stepDrone(f,1/fps,0,0,1,false,fly)
      assert.ok(f.pose.y>ground+.33)
    }
  }
})

test('贴坡平飞、手机竖屏和电脑仰拍时机身与镜头都在草坡上方',()=>{
  const f=launchDrone({x:925.5,z:985,ground:0})
  const p=f.pose
  fly(p,0,0,-5)
  assert.ok(p.y>=hillHeight(p.x,p.z)+.32)
  p.yaw=Math.PI
  for(const aspect of [390/844,16/9])for(const pitch of [.12,1.25])for(const follow of [true,false]){
    p.pitch=pitch
    f.distance=2.9
    f.follow=follow
    const eye=droneView(f,aspect,fly.trace)
    assert.ok(eye.y>=hillHeight(eye.x,eye.z)+.119)
  }
  // Even a level camera arm can hit rising ground behind the aircraft.
  assert.ok(fly.trace(p,0,0,-5)<1)
  assert.equal(fly.trace(p,0,0,5),1)
})

test('拦球网双向挡住飞行，门洞和网顶上方保持通畅',()=>{
  for(const [x,y,z] of [[750,2.3,453],[925.5,SPORTS_Y+2.3,967]]){
    for(const dir of [1,-1]){
      const p={x,y,z:z-3*dir}
      assert.ok(fly.trace(p,0,0,6*dir)<1)
      fly(p,0,0,6*dir)
      assert.ok((p.z-z)*dir<0)
    }
  }
  assert.equal(fly.trace({x:785,y:2.3,z:532},9,0,0),1)
  assert.equal(fly.trace({x:925.5,y:10,z:964},0,0,6),1)
})

test('球门网向后倾斜，沿网滑动时不会从草皮下穿出',()=>{
  for(const dir of [1,-1]){
    const p={x:925.5,y:SPORTS_Y+1.58,z:931.4-3*dir}
    assert.ok(fly.trace(p,0,0,6*dir)<1)
    fly(p,0,0,4*dir)
    if(dir===1)for(let i=0;i<30;i++)fly(p,0,0,.5)
    assert.ok(p.y>=SPORTS_Y+.32&&p.y<SPORTS_Y+2.44)
    const hit=new Raycaster(new Vector3().copy(p),new Vector3(0,0,dir),0,.5)
      .intersectObject(scene,true).find(h=>h.object.name==='足球场 · 球门网')
    assert.ok(hit&&hit.distance>=.32)
  }
})

test('北田径场雨篷和西区板球场曲面屋顶可从上下两面避障，保留篷下空间',()=>{
  const westX=stadium.x+Math.sin(-2.22)*75,westZ=stadium.z+Math.cos(-2.22)*75
  for(const [x,z] of [[700,535],[westX,westZ]]){
    const above={x,z,y:30},below={x,z,y:9}
    for(const [p,dir] of [[above,-1],[below,1]]){
      const hit=new Raycaster(new Vector3().copy(p),new Vector3(0,dir,0))
        .intersectObject(scene,true).find(h=>h.object.userData.flightSurface)
      const distance=hit.distance+.1
      assert.ok(fly.trace(p,0,dir*distance,0)<1)
      fly(p,0,dir*distance,0)
      assert.ok((hit.point.y-p.y)*dir>.2)
    }
    assert.equal(fly.trace({x,y:9,z},0,0,1),1)
  }
})
