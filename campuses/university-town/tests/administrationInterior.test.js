import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {buildAdministration,administrationFloors} from '../src/administration.js'
import {buildAdministrationInterior,administrationStart} from '../src/administrationInterior.js'
import {flowerPierOffsets,flowerRoom,northHall} from '../src/administrationPlan.js'
import {washroomZ} from '../src/administrationWashrooms.js'
import {officeTitles} from '../src/administrationOffices.js'
import {waterGalleryHeight} from '../src/thirdGallery.js'

const scene=new Group()
buildAdministration(scene)
const hall=buildAdministrationInterior(scene)
const eye=1.55

function pose(level,x,z){
  const ground=administrationFloors[level-1]
  return {area:'campus',x:1207+x,z:1070+z,ground,y:ground+eye,yaw:0,pitch:0}
}

// Instantiate the same level of furniture as a player entering this storey.
// Check both walking clearance and the actual combined facade/interior mesh.
function walk(level,...path){
  return walkPath(level,path)
}
function walkPath(level,path,viaNorth=false){
  const start=pose(level,...path[0])
  hall.prepare(start)
  scene.updateMatrixWorld(true)
  let from=start
  for(const [x,z] of path){
    const to=pose(level,x,z)
    const origin=new Vector3(to.x,to.ground+.35,to.z)
    const down=new Raycaster(origin,new Vector3(0,-1,0),0,.45)
    const floor=down.intersectObject(scene)[0]
    assert.ok(Math.abs(floor?.point.y-to.ground)<.06,'missing floor at '+[level,x,z])
    const delta=new Vector3(to.x-from.x,0,to.z-from.z)
    const distance=delta.length()
    if(distance){
      for(const h of viaNorth?[eye,.47]:[eye]){
        const ray=new Raycaster(new Vector3(from.x,from.ground+h,from.z),delta.normalize(),0,distance)
        const hit=ray.intersectObject(scene)[0]
        assert.ok(!hit,level+'F '+hit?.object.name+' obstructs path at '+hit?.point.toArray())
      }
      const count=Math.ceil(distance/.1)
      for(let i=0;i<=count;i++){
        const px=from.x+(to.x-from.x)*i/count,pz=from.z+(to.z-from.z)*i/count
        for(const r of viaNorth?[.235,.4]:[.235]){
          let y=hall.height(px,pz,start.ground,r)
          if(viaNorth&&y===undefined)y=waterGalleryHeight(px,pz,start.ground,r)
          assert.equal(y,start.ground,'blocked at '+[level,px-1207,pz-1070,r])
        }
      }
    }
    from=to
  }
  return hall.location(from)
}

test('行政楼东门和三楼东廊可走入客梯厅，桥头与一楼临水双入口接入中庭',()=>{
  assert.match(walk(2,[35.8,0],[19.35,0]),/电梯厅/)
  assert.match(walk(3,[34.5,0],[19.35,0]),/电梯厅/)
  for(const level of [2,3,4]){
    walk(level,[21.8,-15.79],[21.8,-12.86],[17.4,-12.86],[17.4,0])
  }
  walk(1,[-27,10.05],[-22.1,10.05],[-22.1,8.57],[-22.1,3.9],[-24.78,3.9])
  walk(1,[4.36,11],[4.36,8.57],[17.4,8.57],[17.4,0])
})

test('北门正对第七跨，桥头转角避开两侧窗框、隔墙和室内家具',()=>{
  for(const level of [2,3,4]){
    const officePath=[[21.8,-18],[21.8,northHall.axis],[25.5,northHall.axis],[25.5,-5.4]]
    assert.ok(walkPath(level,officePath,true).includes(officeTitles[level-1]))
    walkPath(level,officePath.toReversed(),true)
    for(const side of [-1,1]){
      const x=21.8+side*2,entry=21.8+side*.6
      // Enter from either edge, turn west in the hall and follow the
      // office partition south to the lift.
      const path=[[x,-18],[x,-16.52],[entry,-16.52],[entry,-12.86],[17.4,-12.86],[17.4,0]]
      assert.match(walkPath(level,path,true),/电梯厅/)
      walkPath(level,path.toReversed(),true)
      const post=pose(level,21.8+side*2.1,-14.55)
      assert.equal(hall.height(post.x,post.z,post.ground),null,'北门门框 '+[level,side])
    }
  }
})

