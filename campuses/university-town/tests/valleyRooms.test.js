import assert from 'node:assert/strict'
import test from 'node:test'
import {Color,Group,Matrix4,Raycaster,Vector3} from 'three'
import {hallKit} from '../src/campusHallKit.js'
import {valleyRooms} from '../src/valleyRooms.js'
import {twinRooms} from '../src/twinPlan.js'
import {buildTwinTeaching} from '../src/twinTeaching.js'
import {buildInnovationValley} from '../src/innovationValley.js'
import {classStart,rows,rooms,lanes,bars,roomAt} from '../src/valleyPlan.js'
import {outdoor} from '../src/campus.js'
import {valleyBridge as bridge,valleyBridgeStart,valleyBridgeExit,onValleyBridge} from '../src/valleyBridge.js'
import {techBridge} from '../src/valleyTechBridge.js'
import {buildTech} from '../src/techBuildings.js'
import {thirdCourtStart} from '../src/thirdCourt.js'
import {stairs} from '../src/valleyStairs.js'
import {teachingSites} from '../src/teachingDirectory.js'

const scene=new Group(),valley=buildInnovationValley(scene),tech=buildTech(scene)
test('教一至教六的教室吊顶和楼板底面留有间距',()=>{
  const twins=new Group()
  buildTwinTeaching(twins)
  for(const [root,list] of [[scene,rooms],[twins,twinRooms]]){
    root.updateMatrixWorld(true)
    for(const id of new Set(list.map(r=>r.id))){
      const room=list.find(r=>r.id===id&&r.y===0)
      const ray=new Raycaster(new Vector3(room.x+.57,3.5,room.z+.22),new Vector3(0,1,0),0,.2)
      const [finish,slab]=ray.intersectObject(root)
      assert.ok(slab&&slab.distance-finish.distance>.01,room.code)
    }
  }
})
function walk(points,y=0,r=.235){
  for(let j=1;j<points.length;j++){
    const [x0,z0]=points[j-1],[x1,z1]=points[j]
    const steps=Math.ceil(Math.hypot(x1-x0,z1-z0)/.15)
    for(let i=0;i<=steps;i++){
      const x=x0+(x1-x0)*i/steps,z=z0+(z1-z0)*i/steps
      let h=valley.height(x,z,y,r)
      if(h===undefined&&outdoor(x,z,r)&&!valley.blocked(x,z,r)&&!tech.blocked(x,z,r))h=0
      if(!Number.isFinite(h)||Math.abs(h-y)>.2)assert.fail('Blocked at '+[x,z,y]+' between '+[points[j-1],points[j]])
      y=h
    }
  }
  return y
}

test('Teaching map arrivals face a clear path into the correct building',()=>{
  for(const site of teachingSites.filter(s=>/^教[三四五六]$/.test(s.label))){
    const {x,z,yaw}=site.spot
    const inside=z-Math.cos(yaw)*13
    assert.equal(walk([[x,z],[x,inside]]),0)
    assert.equal(roomAt(x,inside,0).label.split(' ')[0],site.label)
  }
})

test('Buildings 3–6 share a four-storey roofline and have no routes above the fourth floor',()=>{
  for(const id of [3,4,5,6]){
    assert.equal(rooms.filter(o=>o.id===id).length,40)
    assert.equal(classStart(id===3?'3-301':id+'-401').ground,12)
    for(const number of [501,601])assert.equal(classStart(id+'-'+number),undefined)
  }
  for(const stair of stairs)assert.equal(stair.n,4)
  for(const {a,z} of rows)for(const ground of [16,20]){
    assert.equal(valley.height(a+1,z,ground),null)
    assert.equal(valley.location({x:a+1,z,ground}),undefined)
  }
  const roof=scene.getObjectByName('工大创谷 · 预制屋面').geometry.attributes.position
  const lowRoofs=new Set()
  for(let i=0;i<roof.count;i+=4){
    const x=(roof.getX(i)+roof.getX(i+2))/2
    const middle=lanes.slice(1).includes(x)&&roof.getZ(i)<=573&&roof.getZ(i+2)>=529&&roof.getY(i)<15
    for(let j=i;j<i+4;j++){
      const y=roof.getY(j)
      if(!middle)assert(Math.abs(y-16.025)<.001)
      else{
        assert(Math.abs(y-12.025)<.001)
        lowRoofs.add(x)
      }
    }
  }
  assert.deepEqual([...lowRoofs],lanes.slice(1))
  for(const z of [475,521])for(const y of [16,20]){
    assert.equal(valley.height(1127,z,y),null)
    assert.equal(valley.location({x:1127,z,ground:y}),undefined)
    assert.equal(valley.height(1142.1,z,y),null)
    assert.equal(valley.height(1143,z,y),null)
  }
})

