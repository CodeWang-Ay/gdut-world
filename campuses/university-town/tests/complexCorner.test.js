import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {automation} from '../src/campusHallAutomation.js'
import {waterGalleryHeight} from '../src/thirdGallery.js'
import {sixthRoomAt} from '../src/sixthRooms.js'

const scene=new Group(),hall=automation(scene)
scene.updateMatrixWorld(true)
const X=1207,Z=997,sixth=23,seventh=27.6,r=.235
function height(x,z,y,radius=r){
  const h=hall.height(X+x,Z+z,y,radius)
  return h===undefined?waterGalleryHeight(X+x,Z+z,y,radius):h
}
function cast(x,z,y,dx,dy,dz){
  const v=new Vector3(dx,dy,dz),range=v.length()
  return new Raycaster(new Vector3(X+x,y,Z+z),v.normalize(),0,range).intersectObject(scene)[0]
}

// A collision-free path can still cross an old window or guard mesh.
function walk(y,...points){
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i],dx=u-x,dz=v-z
    for(const h of [.895,1.58]){
      const hit=cast(x,z,y+h,dx,0,dz)
      assert.ok(!hit,hit?.object.name+' obstructs '+hit?.point.toArray())
    }
    const count=Math.ceil(Math.hypot(dx,dz)/.12)
    for(let j=0;j<=count;j++){
      const a=x+dx*j/count,b=z+dz*j/count
      for(const radius of [r,.4])assert.equal(height(a,b,y,radius),y,'obstructed at '+[a,b,y,radius])
    }
  }
}

test('综合楼三至七楼十间房与临湖面三楼第十跨端墙齐平，保留知行亭侧进深和外廊',()=>{
  // Measure the actual window on the end of the extra lakeside room.
  const panes=scene.getObjectByName('综合楼 · 湖景窗格')
  function windowX(y,z){
    const ray=new Raycaster(new Vector3(X+53.32,y+2.2,Z+z),new Vector3(-1,0,0),0,1.5)
    return ray.intersectObject(panes)[0]?.point.x
  }
  const reference=windowX(9.2,-11)
  assert.ok(Math.abs(reference-X-52.51)<.01)
  for(const y of [9.2,13.8,18.4,23,27.6]){
    const classroom=y===sixth,x=classroom?26.525:35.485
    for(const side of [-1,1]){
      walk(y,[16.25,0],[x,0],[x,side*3.2])
      assert.ok(Math.abs(windowX(y,side*3.8)-reference)<.01,'窗线 '+[y,side])
      assert.equal(height(52.32,side*3.8,y),null)
      if(!classroom){
        walk(y,[19.55,side*2.9],[x,side*2.9],[51.5,side*2.9])
        assert.equal(height(18.65,side*3,y),null)
        assert.equal(height(21,side*1.9,y),null)
        assert.equal(height(x+2.05,side*5.2,y),null)
      }
    }
    const aisle=y===9.2?54:53.5 // Clear the air conditioners on the open plaza.
    walk(y,[aisle,-4],[aisle,4])
    if(y!==9.2){
      for(const z of [-3,3]){
        const rail=cast(53.5,z,y+.895,1,0,0)
        assert.ok(Math.abs(rail?.point.x-X-54.18)<.06,'外廊栏杆 '+[y,z])
        assert.equal(height(54.18,z,y),null)
        assert.ok(cast(53.5,z,y+.16,0,-.8,0),'外廊楼板 '+[y,z])
      }
    }
    if(classroom)for(const u of [20,31])assert.equal(height(u,.54,y),null)
  }
})

test('综合楼正面第六、七跨四至六楼不设房间，中柱贯通，只有五楼右跨保留阳台',()=>{
  for(const y of [13.8,18.4,23]){
    for(const x of [9.5,13.08,16.65,18.5,21.8,25.1]){
      assert.equal(cast(x,19,y+2.45,0,0,-9),undefined,'窗墙挡住挑空 '+[x,y])
      const deck=y===13.8||y===18.4&&x>17.44
      assert.equal(height(x,14,y),deck?y:null)
      assert.equal(!!cast(x,14,y+.2,0,-1,0),deck)
    }
    for(const x of [8.72,17.44,26.16]){
      assert.equal(height(x,16.48,y),null)
      assert.ok(cast(x,17.1,y+2.45,0,0,-1))
    }
  }
  for(const x of [13.08,21.8]){
    const rail=cast(x,19,sixth+.895,0,0,-8)
    assert.ok(Math.abs(rail?.point.z-Z-11.67)<.06)
    assert.equal(height(x,11.67,sixth),null)
  }
  walk(18.4,[21.8,8],[21.8,16.45],[24.5,16.45])
})