test('一楼休息室从西梯南侧进入，二至四楼端室开向北廊，桥旁窗边不再多出一段隔墙',()=>{
  const lounge=[[-22.1,0],[-22.1,-3.21],[-25.85,-3.21]]
  assert.match(walkPath(1,lounge,true),/1A 访客休息室/)
  walkPath(1,lounge.toReversed(),true)
  for(const [level,room] of [[2,/2B 迎新咨询台/],[3,/312 教务处综合科/],[4,/4C 财务咨询台/]]){
    const path=[[-36.1,northHall.axis],[-30.52,northHall.axis],[-30.52,-15.54]]
    assert.match(walkPath(level,path,true),room)
    walkPath(level,path.toReversed(),true)
    walkPath(level,[[18.5,northHall.axis],[18.5,-14.05]],true)
  }
})

test('三楼第六跨从临湖走廊通到内折阳台，退口和两侧返栏不能穿越',()=>{
  const route=[[17.4,8.57],[13.08,8.57],[13.08,14.94]]
  assert.match(walkPath(3,route,true),/3F 临湖阳台/)
  for(const x of [9.52,16.64]){
    walkPath(3,[[13.08,14.4],[x,14.4],[x,16.32]],true)
  }
  for(const [x,z] of [[13.08,15.35],[13.08,17.4],[13.08,20.6],[10,16.8],[16.16,16.8],[9.3,17.4],[16.86,17.4]]){
    const p=pose(3,x,z)
    assert.equal(hall.height(p.x,p.z,p.ground),null,'越过栏杆或柱子 '+[x,z])
  }
  assert.equal(hall.inside(pose(3,13.08,17.4)),false)
  const second=pose(2,13.08,9.8)
  assert.equal(hall.height(second.x,second.z,second.ground),null,'二楼原有栏杆')
})

test('二至四楼从桥口沿北廊直达花桥外廊，三楼南侧凹口仍通往内廊',()=>{
  const routes={
    2:[[-36.85,-7.4],[-33.98,-7.4],[-33.98,-4.3],[-32.55,-4.3],[-32.55,4.74],[-36.85,4.74],[-36.85,17.85]],
    3:[[-36.85,8.57],[-36.85,19.43]],
    4:[[-36.85,12.6],[-36.21,12.6],[-36.21,19.43]]
  }
  for(const level of [2,3,4]){
    const route=[[21.8,-18],[21.8,-12.86],[-36.85,-12.86],...routes[level]]
    assert.match(walkPath(level,route,true),/花桥外廊/)
    walkPath(level,route.toReversed(),true)
  }
  assert.match(walkPath(3,[[-36.85,8.57],[-22.1,8.57]],true),/中庭回廊/)
  assert.match(walkPath(3,[[-22.1,8.57],[-36.85,8.57]],true),/花桥外廊/)
})

test('二至四楼第十跨北窗封住原捷径，三楼西梯通道止于北廊',()=>{
  for(const level of [2,3,4]){
    if(level!==3){
      const outside=[[21.8,-18.84],[-29.5,-18.84]]
      walkPath(level,outside,true)
      walkPath(level,outside.toReversed(),true)
    }
    const pane=pose(level,-29.5,-17.72)
    hall.prepare(pane)
    scene.updateMatrixWorld(true)
    const {x,z,ground}=pane
    const wall=pose(level,-27,-13.9)
    for(const r of [.235,.4]){
      const h=hall.height(x,z,ground,r)
      assert.equal(h===undefined?waterGalleryHeight(x,z,ground,r):h,null,'北窗可穿过 '+[level,r])
      assert.equal(hall.height(wall.x,wall.z,wall.ground,r),null,'北廊可穿墙 '+[level,r])
    }
    const ray=new Raycaster(new Vector3(x,pane.y,z-1),new Vector3(0,0,1),0,2)
    assert.ok(ray.intersectObject(scene).length,'北窗未封闭 '+level)
  }
  const route=[[-31.35,-9.22],[-27,-9.22],[-27,-12.86],[-36.1,-12.86]]
  walkPath(3,route,true)
  walkPath(3,route.toReversed(),true)
  const start=pose(3,-27,-12.86)
  const ray=new Raycaster(new Vector3(start.x,start.y,start.z),new Vector3(0,0,-1),0,1.54)
  assert.ok(ray.intersectObject(scene).length,'原通道向北穿进 312')
})

