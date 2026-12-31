import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {outdoor} from '../src/campus.js'
import {lakesidePath,inside,ponds} from '../src/campusPlan.js'
import {buildPavilion,pavilionSurface} from '../src/zhixingPavilion.js'
import {pavilion,toCampus,shoreline,edgePoint,entrance,backPath,ridgePath,sideSteps} from '../src/zhixingPlan.js'
import {districtOrbit,above} from '../src/campusUI.js'

const scene=new Group()
const blocked=buildPavilion(scene)

test('知行亭 · 台基、屋面与步道几何完整',()=>{
  scene.traverse(obj=>{
    if(!obj.isMesh)return
    obj.geometry.computeBoundingSphere()
    assert.ok(Number.isFinite(obj.geometry.boundingSphere.radius),obj.name)
  })
})
test('知行亭 · 栈桥至林间小径连续通行',()=>{
  let previous=0
  for(let i=110;i>=-60;i--){
    const x=1095+i/10,z=1075.13+3.87*i/110
    assert.ok(outdoor(x,z,.235))
    const height=pavilionSurface(x,z,.235)
    assert.ok(Math.abs(height-previous)<.16)
    if(!i)assert.equal(height,pavilion.rise+.51)
    previous=height
  }
})
test('知行亭 · 两侧石栏阻挡行人',()=>{
  for(const side of [-1,1])assert.equal(outdoor(1095+.86*side,1075.13-2.45*side,.235),false)
})

test('知行亭 · 环湖路、桥头台阶和花径双向通行，树干与石凳避开行走线',()=>{
  function walk(points){
    let last
    for(let i=1;i<points.length;i++){
      const [a,b]=points[i-1],[u,v]=points[i]
      const n=Math.ceil(Math.hypot(u-a,v-b)/.10)
      for(let j=0;j<=n;j++){
        const x=a+(u-a)*j/n,z=b+(v-b)*j/n
        const y=pavilionSurface(x,z,.235)
        assert.ok(outdoor(x,z)&&!blocked(x,z,.235)&&y!==null,'blocked at '+[x,z])
        if(last!==undefined)assert.ok(Math.abs(last-y)<.16,'drop at '+[x,z,last,y])
        last=y
      }
    }
  }
  walk(lakesidePath.slice(-17))
  walk(shoreline.map(p=>toCampus(edgePoint(p,1.8))))
  for(const path of [entrance,backPath,ridgePath,sideSteps])
    walk(path.getSpacedPoints(80).map(p=>toCampus([p.x,p.z])))
  assert.ok(blocked(...toCampus(edgePoint(shoreline[50],.54)),.235))
  assert.ok(blocked(...toCampus([8.09,9.28]),.235))
})
test('知行亭 · 步道在岸内，浮叶在水面，鸟瞰与步行共用地标',()=>{
  for(const p of shoreline.slice(2,-2)){
    assert.equal(inside(...toCampus(edgePoint(p,1.5)),ponds[0]),false)
    assert.equal(inside(...toCampus(edgePoint(p,-.7)),ponds[0]),true)
  }
  const camera=above(districtOrbit('zhixing'),1.88)
  assert.equal(camera.yaw,pavilion.yaw)
  assert.ok(Math.abs(camera.x-pavilion.x-(camera.y-2.64)*Math.sin(camera.yaw)/Math.tan(-camera.pitch))<.001)
})
