import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Color,Raycaster,Vector3} from 'three'
import {buildFlightCollision} from '../src/flightCollision.js'
import {WEST} from '../src/westPaths.js'
import {buildBrickDorms,brickDorms,brickCourt} from '../src/brickDorms.js'
import {residences,residenceHeight,residenceName,residenceRoute,buildWestInfill,westCourt} from '../src/eastBridges.js'
import {courtyardTemplate,addCourtyard} from '../src/courtyardDorm.js'
import {eastCourts,eastEightNorth,eastRowScale,eastRowDepth} from '../src/eastDirectory.js'
import {dormX} from '../src/campusDorm.js'
import {buildNorthDorms} from '../src/northDorms.js'
import {northRows} from '../src/northDormPlan.js'
import {dormitory} from '../src/east.js'
import {roomContext,deskPose,dormRest} from '../src/dormRest.js'
import {bunks} from '../src/room532.js'
import {createEastPaths,dormRoomAt,STOREY} from '../src/eastPaths.js'
import {DEPTH} from '../src/galleries.js'

function mockCanvas(t){
  const gradient=()=>({addColorStop(){}})
  const ctx=new Proxy({getImageData:()=>({data:[]}),createLinearGradient:gradient,
    createRadialGradient:gradient},{get:(o,k)=>o[k]??(()=>{})})
  const previous=globalThis.document
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  t.after(()=>{if(previous)globalThis.document=previous
    else delete globalThis.document})
}

test('East 12–14 open all 636 suites from both galleries and restore the previous room',t=>{
  mockCanvas(t)
  const scene=new Scene(),{rooms}=dormitory(),prepare=buildNorthDorms(scene,rooms)
  const at=(x,z,h)=>residenceHeight(x,z,h,.235,rooms)
  const ids=new Set()
  let previous
  for(const b of northRows){
    prepare({x:b.x,z:b.z,y:4})
    const home=scene.getObjectByName(b.name+' · 双排宿舍')
    const facade=home.getObjectByName(b.name+' · 宿舍立面').instanceMatrix
    const original=facade.array.slice()
    const count=b.name==='东十四'?17:18,start=ids.size
    assert.equal(2*b.limit+1,count)
    assert.equal(b.roomEdge,count*4.7/2)
    // Check the actual plaque geometry as well as the interactive door map.
    const labels=home.getObjectByName(b.name+' · 楼层门牌').geometry.attributes.position
    assert.equal(labels.count,4*count*2*6)
    for(let i=0;i<labels.count;i+=4){
      const x=(labels.getX(i)+labels.getX(i+1))/2
      const bay=(i/4>>1)%count-b.limit
      assert(Math.abs(x-4.7*bay)<1e-5)
    }
    for(const side of [-1,1])for(const v of [9.5,DEPTH-9.5]){
      const x=b.X(side*(b.roomEdge+b.edge)/2),z=b.Z(v)
      assert.equal(rooms.action(b.local({x,z,ground:STOREY}),()=>{}),false)
      if(count===18)assert.equal(rooms.action(b.local({x:b.x,z,ground:STOREY}),()=>{}),false)
    }
    for(let f=2;f<=7;f++)for(const sign of [1,-1])for(let i=-b.limit;i<=b.limit;i++){
      const number=100*f+32+2*i-Number(sign<0),ground=(f-1)*STOREY
      const x=b.X(i*4.7),z=v=>b.Z(sign>0?v:DEPTH-v)
      const p={x,z:z(9.5),ground,yaw:sign===1?0:Math.PI}
      assert.equal(at(x,z(8),ground),null)
      const version=facade.version
      assert(rooms.action(b.local(p),(_,open)=>open()))
      assert(facade.version>version)
      if(previous)assert.equal(at(...previous),null)
      previous=[x,z(8),ground]
      assert(home.getObjectByName(number+' 四人宿舍').getObjectByName('独立卫生间').visible)
      for(let v=9.5;v>=1;v-=.14)assert.equal(at(x,z(v),ground),ground)
      for(let u=0;u<=1.6;u+=.1)assert.equal(at(x+sign*b.sx*u,z(1.1),ground),ground)
      const wc=x+sign*b.sx*1.5
      assert.equal(residenceName(wc,z(1.1),ground),b.name+' · '+number+' 独立卫生间')
      const exit=residenceRoute({...p,x:wc,z:z(1.1)})
      assert(Math.hypot(exit[0][0]-x,exit[0][1]-z(1.1))<1e-6)
      ids.add(b.name+' '+number)
    }
    assert.equal(ids.size-start,count*2*6)
    rooms.update(b.local({x:b.x,z:b.z,ground:0}))
    assert.deepEqual(facade.array,original)
  }
  assert.equal(ids.size,636)
})