test('Every room opens on both sides, with forward and rear aisles and a usable seat',()=>{
  assert.equal(new Set(rooms.map(o=>o.code)).size,160)
  for(const room of rooms){
    const {x,z,y,doors:[a,b],code}=room
    const spawn=classStart(code)
    assert.equal(roomAt(spawn.x,spawn.z,spawn.ground),room)
    for(const side of [-1,1]){
      const lane=z+side*6.52
      const path=[[a,lane],[a,z],[b,z],[b,lane]]
      assert.equal(walk(path,y),y)
      assert.equal(walk(path.reverse(),y),y)
      assert.equal(valley.height(x,z+side*5.5,y),null)
      assert.equal(valley.height(x,z+side*2.6,y),null)
    }
    const ground=walk([[b,z],[x,z]],y)
    const seat=valley.seat({x,z,ground})
    assert(seat&&seat.y>ground+.9&&roomAt(seat.x,seat.z,seat.ground)===room)
    assert.equal(valley.height(x+room.width/2,z,y),null)
    assert.match(valley.location(spawn),new RegExp(String(room.number)))
  }
})

test('Every stair tower connects to all five classrooms along the same corridor',()=>{
  for(const t of stairs){
    const row=rows.find(o=>o.z===t.z&&o.id===t.building)
    const lane=t.z+t.s*6.52,gate=(t.gate[0]+t.gate[1])/2
    for(let i=0;i<t.n;i++){
      const path=[[gate,t.z+t.s*8.86],[gate,lane],[row.a+2.8,lane],[row.b-2.8,lane]]
      assert.equal(walk(path,i*4),i*4)
    }
  }
})

test('one continuous walk links all four buildings, then descends back into 4-101',()=>{
  const start=classStart('4-101')
  const t=stairs.find(t=>t.z===475&&t.building===4)
  const gate=(t.gate[0]+t.gate[1])/2,east=t.x+3.5
  const climb=[[gate,468.48],[gate,466.14],[east,466.14],[east,464.42],[gate,464.42],[gate,468.48]]
  // Switch between the 2F garden passages and the 3F study bridge.
  function up(x){
    const g=x-3.55,e=x+3.5
    return [[g,527.52],[g,529.86],[e,529.86],[e,531.58],[g,531.58],[g,527.52]]
  }
  const route=[[start.x,start.z],[start.x,468.48],...climb,
    [1143,468.48],[1143,481.52],[1144.5,481.52],[1144.5,514.48],
    [1143,514.48],[1143,527.52],[1144.5,527.52],[1144.5,574.48]]
  function visit(code){
    const {x,z}=classStart(code)
    route.push([x,z-6.52],[x,z],[x,z-6.52])
  }
  visit('3-102')
  route.push([1144.5,574.48],[1144.5,527.52],...up(1152.5),[1143,527.52],
    [1143,519.85],[1111,519.85],[1111,514.48])
  visit('6-307')
  route.push([1111,514.48],[1111,527.52],...up(1101.5).reverse(),[1109.5,527.52],[1109.5,574.48])
  visit('5-202')
  const top=walk(route)
  assert.equal(top,4)
  assert.equal(walk(route.reverse(),top),0)
})

