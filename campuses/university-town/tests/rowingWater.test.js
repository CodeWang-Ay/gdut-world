import test from 'node:test'
import assert from 'node:assert/strict'
import {fitsLake} from '../src/rowingWater.js'
import {berths} from '../src/rowingDock.js'
import {fountainSite,reach} from '../src/lakeFountain.js'
import {lakeLink} from '../src/thirdGallery.js'
import {gardenArches} from '../src/libraryGardenPlan.js'

function row(path){
  for(let j=1;j<path.length;j++){
    const [x,z]=path[j-1],[u,v]=path[j],yaw=Math.atan2(x-u,z-v)
    const count=Math.ceil(Math.hypot(u-x,v-z)/.12)
    for(let i=0;i<=count;i++){
      const a=x+(u-x)*i/count,b=z+(v-z)*i/count
      assert.ok(fitsLake(a,b,yaw),'blocked at '+[a,b,yaw])
    }
  }
}

test('湖上栈桥 · 两侧四艘船都能划出泊位，船尾不能撞入登船台阶和栈桥',()=>{
  for(const {x,z,yaw} of berths){
    row([[x,z],[x,z-10*Math.cos(yaw)]])
    assert.equal(fitsLake(x,z+.2*Math.cos(yaw),yaw),false)
  }
  assert.equal(fitsLake(1115,1075,0),false)
  for(let x=1112;x<=1164;x++)assert.equal(fitsLake(x,1079,0),false)
})

test('喷泉 · 船身可以贴着落水圈通过，横转时船头和船尾均受限',()=>{
  const {x,z}=fountainSite
  assert.equal(fitsLake(x,z,0),false)
  // The headland and the dock must leave room for a complete lap.
  row(Array.from({length:65},(_,i)=>{
    const angle=i*Math.PI/32,r=reach+2
    return [x+r*Math.cos(angle),z+r*Math.sin(angle)]
  }))
  const tangent=x-reach-.8
  assert.ok(fitsLake(tangent,z,0))
  for(const angle of [-Math.PI/2,Math.PI/2]){
    assert.equal(fitsLake(tangent,z,angle),false)
    assert.ok(fitsLake(x-reach-2,z,angle))
  }
})

test('可绕过喷泉和综合楼西侧水道到达图书馆东湾，不能越过岸线',()=>{
  assert.equal(fitsLake(berths[0].x,1041,0),false)
  row([[1150,1034],[1169,1034],[1190,1034]])
  const route=[[berths[0].x,berths[0].z],[berths[0].x,1060],[1150,1060],[1150,1021],[1160,1021],[1160,960],
    [1184,900],[1198,832],[1178,792]]
  row(route)
  row(route.reverse())
  assert.equal(fitsLake(1140,1012,0),false)
  assert.equal(fitsLake(1174,776,0),false)
  assert.equal(fitsLake(630,65,0),false)
})

test('图书馆两座石拱桥的拱孔中央可双向划行，船身不能穿过桥脚',()=>{
  for(const {x,z,dx,dz,half} of gardenArches){
    const route=[-6,6].map(s=>[x-dz*s,z+dx*s])
    row(route)
    row(route.reverse())
    for(const t of [-.72*half,.72*half])
      assert.equal(fitsLake(x+dx*t,z+dz*t,Math.atan2(-dz,dx)),false)
  }
})

test('综合楼与行政楼 · 高架连廊下方可以划行，桥墩、廊柱和弧形平台不可穿过',()=>{
  row([[1219,1028.5],[1232,1028.5]])
  row([[lakeLink.x,1045],[lakeLink.x,1024]])
  for(const side of [-1,1])for(const z of [1024,1033,1042])
    assert.equal(fitsLake(lakeLink.x+side*lakeLink.half,z,0),false)
  for(const [x,z] of [[1160,1057],[1185,1022],[1168,1002],[1207,997],[1207,1070]])
    assert.equal(fitsLake(x,z,Math.PI/2),false)
})
