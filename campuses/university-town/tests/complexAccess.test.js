import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Matrix4,Raycaster,Vector3} from 'three'
import {automation} from '../src/campusHallAutomation.js'
import {heights} from '../src/complexLift.js'
import {administrationFloors,buildAdministration} from '../src/administration.js'
import {loggiaDepth,northHall} from '../src/administrationPlan.js'
import {innerLink,lakeLink,lakeLevels} from '../src/thirdGallery.js'
import {buildAdministrationInterior} from '../src/administrationInterior.js'
import {buildSouthCourt} from '../src/southCourt.js'

const scene=new Group(),college=automation(scene)
buildAdministration(scene)
const admin=buildAdministrationInterior(scene)
const court=buildSouthCourt(scene,{height:()=>null,blocked:()=>false})

test('行政楼与综合楼的前后四排外柱都与临湖正面的十三根逐一对齐',()=>{
  // Read the built meshes, including the four shared columns at the drive
  // and stair. Sample the north side on every floor, including the voids.
  scene.updateMatrixWorld(true)
  const matrix=new Matrix4(),front=[],rear=[],south=[]
  const north=Array.from({length:7},()=>[])
  scene.traverse(mesh=>{
    if(!mesh.isInstancedMesh||mesh.geometry.type!=='CylinderGeometry')return
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,matrix)
      matrix.premultiply(mesh.matrixWorld)
      const m=matrix.elements,x=m[12],z=m[14]
      if(x<1165||x>1277||m[0]<.7)continue
      if(z>1087&&z<1089&&Math.abs(m[13]-22)<m[5]/2)front.push(x)
      if(z>979&&z<984)north.forEach((row,f)=>{
        if(Math.abs(m[13]-(f*4.6+2.34))<m[5]/2&&m[5]>1)row.push(x)
      })
      if(Math.abs(m[13]-6)>m[5]/2)continue
      if(z>1012&&z<1015)south.push(x)
      if(z>1050&&z<1053)rear.push(x)
    }
  })
  const expected=[1172.12,1180.84,1189.56,1198.28,1207,1215.72,1224.44,1233.16,1241.88,1250.6,1259.32,1266.24,1274.96]
  function checkRow(name,row,positions=expected){
    row.sort((a,b)=>a-b)
    assert.equal(row.length,positions.length,name)
    for(const [i,x] of row.entries())assert.ok(Math.abs(x-positions[i])<.001,name+' 柱心偏离 '+positions[i])
  }
  for(const [name,row] of Object.entries({front,rear,south}))checkRow(name,row)
  // The two columns over the road bend start on the second-floor deck.
  checkRow('综合楼北面首层',north[0],expected.filter(x=>x!==1250.6&&x!==1259.32))
  for(let f=1;f<north.length;f++)checkRow('综合楼北面 '+(f+1)+'F',north[f])
  assert.ok(Math.abs((front[6]+front[7])/2-lakeLink.x)<.001)
})

function trace(i,path,r=.235){
  const h=heights[i]
  college.reset({ground:h})
  admin.prepare({area:'campus',x:lakeLink.x,y:h+1.6,z:1056,ground:h})
  scene.updateMatrixWorld(true)
  for(let j=1;j<path.length;j++){
    const [a,b]=path[j-1],[x,z]=path[j]
    const d=new Vector3(x-a,0,z-b),len=d.length()
    const ray=new Raycaster(new Vector3(a,h+1.6,b),d.normalize(),0,len)
    const hit=ray.intersectObject(scene)[0]
    assert(!hit,(i+1)+'F '+hit?.object.name+' '+hit?.point.toArray())
    for(let n=0;n<=Math.ceil(len*10);n++){
      const t=Math.min(1,n/(len*10)),u=a+t*(x-a),v=b+t*(z-b)
      let y=admin.height(u,v,h,r)
      if(y===undefined)y=college.height(u,v,h,r)
      if(i===0&&y===undefined)y=college.blocked(u,v,r,i)?null:0
      if(y===undefined)y=court.height(u,v,h,r)
      assert.equal(y,h,(i+1)+'F at '+[u,v])
    }
  }
}
test('综合楼二楼从电梯厅经北廊进入外间，再穿过隔墙侧门往返东北角办公室',()=>{
  const path=[[1220,997],[1225.6,997],[1225.6,989.6],[1237.52,989.6],[1237.52,987],[1246.24,987],[1246.24,985]]
  trace(1,path,.4)
  trace(1,path.reverse(),.4)
})