test('the four accessible ladders, chairs and light switch have distinct actions in 532',t=>{
  mockCanvas(t)
  const east=dormitory(),at=createEastPaths(east)
  const ground=4*STOREY
  const here=(x,z,yaw=0)=>roomContext({x,z,ground,yaw},east)
  for(const {id,side,z,ladderZ} of bunks){
    const x=side*.77
    assert.equal(at(x,ladderZ,ground),ground)
    const ladder=here(x,ladderZ)
    assert.equal(ladder.bed.id,id)
    assert(ladder.atLadder)
    const desk=here(x,z)
    assert.equal(desk.bed.id,id)
    assert(!desk.atLadder&&desk.atDesk)
    const seated=deskPose(desk)
    assert.equal(here(seated.x,seated.z).bed.id,id)
    assert.equal(here(0,ladderZ,-side*Math.PI/2).bed.id,id)
  }
  assert(here(.65,7.62).atSwitch)
  assert(!here(.42,7.62).atSwitch)
  assert(!here(0,7.62).atSwitch)
  for(const [x,z] of [[0,1.9],[0,8.6],[4.7,4.23]])assert.equal(here(x,z),undefined)
})

test('sleep and wake restore the correct bedding in rotated and scaled dorm rooms',t=>{
  mockCanvas(t)
  const east=dormitory()
  east.state={night:false}
  const atlas=new Scene(),rest=dormRest(east)
  atlas.position.set(102,0,210)
  atlas.scale.set(.97,1,1.1)
  east.rooms.register('东七',atlas,()=>{})
  for(const sign of [1,-1]){
    const point=(x,z)=>({building:'东七',ground:STOREY,x:4.7+x*sign,z:sign>0?z:DEPTH-z,yaw:sign>0?0:Math.PI})
    assert(east.rooms.action(point(0,9.5),(_,open)=>open()))
    for(const bed of bunks){
      const at=roomContext(point(bed.side*.75,bed.ladderZ),east)
      assert.equal(at.bed.id,bed.id)
      const folded=at.group.getObjectByName('棉质床品 '+bed.id)
      const p=rest.start(at)
      assert(rest.active&&!folded.visible)
      const sleeper=at.group.getObjectByName('上铺 · 安睡')
      const blanket=sleeper.getObjectByName('薄被 · '+bed.number)
      assert(blanket.material.color.equals(folded.material.color))
      const centre=sleeper.getWorldPosition(new Vector3())
      assert(Math.abs(centre.x-(102+.97*point(bed.x,bed.z).x))<1e-6)
      assert(Math.abs(centre.z-(210+1.1*point(bed.x,bed.z).z))<1e-6)
      for(let frame=0;frame<15;frame++){
        rest.update(.1)
        for(const aspect of [.5,1.6]){
          const eye=rest.camera(p,aspect)
          assert(eye.y>STOREY+1.55&&eye.y<STOREY+3.2)
          assert(Number.isFinite(eye.yaw+eye.pitch))
        }
      }
      rest.toggleView()
      assert(Math.abs(rest.camera(p,1.6).y-STOREY-2.39)<1e-6)
      rest.stop()
      assert(!rest.active&&folded.visible&&!sleeper.parent)
    }
  }
})

