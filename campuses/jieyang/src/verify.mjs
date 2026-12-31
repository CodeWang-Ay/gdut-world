import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {Box3,Vector3} from 'three'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {at,map} from './plan.mjs'
import {inside} from './mesh.mjs'
import {name} from './profile.mjs'
import {entries,sites} from './sites.mjs'
import {boundary,waters,entry} from './layout.mjs'
import {stops,guideStep,choices,routes,makeNavigation,matchRoute} from './navigation.mjs'
import {campus} from './campus.mjs'
const file=fs.readFileSync(name+'.glb')
const {scene}=await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength),'')
const original=campus()
const extent=new Box3().setFromObject(scene)
assert.equal(scene.children.length,original.children.length)
let faces=0,vertices=0
for(let [i,obj] of scene.children.entries()){
  const {position:p,color:c}=obj.geometry.attributes,index=obj.geometry.index
  assert(p.count>0&&p.count===c.count&&index.count%3===0)
  const native=original.children[i].geometry
  assert.equal(index.count,native.index.count)
  let A=new Vector3(),B=new Vector3()
  for(let j=0;j<p.count;j++){
    A.fromBufferAttribute(p,j).add(obj.position)
    B.fromBufferAttribute(native.attributes.position,j)
    assert(A.distanceTo(B)<.0001)
    assert(c.getX(j)===native.attributes.color.getX(j)&&c.getY(j)===native.attributes.color.getY(j)&&c.getZ(j)===native.attributes.color.getZ(j))
  }
  for(let j=0;j<index.count;j++)assert(index.array[j]<p.count&&index.array[j]===native.index.array[j])
  faces+=index.count/3; vertices+=p.count
}
const trees=original.userData.trees
assert(trees.every(([x,z])=>inside([x,z],boundary)))
console.log({objects:scene.children.length,faces,vertices,trees:trees.length,bounds:extent.getSize(new Vector3()).toArray()})