test('花桥端二至八楼从第一跨右侧沿同一根轴线直达广场端，门口和走廊均不拐弯',()=>{
  const axis=(flowerRoom.north-flowerPierOffsets[1])/2
  assert.equal(northHall.axis,axis)
  assert.equal(northHall.south,-flowerPierOffsets[1])
  for(let level=2;level<=8;level++){
    const end=level<4?31.9:34.2
    const route=[[-36.1,axis],[end,axis]]
    walkPath(level,route,true)
    assert.match(walkPath(level,route.toReversed(),true),/花桥端过道/)
    for(const z of [axis-.47,axis+.47])walkPath(level,[[-34.52,z],[end,z]],true)
    const blocked=[[-35.52,-11.81],[-29,-7.35],[-33.5,-8.5],[-33.5,-10],[-31,northHall.south],[-24,northHall.south]]
    walk(level,[-22.1,axis],[-22.1,-7.32],[-24.6,-7.32])
    if(level<=4)blocked.push([-25.91,-14.45],[-34,-13.9])
    for(const [x,z] of blocked){
      const p=pose(level,x,z)
      assert.equal(hall.height(p.x,p.z,p.ground),null,'unprotected at '+[level,x,z])
    }
  }
  const p=administrationStart('admin-west-passage')
  assert.match(hall.location(p),/5F 花桥端过道/)
  assert.match(hall.hint(p),/沿北廊向东直行/)
  assert.doesNotMatch(hall.hint(p),/靠右|转弯/)
})

test('从花桥端越过栏杆能看到过道深处，旁边保留端室窗墙',()=>{
  hall.prepare({aerial:true})
  scene.updateMatrixWorld(true)
  const parts=scene.children.filter(o=>o.visible)
  for(const [i,y] of administrationFloors.entries()){
    if(i===0)continue
    function sight(z,start=-39){
      const ray=new Raycaster(new Vector3(1207+start,y+1.6,1070+z),new Vector3(1,0,0),0,70)
      const hit=ray.intersectObjects(parts)[0]
      return hit&&hit.point.x-1207
    }
    for(const z of [-17.1,-14.32])assert.ok(Math.abs(sight(z)+34.88)<.25,'柱旁漏缝 '+[y,z])
    const depth=sight(-12.86)
    assert.ok(depth===undefined||depth>31.9,'入口被挡 '+[y,depth])
    assert.ok(Math.abs(sight(-10,-35.1)+34.6)<.1,'第二跨缺墙 '+y)
  }
})

test('花桥端的外廊栏杆、折角、窗墙、圆柱和桌椅均有碰撞',()=>{
  const blocked={
    2:[[-34.86,8.57],[-34.49,0],[-36,-6.17],[-36,4.05],[-31.1,0],[-35.49,13.59],[-35.49,16.61]],
    3:[[-34.34,6.23],[-34.69,9.7],[-33.24,6.35],[-34.94,2]],
    4:[[-34.86,8.57],[-32.765,-13.9],[-36.82,13.08],[-36.8,14]]
  }
  for(const level of [2,3,4]){
    for(const [x,z] of [...blocked[level],[-37.7,8.57],[-35.52,-11.81],[-35.52,5.91],[-34.88,17.72]]){
      const p=pose(level,x,z)
      assert.equal(hall.height(p.x,p.z,p.ground),null,'unprotected at '+[level,x,z])
    }
  }
})

