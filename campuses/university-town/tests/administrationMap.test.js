import test from 'node:test'
import assert from 'node:assert/strict'
import {drawAdministrationMap} from '../src/administrationMap.js'
import {floorBays} from '../src/administrationBays.js'

// Record the painted rectangles in order so an overdrawn doorway or a
// room hidden by the garden is detectable without a browser canvas.
function draw(level,x=17.4,z=0){
  const labels=[],rects=[],arrows=[],stack=[]
  let u=0,v=0
  const ctx=new Proxy({
    save(){stack.push([u,v])},
    restore(){[u,v]=stack.pop()},
    translate(a,b){u+=a;v+=b},
    fillRect(a,b,w,h){rects.push({a,b,w,h,color:this.fillStyle})},
    fillText(text,a,b){labels.push({text,x:u+a,z:v+b})},
    fill(){arrows.push([u,v])}
  },{get:(obj,key)=>obj[key]??(()=>{})})
  drawAdministrationMap({width:320,height:320,getContext:()=>ctx},{x:x+1207,z:z+1070,yaw:.2},level)
  const color=([x,z])=>rects.findLast(r=>x>=r.a&&x<=r.a+r.w&&z>=r.b&&z<=r.b+r.h)?.color
  return {labels,rects,color,player:arrows.pop(),exits:arrows}
}

// Use the actual player projection for our checks, independent of scale.
const [x0,z0]=draw(1,0,0).player,[x1,z1]=draw(1,1,1).player
const at=(x,z)=>[x0+(x1-x0)*x,z0+(z1-z0)*z]
const radius=([x,z])=>Math.hypot(x-160,z-160)

test('新增房间的轮廓、号码和面向走廊的门洞与楼层平面一致',()=>{
  for(let level=1;level<=8;level++){
    const map=draw(level),floor=map.color(at(17.4,0))
    assert.ok(floorBays(level).length)
    for(const {x1,x2,z1,z2,x,z,side,dir,code} of floorBays(level)){
      const [a,b]=at(x1,z1),[u,v]=at(x2,z2)
      assert.ok(map.rects.some(r=>Math.hypot(r.a-a,r.b-b,r.w-u+a,r.h-v+b)<.01),'boundary '+code)
      assert.ok(map.labels.some(l=>l.text===String(code)&&l.x>a&&l.x<u&&l.z>b&&l.z<v),'number '+code)
      assert.equal(map.color(at(x,z)),floor,'door '+code)
      for(const d of [-1.45,1.45]){
        const jamb=side?at(x+dir*.1,z+d):at(x+d,z+dir*.1)
        assert.notEqual(map.color(jamb),floor,'wall '+code)
      }
      for(const p of [[a,b],[a,v],[u,b],[u,v]])assert.ok(radius(p)<156,'clipped room '+code)
    }
  }
})

test('走进不同朝向的房间只高亮当前房间，地图下方保留房号和名称',()=>{
  for(let level=1;level<=8;level++){
    const empty=draw(level),rooms=floorBays(level)
    for(const room of rooms){
      const map=draw(level,(room.x1+room.x2)/2,(room.z1+room.z2)/2)
      for(const r of rooms){
        const center=at((r.x1+r.x2)/2,(r.z1+r.z2)/2)
        assert.equal(map.color(center)!==empty.color(center),r===room,'highlight '+r.code)
      }
      assert.ok(map.labels.some(({text})=>text.includes(room.code)&&text.includes(room.title)))
      assert.ok(radius(map.player)<=140.01)
    }
  }
})

test('花桥侧二楼中段凹进，三楼连通内廊，四楼临湖端收进',()=>{
  const second=draw(2),third=draw(3),fourth=draw(4)
  const floor=second.color(at(17.4,0)),outside=second.color(at(-40,0))
  assert.equal(second.color(at(-36,0)),outside)
  for(const z of [-7,8,14])assert.equal(second.color(at(-36,z)),floor)
  for(const x of [-37,-35,-34,-32,-30])assert.equal(third.color(at(x,8.57)),floor)
  for(const map of [second,fourth])assert.notEqual(map.color(at(-34.85,8.57)),floor)
  assert.equal(fourth.color(at(-37.4,8)),floor)
  assert.equal(fourth.color(at(-37.4,14)),outside)
})

