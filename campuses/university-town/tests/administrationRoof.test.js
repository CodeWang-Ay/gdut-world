import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {buildAdministrationRoof} from '../src/administrationRoof.js'
import {facadeKit} from '../src/facadeKit.js'
import {buildFlightCollision} from '../src/flightCollision.js'

const roof=34.77,group=new Group(),kit=facadeKit(group,'行政楼',1.33)
buildAdministrationRoof({...kit,group},roof)
kit.finish()
const fly=buildFlightCollision(group)
function top(x,z){
  const from=new Vector3(x,roof+5,z)
  return new Raycaster(from,new Vector3(0,-1,0),0,6).intersectObject(group)[0]
}

test('八楼监控室附室的屋面延伸到新东墙，侧廊和车道方向仍然透空',()=>{
  for(const x of [39.6,41.95])assert.ok(Math.abs(top(x,-12).point.y-roof)<.1)
  for(const [x,z] of [[41.95,-9.4],[42.3,-12],[44,-12]])assert.equal(top(x,z),undefined)
})

test('行政楼 · 中庭四角到湖面保持贯通，内圈压顶和栏杆连续转角',()=>{
  for(const x of [-20.55,-16,-4,4,11.65]){
    for(const z of [-6.91,0,6.91])assert.equal(top(x,z),undefined,[x,z].join())
    for(const z of [-7.32,7.32])assert.match(top(x,z).object.name,/钢管栏杆/)
  }
  for(const x of [-20.96,12.06]){
    for(const z of [-6.8,0,6.8])assert.match(top(x,z).object.name,/钢管栏杆/)
  }
  for(const x of [-20,-4,11])assert.equal(fly.trace(new Vector3(x,40,0),0,-15,0),1)
})

test('行政楼 · 天井西侧和临湖侧的梁间透空，楼梯间和电梯厅仍有屋面',()=>{
  for(const [x,z] of [[-22.1,-5],[-22.1,2.8],[-22.9,9.2],[-14,9.2],[0,9.2],[11,9.2]]){
    assert.equal(top(x,z),undefined,'封板 '+[x,z])
    assert.equal(fly.trace(new Vector3(x,40,z),0,-15,0),1)
  }
  for(const [x,z] of [[-29,-5],[13,9.2]])assert.ok(top(x,z))
})

test('行政楼 · 临湖十跨花架下留空，北侧三十二跨密格栅下保留屋面',()=>{
  for(const [count,z] of [[10,15], [32,-15]]){
    const step=71.04/count
    for(let i=0;i<=count;i++){
      const x=-35.52+i*step
      assert.ok(top(x,z)?.point.y>roof+.3,'missing beam at '+[x,z])
      if(i===count)break
      const gap=top(x+step/2,z)
      if(z>0)assert.equal(gap,undefined,'closed terrace bay '+(i+1))
      else assert.ok(Math.abs(gap?.point.y-roof)<.15,'blocked screen bay '+(i+1))
    }
  }
  assert.equal(fly.trace(new Vector3(3.55,40,15),0,-15,0),1)
  assert.ok(fly.trace(new Vector3(0,40,15),0,-15,0)<.35)
  assert.equal(top(-33,1),undefined)
  assert.ok(top(-33,-8))
})

test('花桥端柱头与横梁同轴，两侧各两跨等宽，中间加宽',()=>{
  const p=35.44/6
  for(const z of [-2*p,-p,p,2*p])assert.ok(top(-35.52,z)?.point.y>roof+.5)
  for(const z of [-2*p,-p,p,2*p])assert.ok(top(-33,z)?.point.y>roof+.3)
  for(const z of [-10.9,-4.08,4.08,10.9])assert.ok(top(-35.52,z).point.y<roof+.5)
})

test('行政楼 · 外圈四面有压顶和护栏，花架与临湖檐口之间保留光缝',()=>{
  for(const sign of [-1,1]){
    for(const t of [-15,-5,5,15]){
      assert.match(top(t,20.55*sign).object.name,/钢管栏杆/)
      assert.match(top(37.55*sign,t).object.name,/钢管栏杆/)
      assert.ok(top(t,20.85*sign).point.y>roof+.3)
      assert.ok(top(37.85*sign,t).point.y>roof+.3)
    }
    assert.equal(top(sign*4,19),undefined)
    assert.ok(top(sign*35.52,sign<0?35.44/3:10.9).point.y>roof+.5)
  }
})

test('行政楼 · 天窗玻璃分格止于四条斜脊，长坡与端坡按同一坡度升起',()=>{
  for(const sign of [-1,1]){
    for(const run of [1,2.8,4.1]){
      const long=top(22.72,sign*(5.22-run))
      const end=top(22.18+sign*(6.48-run),.22)
      assert.match(long.object.name,/天窗长坡$/)
      assert.match(end.object.name,/天窗端坡$/)
      assert.ok(Math.abs(long.point.y-end.point.y)<.005)
      assert.ok(Math.abs(long.point.y-(roof+1.96+run*1.65/5.22+.068))<.01)
    }
    const bar=top(22.18+sign*3.24,3.6)
    assert.match(bar.object.name,/墙带与挑檐/)
    assert.ok(bar.point.y>top(22.18+sign*3.44,3.6).point.y+.01)
  }
})
