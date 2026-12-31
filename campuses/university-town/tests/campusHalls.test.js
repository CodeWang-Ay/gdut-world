import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {eastSlope} from '../src/eastGrade.js'
import {buildCampusHalls} from '../src/campusHalls.js'
import {automationDoor,office214} from '../src/complexPlan.js'
import {sixthRooms,sixthRoomAt,sixthStart,southAisle,classroomAxis} from '../src/sixthRooms.js'
import {lab620Start} from '../src/complexSixth.js'
import {balcony,curve,diningDoors,diningExit,diningFloor,diningViews,diningX,diningZ,galleryHeight,north,plinth,stairs,upstairsAt} from '../src/secondDiningPlan.js'

function visit(index){
  const group=new Group(),halls=buildCampusHalls(group)
  const p={...halls.spots[index]}
  const walk=(x,z)=>{
    const steps=Math.ceil(Math.hypot(x-p.x,z-p.z)/.15)
    const dx=(x-p.x)/steps,dz=(z-p.z)/steps
    for(let i=0;i<steps;i++){
      if(halls.blocked(p.x+dx,p.z+dz,.24))return false
      p.x+=dx;p.z+=dz
    }
    return true
  }
  const press=expected=>{
    let action
    halls.action(p,(label,fn)=>{action={label,fn}},()=>{})
    assert(action,'missing interaction at '+p.x+', '+p.z)
    assert.match(action.label,expected)
    action.fn()
  }
  function ride(floor){
    assert(walk(1223.25,997)&&walk(1220,997))
    let select
    halls.action(p,(_,fn)=>fn(),()=>{},(from,go,dir)=>{
      assert.equal(dir.titles.length,7)
      assert.equal(go(from),false)
      select=go
    })
    assert(select(floor-1))
    for(let i=0;i<120&&halls.complexLift.moving;i++)halls.update(p,.05,()=>{})
    assert(!halls.complexLift.moving&&halls.complexLift.inside(p))
    assert(walk(1223.25,997))
  }
  return {halls,p,press,walk,group,ride}
}

function gatePoint(door,t,d){
  const [x,z]=door.point(t,d)
  return [diningX+x,diningZ+z]
}

test('the lift cabin reaches 620 along the north gallery and returns to the lobby',()=>{
  const {halls,p,walk,group,ride}=visit(1)
  assert(walk(1224,997))
  ride(6)
  assert.equal(halls.onLevel(p),23)
  assert(walk(1223.25,989.8)&&walk(1185.2,989.8)&&walk(1185.2,985.53))
  assert.match(halls.hud(p),/620/)
  assert(halls.blocked(1185.2,983.06),'office divider')
  assert(halls.blocked(1186.24,981.69),'window sill')
  for(const [x,z] of [[1181.9,987.09],[1183.9,987.09],[1187.9,987.09]])assert(halls.blocked(x,z),'desk')
  for(const x of [1181.83,1186.24]){
    assert(walk(x,985.53)&&walk(x,982.54),'office entrance at '+x)
    assert(walk(x,985.53)&&walk(1185.2,985.53))
  }
  group.updateMatrixWorld(true)
  for(const [x,z,distance] of [[1185.2,992,6.9],[1181.83,985.53,7],[1186.24,985.53,7]]){
    const ray=new Raycaster(new Vector3(x,24.7,z),new Vector3(0,0,-1),0,distance)
    assert.equal(ray.intersectObject(group.getObjectByName('综合楼 · 自动化学院')).length,0)
  }
  assert(walk(1185.2,989.8)&&walk(1223.25,989.8)&&walk(1223.25,997))
  ride(1)
  assert.equal(halls.onLevel(p),0)
  halls.reset(lab620Start)
  assert.equal(halls.onLevel(lab620Start),23)
  assert(!halls.blocked(lab620Start.x,lab620Start.z))
  halls.reset()
  assert.equal(halls.onLevel(p),0)
})
function aisle(door){
  const d=(13-door.point(0,0)[0])/Math.sin(door.angle)
  return gatePoint(door,0,d)
}

