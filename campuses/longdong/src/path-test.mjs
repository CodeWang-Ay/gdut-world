import {campus} from './campus.mjs'
import {stops,portraitStart,makeNavigation,roadPoint,towardPlaza,headingTo,inwardPath} from './navigation.mjs'
import {world,local,where,teaching,branch} from './indoor-plan.mjs'
import {walkTiles} from './tiles.mjs'
import assert from 'node:assert/strict'
const model=campus(),nav=makeNavigation(model),tiles=walkTiles(model)
const indices=g=>g.children.reduce((n,m)=>n+m.geometry.index.count,0)
assert.equal(indices(tiles.root),indices(model))
for(const [name,p] of Object.entries(stops)){
 const s=nav.spawn(p)
 assert.ok(Math.hypot(s.x-p[0],s.z-p[1])<.2,name+' landing point obstructed')
 assert.equal(nav.level(s.x,s.z,s.y),s.y)
}
// Both start views must have a clear walk through the partially open gate
// and past the control island. The closed side must actually stop the walker.
for(const pose of [stops.gate,portraitStart]){
 const p=nav.spawn(pose)
 assert.deepEqual([p.x,p.z],pose.slice(0,2))
 while(p.x>385)assert.ok(nav.move(p,-.1*Math.sin(p.yaw),-.1*Math.cos(p.yaw))>.099)
}
const closed=nav.spawn([...roadPoint(428,-2),stops.gate[2],0])
for(let j=0;j<100;j++)nav.move(closed,-.1*Math.sin(closed.yaw),-.1*Math.cos(closed.yaw))
assert.ok(closed.x>421&&closed.x<424,'Sliding gate collision')
const start=nav.spawn(stops.gate)
for(let j=0;j<2850;j++)assert.ok(nav.move(start,-.1*Math.sin(start.yaw),-.1*Math.cos(start.yaw))>.099)
assert.ok(start.x<164)
assert.equal(nav.level(-78,-12),null)
assert.equal(nav.level(465,15),null)
console.log('Checked all '+Object.keys(stops).length+' stops, terrain, campus edge, open water and 285 m straight walk')
for(let [x,offset,speed,dt] of [[447.5,0,4.75,1/30],[425,-2,4.75,1/30],[400,0,4.75,1/30],[398,-2,7.8,.13],[438,0,4.75,1/60],[438,0,7.8,.13],[379,1.48,4.75,1/24],[379,-1.8,7.8,.041]]){
 const p=nav.spawn([...roadPoint(x,offset),0,0])
 let vx=0,vz=0,dist=0
 for(let step=0;p.x>162.3&&step<4800;step++){
   const [ax,az]=towardPlaza(p,Math.min(speed,4*(p.x-162)))
   const interp=1-Math.exp(-dt*15)
   vx+=(ax-vx)*interp;vz+=(az-vz)*interp
   dist+=nav.move(p,vx*dt,vz*dt)
 }
 assert.ok(Math.hypot(p.x-162,p.z+46)<.55,JSON.stringify(p))
 console.log('Auto',speed,'m/s, distance',dist.toFixed(2),'m')
 // W after the avenue guide takes the walker all the way into the lobby.
 const yaw=headingTo(teaching,p)
 for(let j=0;j<870;j++)nav.move(p,-.1*Math.sin(yaw),-.1*Math.cos(yaw))
 assert.ok(where(p.x,p.y,p.z)?.f===teaching&&Math.abs(p.y-teaching.y)<.05,JSON.stringify(p))
}
for(const f of [teaching,branch]){
 for(const origin of [stops.plaza,[162.25,-45.9,0,0],stops[f.id]]){
  for(const dt of [1/60,1/24,.13]){
   const p=nav.spawn(origin)
   let vx=0,vz=0
   for(let k=0;k<3000;k++){
    const next=inwardPath(f,p,dt>.1)
    if(next.dist<.146)break
    const a=1-Math.exp(-dt*15)
    vx+=(next.vx-vx)*a;vz+=(next.vz-vz)*a
    nav.move(p,vx*dt,vz*dt)
   }
   const [u,v]=local(f,p.x,p.z)
   assert.ok(where(p.x,p.y,p.z)?.f===f&&Math.hypot(u,v-(f===teaching?2.95:-17.12))<.18,
     JSON.stringify({origin,dt,f:f.id,u,v,y:p.y}))
  }
 }
}
console.log('Both indoor guides from the plaza and the entrance approaches verified')
function go(f,p,...route){
 for(const [u,v] of route){
   const [x,z]=world(f,u,v)
   for(let n=0;n<1500;n++){
     const d=Math.hypot(x-p.x,z-p.z)
     if(d<.002)break
     const scale=Math.min(.1,d)/d
     nav.move(p,(x-p.x)*scale,(z-p.z)*scale)
   }
   assert.ok(Math.hypot(x-p.x,z-p.z)<.003,
     f.id+' aiming at '+[u,v]+' reached '+local(f,p.x,p.z)+' at height '+p.y)
 }
}
function flights(f,p,count,route){
 for(const direction of [1,-1]){
   const path=direction>0?route:[...route].reverse()
   for(let j=1;j<=count;j++){
     go(f,p,...path)
     const level=direction>0?j:count-j
     assert.ok(Math.abs(p.y-f.y-level*f.dy)<.02,f.id+' '+level+' at height '+p.y)
   }
 }
}
for(const [f,entry,steps] of [[teaching,stops.plaza,830],[branch,stops.library,620]]){
 const p=nav.spawn(entry)
 for(let j=0;j<steps;j++)nav.move(p,-.1*Math.sin(p.yaw),-.1*Math.cos(p.yaw))
 assert.ok(where(p.x,p.y,p.z)?.f===f&&Math.abs(p.y-f.y)<.01)
 assert.ok(Math.abs(local(f,p.x,p.z)[1]-(f===teaching?3:-17))<.01)
}
let p=nav.spawn(stops.plaza)
go(teaching,p,[0,2])
for(const s of [-1,1])for(const j of [-1,1]){
 const q={...p},x=23.064*s,door=x+4.19*j
 const path=[[0,3.8],[door,3.8],[door,10.23],[x,10.23],[x,20]]
 go(teaching,q,...path)
 assert.match(where(q.x,q.y,q.z).title,s<0?/101/:/110/)
 go(teaching,q,...path.reverse())
}
go(teaching,p,[0,.1],[-4.3,.1])
flights(teaching,p,6,[[-4.3,-2.29],[2.33,-2.29],[2.33,-4.19],[-4.3,-4.19]])
go(teaching,p,[-4.3,.1],[0,.1],[0,20])
p=nav.spawn(stops.library)
go(branch,p,[0,-17.12],[0,-11.1],[12,-11.1])
flights(branch,p,8,[[12,-13.2],[6.2,-13.2],[6.2,-15.35],[12,-15.35]])
go(branch,p,[12,-11.1],[0,-11.1],[0,8])
console.log('Walked through both buildings, classroom aisles, up and down all 14 stair pairs, and outside again')
