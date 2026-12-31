import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {hallKit} from '../src/campusHallKit.js'
import {movePlayer} from '../src/movement.js'
import {buildAdministrationStairs} from '../src/administrationStairs.js'

const heights=[.79,4.6,9.2,13.8,17.53,21.84,26.15,30.46]
const kit=hallKit(new Group(),'行政楼 · 西梯',0,0)
const {height}=buildAdministrationStairs(kit,heights)
kit.finish()
kit.group.updateMatrixWorld(true)

test('行政楼西梯沿第二跨逐层上下，五楼不换梯',()=>{
  const route=[[-22.1,-7.32],[-24.6,-7.32],[-24.6,-7.94],[-28.28,-7.94],[-31.6,-7.94],
    [-31.6,-6.70],[-27.92,-6.70],[-24.6,-6.70],[-24.6,-7.32],[-22.1,-7.32]]
  for(const r of [.235,.4]){
    const p={x:route[0][0],z:route[0][1],ground:heights[0],yaw:0}
    function step(x,z){
      let y=height(x,z,p.ground,r)
      if(y===undefined&&x>-23.6&&z===-7.32)y=p.ground
      assert.ok(Number.isFinite(y)&&Math.abs(y-p.ground)<.085,[x,z,p.ground,y].join())
      p.ground=y
      return true
    }
    function follow(waypoints){
      assert.deepEqual([p.x,p.z],waypoints[0])
      for(const [x,z] of waypoints.slice(1)){
        const dx=x-p.x,dz=z-p.z
        movePlayer(p,Math.sign(dx),Math.sign(dz),Math.hypot(dx,dz),step)
        assert.ok(Math.hypot(p.x-x,p.z-z)<1e-8)
        p.x=x;p.z=z
      }
    }
    for(let i=1;i<heights.length;i++){
      follow(route)
      assert.equal(p.ground,heights[i])
    }
    for(let i=heights.length-2;i>=0;i--){
      follow(route.toReversed())
      assert.equal(p.ground,heights[i])
    }
  }
})

test('首层、顶层和中间扶手均阻止穿越，环廊及各层门洞畅通',()=>{
  const {min,max}=new Box3().setFromObject(kit.group)
  assert.ok(min.x>=-32.601&&max.x<=-23.579&&min.z>=-2*17.72/3&&max.z<=-17.72/3)
  assert.equal(height(-25.5,-6.70,.79),null)
  assert.equal(height(-25.5,-7.94,30.46),null)
  for(const y of heights){
    assert.equal(height(-23.6,-7.32,y),y)
    for(const z of [-8.14,-6.50])assert.equal(height(-23.6,z,y),null)
    assert.equal(height(-31.6,-7.32,y),null)
    const ray=new Raycaster(new Vector3(-22.1,y+1.64,-7.32),new Vector3(-1,0,0),0,3.6)
    assert.equal(ray.intersectObject(kit.group).length,0)
  }
  for(let i=1;i<heights.length;i++){
    const base=heights[i-1],rise=(heights[i]-base)/2
    assert.equal(height(-28.1,-7.32,base+rise/2),null)
    assert.equal(height(-31.6,-7.32,base+rise),base+rise)
    assert.equal(height(-28.1,-6.70,base+rise/2),null)
  }
})

test('第三跨所有楼层均无楼梯、栏杆或残留碰撞',()=>{
  for(const z of [-9.22,-5.9,-4.08,-3.7,-2.7,-1,0,1,3.9]){
    for(const y of heights){
      const ray=new Raycaster(new Vector3(-36,y+1.1,z),new Vector3(1,0,0),0,13)
      assert.equal(ray.intersectObject(kit.group).length,0,'stair in void at '+[y,z])
      assert.equal(height(-26,z,y,0),undefined)
    }
  }
})

test('转向前后可见踏步与行走曲面高差小于半级，净空可容纳玩家',()=>{
  const down=new Vector3(0,-1,0)
  for(let i=1;i<heights.length;i++){
    const base=heights[i-1],rise=(heights[i]-base)/2
    for(const dir of [-1,1]){
      for(const j of [0,6,13]){
        const run=dir*((j+.5)*.36-2.52)
        const [x,z]=[-28.1+run,-7.32+dir*.62]
        const h=base+(dir===1?rise:0)+rise*(j+.5)/14
        const y=height(x,z,h)
        assert.ok(Math.abs(y-h)<1e-6)
        const ray=new Raycaster(new Vector3(x,y+2.1,z),down,0,2.2)
        const foot=ray.intersectObject(kit.group)[0]?.point.y
        assert.ok(Math.abs(foot-y)<.085,[x,z,y,foot].join())
      }
    }
  }
})