test('二至八楼花桥端沿北廊直通广场端，端室和梯间不占道',()=>{
  for(const level of [2,3,4,5,6,7,8]){
    const map=draw(level),floor=map.color(at(17.4,0))
    if(level<=4)assert.equal(map.color(at(-23,-18.45)),floor)
    assert.equal(map.color(at(-34,-12.86)),floor)
    assert.notEqual(map.color(at(-34,-10)),floor)
    assert.notEqual(map.color(at(-31,-11.7)),floor)
    assert.equal(map.color(at(-27,-11.7))===floor,level===3)
    for(let x=-36;x<32.25;x+=.25)assert.equal(map.color(at(x,-12.86)),floor,'走廊被遮挡 '+[level,x])
    assert.notEqual(map.color(at(-24.8,-14)),floor)
    if(level>=5)assert.notEqual(map.color(at(-29,-7)),floor)
  }
})

test('花桥端二三四楼第十跨整间高亮，门与五楼同轴，旧通道止于北廊',()=>{
  for(const [level,code] of [[2,'2B'],[3,'312'],[4,'4C'],[5,'5B']]){
    const map=draw(level,-27,-15.4),floor=map.color(at(17.4,0))
    const active=map.color(at(-27,-15.4))
    assert.notEqual(active,floor)
    assert.ok(map.labels.some(l=>l.text.startsWith(code+' ')))
    for(const x of [-34.4,-32.765,-30.52,-29.5,-27]){
      assert.equal(map.color(at(x,-15.4)),active,'房间分裂 '+[level,x])
      assert.equal(map.color(at(x,-12.86)),floor,'北廊被挡 '+[level,x])
    }
    assert.equal(map.color(at(-30.52,-13.9)),floor)
    for(const x of [-32.765,-27])assert.notEqual(map.color(at(x,-14)),floor)
  }
})

test('各层西梯同位，五楼不再换梯，六至八层在花桥侧留出挑空',()=>{
  const stair=draw(1).color(at(-28.1,-7.32))
  for(let level=1;level<=8;level++){
    const map=draw(level),floor=map.color(at(17.4,0)),outside=map.color(at(-40,0))
    const labels=map.labels.filter(l=>map.color([l.x,l.z])===stair).map(l=>l.text)
    assert.deepEqual(labels,['楼梯'])
    assert.notEqual(map.color(at(-25.95,0)),stair)
    for(const x of [-32.5,-29.5,-24.5]){
      for(const z of [-8.3,-6.3])assert.equal(map.color(at(x,z)),stair)
    }
    for(const x of [-24.1,-23.5,-22.1])assert.equal(map.color(at(x,-7.32)),floor)
    if(level<5)continue
    for(let z=-7.5;z<=-4.75;z+=.25)assert.equal(map.color(at(-22.1,z)),floor)
    for(const [x,z] of [[-22.1,0],[-22.1,4],[-22.1,8.57],[-4,8.57],[11.5,8.57]]){
      assert.equal(map.color(at(x,z)),level===5?floor:outside,'中庭边界 '+[level,x,z])
    }
    assert.equal(map.color(at(12.7,8.57)),floor)
    if(level===5){
      assert.equal(map.color(at(-25.95,0)),floor)
      assert.equal(map.color(at(-23.8,3.9)),floor)
    }else{
      assert.equal(map.color(at(-25.95,0)),outside)
      assert.equal(map.color(at(-26,-4.75)),floor)
      for(const z of [-4.6,0,3.9,9.74]){
        assert.equal(map.color(at(-23.5,z)),outside)
        assert.equal(map.color(at(-23.4,z)),outside)
      }
    }
  }
})

