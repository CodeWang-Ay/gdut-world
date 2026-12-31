import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {buildSouthLake} from '../src/southLake.js'
import {streets} from '../src/campusStreets.js'
import {bridgeFountainSite,jets,reach,wakeRadius} from '../src/lakeFountain.js'
import {onPromenade} from '../src/shorePromenade.js'
import {inside,ponds} from '../src/campusPlan.js'
import {onApron,onTerrace} from '../src/lakeCourts.js'
import {above,districtOrbit} from '../src/campusUI.js'

function fixture(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(54.45,1100/889,.06,12000)
  const night={value:0},lake=buildSouthLake(scene,night,new T.Texture(),camera)
  const find=name=>scene.getObjectByName(name)
  const fountain=find('综合楼 · 湖心喷泉'),surface=find('图书馆与行政楼 · 湖水倒影')
  const clock=surface.material.uniforms.clock
  function aim(p){
    camera.position.set(p.x,p.y??1.62,p.z)
    camera.rotation.set(p.pitch??0,p.yaw??0,0,'YXZ')
    lake.prepare(p)
  }
  return {find,night,lake,camera,surface,fountain,aim,clock}
}

const hover={aerial:true,freeFlight:true,x:1164.57,y:33.1,z:1098.18,yaw:.27112,pitch:-.6587}

test('综合楼临水平台下保留倒影，首层电梯厅和低廊不进水',()=>{
  const {surface}=fixture()
  const {area,bank}=surface.material.uniforms
  const {width,data}=bank.value.image
  const coverage=(x,z)=>data[(z-area.value.y)*width+x-area.value.x]
  for(const [x,z] of [[1169,1006],[1175,1010],[1175,1018],[1190,1017],[1220,1019]])assert.equal(coverage(x,z),255)
  for(const [x,z] of [[1224,997],[1169,1003],[1175,1006],[1210,1013]])assert.equal(coverage(x,z),0)
})

test('从街道进入宣传片时，湖面倒影预编译只收到有效材质',async t=>{
  const {document,Path2D}=globalThis
  t.after(()=>{
    if(document)globalThis.document=document
    else delete globalThis.document
    if(Path2D)globalThis.Path2D=Path2D
    else delete globalThis.Path2D
  })
  const ctx=new Proxy({getImageData:()=>({data:[]}),measureText:()=>({width:12}),
    createLinearGradient:()=>ctx,createRadialGradient:()=>ctx},{get:(o,k)=>o[k]??(()=>{})})
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  globalThis.Path2D=class {}
  const scene=new T.Scene(),camera=new T.PerspectiveCamera()
  const roads=streets(scene)
  await t.test('yellow centre lines stay within 5 mm of the tyre contact plane',()=>{
    const lines=roads.children.find(o=>o.isInstancedMesh&&o.material.color?.getHex()===0xf5c967)
    assert(lines?.count)
    const bounds=new T.Box3().setFromObject(lines)
    assert(bounds.max.y>0&&bounds.max.y<.005)
  })
  const lake=buildSouthLake(scene,{value:0},new T.Texture(),camera)
  scene.updateMatrixWorld()
  const materials=new Set(roads.children.map(m=>m.material).filter(Boolean))
  let reflected=false
  lake.warmFlight({
    getRenderTarget:()=>null,setRenderTarget(){},
    compile(group){
      group.traverse(o=>{
        if(!o.material)return
        if(group.isScene&&materials.has(o.material))reflected=true
        assert.ok(o.material.isMaterial,o.name+' '+o.material)
      })
    }
  },camera)
  assert.ok(reflected)
})

test('综合楼 · 喷头落在西侧浮叶间的标记处，落水圈避开浮叶和铺装',()=>{
  const {aim,camera,fountain,find,surface}=fixture()
  // Approximate the overhead frame from the brick path's three corners
  // and the rowboat bows. The marked square spans (928,690)–(1064,828).
  camera.fov=66.8
  camera.aspect=1972/1104
  camera.updateProjectionMatrix()
  aim({...hover,x:1129.28,y:90,z:1039.01,yaw:-.196,pitch:-1.341})
  const {x,z}=fountain.position
  const base=fountain.position.clone().project(camera)
  assert.ok(Math.abs((base.x+1)*986-996)<15)
  assert.ok(Math.abs((1-base.y)*552-759)<15)
  assert.ok(surface.position.equals(fountain.position))
  assert.ok(fountain.userData.skipFlightCollision)
  const water=(u,v)=>inside(u,v,ponds[0])&&!onTerrace(u,v)&&!onApron(u,v)
  for(let i=0;i<jets;i++){
    const a=2*Math.PI*i/jets
    assert.ok(water(x+(reach+1)*Math.cos(a),z+(reach+1)*Math.sin(a)))
  }
  const leaves=find('综合楼 · 湖面浮叶').geometry.attributes.position
  let north=false,south=false
  for(let i=0;i<leaves.count;i++){
    const u=leaves.getX(i),v=leaves.getZ(i)
    assert.ok(water(u,v)&&Math.hypot(u-x,v-z)>reach+1)
    if(u<x&&Math.hypot(u-x,v-z)<20){
      if(v<z-10)north=true
      if(v>z+10)south=true
    }
  }
  assert.ok(north&&south)
})