test('bedroom lights stay with their building and room as the furnished model moves',t=>{
  mockCanvas(t)
  const {rooms,quarters}=dormitory()
  rooms.register('东七',new Scene(),()=>{})
  const open=(building,floor)=>{
    const p={building,x:0,z:9.5,ground:(floor-1)*STOREY,yaw:0}
    assert(rooms.action(p,(_,run)=>run()))
    return rooms.furnished(building,100*floor+32)
  }
  const mat=(group,name)=>group.getObjectByName(name).material
  const lamps=g=>mat(g,'灯管与台灯').color.getHex()
  const lightMap=g=>mat(g,'墙面').lightMap
  assert.equal(rooms.furnished('东八',532),quarters)
  assert.equal(rooms.furnished('东七',532),undefined)
  assert.equal(rooms.lightOn('东八',532),true)
  rooms.setLight('东八',532,false)
  const unlit=lamps(quarters)
  const other=open('东七',5)
  const bedding=mat(other,'棉质床品 0')
  const tone=bedding.color.clone()
  assert.equal(rooms.lightOn('东七',532),true)
  assert.equal(lamps(other),0xffffff)
  assert.notEqual(lamps(other),unlit)
  rooms.setLight('东七',532,false)
  assert.equal(lamps(other),unlit)
  assert.equal(lightMap(quarters),lightMap(other))
  assert(bedding.color.equals(tone))
  rooms.setLight('东八',532,true)
  assert.equal(lamps(quarters),0xffffff)
  assert.equal(lamps(other),unlit)
  assert.equal(open('东八',2),other)
  assert.equal(rooms.furnished('东七',532),undefined)
  assert.equal(lamps(other),0xffffff)
  rooms.setNight(true)
  open('东七',5)
  assert.equal(rooms.lightOn('东七',532),false)
  assert(lamps(other)<unlit)
  assert(bedding.color.equals(tone))
  assert.notEqual(lightMap(quarters),lightMap(other))
  rooms.setNight(false)
  assert.equal(lamps(other),unlit)
})

test('switching the lamps leaves daylight near the balcony and keeps corridor signs unchanged',t=>{
  mockCanvas(t)
  const {rooms,quarters}=dormitory()
  const floor=quarters.getObjectByName('寝室地砖与采光')
  const plaque=quarters.getObjectByName('东八门牌').material
  const monitor=quarters.getObjectByName('显示器 1').material
  const lit=floor.material.lightMap
  const red=(map,z)=>{
    const {width,height,data}=map.image
    return data[4*(Math.floor(z/8.1*height)*width+width/2)]
  }
  assert.equal(floor.geometry.attributes.uv1.count,floor.geometry.attributes.position.count)
  assert.equal(lit.channel,1)
  rooms.setLight('东八',532,false)
  const day=floor.material.lightMap
  assert(red(day,3.45)>red(day,5.72))
  assert(red(day,5.72)<red(lit,5.72))
  assert.equal(red(day,1),red(lit,1))
  const screen=monitor.color.r
  rooms.setNight(true)
  const night=floor.material.lightMap
  assert(red(night,3.45)<red(day,3.45))
  assert(red(night,3.45)>red(night,5.72))
  assert(red(night,5.72)>0)
  assert(monitor.color.r<screen)
  assert.equal(plaque.lightMap,null)
  assert.equal(plaque.color.getHex(),0xffffff)
  rooms.setLight('东八',532,true)
  assert.equal(red(night,1),red(floor.material.lightMap,1))
  rooms.setNight(false)
  assert.equal(floor.material.lightMap,lit)
  assert.equal(monitor.color.getHex(),0xffffff)
})

test('东五、东六两侧车棚围栏接到楼板，停车牌朝向横路，飞行不能穿过格栅',t=>{
  mockCanvas(t)
  const scene=new Scene(),template=courtyardTemplate(),rooms={register(){}}
  const sides=residences.filter(b=>b.name==='东五'||b.name==='东六')
  for(const b of sides)addCourtyard(scene,template,b,rooms)
  const fly=buildFlightCollision(scene)
  for(const b of sides){
    const side=b.name==='东五'?-1:1,z=side<0?b.n:b.s
    const bay=b.bays[side<0?0:1]
    const parking=scene.getObjectByName(bay.name+' · 自行车停放区')
    const hit=(x,y)=>new Raycaster(new Vector3(x,y,z+side),new Vector3(0,0,-side),0,1.12)
      .intersectObjects(parking.children.filter(o=>o.visible))[0]
    assert.match(hit(bay.center,2.47).object.name,/标识与菜单/)
    for(const x of [bay.left+1,bay.center+1,bay.right-1]){
      for(const y of [.1,1.08,2.19,3.01])assert.ok(hit(x,y),bay.name+' '+[x,y])
      const p={x,y:1.65,z:z+side}
      fly(p,0,0,-2*side)
      assert.ok((p.z-z)*side>0&&(p.z-z)*side<.5)
    }
  }
})