test('从综合楼电梯北廊逐层走到东北角各房间，门前不被连廊柱和旧栏杆阻断',()=>{
  for(let i=0;i<=6;i++){
    const lane=i===0?988.5:i===5?989.2:989.6
    const doors=i===1?[1225.6,1237.52]:[1228.8,1237.52,1246.24]
    if(i===2)doors.push(1254.96)
    for(const x of doors){
      const turn=i<=1?1225.6:1223.25
      const path=[[1220,997],[turn,997],[turn,lane]]
      if(x!==turn)path.push([x,lane])
      path.push([x,i===0?986.45:987.5])
      trace(i,path,.4)
      trace(i,path.reverse(),.4)
    }
  }
})
test('二至四楼从综合楼电梯经第 7、8 根柱之间的天桥到达行政楼北廊',()=>{
  const x=lakeLink.x,north=1070+northHall.axis
  assert.equal(x,1228.8)
  for(const i of [1,2,3]){
    const path=[[1220,997],[1224.75,997],[1224.75,1005],[x,1005],[x,north],[1224.4,north],[1224.4,1070]]
    trace(i,path)
    trace(i,path.reverse())
    for(const u of [x-.6,x+.6])trace(i,[[u,1005],[u,north]],.4)
    // The upper handrail is below eye level. Check it independently of
    // the player height resolver at both ends of each bridge.
    for(const [z,rail] of [[1014.4,1.191],[lakeLevels[i-1].south+.27,1.153]]){
      const from=new Vector3(lakeLink.x,heights[i]+rail,z-1)
      const hit=new Raycaster(from,new Vector3(0,0,1),0,2).intersectObject(scene)[0]
      assert(!hit,(i+1)+'F 桥口被挡 '+hit?.object.name+' '+hit?.point.toArray())
    }
  }
})
test('从桥口进入综合楼，二三楼东侧各一间，四五楼东侧各三间',()=>{
  for(const i of [1,2,3,4]){
    const doors=i<3?[1237.52]:[i===3?1234.42:1237.52,1246.24,1254.96]
    for(const door of doors){
      const start=i===4?[[1220,997],[1224.75,997],[1224.75,1004.3]]:[[lakeLink.x,1016],[lakeLink.x,1005]]
      const z=start.at(-1)[1],path=[...start,[door,z],[door,1007.25]]
      trace(i,path)
      trace(i,path.reverse())
    }
  }
  assert.equal(college.height(1237.52,1007.95,13.8),null)
  const ping=[[lakeLink.x,1016],[lakeLink.x,1004.3],[1234.42,1004.3],[1234.42,1009.6],[1237.52,1009.6]]
  trace(3,ping)
  trace(3,ping.reverse())
})

test('综合楼东端与广场同场景时六楼平台挑通到屋顶，七楼可绕行',()=>{
  trace(5,[[1223.25,997],[1233.525,997],[1233.525,1008.075],[1254.96,1008.075],[1254.96,1013.4]],.4)
  trace(6,[[1223.25,997],[1260.5,997],[1260.5,1004.45],[1251.8,1004.45],[1251.8,1012.22],[1230,1012.22]],.4)
  const ray=new Raycaster(new Vector3(1254.96,24,1010),new Vector3(0,1,0),0,9)
  const roof=ray.intersectObject(scene)[0]
  assert.ok(roof?.point.y>31.4&&roof.point.y<32.2,'挑空中出现楼板或横梁 '+roof?.point.y)
})