test('Upper-level galleries cross the gardens and the open reading room, with edge protection',()=>{
  for(let i=1;i<bars.length;i++){
    const a=bars[i-1],b=bars[i]
    for(const x of lanes){
      for(let level=1;level<4;level++){
        const ground=level*4
        if(x===1027.5&&a===521){
          assert.equal(walk([[x,a+6.52],[x,538.5]],ground),ground)
          assert.equal(walk([[x,b-6.52],[x,563.5]],ground),ground)
          assert.match(valley.location({x,z:538,ground}),/教六.*西侧外廊/)
          assert.match(valley.location({x,z:564,ground}),/教五.*西侧外廊/)
          for(const z of [538.8,539,545,551,562,563,563.2])assert.equal(valley.height(x,z,ground),null)
          assert.equal(valley.location({x,z:551,ground}),undefined)
        }else if(a===521&&level>2){
          for(const z of [a+7.9,a+9,551,b-9,b-7.9]){
            assert.equal(valley.height(x,z,ground),null)
          }
          assert.equal(valley.location({x,z:551,ground}),undefined)
        }else assert.equal(walk([[x,a+6.52],[x,b-6.52]],ground),ground)
        assert.equal(valley.height(x+2.2,(a+b)/2,level*4),null)
      }
      assert.equal(valley.height(x,(a+b)/2,16),null)
    }
  }
  for(const z of [475,521])for(const i of [2,3]){
    assert.equal(walk([[1109.5,z-6.52],[1111,z-6.52],[1111,z-1.15],[1143,z-1.15],[1143,z+6.52]],4*i),4*i)
  }
  assert.equal(valley.height(1127,524.4,8),null)
  assert.equal(valley.height(1127,524.4,0),undefined)
  const at={x:1127,z:522.87,ground:8}
  assert.equal(valley.height(at.x,at.z,8),8)
  const chair=valley.seat(at)
  assert(chair&&chair.ground===8&&chair.z>at.z&&chair.yaw===Math.PI)
  assert.equal(valley.seat({...at,ground:0}),undefined)
  assert.equal(valley.height(1127,521,4),null)
  assert.equal(valley.height(1063,542,8),null)
})

test('教一至教六每栋约三分之二的教室开灯，自习室常亮，同间教室两侧同步',()=>{
  for(const list of [twinRooms,rooms]){
    const kit=hallKit(new Group(),'test',0,0)
    const classrooms=valleyRooms(kit,list)
    const lamps=kit.group.children.find(mesh=>mesh.name.endsWith('自习夜灯'))
    assert.equal(lamps.visible,false)
    assert.equal(lamps.instanceMatrix,kit.group.getObjectByName('教学楼 · 蓝色卷帘').instanceMatrix)
    const front=new Color(),back=new Color(),lit=[]
    for(const [i,room] of list.entries()){
      lamps.getColorAt(i*2,front);lamps.getColorAt(i*2+1,back)
      assert(front.equals(back),room.code)
      if(front.r>.2)lit.push(room)
      else assert.notEqual(room.kind,'公共自习室')
    }
    for(const id of new Set(list.map(room=>room.id))){
      const total=list.filter(room=>room.id===id).length
      assert.equal(lit.filter(room=>room.id===id).length,Math.round(total*2/3))
    }
    const room=lit[0],index=list.indexOf(room)*2,window=new Matrix4()
    classrooms.prepare(classStart(room.code))
    lamps.getMatrixAt(index,window)
    assert.equal(window.determinant(),0)
    classrooms.prepare({x:0,y:100,z:0,aerial:true})
    lamps.getMatrixAt(index,window)
    assert(window.determinant()>0)
  }
})

test('Moving between floors reuses detailed meshes and restores distant windows',()=>{
  const size=scene.getObjectByName('工大创谷').children
  for(let i=0;i<2;i++){
    for(const o of rooms)valley.prepare(classStart(o.code))
    valley.prepare({x:0,y:100,z:0,aerial:true})
    assert.equal(size.filter(o=>o.visible&&o.name.includes('教室')).length,1)
    assert(size.filter(o=>o.name.match(/^教[三四五六] /)).length<=16)
  }
})