test('西侧各栋围栏封至楼板，楼间四处通道均可双向通过',t=>{
  mockCanvas(t)
  const {dorm,rooms}=dormitory({sharedDeck:true})
  const scene=new Scene(),template=courtyardTemplate()
  dorm.position.set(dormX,.027,eastEightNorth)
  dorm.scale.z=eastRowScale
  scene.add(dorm)
  const x=dormX+WEST.rail
  for(const b of residences)addCourtyard(scene,template,b,rooms)
  buildWestInfill(scene)
  const fly=buildFlightCollision(scene)
  for(const {name,n} of [{name:'东八',n:dorm.position.z},...residences]){
    const grille=scene.getObjectByName(name+' · 西侧一楼通顶围栏')
    const z=n+eastRowDepth/2
    for(const y of [.48,1.7,2.99,3.12]){
      const ray=new Raycaster(new Vector3(x-1,y,z),new Vector3(1,0,0),0,1.2)
      assert.equal(ray.intersectObject(grille).length>0,y<3.01,name+' '+y)
    }
    const p={x:x-1,y:2.3,z:z+.46}
    fly(p,2,0,0)
    assert(p.x<x&&p.x>x-.5)
    if(name!=='东八')assert.equal(residenceHeight(x,z,0),null)
  }
  for(const {z,post,outer} of westCourt.gates){
    const lane=(post+outer)/2
    for(const side of [-1,1])for(let off=outer;off<eastRowDepth/2;off+=.1)
      assert.equal(residenceHeight(x,z+side*off,0),null)
    for(const dir of [-1,1])for(const offset of [-lane,0,lane]){
      const p={x:x-dir,y:2.3,z:z+offset}
      fly(p,dir*2,0,0)
      assert.equal(p.x,x+dir)
    }
  }
  const street={x:x-1,y:2.3,z:eastCourts[2]}
  fly(street,2,0,0)
  assert.equal(street.x,x+1)
})

test('东一东二楼间共用门可飞越，原门封闭，东三东楼梯仍可通过',t=>{
  mockCanvas(t)
  const scene=new Scene()
  buildBrickDorms(scene,courtyardTemplate(),{register(){}})
  const fly=buildFlightCollision(scene)
  const front=scene.getObjectByName('东一至东三 · 三楼天桥')
  const hit=(mesh,x,y,z,dx,dz)=>new Raycaster(new Vector3(x,y,z),new Vector3(dx,0,dz),0,1.3)
    .intersectObjects(mesh.children.filter(o=>o.visible))[0]
  for(const b of brickDorms){
    const {east,west}=b.fence
    const check=(mesh,x,z,dx,dz)=>{
      for(const y of [1.08,2.19])assert.ok(hit(mesh,x,y,z,dx,dz),b.name+' '+[x,y,z])
      const p={x,y:1.6,z}
      fly(p,dx*2,0,dz*2)
      const distance=Math.hypot(x-p.x,z-p.z)
      assert.ok(distance>.35&&distance<1,b.name+' '+[x,z,distance])
    }
    check(scene.getObjectByName(b.name+' · 西侧一楼通顶围栏'),west-1,b.z,1,0)
    for(const side of [-1,1]){
      const z=side<0?b.n:b.s
      const bay=b.frame.bays[side<0?0:1]
      check(scene.getObjectByName(bay.name+' · 自行车停放区'),b.X(1),z+side,0,-side)
      if(Math.abs(z-eastCourts[2])<eastRowDepth){
        const p={x:b.X(37.45),y:1.6,z:z+side}
        fly(p,0,0,-side*2)
        assert.equal(p.z,z-side)
      }else check(front,b.X(37.45),z+side,0,-side)
      check(front,east+1,b.z+side*4,-1,0)
    }
    if(b.name!=='东三'){
      check(front,east+1,b.z,-1,0)
      continue
    }
    assert.match(hit(front,east+1,2.66,b.z,-1,0).object.name,/标识与菜单/)
    const p={x:east+1,y:1.6,z:b.z}
    fly(p,-2,0,0)
    assert.equal(p.x,east-1)
  }
  for(const {x,z,post,outer} of brickCourt.gates){
    const lane=(post+outer)/2
    for(const h of [2.75,3.75])assert.ok(!hit(front,x-1,h,z,1,0))
    for(const side of [-1,1]){
      for(const offset of [-lane,0,lane]){
        const p={x:x-side,y:1.6,z:z+offset}
        fly(p,2*side,0,0)
        assert.equal(p.x,x+side)
      }
      for(const offset of [post,outer,outer+1]){
        const wall={x:x-side,y:1.6,z:z+side*offset}
        fly(wall,2*side,0,0)
        assert.ok((wall.x-x)*side<0)
      }
    }
  }
})