test('南广场柱脚在三楼连廊止于四楼板底，楼上的房间不穿柱',()=>{
  scene.updateMatrixWorld(true)
  for(const x of [1248,1255.8]){
    const ray=new Raycaster(new Vector3(x-1,10.8,1007.85),new Vector3(1,0,0),0,2)
    assert.ok(ray.intersectObject(scene).length,'下层主柱 '+x)
    for(const y of [13.8,18.4,23,27.6]){
      ray.set(new Vector3(x-1,y+2,1007.85),new Vector3(1,0,0))
      assert.equal(ray.intersectObject(scene).length,0,'房间内残留柱体 '+[x,y])
    }
    const roof=new Raycaster(new Vector3(x-1,33,1007.85),new Vector3(1,0,0),0,2)
    assert.ok(roof.intersectObject(scene).length,'屋顶支撑 '+x)
  }
})
test('加载室内隔墙和吊顶后，后立面两处挑空仍能看到内廊',()=>{
  for(const [floor,xs] of [[2,[1192,1196]],[5,[1200,1205,1212,1214]]]){
    for(const level of [floor,floor+1]){
      const h=administrationFloors[level-1]
      admin.prepare({area:'campus',x:xs[0],y:h+1.6,z:1070+northHall.axis,ground:h})
      scene.updateMatrixWorld(true)
      for(const x of xs){
        const eye=new Vector3(x,h+1.6,1047)
        const hit=new Raycaster(eye,new Vector3(0,0,1),0,14).intersectObject(scene)[0]
        assert(!hit,level+'F 挑空被挡 '+hit?.object.name+' '+hit?.point.toArray())
        if(level===floor){
          // The upper storey now continues along the straight hall.
          // Check for daylight outside its guard and a floor inside it.
          const below=new Vector3(x,h+1.6,1070-loggiaDepth-1)
          const slab=new Raycaster(below,new Vector3(0,1,0),0,4).intersectObject(scene)[0]
          assert(!slab,level+'F 多余吊顶 '+slab?.object.name+' '+slab?.point.toArray())
          const overHall=new Vector3(x,h+1.6,1070+northHall.axis)
          assert(new Raycaster(overHall,new Vector3(0,1,0),0,4).intersectObject(scene).length,level+'F 直廊上方缺板')
        }
      }
    }
  }
})
test('east galleries open to the lobby on floors two and three',()=>{
  for(const i of [1,2])trace(i,[[1220,997],[1253,997],[1220,997]])
  const path=[[1220,997],[innerLink.x,997],[innerLink.x,1067],[1241.6,1067]]
  trace(2,path)
  trace(2,path.reverse())
  // Round the north balcony's return before crossing the open bay.
  trace(2,[[1241.6,1053.6],[1241.6,1055],[innerLink.x,1055],[innerLink.x,997]])
  // Round the east pier without crossing the wall or catching the
  // west edge of the plaza slab where the two height checks meet.
  for(const i of [1,2]){
    const turn=i===1?1012.75:1012.56
    const approach=i===1?[[1252,997],[1252,1011.2],[1249,1011.2],[1249,turn]]:[[1261.1,997],[1261.1,1004.4],[1242.55,1004.4]]
    const route=[[1223.25,997],...approach,[1242.55,turn],[lakeLink.x,turn],[lakeLink.x,1025]]
    trace(i,route)
    trace(i,route.reverse())
  }
})
test('upper rooms open off both sides of the well and the lift shaft remains clear',()=>{
  for(const i of [1,2,3,4,6]){
    for(const s of [-1,1]){
      const door=s<0&&i===4?1202.64:1211.36
      trace(i,[[1220,997],[1224,997],[1224,997+s*4],[1220,997+s*4],[1220,997+s*7.31],[door,997+s*7.31],[door,997+s*9.5]])
    }
    assert.equal(college.height(1207,997,heights[i]),null)
  }
  const shaft=new Raycaster(new Vector3(1220,.5,997),new Vector3(0,1,0),0,26)
  assert.deepEqual(shaft.intersectObject(scene).map(h=>[h.object.name,h.point.y]),[])
})
test('enter cabin before selecting a stop, ride all seven levels, exit and reset',()=>{
  college.reset()
  const p={x:1224,z:997,ground:0,yaw:Math.PI/2,pitch:0}
  function finish(){
    for(let n=0;n<100&&college.lift.moving;n++)college.update(p,.075,()=>{})
    assert(!college.lift.moving&&college.lift.inside(p))
  }
  college.action(p,(label,enter)=>{assert.match(label,/进入电梯/);enter()},()=>{})
  finish()
  for(const target of [3,6,4,5,1,2,0]){
    let go
    college.action(p,(_,fn)=>fn(),()=>{},(_,ride)=>{go=ride})
    assert(go(target))
    assert(!go(0))
    finish()
    assert.equal(p.ground,heights[target])
    assert(!college.blocked(1222,997,.24))
  }
  college.reset()
  assert.equal(college.onLevel(),0)
})
