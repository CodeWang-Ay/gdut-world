import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {bikeSurface} from '../src/bikeSurface.js'
import {lanes,segments,onCampusRoad} from '../src/campusPlan.js'
import {outdoor} from '../src/campus.js'
import {academicGate} from '../src/campusGates.js'
import {gatePaths,onGateTurn} from '../src/gateJunctions.js'
import {nantingGate} from '../src/westRoads.js'
import {forkSign} from '../src/sportsPlan.js'
import {streetAtlasPoints,streetJunctions,streetEnds,onStreetTurn,offset} from '../src/streetJunctions.js'
import {buildStreetCorners,paintHeight} from '../src/streetCorners.js'
import {crossingHeight} from '../src/eastGrade.js'
import {westGates} from '../src/westDormPlan.js'
import {hallKit} from '../src/campusHallKit.js'

const near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' vs '+b)
test('篮球场与看台等直路的步道入口不截断两侧路缘和车道线',()=>{
  for(const key of ['c','bSouth','stand','mini']){
    const roads=segments.filter(s=>s.a===key||s.b===key)
    assert.equal(roads.length,2)
    for(const s of roads)assert.equal(streetEnds(s)[s.a===key?'start':'end'],0,key)
  }
})

test('错位路口只画一组路缘，短连接段仍保留在路网中',()=>{
  for(const [a,b] of [['drive','lakeEnd'],['northArc','northElbow'],['west','westTurn'],
      ['westWestGate','canalSouth'],['cricketBend','cricketTurn']]){
    const s=segments.find(s=>s.a===a&&s.b===b||s.b===a&&s.a===b)
    const {start,end,custom}=streetEnds(s)
    assert(custom,a)
    near(start+end,s.length)
    assert.notEqual(streetJunctions.has(a),streetJunctions.has(b))
  }
})

test('板球场环路四个弯道始终等宽，地面底图沿两条路缘的中线绘制',()=>{
  for(const key of ['cricketBend','cricketNE','cricketSE','cricketSW']){
    const [inner,outer]=streetJunctions.get(key)
    const road=lanes.find(l=>l.nodes.includes(key))
    const points=streetAtlasPoints(road)
    for(const [i,p] of inner.path.entries()){
      const q=outer.path.at(-i-1)
      near(Math.hypot(p.x-q.x,p.z-q.z),road.width)
      assert(points.some(([x,z])=>Math.hypot(x-(p.x+q.x)/2,z-(p.z+q.z)/2)<1e-6),key)
    }
    assert(!points.includes(road.points[road.nodes.indexOf(key)]))
  }
})

test('车辆沿明德路、花桥、校门、校医院及板球场的弯道行驶时不被建筑和门柱拦住',()=>{
  for(const key of ['northArc','drive','west','canalSouth','cricketBend','cricketNE','cricketSE','cricketSW',
      'clinicCross','n7','bend','dorm','eastFork','west16','gym2','pool']){
    for(const {path} of streetJunctions.get(key))for(const p of path){
      const [x,z]=offset(p,-1.35)
      assert(outdoor(x,z,1.08,'car'),key+' '+[x,z])
    }
  }
})

test('南亭门、教学区东门和体育区弯道按新路缘通行，门柱、围墙和分流岛仍阻挡车辆',()=>{
  const clear=(x,z)=>outdoor(x,z,1.08,'car')
  for(const path of gatePaths)for(const p of path){
    assert(clear(...offset(p,-1.35)),[p.x,p.z].join(','))
    assert(!onGateTurn(...offset(p,.3)))
  }
  assert(clear(806.97,710.98)) // Basketball court approach to the fork.
  assert(!clear(forkSign.x,forkSign.z))
  for(const post of academicGate.posts)assert(!clear(...post))
  for(const side of [-1,1])for(const d of [0,2]){
    assert(!clear(nantingGate.x+side*(nantingGate.half+d),nantingGate.z))
  }
})