test('the middle dining entrance leads to the counters and the former two openings are sealed',()=>{
  const {halls,p,press,walk}=visit(0)
  assert(walk(...aisle(diningDoors[1]))&&walk(871,278)&&walk(884.3,278))
  press(/同学/)
  assert(walk(871,278)&&walk(871,275.3))
  press(/牛腩河粉/)
  assert.match(halls.hud(p),/已取餐/)
  assert(walk(871,282.7)&&walk(871.7,282.7))
  const seat={...p}
  press(/坐下/)
  assert.equal(halls.seated(),true)
  assert.match(halls.hud(p),/正在享用/)
  assert(!walk(870,282.7))
  press(/起身/)
  assert.equal(halls.seated(),false)
  assert.deepEqual(p,seat)
  assert(walk(871,282.7)&&walk(871,263.38))
  press(/归还餐盘/)
  assert.match(halls.hud(p),/按 E 点餐/)
  assert(walk(871,278)&&walk(871,291)&&walk(858,291)&&walk(858,320))
  assert(!walk(858,326))
  assert(halls.blocked(891,278))
  const corner=26/Math.sqrt(2)
  assert(halls.blocked(865+corner,295+corner,.23))
  assert(!halls.blocked(865+corner+1,295+corner+1,.23))
})

test('all three marked portals are clear of glass, with routes from the street and the side ramp',()=>{
  const {group,halls}=visit(0)
  group.updateMatrixWorld(true)
  const routes=diningDoors.map(door=>{
    const [x,z]=gatePoint(door,0,2)
    const ray=new Raycaster(new Vector3(x,plinth+1.63,z),new Vector3(-Math.sin(door.angle),0,-Math.cos(door.angle)),0,4)
    assert.equal(ray.intersectObject(group.getObjectByName('东二食堂'),true).length,0,'door '+door.number)
    return [[910,door.spot.z],[door.spot.x,door.spot.z],aisle(door),[871,278]]
  })
  const one=(t,d)=>gatePoint(diningDoors[0],t,d)
  routes.push([one(-5.05,7.4),one(-5.05,.94),one(0,.94),aisle(diningDoors[0]),[871,278]])
  for(const route of routes){
    let [x,z]=route[0],road=eastSlope(x,z),ground=road
    for(const [u,v] of route.slice(1)){
      const n=Math.ceil(Math.hypot(u-x,v-z)/.16),dx=(u-x)/n,dz=(v-z)/n
      for(let i=0;i<n;i++){
        x+=dx;z+=dz
        assert.equal(galleryHeight(x,z,ground),undefined)
        assert(!halls.blocked(x,z,.235),'obstacle at '+x+', '+z)
        assert(!upstairsAt(x,z,ground))
        const previousRoad=road
        road=eastSlope(x,z)
        const y=road||halls.onLevel({x,z,ground})
        if(road||previousRoad)assert(Math.abs(y-ground)<.1)
        else assert(y>=ground&&y-ground<.06)
        ground=y
      }
    }
    assert.equal(ground,plinth)
  }
  assert(Math.abs(diningFloor(...one(-5.05,4.2))-plinth/2)<1e-8)
  assert(halls.blocked(...one(-3.9,4.2)),'ramp handrail')
  assert(halls.blocked(895.6,292),'parked bicycles')
})

test('both yellow side walls run within the north recess, parallel to East 12',()=>{
  const {group,halls}=visit(0)
  group.updateMatrixWorld(true)
  const sides=group.getObjectsByProperty('name','二饭 · 黄色楼梯侧墙')
  assert.equal(sides.length,2)
  for(const side of sides){
    const {min,max}=new Box3().setFromObject(side)
    assert(Math.abs(min.x-diningX-stairs.top)<.01)
    assert(Math.abs(max.x-diningX-stairs.foot)<.01)
    assert(max.z-min.z<.2)
    assert(max.z<=diningZ+north.edge-1.4&&min.z>diningZ-34)
    assert(max.x<diningX+33,'foot stays behind the eastern facade')
    assert(Math.abs(max.y-balcony-1)<.01)
    assert(Math.abs(min.y-stairs.base+.254)<.01)
  }
  for(let x=stairs.top+1;x<=stairs.foot;x+=.5)
    assert(!halls.blocked(diningX+x,diningZ+north.edge-.88),'passage between north wall and stair')
  const ray=new Raycaster(new Vector3(diningX+stairs.top+1,balcony+1.62,diningZ+stairs.z),
    new Vector3(-1,0,0),0,2.5)
  assert.equal(ray.intersectObject(group.getObjectByName('东二食堂'),true).length,0,'upper rail opening')
})