// From left to right when facing 532. The same columns serve the odd row.
const evenDoors=[46,44,42,40,38,36,34,32,30,28,26,24,22,20,18]
const expectedRoom=(floor,bay,sign)=>floor*100+evenDoors[bay+7]-Number(sign<0)

test('all 180 East 8 rooms have aligned doors, solid beds and a continuous central aisle',t=>{
  mockCanvas(t)
  const east=dormitory(),{rooms,dorm,quarters}=east
  const at=createEastPaths(east)
  const ids=new Set()
  const initial=dorm.children.length
  const shells=dorm.children.filter(o=>o.isInstancedMesh).map(o=>[o,o.instanceMatrix.array.slice()])
  const toggle=p=>{
    let run
    assert(rooms.action(p,(_,fn)=>run=fn))
    run()
  }
  let firstColor
  for(let floor=2;floor<=7;floor++)for(let i=-7;i<=7;i++)for(const sign of [1,-1]){
    const x=i*4.7,h=(floor-1)*STOREY,z=v=>sign===1?v:DEPTH-v
    const p={x,z:z(9.5),ground:h,yaw:sign===1?0:Math.PI}
    const {number}=dormRoomAt(x,p.z,h)
    assert.equal(number,expectedRoom(floor,i,sign))
    ids.add(number)
    if(number!==532){
      assert.equal(at(x,z(8),h),null)
      toggle(p)
      assert.equal(dorm.children.length,initial+1)
      const model=dorm.getObjectByName(number+' 四人宿舍')
      assert.equal(model.getObjectByName('东八 · 家具和陈设').geometry,
        quarters.getObjectByName('东八 · 家具和陈设').geometry)
      if(number===218)firstColor=model.getObjectByName('棉质床品 0').material.color.getHex()
    }
    for(let v=9.5;v>.5;v-=.14)assert.equal(at(x,z(v),h),h,String(number))
    for(const side of [-1,1])for(const v of [3.45,5.72])assert.equal(at(x+side*1.7,z(v),h),null)
    assert.equal(at(x+1,z(8),h),null)
    assert.equal(at(x,z(.1),h),null)
    if(number===532)continue
    const inside={...p,z:z(7.4),yaw:p.yaw+Math.PI}
    toggle(inside)
    assert.equal(at(x,z(8),h),null)
    assert.equal(at(x,z(6),h),h)
    toggle(inside)
    for(let v=1;v<9.5;v+=.14)assert.equal(at(x,z(v),h),h)
    rooms.update({...p,x:x+6})
    assert.equal(rooms.doorFor(number),null)
    assert.equal(at(x,z(8),h),null)
  }
  assert.equal(ids.size,180)
  for(const [mesh,data] of shells)assert.deepEqual(mesh.instanceMatrix.array,data)
  const p={x:7*4.7,z:9.5,ground:STOREY,yaw:0}
  toggle(p)
  assert.equal(dorm.getObjectByName('218 四人宿舍').getObjectByName('棉质床品 0').material.color.getHex(),firstColor)
  toggle({...p,x:0})
  assert.equal(rooms.doorFor(218),null)
  assert(rooms.doorFor(232).open)
  rooms.update({...p,ground:STOREY*2})
  assert.equal(rooms.doorFor(232),null)
  assert.equal(dormRoomAt(0,9.5,0),undefined)
})

