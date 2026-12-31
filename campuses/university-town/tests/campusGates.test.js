import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Matrix4,PerspectiveCamera,Raycaster,Scene,Vector3} from 'three'
import {campusGates,southGate,southArrival,westEastGate} from '../src/campusGates.js'
import {eastWestGate,northeastGate} from '../src/eastGatePlan.js'
import {northeastLane} from '../src/northeastAccess.js'
import {buildCampusGates} from '../src/eastGates.js'
import {junctions,nearestLane,routeTo} from '../src/campusPlan.js'
import {outdoor} from '../src/campus.js'
import {above,gateLayout,gateOrbit} from '../src/campusUI.js'

test('默认从南门面向校园，直行可穿过校门进入创新大道',()=>{
  const {x,z,yaw}=southArrival
  assert(southGate.local(x,z)[1]<0)
  for(let i=0;i<=30;i+=.25){
    const u=x-i*Math.sin(yaw),v=z-i*Math.cos(yaw)
    assert(outdoor(u,v,.235,null))
    if(i===30)assert(southGate.local(u,v)[1]>0)
  }
})

test('南门外湖侧立牌面向外环路，校徽在上，立体英文在中文左侧',()=>{
  const scene=new Scene()
  buildCampusGates(scene,[southGate])
  scene.updateMatrixWorld(true)
  const sign=scene.getObjectByName('南门 · 校名立牌')
  const [x,z]=southGate.world(12,-13.5)
  assert(sign.getWorldPosition(new Vector3()).distanceTo(new Vector3(x,0,z))<.001)
  const bounds=name=>new Box3().setFromObject(sign.getObjectByName(name))
  const chinese=bounds('广东工业大学'),english=bounds('GUANGDONG UNIVERSITY OF TECHNOLOGY')
  const panel=bounds('南门 · 深灰金属面板'),badge=bounds('南门 · 校徽')
  assert(badge.min.y>chinese.max.y&&badge.max.y<panel.max.y)
  assert(english.max.x<chinese.min.x&&english.min.x>panel.min.x)
  for(const row of [chinese,english]){
    assert(row.min.y>2&&row.max.y-row.min.y>4)
    assert(row.max.z>panel.max.z+.03&&row.max.z<badge.min.z)
  }
  const ray=new Raycaster(new Vector3(x,7.36,z+4),new Vector3(0,0,-1),0,5)
  assert.equal(ray.intersectObject(sign)[0].object.name,'南门 · 校徽')
})

test('南门人行道和外环路斑马线均可步行至立牌，底座不可穿过',()=>{
  const [x,z]=southGate.world(12,-13.5)
  for(let d=.75;d<7;d+=.125){
    assert(outdoor(x,z+d))
    assert(outdoor(x+d,z+1))
  }
  assert(!outdoor(x,z))
  assert(!outdoor(x+.7,z))
  assert(outdoor(x+1,z)&&outdoor(x-1,z)&&outdoor(x,z-1))
  assert(!outdoor(x-2,z+1,1.08,'car'))
})

test('all eight gate openings coincide with their navigation waypoints',()=>{
  const keys=['northGate','eastEntry','eastWestGate','westWestGate','westEastGate','northwestGate','academicGate','southGate']
  assert.deepEqual(campusGates.map(g=>g.key).sort(),keys.sort())
  for(const gate of campusGates){
    assert.deepEqual(gate.center,junctions[gate.key],gate.key)
    assert.deepEqual(gate.world(0,0),gate.center,gate.key)
  }
})

test('the west residences, sports grounds, academic district and south drive connect through their gates in both directions',()=>{
  for(const keys of [
    ['w0','westWestGate','canalSouth'],
    ['third1','westEastGate','w2'],
    ['outerJoin','northwestTurn','northwestGate','west'],
    ['eastCross','eastEdge','academicGate','academicApron'],
    ['southExit','southGate','southApron']
  ]){
    for(const route of [keys,[...keys].reverse()]){
      const start=junctions[route[0]]
      // The initial projection onto the lane can repeat the starting junction.
      const steps=routeTo(...start,route.at(-1)).slice(1)
      if(steps[0]===start)steps.shift()
      assert.deepEqual(steps,route.slice(1).map(k=>junctions[k]),route.join(' → '))
    }
  }
  const approach=['outerJoin','northwestTurn','northwestGate','west'].map(k=>junctions[k])
  assert(approach.some(([x,z],i)=>i&&Math.abs(x-approach[i-1][0])>1&&Math.abs(z-approach[i-1][1])>1),
    'the northwest approach must turn diagonally off the ring road')
})

test('each gate has two clear lanes and solid structures on both sides',()=>{
  const scene=new Scene()
  buildCampusGates(scene)
  scene.updateMatrixWorld(true)
  for(const gate of campusGates){
    // Cast horizontally at eye level so the lintel cannot stand in for a pier.
    function hits(t,from,to){
      const [x,z]=gate.world(t,from),[u,v]=gate.world(t,to)
      const ray=new Raycaster(new Vector3(x,1.65,z),new Vector3(u-x,0,v-z).normalize(),0,Math.abs(to-from))
      return ray.intersectObjects(scene.children,true).length
    }
    for(const side of [-1,1]){
      const lane=side*(gate===northeastGate?northeastLane:1),pier=side*gate.half
      for(const [radius,kind] of [[.25,null],[1.08,'car']]){
        for(let d=-7;d<=11;d+=.25){
          assert(outdoor(...gate.world(lane,d),radius,kind),gate.key+' blocked at '+[lane,d]+' for '+(kind||'pedestrian'))
        }
        assert(!outdoor(...gate.world(pier,0),radius,kind),gate.key+' missing collision at '+pier)
      }
      assert.equal(hits(lane,11,-7),0,gate.key+' obstructed exit')
      assert.equal(hits(lane,-7,11),0,gate.key+' obstructed entrance')
      assert(hits(pier,-2,0),gate.key+' missing pier at '+pier)
    }
  }
})