test('yellow flights connect the north court to the L-shaped gallery in both directions',()=>{
  const {halls}=visit(0)
  const p={...diningViews['erfan-stairs']}
  const go=(x,z)=>{
    const count=Math.ceil(Math.hypot(p.x-x,p.z-z)/.14)
    for(let i=count;i>0;i--){
      p.x+=(x-p.x)/i;p.z+=(z-p.z)/i
      const y=galleryHeight(p.x,p.z,p.ground)
      if(y===undefined)assert(!halls.blocked(p.x,p.z))
      else assert.notEqual(y,null,'cannot reach '+p.x+', '+p.z)
      const road=eastSlope(p.x,p.z)
      const h=y??(road||diningFloor(p.x,p.z))
      assert(Math.abs(p.ground-h)<.11)
      p.ground=h
      if(y>0)assert(upstairsAt(p.x,p.z,h),'stay on the flight and upper gallery')
      assert.equal(road&&!upstairsAt(p.x,p.z,h)?road:halls.onLevel(p),h)
    }
  }
  assert.equal(p.yaw,Math.PI/2)
  assert.equal(p.z,diningZ+stairs.z)
  go(diningX+stairs.foot-stairs.run-.5,p.z)
  assert.equal(p.ground,(balcony+stairs.base)/2)
  assert.equal(galleryHeight(p.x,p.z,0),null,'cannot enter stairs through the side')
  go(diningX+12,p.z)
  assert.equal(p.ground,balcony)
  go(p.x,diningZ-25)
  go(diningX+34.5,p.z)
  assert.equal(galleryHeight(diningX+35.9,p.z,balcony),null,'old opening is guarded')
  assert.equal(galleryHeight(diningX+38,p.z,0),undefined,'old stair is gone')
  go(p.x,diningZ+5)
  for(let i=1;i<=14;i++){
    const [x,z]=curve(27.5,(14-i)*Math.PI/28)
    go(diningX+x,diningZ+z)
  }
  go(850,322.5)
  assert.equal(p.ground,balcony)
  assert.equal(galleryHeight(850,324,balcony),null,'outer guard')
  assert.equal(galleryHeight(850,321.1,balcony),null,'glazing')
  assert.equal(galleryHeight(845,322.5,balcony),null,'service wing setback')
  assert.equal(galleryHeight(858,322.5,0),undefined,'no jump from the entrance below')
  for(const [x,z] of diningExit(p))go(x,z)
  assert.equal(p.ground,eastSlope(p.x,p.z))
  assert.equal(diningExit(p),undefined)
})

test('the three NPC counters serve distinct meals and reset releases the seat',()=>{
  const {p,walk,press,halls}=visit(0)
  assert(walk(...aisle(diningDoors[1]))&&walk(871,278))
  for(const [z,meal] of [[268,/豉油鸡饭/],[275.3,/牛腩河粉/],[282.6,/番茄滑蛋饭/]]){
    assert(walk(871,z))
    press(meal)
    assert.match(halls.hud(p),meal)
    if(z===282.6){
      assert(walk(871.7,282.7))
      press(/坐下/)
    }
    halls.reset()
    assert.doesNotMatch(halls.hud(p),meal)
  }
  assert(!halls.blocked(871,278))
  assert.equal(halls.hud({x:910,z:100}), '')
})