test('the west stair turns 180 degrees on the way between the street and 教六',()=>{
  const {x,y,axis,south,lowerX,upperX,turnZ,head,bend,midY,galleryX}=bridge
  const start=[valleyBridgeStart.x,valleyBridgeStart.z]
  const route=[start,[lowerX,turnZ],[upperX,turnZ],[upperX,axis],[x,axis],[x,south+1.3],[x,468.5],[1109,468.5]]
  const halfway=(head+bend)/2
  for(const r of [.235,.4]){
    assert.ok(Math.abs(walk([start,[lowerX,halfway]],0,r)-midY/2)<1e-6)
    assert.equal(walk(route.slice(0,3),0,r),midY)
    assert.ok(Math.abs(walk([route[2],[upperX,halfway]],midY,r)-(y+midY)/2)<1e-6)
    assert.equal(walk(route,0,r),y)
    assert.equal(walk([...route].reverse(),y,r),0)
    for(const offset of [-.42,.42]){
      const u=lowerX+offset
      assert.equal(walk([[u,start[1]],[u,turnZ]],0,r),midY)
    }
    // Automatic directions can start on either flight, the return or the deck.
    for(const [a,b,h] of [[x,458,y],[lowerX,halfway,midY/2],[upperX,halfway,(y+midY)/2],
      [lowerX,turnZ,midY],[upperX,turnZ,midY],[upperX,head+1,y],[galleryX,axis,y]]){
      const p={x:a,z:b,ground:h}
      assert.match(valley.location(p),/天桥/)
      assert.equal(walk([[a,b],...valleyBridgeExit(p)],h,r),0)
    }
  }
})
test('the skywalk has side rails, a single open gallery level and a clear road underneath',()=>{
  const {x,y,west,east,north,south,axis,head,stairX,rim,lowerX,upperX,left,right,bend,back,midY}=bridge
  for(const a of [west+.08,east-.08])assert.equal(valley.height(a,451,y),null)
  assert.equal(valley.height(x,north+.2,y),null)
  assert.equal(valley.height(x,south+.1,8),null)
  assert.equal(valley.height(x,south+.1,y),y)
  for(const u of [left+.04,stairX-.18,stairX,stairX+.18,right-.04])
    assert.equal(valley.height(u,bend+.07,midY),null)
  assert.equal(valley.height(stairX,back+.05,midY),null)
  assert.equal(valley.height(lowerX,head+.05,y),y)
  assert.equal(valley.height(stairX,head+.05,y),null)
  assert.equal(valley.height(lowerX,head+.05,0),0)
  assert.equal(valley.height(upperX,head+.05,y),y)
  assert.equal(valley.height(upperX,head-.05,0),null)
  assert.equal(valley.height(stairX,rim-.06,y),null)
  assert.equal(valley.height(west,axis,y),null)
  assert.equal(valley.height(x,axis,y),y)
  assert.equal(valley.height(stairX,head+1,0),undefined)
  assert.equal(walk([[west-6,451],[east+6,451]]),0)
  assert.equal(valley.height(x,451,0),undefined)
  for(let a=west-3;a<east+3;a+=.25)assert(!valley.blocked(a,451,2.6))
})

test('the west gallery reaches the left door over the stairs and routes back via the open flight',()=>{
  const {x,y,axis,wall,door,edge,head,turnZ,midY,lowerX,galleryX,north,rim}=bridge
  assert.equal(rim-north,16)
  assert.ok(door.z<north+2)
  for(const r of [.235,.4]){
    const doorstep=[wall+door.depth-.16-r,door.z]
    const route=[[x,468.5],[x,axis],[galleryX,axis],[galleryX,door.z],doorstep]
    assert.equal(walk(route,y,r),y)
    assert.equal(walk([...route].reverse(),y,r),y)
    assert.equal(valley.height(wall+door.depth,door.z,y,r),null)
    assert.equal(valley.height(wall,door.z+2,y,r),null)
    assert.equal(valley.height(edge,turnZ,y,r),null)
    assert.equal(valley.height(lowerX,turnZ,midY,r),midY)
    assert.equal(valley.height(lowerX,turnZ,y,r),y)
    for(const [a,z] of [doorstep,[lowerX,turnZ],[galleryX,head-2]]){
      const p={x:a,z,ground:y}
      assert.match(valley.location(p),/研究院/)
      assert.equal(walk([[a,z],...valleyBridgeExit(p)],y,r),0)
    }
  }
})