test('the gate atlas keeps all nine labels on screen, distinct and attached to their entrances',()=>{
  // Match the atlas priority so the northwest gate gets its leader before 南1门.
  const markers=[...campusGates,{label:'南1门（南亭门）',center:junctions.nanting,y:4}]
  for(const [width,height] of [[1600,960],[1280,720],[1024,768],[390,844],[844,390],[360,780],[1440,900]]){
    const size=width+'×'+height
    const view=above(gateOrbit(),width/height)
    const camera=new PerspectiveCamera(view.fov,width/height,80,12000)
    camera.position.set(view.x,view.y,view.z)
    camera.rotation.set(view.pitch,view.yaw,0,'YXZ')
    camera.updateMatrixWorld()
    const points=markers.map(({center:[x,z],y=5.85,label})=>{
      const v=new Vector3(x,y,z).project(camera)
      assert(Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))<1,size+' off-screen entrance '+label)
      return {x:(1+v.x)*width/2,z:(1-v.y)*height/2,label}
    })
    const boxes=gateLayout(points,width,height)
    assert.equal(boxes.length,9,size)
    for(const [i,b] of boxes.entries()){
      const {x,z,label}=points[i],id=size+' '+label
      assert(b,id+' hidden')
      assert(b.left-b.w/2>=0&&b.left+b.w/2<=width&&b.top>=0&&b.top+b.h<=height,id+' clipped')
      assert(Math.abs(b.left+b.offset-x)<.01&&Math.abs((b.below?b.top-b.stem:b.top+b.h+b.stem)-z)<.01,
        id+' detached from its entrance')
    }
    for(const [i,b] of boxes.entries()){
      const {x,z,label}=points[i]
      const stemTop=b.below?z:b.top+b.h
      for(const [j,other] of boxes.entries()){
        if(i===j)continue
        if(j<i)assert(Math.abs(b.left-other.left)>=(b.w+other.w)/2||b.top>=other.top+other.h||other.top>=b.top+b.h,
          size+' '+label+' overlaps '+points[j].label)
        // The two-pixel vertical line must miss both earlier and later labels.
        assert(Math.abs(x-other.left)>=other.w/2+1||stemTop>=other.top+other.h||stemTop+b.stem<=other.top,
          size+' leader from '+label+' crosses '+points[j].label)
      }
    }
  }
})

test('西区东门从校外看右侧为岗亭和双棚，车道上方无门楼',()=>{
  const gate=westEastGate,scene=new Scene()
  buildCampusGates(scene,[gate])
  scene.updateMatrixWorld(true)
  const hits=(t,d)=>{
    const [x,z]=gate.world(t,d)
    return new Raycaster(new Vector3(x,8,z),new Vector3(0,-1,0),0,8).intersectObject(scene,true)
  }
  for(const t of [-4,-2,0,2,4])assert.equal(hits(t,0).length,0)
  assert.equal(hits(7.18,1.72).length,0)
  assert.ok(outdoor(...gate.world(7.18,1.72),.235))
  assert.ok(hits(-7,1.3)[0].point.y>3.5)
  assert.ok(!outdoor(...gate.world(-7,1.3),.235))
  for(const t of [-8,-5.4]){
    assert.match(hits(t,-1.85)[0].object.name,/遮阳棚/)
    assert.ok(!outdoor(...gate.world(t,-3.04),.235))
  }
})

for(const gate of [westEastGate,eastWestGate])test(gate.label+'两侧快递柜朝街，柜前可走，最远的柜体也不可穿过',()=>{
  const scene=new Scene()
  buildCampusGates(scene,[gate])
  scene.updateMatrixWorld(true)
  const fronts=scene.getObjectByName(gate.label+' · 智能快递柜')
  const sides=[0,0],matrix=new Matrix4()
  for(let i=0;i<fronts.count;i++){
    fronts.getMatrixAt(i,matrix)
    matrix.premultiply(fronts.matrixWorld)
    const at=(u,v)=>{
      const {x,z}=new Vector3(u,0,v).applyMatrix4(matrix)
      return [x,z]
    }
    const [t,d]=gate.local(...at(0,0))
    assert.ok(Math.abs(t)>9)
    sides[Number(t>0)]++
    assert.ok(gate.local(...at(0,1))[1]<d-.9)
    for(const u of [-1.6,0,1.6]){
      assert.ok(!outdoor(...at(u,-.34),.235))
      assert.ok(outdoor(...at(u,.65),.235))
      if(gate===eastWestGate){
        const {d,s}=nearestLane(...at(u,0))
        assert.ok(d-s.width/2>1.6,'广工二路柜前人行道过窄')
      }
    }
    const [x,z]=at(0,.55)
    const ray=new Raycaster(new Vector3(x,4,z),new Vector3(0,-1,0),0,4)
    assert.ok(ray.intersectObject(scene,true)[0].point.y>2.3)
  }
  assert.deepEqual(sides,[10,10])
})