for(const [title,start] of entries){
  const html=fs.readFileSync(title+'.html','utf8')
  assert(html.includes('<h1>'+name+'</h1>'))
  assert(!html.includes('{{name}}'))
  if(start)assert(html.includes('<body data-walk="'+start+'">'))
}
const nav=makeNavigation(original)
assert.equal(Object.keys(stops).length,sites.length)
// Probe the finished turns, not the control points that easePath cuts off.
// Grass is walkable and the lane margin extends beyond the asphalt.
function roadLink(name,points){
  const path=map(points)
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],dx=path[i][0]-x,dz=path[i][1]-z
    const steps=Math.ceil(Math.hypot(dx,dz)/.5)
    for(let j=0;j<=steps;j++){
      const u=x+dx*j/steps,v=z+dz*j/steps
      const y=nav.driveLevel(u,v,.09,1.11)
      assert(y!==null&&y>=.089&&nav.level(u,v,.09)!==null,
        name+' 路面断开或受阻 '+[u.toFixed(2),v.toFixed(2)])
    }
  }
}
roadLink('大学路西口',[[247,18],[220,17],[211,47]])
roadLink('大学路东口至东区球场',[[1738,127],[1760,129],[1696,368],[1686,439],[1660,436]])
roadLink('科教西路至西区食堂',[[94,395],[98,385],[145,404]])
roadLink('西区宿舍路口',[[252,443],[265,445],[281,436],[319,445]])
roadLink('西区宿舍至学术交流中心',[[293,430],[281,436],[263,588],[252,673],[237,676],[210,667],[188,658],[155,673],[130,676],[59,675],[60,650]])
roadLink('学术交流中心西侧',[[61,585],[76,592],[86,607],[110,622],[188,658]])
roadLink('教学楼间校道',[[1018,358],[1130,364],[1125,427],[1120,454],[1105,460],[1010,455]])
roadLink('公共实验楼环路',[[1130,364],[1132,352],[1139,344],[1212,347],[1226,350],[1229,365],[1229,418],[1228,426],[1220,432],[1125,427]])
roadLink('阶梯讲堂东侧',[[1210,278],[1212,347]])
// Follow the pedestrian paths at walking height, including both boardwalks
// and the rise and fall of the bridge. Matching endpoints alone misses reeds.
for(const [path,halfWidth] of original.userData.lanes){
  if(halfWidth>=2.25)continue
  const p=nav.spawn([...path[0],0,0])
  for(const [x,z] of path){
    nav.move(p,x-p.x,z-p.z)
    assert(Math.hypot(p.x-x,p.z-z)<.02,'步道受阻 '+[p.x.toFixed(2),p.z.toFixed(2)])
  }
}
let errors=0
function issue(...details){console.error(...details);errors++}
for(const [name,pose] of Object.entries(stops)){
  const [x,z,_,__,h]=pose,p=nav.spawn(pose)
  const dist=Math.hypot(p.x-x,p.z-z)
  if(dist>.02||h!=null&&Math.abs(p.y-h)>.25)issue('Spawn',name,p,pose)
}
// Check intermediate landings as well as the final positions so that a
// broken stair cannot silently pass the test on the pavement underneath.
function outdoorStairs(title,u,v,angle,points){
  const [X,Z]=at(u,v),c=Math.cos(angle),s=Math.sin(angle)
  let p
  for(const [x,z,h] of points){
    const a=X+c*x-s*z,b=Z+s*x+c*z
    if(!p)p=nav.spawn([a,b,0,0])
    else nav.move(p,a-p.x,b-p.z)
    assert(Math.hypot(p.x-a,p.z-b)<.05&&Math.abs(p.y-h)<.14,title+' '+[x,z,h])
  }
}
outdoorStairs('体育馆西楼梯',1269,188,.057,[[-44.8,-30,0],[-44.8,-21,3.14],[-44.8,-11.5,6.2],[-40,-11.5,6.2],[-44.8,-11.5,6.2],[-44.8,-30,0]])
outdoorStairs('创新中心连廊',264,232,.338,[[-5,27,0],[-5,14,3.96],[-28,22.9,3.96],[-5,14,3.96],[10,19.3,3.96],[-5,14,3.96],[-5,27,0]])
outdoorStairs('礼堂台阶',1134,177,.057,[[0,35,0],[0,28.6,1.21],[0,35,0]])
for(const side of [-1,1]){
  const x=side*4.65
  outdoorStairs('图书馆北阶',937,796,Math.PI+.055,[
    [0,50,.55],[0,32,4.15],[x,32,4.15],[x,19.4,7.75],[x,32,4.15],[x,46,.55]
  ])
}
const walker=nav.spawn(stops.gate)
assert.equal(choices(walker)[0]?.route,routes[0])
// The university name wall is directly in front of the initial viewpoint.
// Follow the real pedestrian opening on the west, then take the axis path.
const [gx,gz]=routes[0].path[1]
nav.move(walker,gx-walker.x,gz-walker.z)
assert(Math.hypot(walker.x-gx,walker.z-gz)<.05,'正门人行口遇到阻挡')
// Test both pedestrian openings and the two lanes in each vehicle portal.
function atGate(u,v){
  const {x,z,a}=entry
  return [x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a)]
}
for(let side of [-1,1])for(let x of [14.5,34.6,38.5]){
  const [u,v]=atGate(x*side,12),[X,Z]=atGate(x*side,-11)
  const p=nav.spawn([u,v,0,0])
  nav.move(p,X-u,Z-v)
  assert(Math.hypot(p.x-X,p.z-Z)<.05,'北门通道遇到阻挡 '+side*x)
}
assert.equal(nav.level(...atGate(0,-1.6)),null,'题字墙应当阻挡行人')
assert.equal(nav.level(0,120),null,'不能从岸边直接走上湖面')
assert.equal(waters.length,12)
assert.equal(choices(nav.spawn(stops.atrium))[0].route,routes[2])
assert.deepEqual(choices(nav.spawn(stops.skylight)).map(m=>m.route),[routes[3]])
for(let i=0;i<routes[2].path.length-1;i++){
  const [x,z,h]=routes[2].path[i]
  const resume=matchRoute(nav.spawn([x,z,0,0,h]),routes[2])
  assert(resume&&Math.abs(i-resume.i)<=1,'中途重启时不能跳到另一层')
}
for(const dt of [1/60,.13])for(const route of routes){
  let [x,z,h]=route.path[0],p=nav.spawn([x,z,0,0,h])
  const g=matchRoute(p,route)
  if(!g){issue('Cannot start',route.title,p);continue}
  let last=Infinity,stuck=0
  for(let k=0;k<15000;k++){
    const step=guideStep(p,g,dt>.1)
    if(step.dist<.115){
      const h=route.path.at(-1)[2]??.1
      if(Math.abs(p.y-h)>.3)issue('到达楼层错误',route.title,h,p)
      break
    }
    nav.move(p,step.vx*dt,step.vz*dt)
    if(step.dist>=last-1e-5)stuck++
    else stuck=0
    last=step.dist
    if(k===14999||stuck>12){issue(route.title,g.i,route.path[g.i],p,dt);break}
  }
}

assert.equal(errors,0)
console.log(name,sites.length+' 个地点、两段往返导览、'+entries.length+' 个离线页面、GLB 校验通过')