test('the actual west doorway is recessed, with a continuous deck and no rail across the entrance',()=>{
  const {x,y,wall,door,axis,galleryX,head,turnZ}=bridge
  scene.updateMatrixWorld(true)
  const ray=new Raycaster()
  for(const z of [door.z-.7,door.z+.7]){
    ray.set(new Vector3(galleryX,y+1.5,z),new Vector3(1,0,0))
    const hit=ray.intersectObject(scene)[0]
    assert.ok(Math.abs(hit.point.x-wall-door.depth)<.05)
  }
  // The approach should be open all the way through the 教六 stair landing.
  for(const [u,z,dx,dz] of [[x,468.5,0,axis-468.5],[x,axis,galleryX-x,0],[galleryX,axis,0,door.z-axis]]){
    ray.set(new Vector3(u,y+.86,z),new Vector3(dx,0,dz).normalize())
    ray.far=Math.hypot(dx,dz)
    assert.equal(ray.intersectObject(scene).length,0,'obstruction on the 2F path at '+[u,z])
  }
  ray.far=2
  for(const z of [door.z,turnZ,head-1,axis,451]){
    ray.set(new Vector3(z>axis?x:galleryX,y+1,z),new Vector3(0,-1,0))
    assert.ok(Math.abs(ray.intersectObject(scene)[0].point.y-y)<.01)
  }
})

test('教四 east stair reaches the technology building doors via the second-floor gallery',()=>{
  const {x,y,west,east,north,south}=techBridge
  const door={x:x+1,z:north+.7,ground:y}
  const route=[[door.x,door.z],...valleyBridgeExit(door)]
  for(const r of [.235,.4]){
    assert.equal(walk(route,y,r),0)
    assert.equal(walk([...route].reverse(),0,r),y)
  }
  assert.match(valley.location(door),/教四.*科技楼/)
  assert.match(valley.hint(door),/东梯/)
  assert(!onValleyBridge(door.x,door.z,y)) // no switch to the 教六 west stair camera
  for(const u of [west+.06,east-.06])assert.equal(valley.height(u,451,y),null)
  assert.equal(valley.height(x,north+.2,y),null)
  for(const level of [8,12])assert.equal(valley.height(x,south+.12,level),null)
})

test('the technology bridge piers leave both lanes of 环教北路 and the path below the deck open',()=>{
  const {x,north,south,west,east}=techBridge
  assert.equal(walk([[x,north],[x,south]]),0)
  assert.equal(valley.height(x,451,0),undefined)
  for(const z of [449.1,452.9])assert.equal(walk([[west-4,z],[east+4,z]]),0)
  for(let u=west-1;u<east+1;u+=.25)assert(!valley.blocked(u,451,3.8))
  for(const v of [444.6,457.4])assert(valley.blocked(x+1.59,v))
})

test('教三 plaza stairs reach the raised garden and 111, with both levels open',()=>{
  assert.equal(valley.height(thirdCourtStart.x,thirdCourtStart.z,thirdCourtStart.ground),4)
  assert.equal(classStart('3-B11').ground,0)
  assert.equal(classStart('3-111').ground,4)
  assert.equal(classStart('3-401'),undefined)
  const t=stairs.find(t=>t.building===3&&t.z===622)
  const g=(t.gate[0]+t.gate[1])/2,e=t.x+3.5
  const path=[[g,635],[g,628.52],[g,630.86],[e,630.86],[e,632.58],[g,632.58],
    [g,628.52],[1143,628.52],[1143,615.48],[1144.5,615.48],[1144.5,604],[1148,604]]
  assert.equal(walk(path),4)
  assert.equal(walk(path.reverse(),4),0)
  const room=classStart('3-111')
  assert.equal(walk([[room.x,611],[room.x,room.z]],4),4)
  assert.match(valley.location({x:1201,z:600,ground:0}),/负一楼/)
  assert.match(valley.location({x:1201,z:600,ground:4}),/一楼内院/)
  assert.equal(valley.height(1201,600,8),null)
  assert.equal(valley.height(1182.92,599,4),4)
  assert(valley.blocked(1182.92,599))
  assert.equal(valley.height(1197,608,4),null)
  assert(!valley.blocked(1197,608))
  for(const name of ['教三 · 圆环花园','教三 · 草坪灯光']){
    const mesh=scene.getObjectByName(name)
    mesh.updateWorldMatrix(true,false)
    assert(Math.abs(mesh.matrixWorld.elements[13]-4.08)<.02)
  }
})

test('Central galleries stay level across the full span in both directions',()=>{
  for(const x of lanes.slice(1))for(const base of [4,8]){
    for(let z=529;z<=573;z+=.5)assert.equal(valley.height(x,z,base),base)
    assert.equal(walk([[x,528],[x,574],[x,528]],base),base)
  }
})