test('五楼临湖末间的端墙延伸至走廊尽头，六楼同处可通行',()=>{
  const fifth=draw(5),sixth=draw(6),wall=fifth.color(at(42.83,14))
  const floor=fifth.color(at(17.4,0))
  assert.notEqual(wall,floor)
  for(const z of [10.5,11.2,12.4]){
    assert.equal(fifth.color(at(42.28,z)),floor)
    assert.equal(fifth.color(at(42.83,z)),wall)
    assert.equal(sixth.color(at(42.83,z)),floor)
  }
})

test('六楼图从电梯厅连到临湖露台，两侧退台留空',()=>{
  const map=draw(6),floor=map.color(at(17.4,0)),outside=map.color(at(-40,0))
  for(const [x,z] of [[17.4,8.57],[17.4,11],[4,14],[42.3,11.5],[25,20]]){
    assert.equal(map.color(at(x,z)),floor)
  }
  for(const [x,z] of [[10,11.5],[44.6,11.5],[-2,14],[15,20]]){
    assert.equal(map.color(at(x,z)),outside)
  }
  assert.equal(draw(7).color(at(17.4,14)),outside)
})

test('楼层图标出第七跨桥口、挑空边界、完整天井及三楼绕行出口',()=>{
  const floor=draw(2).color(at(17.4,0)),outside=draw(2).color(at(-40,0))
  for(const level of [2,3,4]){
    const map=draw(level)
    assert.ok(map.exits.some(([x,z])=>Math.hypot(x-at(21.8,0)[0],z-at(0,-17.1)[1])<.01))
    assert.equal(map.color(at(21.8,-12)),floor)
    assert.equal(map.color(at(21.8,-14.25)),floor)
    for(const x of [19.8,21.8,23.8])assert.equal(map.color(at(x,-16.36)),floor)
  }
  assert.equal(draw(2).color(at(-9,-15.5)),floor)
  assert.equal(draw(3).color(at(-9,-15.5)),outside)
  assert.equal(draw(3).color(at(-27,-12)),floor)
  for(const x of [-2,5]){
    for(const level of [5,6]){
      const map=draw(level)
      assert.equal(map.color(at(x,-15.5)),level===5?floor:outside)
      assert.equal(map.color(at(x,-8.45)),floor)
      assert.equal(map.color(at(x,-5.2)),level===5?map.color(at(x,0)):floor)
    }
  }
  for(const level of [6,7,8]){
    const map=draw(level)
    for(const x of [-22,-20,-9,0,11,13])assert.equal(map.color(at(x,-5.9)),floor)
    assert.notEqual(map.color(at(-9,-7.1)),floor)
    assert.equal(map.color(at(-9,-4.5)),map.color(at(-9,0)))
  }
})

test('行政楼楼层图保留中庭、电梯、卫生间、主房、露台和各处出口',()=>{
  const offices=['校史','服务','教务','报销','科研','校长','档案','监控']
  for(let level=1;level<=8;level++){
    const map=draw(level),labels=map.labels.map(l=>l.text)
    for(const label of ['行政楼',level+'F','中庭','电梯','男','女',offices[level-1]])assert.ok(labels.includes(label))
    assert.equal(labels.includes('露台花园'),level===5)
    assert.equal(labels.includes('天桥'),level>=2&&level<=4)
    assert.equal(map.exits.length,[3,2,2,1,0,0,0,0][level-1])
    for(const point of map.exits)assert.ok(radius(point)<150)
    const dx=level===5||level===6?-17.44:0
    for(const [x,z] of [[25.5,-5.4],[-4.36+dx,level===1?-11:-15],[4.36+dx,level===1?-11:-15]]){
      assert.notEqual(draw(level,x,z).color(at(x,z)),map.color(at(x,z)))
    }
  }
  assert.ok(radius(draw(5,-37.5,20.5).player)<=140.01)
})