test('east lift to 214, NPC, position-control challenge, restart and return',()=>{
  const {halls,p,walk,press,group,ride}=visit(1)
  assert.equal(halls.onLevel(p),0)
  assert(walk(1224,997))
  ride(2)
  assert.equal(halls.onLevel(p),4.6)
  const entranceX=1207+automationDoor.x
  assert(!halls.blocked(entranceX,997)&&halls.blocked(entranceX,1000))
  assert(!halls.blocked(1241.5,1000),'the former entrance is part of the open portico')
  assert(halls.blocked(1207,997))
  const officeX=1207+office214.door
  assert(walk(officeX,997)&&walk(officeX,987.5))
  press(/小林/)
  assert.match(halls.hud(p),/定位台/)
  assert(walk(1219.65,987.5))
  press(/启动/)
  const slider=group.getObjectByName('定位滑块')
  const target=group.getObjectByName('目标区')
  press(/停机/)
  assert.match(halls.hud(p),/0 \/ 3/)
  for(let i=0;i<3;i++){
    let frames=0
    while(Math.abs(slider.position.x-target.position.x)>.2&&frames++<420){
      halls.update(p,1/60,()=>{})
    }
    assert(frames<420)
    press(/停机/)
    if(i<2)assert(halls.hud(p).includes((i+1)+' / 3'))
  }
  assert.match(halls.hud(p),/完成/)
  press(/重新/)
  assert.match(halls.hud(p),/0 \/ 3/)
  assert(walk(officeX,987.5)&&walk(officeX,997)&&walk(1224,997))
  ride(1)
  assert.equal(halls.onLevel(p),0)
  assert(walk(1247,997))
  assert(walk(1224,997))
  ride(2)
  halls.reset()
  assert.equal(halls.onLevel(p),0)
})

test('the open ground floor has three approaches, two through aisles and lake edge guards',()=>{
  const {halls,p,walk,group}=visit(1)
  assert.match(halls.hud(p),/架空层/)
  // Approach from the north and leave to the south along the east bank.
  assert(walk(1252,997)&&walk(1252,977)&&walk(1252,1017))
  // The west stair now occupies the end of the south aisle. Reach the
  // lake via its lower landing instead of crossing the sloping handrail.
  assert(walk(1252,1006)&&walk(1240,1006)&&walk(1172,1006))
  assert(!walk(1170,1006))
  assert(walk(1172,1006)&&walk(1172,1004.1)&&walk(1170,1004.1))
  assert(walk(1172,1004.1)&&walk(1172,988)&&walk(1246,988))
  assert(walk(1207,988))
  assert(!walk(1207,997),'ground rail must stop a walk into the water')
  assert(walk(1207,988)&&walk(1181,988)&&walk(1181,997))
  assert(walk(1181,1006)&&walk(1225,1006)&&walk(1225,997))
  assert(halls.blocked(1207,997))
  for(const [x,z] of [[1169.28,997],[1196,979.26],[1226,1014.74],[1215,990.56],[1220,999]])
    assert(halls.blocked(x,z),'missing rail, column or lift at '+x+','+z)

  // The same ray reaches the upstairs facade but passes under it at ground level.
  const building=group.getObjectByName('综合楼 · 自动化学院')
  group.updateMatrixWorld(true)
  function sight(x,z,dx,dz,range,y){
    const ray=new Raycaster(new Vector3(x,y,z),new Vector3(dx,0,dz),0,range)
    return ray.intersectObject(building,true).length
  }
  for(const args of [[1246,988,-1,0,78],[1246,1004.1,-1,0,78],[1204,977,0,1,37.8]]){
    assert.equal(sight(...args,1.62),0)
    assert(sight(...args,6.22)>0)
  }
  // East of the new building line the portico is open on both floors.
  for(const y of [1.62,6.22]){
    for(const x of [1240,1244])assert(sight(x,977,0,1,40,y)>0)
    assert.equal(sight(1252,977,0,1,40,y),0)
  }
  // At this bay the first solid surface is the riser of the raised walk.
  assert.equal(sight(1204,977,0,1,40,1.62),1)
  assert.equal(sight(1204,977,0,1,40,3.42),0)
})

test('综合楼东北角一至三楼房间显示室内提示，二楼平台与 214 保留原功能',()=>{
  const {halls}=visit(1)
  for(const [ground,x,z,name] of [[0,1246.24,986.45,'临湖办公区'],[4.6,1246.24,987.5,'学生工作区'],[9.2,1254.96,987.5,'教学研讨区'],
    [9.2,1257,994.1,'北侧研讨室'],[9.2,1257,999.9,'南侧研讨室']]){
    const p={ground,x,z}
    halls.reset(p)
    assert.ok(halls.hud(p).includes(name))
    assert.equal(halls.complexHeight(x,z,ground),ground)
  }
  halls.reset({ground:4.6,x:1225.6,z:987.5})
  assert.match(halls.hud({ground:4.6,x:1225.6,z:987.5}),/小林/)
  assert.equal(halls.hud({ground:4.6,x:1243,z:997}),'')
  assert.equal(halls.onLevel({ground:0,x:1228.8,z:986.45}),0)
})