test('各层电梯厅经北廊可达办公室、卫生间和楼梯，一至五楼可绕中庭通行',()=>{
  assert.equal(administrationFloors.length,8)
  for(let level=1;level<=8;level++){
    const room=walk(level,[19.35,0],[25.5,0],[25.5,-5.4])
    assert.ok(room.includes(officeTitles[level-1]),room)
    walk(level,[19.35,0],[17.4,0],[17.4,-8.57],[-22.1,-8.57])
    if(level<=5)walk(level,[-22.1,-8.57],[-22.1,8.57],[17.4,8.57],[17.4,0])
    assert.match(walk(level,[-22.1,-8.57],[-22.1,-7.32],[-24.6,-7.32]),/消防楼梯/)
    if(level>5){
      const old=pose(level,-27.12,3.9)
      assert.equal(hall.height(old.x,old.z,old.ground),null)
      assert.equal(hall.inside(old),false)
    }
    const dx=level===5||level===6?-17.44:0
    assert.match(walk(level,[-4.36+dx,-8.57],[-4.36+dx,washroomZ(level,-13.91)]),/男卫生间/)
    assert.match(walk(level,[4.36+dx,-8.57],[4.36+dx,washroomZ(level,-13.91)]),/女卫生间/)
    if(level<=5)walk(level,[-22.1,3.9],[-27.12,3.9])
    if([1,2,5].includes(level))walk(level,[-22.1,0],[-27.12,0])
    const voids=[[0,0],[14,0],[dx,washroomZ(level,-11)]]
    if(level>5)voids.push([-27,0])
    for(const [x,z] of voids){
      const p=pose(level,x,z)
      assert.equal(hall.height(p.x,p.z,p.ground),null,'unprotected void or wall at '+[level,x,z])
    }
  }
})

test('六至八楼从西梯沿窗外连廊直达电梯厅，两端无横栏，不能穿窗或越栏',()=>{
  for(const level of [6,7,8]){
    const path=[[-24.6,-7.32],[-22.1,-7.32],[-22.1,-5.9],[-4,-5.9],[17.4,-5.9],[17.4,0]]
    assert.match(walkPath(level,path,true),/电梯厅/)
    assert.match(walkPath(level,path.toReversed(),true),/消防楼梯/)
    for(const x of [-20,-4,10]){
      for(const z of [-7.2,-4.95,-4]){
        const p=pose(level,x,z)
        assert.equal(hall.height(p.x,p.z,p.ground),null,'窗墙或临空边 '+[level,x,z])
      }
    }
  }
})

test('五六楼北廊贴天井直通，保留北侧露台和连廊外的挑空',()=>{
  // Check what a drone sees before the per-floor furniture is made visible.
  hall.prepare({aerial:true})
  scene.updateMatrixWorld(true)
  const permanent=scene.children.filter(c=>c.visible)
  for(const level of [5,6]){
    const y=administrationFloors[level-1]
    for(const x of [-2.075,5.055]){
      const fromCourt=new Raycaster(new Vector3(1207+x,y+1.56,1070),new Vector3(0,0,-1),0,9)
      const pane=fromCourt.intersectObjects(permanent)[0]
      assert.ok(Math.abs(pane?.point.z-1062.8)<.3,'天井窗墙 '+[x,level])
      walk(level,[x,level===5?-18.94:-9.2],[x,-8.48],[x,-7.85])
      for(const z of [-7.2,-6.6,-5.27,-3.2]){
        const p=pose(level,x,z)
        const onWalk=level===6&&(z===-6.6||z===-5.27)
        assert.equal(hall.height(p.x,p.z,y),onWalk?y:null,'窗墙和天井边界 '+[level,x,z])
      }
      const edge=pose(level,x,-15.83)
      assert.equal(hall.height(edge.x,edge.z,y),level===5?y:null)
    }
  }
  // Above the opening, only the narrow walk along the glass spans the well.
  for(const x of [-5.6,-3,-2.075,1.5,5.055,8.55])for(const z of [-6.6,-5.27,-4,-3.2]){
    const ray=new Raycaster(new Vector3(1207+x,16.5,1070+z),new Vector3(0,1,0),0,11)
    const hit=ray.intersectObject(scene)[0]
    if(z< -4.65)assert.ok(Math.abs(hit?.point.y-(administrationFloors[5]-.75))<.01,'六楼连廊板底 '+[x,z])
    else assert.equal(hit,undefined,'天井残留 '+[x,z])
  }
  for(const [x,z] of [[0,-17.72],[5,-20.52],[-8.72,-15.5],[8.72,-15.5]]){
    const p=pose(5,x,z)
    assert.equal(hall.height(p.x,p.z,p.ground),null,'露台柱、栏杆或侧墙 '+[x,z])
  }
  assert.match(hall.location(pose(5,-2,-18)),/北侧挑空露台/)
  const start=administrationStart('admin-loggia')
  assert.equal(hall.height(start.x,start.z,start.ground),17.53)
  assert.match(hall.location(start),/北侧挑空露台/)
})