test('圆角路缘、白线和铺砖在每个路口准确接上直道，短路段两端互不重叠',()=>{
  for(const key of ['west1','w1','third1','n6','n8','road1','cross','road4'])assert.equal(streetJunctions.get(key).length,4)
  for(const key of ['n10','art','libWest','tree'])assert(!streetJunctions.has(key))
  for(const [key,corners] of streetJunctions){
    for(const {a,b,path,radius} of corners){
      if(radius)assert(radius>Math.max(a.verge,b.verge))
      for(const [arm,p,sign] of [[a,path[0],1],[b,path.at(-1),-1]]){
        const {s,x,z,dx,dz,half,verge}=arm
        const {start,end}=streetEnds(s)
        assert(s.length>=start+end+.3,key)
        const cut=arm.start?start:end
        for(const off of [-.52,0,.22,verge]){
          const [u,v]=offset(p,off)
          near(u,x+cut*dx-sign*(half+off)*dz)
          near(v,z+cut*dz+sign*(half+off)*dx)
        }
      }
      for(let i=1;i<path.length;i++){
        const p=path[i-1],q=path[i]
        const [x,z]=offset(p,p.verge),[u,v]=offset(q,q.verge)
        assert((u-x)*q.nz-(v-z)*q.nx<0,'paving folds at '+key)
      }
    }
  }
})

test('普通路口允许车辆沿弧线转弯，额外通行区止于路缘',()=>{
  let added=0
  for(const corners of streetJunctions.values())for(const {radius,path} of corners){
    if(!radius)continue
    for(const p of path){
      const [x,z]=offset(p,-1.18)
      if(!onCampusRoad(x,z,1.11)){
        assert(onStreetTurn(x,z,1.11))
        added++
      }
      assert(!onStreetTurn(...offset(p,.4)))
    }
  }
  assert(added>0)
})

test('西区弯道的轮胎接触高度与模型吻合，丁字路口对面的地砖连续',()=>{
  const group=new Group(),paving=bikeSurface()
  const materials={pavement:new MeshBasicMaterial(),curb:new MeshBasicMaterial(),
    paintLine:new MeshBasicMaterial(),yellow:new MeshBasicMaterial()}
  buildStreetCorners(group,materials,paving)
  assert.equal(group.children.length,4)
  const down=new Vector3(0,-1,0)
  for(const node of ['west1','qNorth'])for(const {path} of streetJunctions.get(node)){
    for(const i of [1,Math.floor(path.length/2),path.length-2]){
      for(const [d,mat,y] of [[.116,materials.curb,.116],[1,materials.pavement,.089],[-.52,materials.paintLine,.004]]){
        const [x,z]=offset(path[i],d)
        const hit=new Raycaster(new Vector3(x,5,z),down).intersectObjects(group.children)[0]
        assert.equal(hit?.object.material,mat)
        near(hit.point.y,y)
        near(paving.lift(x,z,0,0),d>0?y:0)
      }
    }
  }
})

test('东区坡道上的白线不沉入实际地面三角网格',()=>{
  for(const {path} of streetJunctions.get('n8'))for(const p of path){
    const [x,z]=offset(p,-.52),i=Math.floor(x),j=Math.floor(z)
    const u=x-i,v=z-j,h=crossingHeight
    const surface=(u+v<1?(1-u-v)*h(i,j)+u*h(i+1,j)+v*h(i,j+1):
      (u+v-1)*h(i+1,j+1)+(1-u)*h(i,j+1)+(1-v)*h(i+1,j))
    assert(paintHeight(x,z)+.004>surface)
  }
})

test('西六、西七两侧院门的铺装不伸入弯道或盖住白线',()=>{
  const group=new Group(),k=hallKit(group,'院门',0,0)
  const gates=westGates.filter(g=>g.viewId.startsWith('west6-'))
  assert.equal(gates.length,2)
  for(const gate of gates)gate.build(k,()=>{})
  k.finish()
  group.updateMatrixWorld()
  for(const key of ['w1','west1'])for(const {path} of streetJunctions.get(key)){
    for(const p of path)for(const d of [-.25,-.52,-1]){
      const [x,z]=offset(p,d)
      const probe=new Raycaster(new Vector3(x,.12,z),new Vector3(0,-1,0),0,.12)
      assert(!probe.intersectObject(group).length,'gate paving on road at '+[x,z])
    }
  }
})
