import {campus} from './campus.mjs'
import {routes,makeNavigation,stops,matchRoute,guideStep,choices,gatePortrait} from './navigation.mjs'
import {entry} from './grounds.mjs'
import {world,local,teaching,branch,landing,where} from './indoor-plan.mjs'
import assert from 'node:assert/strict'
const model=campus(), nav=makeNavigation(model)
let errors=0
function issue(...details){console.error(...details);errors++}
for(const [name,pose] of Object.entries(stops)){
  const [x,z,_,__,h]=pose,p=nav.spawn(pose)
  const dist=Math.hypot(p.x-x,p.z-z)
  if(dist>.02||h!=null&&Math.abs(p.y-h)>.25)issue('Spawn',name,p,pose)
}
// Walk straight in from both cameras and verify the two edges of the
// pedestrian opening are blocked by the actual meshes, not invisible walls.
for(const stop of [stops.gate,gatePortrait]){
  const p=nav.spawn(stop)
  const [lane,start]=local(entry,p.x,p.z)
  assert(choices(p).some(c=>c.route===routes[0]))
  nav.move(p,-Math.sin(p.yaw)*(start+10),-Math.cos(p.yaw)*(start+10))
  const [x,z]=local(entry,p.x,p.z)
  assert(Math.hypot(x-lane,z+10)<.02,'Straight entrance blocked')
}
for(const [x,z] of [[-2.6,.085],[2.74,2.83],[3.43,1.28],[-4.25,0],[4.45,0]]){
  assert.equal(nav.level(...world(entry,x,z),.12),null,'Passable barrier at '+[x,z])
}
for(const dt of [1/60,.13])for(const route of routes){
  let [x,z]=route.path[0],p=nav.spawn([x,z,0,0])
  const g=matchRoute(p,route)
  if(!g){issue('Cannot start',route.title,p);continue}
  let last=Infinity,stuck=0
  for(let k=0;k<15000;k++){
    const step=guideStep(p,g,dt>.1)
    if(step.dist<.115)break
    nav.move(p,step.vx*dt,step.vz*dt)
    if(step.dist>=last-1e-5)stuck++
    else stuck=0
    last=step.dist
    if(k===14999||stuck>12){issue(route.title,g.i,route.path[g.i],p,dt);break}
  }
}
for(let key of ['gate','square','teach','library','bridge','north','northgate','canteen','hall','libcourt']){
  const options=choices(nav.spawn(stops[key])).map(m=>m.route.title)
  if(!options.length)issue('Missing route at',key)
  else console.log(key,options.join(' / '))
}
for(const f of [teaching,branch]){
  const v=f===teaching?-7.45:-13.5
  for(let i=0;i<f.floors-1;i++){
    const p=nav.spawn(landing(f,-4.2,v,i))
    const [x,z]=world(f,4.2,v)
    nav.move(p,x-p.x,z-p.z)
    if(Math.hypot(p.x-x,p.z-z)>.05||where(p.x,p.y,p.z)?.n!==i+1)issue('Stair up',f.id,i,p)
    const [u,w]=world(f,-4.2,v)
    nav.move(p,u-p.x,w-p.z)
    if(Math.hypot(p.x-u,p.z-w)>.05||where(p.x,p.y,p.z)?.n!==i)issue('Stair down',f.id,i,p)
  }
}
for(let n=0;n<branch.floors-1;n++){
  const p=nav.spawn(landing(branch,0,-8.99,n))
  for(let i=0;i<=100;i++){
    const a=-Math.PI/2+Math.PI*2*i/100
    const [x,z]=world(branch,1.69*Math.cos(a),-6.24+1.69*Math.sin(a))
    nav.move(p,x-p.x,z-p.z)
  }
  const [x,z]=world(branch,0,-8.99)
  nav.move(p,x-p.x,z-p.z)
  if(Math.hypot(p.x-x,p.z-z)>.05||where(p.x,p.y,p.z)?.n!==n+1)issue('Spiral',n,p)
}
assert.equal(errors,0)
console.log(Object.keys(stops).length+' stops and '+routes.length+' routes passed, including indoor stairs')