test('五六楼卫生间移至挑空西侧，隔墙和洗手台跟随房间移动',()=>{
  for(const level of [5,6]){
    for(const x of [-24.7,-10.18]){
      const p=pose(level,x,washroomZ(level,-10.85))
      assert.equal(hall.height(p.x,p.z,p.ground),p.ground)
      assert.ok(hall.action(p,(label,run)=>{assert.equal(label,'洗手');run()},()=>{}))
    }
    const wall=pose(level,-17.44,washroomZ(level,-9.74))
    assert.equal(hall.height(wall.x,wall.z,wall.ground),null)
  }
})

test('图07 · 合并外立面和室内后，花桥端原梯位从五楼栏杆以上挑空到屋架',()=>{
  hall.prepare({aerial:true})
  scene.updateMatrixWorld(true)
  const parts=scene.children.filter(o=>o.visible)
  for(const z of [-1.6,0,1.8,3.9]){
    for(const x of [-29,-27.1,-24.8]){
      const ray=new Raycaster(new Vector3(1207+x,18.95,1070+z),new Vector3(0,1,0),0,15)
      const hit=ray.intersectObjects(parts)[0]
      assert.ok(!hit,'obstruction above '+[x,z]+' '+hit?.object.name+' at '+hit?.point.y)
    }
    for(const y of administrationFloors.slice(4)){
      const ray=new Raycaster(new Vector3(1174,y+1.7,1070+z),new Vector3(1,0,0),0,9.5)
      assert.equal(ray.intersectObjects(parts).length,0,'blocked view at '+[y,z])
    }
  }
})

test('一至八楼从同一座西梯往返，所有梯段和平台均无楼板遮挡',()=>{
  assert.match(hall.hint(administrationStart('admin-transfer')),/向西进入消防楼梯/)
  assert.match(hall.hint(administrationStart('admin-upper-stairs')),/右侧上楼/)
  assert.equal(hall.inside({...pose(1,-26,0),ground:0}),false)
  assert.equal(hall.inside({...pose(8,-26,-7.32),ground:35}),false)
  const route=[[-22.1,-7.32],[-24.6,-7.32],[-24.6,-7.94],[-28.28,-7.94],[-31.6,-7.94],
    [-31.6,-6.70],[-27.92,-6.70],[-24.6,-6.70],[-24.6,-7.32],[-22.1,-7.32]]
  const p=pose(1,...route[0])
  function follow(path,level){
    for(const [x,z] of path){
      const fromX=p.x,fromZ=p.z,dx=1207+x-fromX,dz=1070+z-fromZ
      const count=Math.ceil(Math.hypot(dx,dz)/.1)
      for(let i=1;i<=count;i++){
        p.x=fromX+dx*i/count
        p.z=fromZ+dz*i/count
        const y=hall.height(p.x,p.z,p.ground)
        assert.ok(Number.isFinite(y)&&Math.abs(y-p.ground)<.085,'blocked at '+[p.x-1207,p.z-1070,p.ground,y])
        p.ground=y
        p.y=y+eye
      }
      if(x===-22.1)assert.match(hall.location(p),/中庭回廊/)
      else assert.match(hall.location(p),/消防楼梯/)
      if(x<=-24.6){
        hall.prepare(p)
        scene.updateMatrixWorld(true)
        const ray=new Raycaster(new Vector3(p.x,p.ground+2.1,p.z),new Vector3(0,-1,0),0,2.2)
        const hit=ray.intersectObjects(scene.children.filter(o=>o.visible))[0]
        assert.ok(Math.abs(hit?.point.y-p.ground)<.085,'missing step or obstruction at '+[x,z,p.ground,hit?.point.y])
      }
    }
    assert.equal(p.ground,administrationFloors[level-1])
    assert.equal(hall.level(p),level)
  }
  for(let level=2;level<=8;level++)follow(route,level)
  for(let level=7;level>=1;level--)follow(route.toReversed(),level)
})