test('East 4–7 open all 720 rooms independently using one reusable interior',t=>{
  mockCanvas(t)
  const {rooms,door}=dormitory()
  const scene=new Scene(),template=courtyardTemplate()
  const floors=residences.map(b=>{
    addCourtyard(scene,template,b,rooms)
    const near=scene.getObjectByName(b.name+' · 双排宿舍')
    const facade=near.getObjectByName(b.name+' · 宿舍立面').instanceMatrix
    return {b,near,facade,original:facade.array.slice()}
  })
  const at=(x,z,h)=>residenceHeight(x,z,h,.235,rooms)
  const toggle=(b,p)=>{
    let run
    assert(rooms.action(b.local(p),(_,fn)=>run=fn))
    run()
  }
  let interior
  const ids=new Set(),colors=new Set()
  for(let floor=2;floor<=7;floor++)for(let i=-7;i<=7;i++)for(const sign of [1,-1]){
    const x=dormX+i*4.7,h=(floor-1)*STOREY
    const num=expectedRoom(floor,i,sign)
    for(const {b,near,facade} of floors){
      const z=v=>b.Z(sign===1?v:DEPTH-v)
      const p={x,z:z(9.5),ground:h,yaw:sign===1?0:Math.PI}
      assert.equal(at(x,z(8),h),null)
      const version=facade.version
      toggle(b,p)
      assert(facade.version>version)
      const model=near.getObjectByName(num+' 四人宿舍')
      assert(model)
      interior??=model
      assert.equal(model,interior)
      if(num===532)colors.add(model.getObjectByName('棉质床品 0').material.color.getHex())
      assert.equal(residenceName(x,z(5),h),b.name+' · '+num)
      for(const other of residences)assert.equal(!!rooms.doorFor(num,other.name),other===b)
      assert.equal(rooms.doorFor(num),null)
      for(let v=9.5;v>.5;v-=.15)assert.equal(at(x,z(v),h),h)
      for(const side of [-1,1])for(const v of [3.45,5.72])assert.equal(at(x+side*1.7,z(v),h),null)
      const inside={...p,z:z(7.4),yaw:p.yaw+Math.PI}
      toggle(b,inside)
      assert.equal(at(x,z(8),h),null)
      assert.equal(at(x,z(6),h),h)
      toggle(b,inside)
      assert.equal(at(x,z(8),h),h)
      const path=residenceRoute({...p,x:x+.6,z:z(4)},false)
      assert(Math.hypot(path[0][0]-x,path[0][1]-z(7.5),path[0][2]-h)<1e-8)
      ids.add(b.name+num)
    }
  }
  rooms.update({x:0,z:9.5,ground:STOREY})
  assert.equal(ids.size,720)
  assert.equal(colors.size,4)
  assert(door.open)
  for(const {facade,original} of floors)assert.deepEqual(facade.array,original)
})

test('all 540 brick dorm doors match the scaled sites and share one interior',t=>{
  mockCanvas(t)
  const {rooms}=dormitory(),scene=new Scene()
  buildBrickDorms(scene,courtyardTemplate(),rooms)
  scene.updateMatrixWorld()
  const at=(x,z,h)=>residenceHeight(x,z,h,.235,rooms)
  const ids=new Set()
  let interior
  for(const b of brickDorms){
    const near=scene.getObjectByName(b.name+' · 双排宿舍')
    const facade=near.getObjectByName(b.name+' · 宿舍立面')
    const tint=new Color()
    let bands=0
    for(let i=0;i<facade.count;i++){
      facade.getColorAt(i,tint)
      if(tint.getHex()===0xce8769)bands++
    }
    assert(bands>180)
    for(let f=2;f<=7;f++)for(let i=-7;i<=7;i++)for(const side of [1,-1]){
      const number=expectedRoom(f,i,side)
      const x=b.X(i*4.7),z=v=>b.Z(side>0?v:DEPTH-v),ground=(f-1)*STOREY
      const q=b.local({x,z:z(9.5),ground,yaw:side===1?0:Math.PI})
      assert.equal(at(x,z(8.1),ground),null)
      assert(rooms.action(q,(_,fn)=>fn()))
      const model=near.getObjectByName(number+' 四人宿舍')
      assert(model)
      interior??=model
      assert.equal(model,interior)
      const anchor=near.localToWorld(model.position.clone())
      assert(Math.hypot(anchor.x-x,anchor.z-z(0))<1e-7)
      for(let v=9.5;v>.6;v-=.16)assert.equal(at(x,z(v),ground),ground)
      assert.equal(at(x+b.sx*1.7,z(3.45),ground),null)
      assert.equal(residenceName(x,z(5),ground),b.name+' · '+number)
      assert(rooms.action(q,(_,fn)=>fn()))
      assert.equal(at(x,z(8.1),ground),null)
      ids.add(b.name+number)
    }
  }
  assert.equal(ids.size,540)
})