test('知行亭 · 栈桥西端南侧的喷头、整圈落水和水面波纹对齐',()=>{
  const {find,surface,fountain,clock,night}=fixture()
  const fan=find('知行亭 · 栈桥南侧喷泉')
  const {x,y,z}=fan.position
  assert.deepEqual({x,y,z},bridgeFountainSite)
  assert.ok(x>1106&&x<1120&&z>1103&&z<1116)
  assert.equal(y,surface.position.y)
  assert.ok(fan.userData.skipFlightCollision)
  assert.ok(fan.position.distanceTo(fountain.position)>2*wakeRadius)
  const offset=surface.material.uniforms.bridgeOffset.value
  assert.equal(surface.position.x+offset.x,x)
  assert.equal(surface.position.z+offset.y,z)
  for(let i=0;i<jets*2;i++){
    const theta=Math.PI*i/jets
    const u=x+(reach+2)*Math.cos(theta),v=z+(reach+2)*Math.sin(theta)
    assert.ok(v>1081&&inside(u,v,ponds[0])&&!onPromenade(u,v))
  }
  // Only the lake draws the central jet.
  assert.equal(fan.children.length,3)
  assert.equal(fountain.children.length,3)
  for(const part of ['喷头','环形水弧','扇形水雾']){
    const lake=find('湖心喷泉 · '+part),jet=find('栈桥喷泉 · '+part)
    if(part==='扇形水雾'){
      const {position,spray}=lake.geometry.attributes
      assert.equal(jet.geometry.attributes.position,position)
      const end=jet.geometry.drawRange.count
      assert.equal(spray.getX(end-1),2)
      assert.equal(spray.getX(end),5)
      assert.ok(Math.max(...position.array.slice(end*3))>9)
    }else assert.equal(jet.geometry,lake.geometry)
    assert.equal(jet.material,lake.material)
    if(part==='喷头')continue
    for(const [obj,height] of [[jet,448],[lake,900],[jet,900]]){
      obj.onBeforeRender({getCurrentViewport:v=>v.set(0,0,720,height)})
      const u=obj.material.uniforms
      assert.equal(u.viewport.value,height)
      assert.equal(u.clock,clock)
      assert.equal(u.night,night)
    }
  }
})

for(const [zone,name] of [['lakeFacades','综合楼 · 湖心喷泉'],['bridgeFountain','知行亭 · 栈桥南侧喷泉']]){
  test(name+' · 横竖屏观景位均能看全喷泉',()=>{
    const {aim,camera,lake,find}=fixture(),o=districtOrbit(zone)
    const {x,y,z}=find(name).position
    if(zone==='bridgeFountain')assert.ok(onPromenade(o.shore.x,o.shore.z))
    for(const aspect of [16/9,9/16]){
      const view=above(o,aspect)
      if(o.shore)assert.ok(Math.hypot(view.x-o.shore.x,view.z-o.shore.z)<.01)
      camera.aspect=aspect
      camera.fov=view.fov
      camera.updateProjectionMatrix()
      aim(view)
      assert.ok(lake.update(.033))
      for(let i=0;i<=jets;i++){
        const angle=i*2*Math.PI/jets,r=i===jets?0:reach
        const point=new T.Vector3(x+r*Math.cos(angle),r?y:10,z+r*Math.sin(angle)).project(camera)
        assert.ok(Math.abs(point.x)<.95&&Math.abs(point.y)<.95&&Math.abs(point.z)<1)
      }
    }
  })
}

test('悬停、步行与鸟瞰共用连续的水面、喷流与天井时钟，回放可倒退',()=>{
  const {find,night,lake,clock,aim,surface,fountain}=fixture()
  const spray=find('湖心喷泉 · 扇形水雾')
  const stream=find('湖心喷泉 · 环形水弧')
  assert.ok(spray.isPoints&&stream.isMesh)
  assert.equal(new Set(Array.from(stream.geometry.attributes.flow.array).filter((_,i)=>i%3===2)).size,jets)
  const batch=spray.geometry.attributes.position
  for(const obj of [stream,spray,surface,find('综合楼 · 天井水面'),find('行政楼 · 天井水面')]){
    assert.equal(obj.material.uniforms.clock,clock)
    assert.equal(obj.material.uniforms.night,night)
  }
  for(const pose of [hover,{x:1130.8,y:2.41,z:1073.34,yaw:-.813,pitch:.051},above(districtOrbit('waterCourts'),1.7)]){
    aim(pose)
    const start=clock.value
    for(let i=0;i<5;i++)assert.ok(lake.update(.04))
    assert.ok(Math.abs(clock.value-start-.2)<1e-6)
    assert.equal(spray.geometry.attributes.position,batch)
  }
  for(const filmTime of [12.2,1,0]){
    aim({...hover,freeFlight:false,flight:true,filmTime})
    assert.equal(clock.value,filmTime)
    assert.ok(fountain.parent.visible)
  }
})

test('小池与河道独立唤醒水波，全校总览和远离水面的视角不要求重绘',()=>{
  const {lake,clock,aim,find,surface}=fixture()
  for(const [name,x,z] of [['四饭 · 西侧河道',44,278],['西区 · 小池',352,457],['大学城南二路公园 · 湖面',630,92]]){
    aim({x,y:12,z,pitch:-.42})
    const pond=find(name)
    assert.ok(pond.visible&&!surface.parent.visible)
    assert.equal(pond.material.uniforms.clock,clock)
    assert.ok(lake.update(.125))
  }
  for(const pose of [{x:1120,y:2,z:180},{...hover,freeFlight:false},{x:1150,y:30,z:1044,pitch:1.4}]){
    const start=clock.value
    aim(pose)
    assert.equal(lake.update(.08),false)
    assert.equal(clock.value,start)
  }
})