test('东门出发依次到四楼报销和六楼校长办公室，客梯平层后可以步行办事',()=>{
  const p=pose(2,19.35,0)
  for(const [from,to] of [[2,4],[4,6],[6,2]]){
    hall.prepare(p)
    const choose=(current,ride)=>{
      assert.equal(current,from-1)
      ride(to-1)
    }
    assert.ok(hall.action(p,(_,run)=>run(),assert.fail,choose))
    assert.ok(hall.lift.moving)
    let between=false
    for(let n=0;n<100&&hall.lift.moving;n++){
      hall.update(p,.1,()=>{})
      p.y=p.ground+eye
      if(Math.abs(p.ground-administrationFloors[from-1])>.12&&
        Math.abs(p.ground-administrationFloors[to-1])>.12){
        between=true
        assert.ok(p.x>1219&&p.x<1223.1&&Math.abs(p.z-1070)<2,'player outside moving cabin')
      }
    }
    assert.ok(between&&!hall.lift.moving)
    assert.ok(Math.abs(p.ground-administrationFloors[to-1])<.001)
    assert.match(hall.location(p),/电梯厅/)
    assert.ok(hall.height(p.x,p.z,p.ground)>0)
    const landing=[p.x-1207,p.z-1070]
    if(to===4){
      assert.match(walk(4,landing,[25.5,0],[25.5,-5.4],[24.05,-6.4],[25.5,-6.4],[25.5,-10.5]),/报销/)
    }else if(to===6){
      assert.match(walk(6,landing,[25.5,0],[25.5,-5.4],[27.3,-5.94],[25.5,-6.4],[25.5,-10.5]),/校长办公室/)
    }else walk(2,landing,[35.8,0])
  }
})

test('天井花桥侧和临湖侧只保留五楼露台，上方没有地面、吊顶或悬空灯具',()=>{
  const points=[[-22.1,-1],[-21.9,0],[-21.9,3.3],[-21.9,6.6],[-22,8.57],[-4,8.57],[11.5,8.57]]
  for(let level=5;level<=8;level++){
    hall.prepare(pose(level,17.4,0))
    scene.updateMatrixWorld(true)
    const parts=scene.children.filter(o=>o.visible)
    if(level===8){
      const landing=pose(level,-22.1,-5)
      const ray=new Raycaster(new Vector3(landing.x,40,landing.z),new Vector3(0,-1,0),0,10)
      assert.ok(Math.abs(ray.intersectObjects(parts)[0]?.point.y-landing.ground)<.04)
    }
    for(const [x,z] of points){
      const p=pose(level,x,z)
      assert.equal(hall.height(p.x,p.z,p.ground),level===5?p.ground:null,'通行 '+[level,x,z])
      assert.equal(hall.inside(p),level===5,'楼内判定 '+[level,x,z])
      const ray=new Raycaster(new Vector3(p.x,33.95,p.z),new Vector3(0,-1,0),0,17)
      const top=ray.intersectObjects(parts)[0]
      assert.ok(Math.abs(top?.point.y-administrationFloors[4])<.04,'露台上方遮挡 '+[level,x,z,top?.point.y])
    }
    if(level>=6){
      for(const [x,z] of [[-22.1,-5.06],[12.1,8.57]]){
        const p=pose(level,x,z)
        assert.equal(hall.height(p.x,p.z,p.ground),null,'护栏 '+[level,x,z])
      }
    }
  }
})

test('五至八楼电梯南侧格窗阻止直穿，东端门洞连通临湖阳台和五楼花园',()=>{
  for(let level=5;level<=8;level++){
    const path=[[14,4.5],[17.4,4.5],[17.4,8.57],[12.7,8.57]]
    if(level===5)path.push([-4,8.57],[-4,14.45])
    const location=walk(level,...path)
    if(level===5)assert.match(location,/露台花园/)

    const from=pose(level,14,4.5),wall=pose(level,14,5.65)
    const ray=new Raycaster(new Vector3(from.x,from.y,from.z),new Vector3(0,0,1),0,3)
    const hit=ray.intersectObject(scene)[0]
    assert.ok(Math.abs(hit?.point.z-wall.z)<.3,level+'F missing window behind the lift')
    assert.equal(hall.height(wall.x,wall.z,wall.ground),null,level+'F walk through window')
    // The glazed face points out towards the gallery. Probe it separately
    // so that a blank backing wall alone cannot satisfy the check.
    const gallery=pose(level,14,8.57)
    const inward=new Raycaster(new Vector3(gallery.x,gallery.y,gallery.z),new Vector3(0,0,-1),0,3.2)
    assert.ok(inward.intersectObject(scene).some(h=>h.object.name.includes('窗格')&&Math.abs(h.point.z-wall.z)<.3),
      level+'F missing glazing on south gallery')
  }
})