test('综合楼六楼从大教室后门经南廊进入两间研讨室和第十跨阳台',()=>{
  const path=[[16.25,0],[26.525,0],[26.525,11.075],[47.96,11.075],[47.96,16.4]]
  walk(sixth,...path)
  walk(sixth,...path.reverse())
  assert.match(sixthRoomAt({x:X+26.5,z:Z+6.6}),/大教室/)
  for(const x of [30.52,39.24]){
    walk(sixth,[x,11.075],[x,13.9])
    assert.match(sixthRoomAt({x:X+x,z:Z+13.9}),/研讨室/)
    assert.ok(cast(x,18,sixth+2,0,0,-4))
  }
  assert.equal(sixthRoomAt({x:X+47.96,z:Z+11.075}),undefined)
  for(const [x,z] of [[26.16,13],[34.88,13],[43.6,13],[52.74,12],[47.96,17.4],[46,6.18]]){
    assert.equal(height(x,z,sixth),null,'missing wall or guard at '+[x,z])
  }
})

test('综合楼第十跨六楼平台有完整楼板，外角柱一直支撑到屋顶',()=>{
  for(const x of [46,47.96,51.2])for(const z of [9.4,12,16.6]){
    assert.equal(height(x,z,sixth),sixth)
    const floor=cast(x,z,sixth+.2,0,-.4,0)
    const underside=cast(x,z,sixth-.9,0,.85,0)
    assert.ok(Math.abs(floor?.point.y-sixth)<.04,'missing deck at '+[x,z])
    assert.ok(underside?.point.y<sixth-.3,'missing structural slab at '+[x,z])
  }
  assert.equal(height(52.32,16,sixth),null)
  for(const y of [sixth,seventh])assert.equal(height(34.88,16.48,y),null)
  for(const y of [23.5,26.6,28.8,31.3]){
    const pillar=cast(33.28,16.48,y,1.6,0,0)
    assert.ok(Math.abs(pillar?.point.x-X-(34.88-.78))<.08,'wrong corner column at '+y)
  }
})

test('综合楼第十跨六七层上下挑通，七楼折角栏杆和退台齐平',()=>{
  for(const x of [46,47.96,51.2])for(const z of [9.4,12,16.6]){
    assert.equal(height(x,z,seventh),null,'walkable void at '+[x,z])
    const roof=cast(x,z,sixth+1,0,9,0)
    assert.ok(roof?.point.y>31.4&&roof.point.y<32.2,'unexpected soffit at '+[x,z,roof?.point.y])
    assert.equal(cast(x,z,seventh+.3,0,-.95,0),undefined,'floating tiles at '+[x,z])
  }
  for(const [x,z] of [[44.6,13],[48,8],[44.8,16],[51.4,7]]){
    const gallery=cast(x,z,seventh+.3,0,-.95,0)
    assert.ok(Math.abs(gallery?.point.y-seventh)<.04,'missing gallery at '+[x,z])
  }
  for(const y of [sixth,seventh]){
    assert.equal(cast(47.96,19,y+1.6,0,0,-12),undefined)
    assert.equal(cast(54,12,y+1.6,-9,0,0),undefined)
  }
  // The roof guard wraps the full wing, with no old rail across the deck.
  const bar=32.2+.895
  assert.ok(cast(48,18,bar,0,0,-1))
  assert.ok(cast(53,12,bar,-1,0,0))
  assert.equal(cast(36,12,bar,2,0,0),undefined)
  const side=cast(49,13,seventh+.9,-6,0,0)
  const front=cast(48,18,seventh+.9,0,0,-10)
  assert.ok(Math.abs(side?.point.x-X-45.46)<.06)
  assert.ok(Math.abs(front?.point.z-Z-8.73)<.06)
})

test('综合楼七楼电梯可达第八、九跨阅览室，东南转角窗墙封闭',()=>{
  for(const x of [30.52,39.24]){
    walk(seventh,[16.25,0],[16.25,7.35],[x,7.35],[x,10.5])
    assert.ok(cast(x,16,seventh+1.6,0,0,-2))
  }
  assert.equal(height(43.6,11.1,seventh),null)
  assert.equal(height(39,6.18,seventh),null)
  assert.ok(cast(44.6,11.1,seventh+1.6,-1.5,0,0))
  assert.ok(cast(39,5.2,seventh+1.6,0,0,1.5))
})

