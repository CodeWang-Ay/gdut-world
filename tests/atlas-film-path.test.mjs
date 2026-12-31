import test from 'node:test'
import assert from 'node:assert/strict'
import {buildFlightCollision} from '../packages/atlas/flight-collision.mjs'
import {films,filmPose} from '../packages/atlas/film.mjs'

for(const [id,path] of Object.entries(films))test(id+' 正门闭环航线与实景避障',async()=>{
  const root='../campuses/'+id+'/src/'
  const {campus}=await import(root+'campus.mjs')
  const {surroundings}=await import(root+'environment.mjs')
  const {stops}=await import(root+'navigation.mjs')
  const {trace}=buildFlightCollision(campus(),surroundings())
  const duration=path.at(-1)[0]
  assert.ok(duration>=30&&duration<=50)
  const first=filmPose(path,0,16/9)
  assert.ok(Math.hypot(first.x-stops.gate[0],first.z-stops.gate[1])<15)
  let p=first
  for(let i=1;i<=duration*24;i++){
    const q=filmPose(path,i/24,16/9)
    const dx=q.x-p.x,dy=q.y-p.y,dz=q.z-p.z
    assert.ok(Math.hypot(dx,dy,dz)<3.5,i/24+' 秒位移突变')
    assert.ok(Math.abs(q.yaw-p.yaw)<.035,i/24+' 秒转向突变')
    assert.equal(trace(p,dx,dy,dz),1,i/24+' 秒镜头碰到建筑或树木')
    p=q
  }
  for(const k of ['x','y','z','pitch','fov'])assert.equal(p[k],first[k])
  assert.ok(Math.cos(first.yaw-p.yaw)>.99999)
})