test('五楼临湖房间上方可从六楼电梯厅平走到露台，柱子、花箱和外沿不可穿越',()=>{
  const path=[[17.4,4.5],[17.4,8.57],[17.4,14],[3,14],[42.3,14],[42.3,11.5],[37.1,11.5]]
  assert.match(walkPath(6,path,true),/6F 临湖露台/)
  walkPath(6,path.reverse(),true)
  for(const [x,z] of [[11.9,11.5],[43.4,11.5],[7,12.7],[35.52,10.9],[17.44,17.72],
    [21.93,9.7],[13.81,16.2],[17,19.2],[25,20.8]]){
    const p=pose(6,x,z)
    assert.equal(hall.height(p.x,p.z,p.ground),null,'边界 '+[x,z])
  }
  for(const [x,z] of [[10,11.5],[44.6,11.5],[-2,14],[15,20]]){
    assert.equal(hall.inside(pose(6,x,z)),false)
  }
})

test('五楼花桥端柱间直通花园，外沿和广场端栏杆保留',()=>{
  for(const x of [-36.6,-30,-24]){
    walkPath(5,[[x,8.4],[x,10.6]],true)
    const p=pose(5,x,8.4)
    const ray=new Raycaster(new Vector3(p.x,p.ground+1.15,p.z),new Vector3(0,0,1),0,2.2)
    assert.equal(ray.intersectObject(scene).length,0,'柱间残留横杆 '+x)
  }
  for(const [x,z,dx,dz] of [[-37,9.55,-1,0],[24,9,0,1]]){
    const p=pose(5,x,z)
    const ray=new Raycaster(new Vector3(p.x,p.ground+1.15,p.z),new Vector3(dx,0,dz),0,1)
    assert.ok(ray.intersectObject(scene).length,'缺少栏杆 '+[x,z])
    assert.equal(hall.height(p.x+dx*.65,p.z+dz*.65,p.ground),null)
  }
})

test('五楼南廊可走上临湖花园，圆柱、树池和退台边缘均有碰撞',()=>{
  assert.match(walk(5,[19.35,0],[17.4,0],[17.4,8.57],[-4,8.57],[-4,14.45]),/露台花园/)
  walk(5,[-14,19],[-14,14.45],[-4,14.45],[-4,11.91],[23,11.91])
  walk(5,[23,11.91],[41.3,11.91])
  for(const [x,z] of [[23,18.63],[17.44,17.72],[13,19.21],[-10,21.51],[-35.52,11.81],[42.91,12],
    [4,17.39],[0,16.2],[-15.3,12],[35.52,10.9]]){
    const p=pose(5,x,z)
    assert.equal(hall.height(p.x,p.z,p.ground),null,'missing barrier at '+[x,z])
  }
})

test('四五楼能走到临湖末间门外再折返，端墙和侧窗的内表面阻挡通行',()=>{
  const fourth=[[34.1,8.57],[42.28,8.57]]
  walkPath(4,fourth,true)
  walkPath(4,fourth.reverse(),true)
  const window=pose(4,42.62,8.57)
  assert.equal(hall.height(window.x,window.z,window.ground),null)
  const path=[[34.1,11.91],[42.28,11.91],[42.28,10.5]]
  walkPath(5,path,true)
  walkPath(5,path.reverse(),true)
  for(const z of [10.5,11.2,11.91]){
    const p=pose(5,42.62,z)
    assert.equal(hall.height(p.x,p.z,p.ground),null,'端墙碰撞 '+z)
  }
})

test('电梯八层双向平层，行进时禁止重复选层，换出发点可中断行程',()=>{
  const p=pose(2,20.7,-.4)
  for(const dest of [1,8,7,6,5,4,3,2]){
    const from=administrationFloors.indexOf(p.ground)
    assert.equal(hall.lift.ride(p,from,from),false)
    assert.equal(hall.lift.ride(p,from,dest-1),true)
    assert.equal(hall.lift.ride(p,from,dest-1),false)
    for(let frame=0;hall.lift.moving&&frame<170;frame++)hall.update(p,.064,()=>{})
    assert.equal(hall.lift.moving,false)
    assert.equal(p.ground,administrationFloors[dest-1])
    assert.equal(hall.height(p.x,p.z,p.ground),p.ground)
    assert.match(hall.location(p),/电梯厅/)
  }
  hall.lift.ride(p,1,5)
  hall.reset()
  assert.equal(hall.lift.moving,false)
})