test('the upper glazing and atrium guards remain solid after opening the ground floor',()=>{
  const {halls,press,walk,ride}=visit(1)
  assert(walk(1224,997))
  const before=[[1172.5,988],[1207+office214.east,988],[1207,981.76],[1207,1012.24]]
  assert(halls.blocked(1207,997))
  for(const point of before)assert(!halls.blocked(...point))
  ride(2)
  for(const point of before)assert(halls.blocked(...point))
  const officeX=1207+office214.door
  assert(walk(officeX,997)&&walk(officeX,987.5))
  press(/小林/)
  assert(walk(officeX,997)&&walk(1224,997))
  ride(1)
  for(const point of before)assert(!halls.blocked(...point))
  assert(walk(1240,997)&&walk(1240,1017))
})

test('the sixth-floor lift connects to the classroom, eight additional labs, offices and service rooms',()=>{
  const {halls,p,walk,group,ride}=visit(1)
  assert(walk(1224,997))
  ride(6)
  group.updateMatrixWorld(true)
  const level=group.getObjectByName('综合楼 · 自动化学院')
  assert.equal(sixthRooms.filter(r=>r.kind==='lab').length,8)
  assert.equal(sixthRoomAt({x:1211,z:1011}),'南侧外排实验室 · 东')
  assert.equal(sixthRoomAt({x:1220,z:1011}),undefined)
  assert(halls.blocked(1189,988.35),'620 corridor wall')
  for(const r of sixthRooms){
    if(r.id.startsWith('north-')&&r.kind==='lab'){
      assert.equal(r.back,-15.38)
      assert.equal(r.front,-8.65)
      for(const dx of [-3.76,2.7])assert(halls.blocked(1207+r.door+dx,997-9.91),'shared desk layout')
    }
    if(r.front>9)assert(Math.abs(r.front-r.back)>=3.59,'south room depth')
    const start=sixthStart(r.id,23),east=r.id==='east',dir=Math.sign(r.back-r.front)
    if(east)halls.action(start,()=>assert.fail('lift prompt while facing the east lab'),()=>{})
    const lane=r.front<0?(r.left>=17.44?-7.85:-7.2):southAisle
    const route=east?[[16.25,0]]:r.id==='west-stairs'?
      [[16.25,-7.2],[-32.3,-7.2],[-32.3,4.4],[r.door,4.4]]:[[16.25,lane],[r.door,lane]]
    route.push([start.x-1207,start.z-997])
    for(const [x,z] of route)assert.ok(walk(1207+x,997+z),r.id+' approach')
    const ray=new Raycaster(new Vector3(start.x,24.6,start.z),new Vector3(east?1:0,0,east?0:dir),0,2.1)
    assert.equal(ray.intersectObject(level,true).length,0,r.id+' doorway')
    assert(walk(1207+(east?r.left+1.15:r.door),997+(east?0:r.front+dir*1.05)),r.id)
    if(r.id==='meeting'){
      const x=1207+r.door,aisle=997+r.front+.55
      assert(halls.blocked(x,997+14.14,.05),'single continuous meeting table')
      assert(walk(x,aisle))
      for(const end of [x-3.46,x+3.46])
        assert(walk(end,aisle)&&walk(end,1011.14)&&walk(end,aisle)&&walk(x,aisle))
    }
    if(east){
      assert.equal(r.kind,'classroom')
      assert(r.right-r.left>=18&&r.back-r.front>=15)
      const aisle=1207+classroomAxis,rear=997+r.back-.7
      assert(walk(aisle,997)&&walk(aisle,990.5)&&walk(aisle,rear))
      assert(walk(1241.55,rear)&&walk(1241.55,997)&&walk(aisle,997))
      const rearView=new Raycaster(new Vector3(aisle,24.6,rear),new Vector3(1,0,0),0,8.5)
      assert.equal(rearView.intersectObject(group,true).length,0,'clear rear aisle')
      assert(walk(aisle,997+southAisle)&&walk(1254.96,997+southAisle))
      assert.equal(sixthRoomAt(p),undefined)
      assert(walk(aisle,997+southAisle)&&walk(aisle,997))
      let seats=0
      for(const row of [-4.55,-2.9,-1.25,1.3,3,4.7]){
        for(const dx of [-6.8,-5.2,-3.6,-2,2,3.6,5.2,6.8]){
          assert(halls.blocked(aisle+dx,997+row+.56,.05),'seat at '+[dx,row])
          assert(!halls.blocked(aisle+dx,997+row+1.075,.24),'aisle behind seat at '+[dx,row])
          seats++
        }
      }
      assert.equal(seats,48)
    }
    assert.equal(sixthRoomAt(p),r.name)
    assert(halls.hud(p).includes(r.name),r.id)
    if(r.front===-8.65&&r.kind==='lab'){
      const center=1207+r.door
      assert(walk(center,985.53))
      assert(halls.blocked(center,984.985),'midpoint partition')
      for(const dx of [-3.26,1.04]){
        const door=center+dx
        assert(walk(door,985.53)&&walk(door,982.55),r.id+' office')
        assert.match(sixthRoomAt(p),/教师办公室/)
        assert(halls.blocked(center,983.5),'separate offices')
        assert(walk(door,985.53)&&walk(center,985.53))
      }
    }
    for(const [x,z] of route.reverse())assert.ok(walk(1207+x,997+z),r.id+' exit')
    assert(walk(1223.25,997))
  }
  assert(halls.blocked(1207-17.44,997+13.5),'office partition')
  assert(halls.blocked(1207-22.5,997+14.55),'dean desk')
  ride(1)
})