test('综合楼七楼从电梯经东门绕过东南角，内侧回廊连续并有护栏',()=>{
  const path=[[16.25,0],[53.5,0],[53.5,7.45],[44.8,7.45],[44.8,15.22],[23,15.22]]
  walk(seventh,...path)
  walk(seventh,...path.reverse())
  for(const [x,z] of [[45.46,12],[48,8.73],[54.18,3],[28,17.85],[-31,10],[-31,-13]])
    assert.equal(height(x,z,seventh),null,'unprotected edge at '+[x,z])
  walk(seventh,[23,15.22],[-27.45,15.22],[-27.45,-15.52],[39,-15.52],[39,-15.32],[44.8,-15.32],[44.8,-7.4],[53.5,-7.4],[53.5,0],[35,0])
})

test('综合楼北面①②下层为露台，上层有退进的内廊，中央圆柱不移位',()=>{
  for(const [lower,upper,centres,rail] of [[18.4,23,[13.08],-10.43],[9.2,13.8,[-13.08,-4.36],-9.92]]){
    for(const x of centres){
      walk(lower,[x,-7.4],[x,-17])
      walk(upper,[x,-7.4],[x,rail+.72])
      assert.equal(height(x,-17.85,lower),null)
      assert.equal(height(x,rail,upper),null)
      assert.equal(height(x,-14,upper),null)
      assert.equal(cast(x,-14,upper+.2,0,-1,0),undefined,'upper tiles over open air')
      const guard=cast(x,-19,upper+.895,0,0,10)
      assert.ok(Math.abs(guard?.point.z-Z-rail)<.06,'upper guard '+[x,upper])
      const roof=cast(x,-14,lower+1,0,9,0)
      assert.ok(Math.abs(roof?.point.y-upper-4.2)<.15,'slab closes void '+[x,roof?.point.y])
      for(const y of [lower,upper]){
        for(const h of [1.6,2.4,3.25])
          assert.equal(cast(x,-20,y+h,0,0,13),undefined,'north opening '+[x,y,h])
      }
    }
  }
  for(const y of [9.2,13.8]){
    assert.equal(height(-8.72,-16.48,y),null)
    assert.ok(cast(-8.72,-18,y+1.7,0,0,2))
  }
  assert.equal(sixthRoomAt({x:X+13.08,z:Z-14}),undefined)
  walk(sixth,[6,-17.55],[9.65,-17.55],[9.65,-9.4],[16.51,-9.4],[16.51,-17.55],[21,-17.55])
})

test('综合楼北面两处挑空右侧补回可进入的房间和临湖窗墙',()=>{
  for(const [y,x,back] of [[9.2,-21.8,-14.85],[13.8,-21.8,-14.85],[18.4,4.36,-14.85],[23,4.36,-15.38]]){
    walk(y,[x,-7.4],[x,-9.8])
    assert.ok(cast(x,-12,y+.2,0,-.4,0),'missing room floor '+y)
    // Sample beside the centre mullion.
    assert.ok(cast(x+.85,-17,y+2.4,0,0,3)?.object.name.includes('湖景窗格'),'missing glazing '+y)
    assert.equal(height(x,back,y),null)
  }
  assert.equal(sixthRoomAt({x:X+4.36,z:Z-10}),'卫生间')
  assert.equal(sixthRoomAt({x:X+21.8,z:Z-10}),'东北消防楼梯')
})

test('综合楼北面③西北转角露台向湖面开敞，七楼折角通廊与栏杆相接',()=>{
  walk(sixth,[-28,-7.2],[-31,-7.2],[-31,-18])
  walk(seventh,[-27.45,-15.52],[-27.45,-10.5],[-35,-10.5])
  for(const x of [-32,-30]){
    for(const y of [sixth,seventh])assert.equal(cast(x,-20,y+2,0,0,14),undefined)
    assert.equal(height(x,-14,seventh),null)
    assert.equal(height(x,-12.13,seventh),null)
    const rail=cast(x,-19,seventh+.895,0,0,9)
    assert.ok(Math.abs(rail?.point.z-Z+12.13)<.06)
    assert.ok(cast(x,-14,sixth+1,0,9,0)?.point.y>31.4)
    assert.equal(cast(x,-14,seventh+.2,0,-1,0),undefined)
    assert.ok(cast(x,-11,seventh+.2,0,-1,0))
  }
})