test('sixth-floor labs on both sides follow the same pier lines beyond the stair aisle',()=>{
  const {group,walk,ride}=visit(1)
  assert(walk(1224,997))
  ride(6)
  group.updateMatrixWorld(true)
  const level=group.getObjectByName('综合楼 · 自动化学院')
  const south=[-25,-17.44,-8.72,0,8.72]
  const north=[-26.16,-17.44,-8.72,0,8.72]
  for(const first of ['inner-1','dean']){
    const front=sixthRooms.find(r=>r.id===first).front
    const rooms=sixthRooms.filter(r=>r.front===front&&r.left<8.72)
    assert.deepEqual(rooms.map(r=>r.left).concat(rooms.at(-1).right),south)
  }
  const seminars=sixthRooms.filter(r=>r.kind==='seminar')
  assert.deepEqual(seminars.map(r=>[r.left,r.right].map(x=>Math.round(x*100))),[[2616,3488],[3488,4360]])
  for(const [axes,depths] of [[north,[-10,-13]],[south,[8,14]]]){
    for(const u of axes)for(const z of depths){
      const x=1207+u
      const ray=new Raycaster(new Vector3(x-.3,25.4,997+z),new Vector3(1,0,0),0,.6)
      assert.ok(ray.intersectObject(level,true).length,'missing wall at '+x+', '+z)
    }
  }
})

test('south inner labs connect in pairs behind the chairs, keeping the central wall',()=>{
  const {group,halls,p,walk,ride}=visit(1)
  assert(walk(1224,997))
  ride(6)
  group.updateMatrixWorld(true)
  const level=group.getObjectByName('综合楼 · 自动化学院')
  const labs=sixthRooms.filter(r=>r.id.startsWith('inner-'))
  const lane=997+southAisle,passage=997+8.97
  assert(walk(p.x,lane))
  for(const i of [0,2]){
    const a=1207+labs[i].door,b=1207+labs[i+1].door
    assert(walk(a,lane)&&walk(a,passage)&&walk(b,passage))
    assert.equal(sixthRoomAt(p),labs[i+1].name)
    const ray=new Raycaster(new Vector3(a,24.6,passage),new Vector3(1,0,0),0,b-a)
    assert.equal(ray.intersectObject(level,true).length,0)
    assert(walk(a,passage)&&walk(a,lane))
  }
  assert(halls.blocked(1207+labs[1].right,passage,.24))
})
