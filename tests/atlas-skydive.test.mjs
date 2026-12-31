import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {boardPlane,flightLead,leavePlane,stepSkydive,deploy,skydiveView} from '../campuses/university-town/src/skydive.js'
import {positionDiveCamera} from '../packages/skydive/atlas.mjs'
import {dropCourse,fields} from '../packages/skydive/course.mjs'
import {dropSurface,safeLanding} from '../packages/skydive/landing.mjs'
import {restoreWalk} from '../packages/travel/atlas.js'

for(const id of Object.keys(fields)){
  test(id+' skydiving pass, auto-open, controls and walkable landing',async()=>{
    const base='../campuses/'+id+'/src/'
    const {campus}=await import(base+'campus.mjs')
    const {makeNavigation}=await import(base+'navigation.mjs')
    const {walkTiles}=await import(base+'tiles.mjs')
    const {surroundings}=await import(base+'environment.mjs')
    const camp=campus(),nav=makeNavigation(camp)
    const course=dropCourse(id,camp,nav),{route,bullseye,lead}=course
    const surface=dropSurface(nav,walkTiles(camp),surroundings())
    const {trace,ground}=surface
    const camera=new PerspectiveCamera(65,1,.08,1850)
    // Turf, paint and pavement can be just a centimetre apart. Project
    // through the actual chase lens onto a 24-bit depth buffer.
    function checkDepth(state){
      for(const aspect of [1.5,.46]){
        positionDiveCamera(camera,state,aspect,surface,.08)
        const depth=y=>new Vector3(bullseye.x,y,bullseye.z).project(camera).z*.5*0xffffff
        assert.ok(depth(bullseye.y)-depth(bullseye.y+.01)>4,id+' '+state.phase+' depth precision')
      }
    }
    const s=boardPlane(course)
    const wait=(route.start-lead)/route.speed
    assert.ok(wait>2)
    stepSkydive(s,(route.start-route.end)/route.speed+wait)
    assert.equal(s.pass,2)
    assert.ok(Math.abs(flightLead(s)-lead)<.001)
    checkDepth(s)
    leavePlane(s)
    const fall={...s}
    stepSkydive(fall,3)
    checkDepth(fall)
    const manual={...s}
    deploy(manual)
    stepSkydive(manual,3,{x:1})
    assert.equal(manual.phase,'glide')
    assert.ok(Number.isFinite(skydiveView(manual,.48).fov))
    checkDepth({...manual,...bullseye,y:70})
    for(let i=0;i<500&&s.phase!=='landed';i++){
      stepSkydive(s,.1,{},ground,trace)
    }
    assert.equal(s.phase,'landed')
    positionDiveCamera(camera,s,1.5,surface,.08)
    assert.equal(camera.near,.08)
    assert.ok(s.distance<1,'expected a direct hit, got '+s.distance)
    assert.ok(Math.abs(s.y-bullseye.y)<.1)
    const landing=safeLanding(nav,trace,s,course)
    assert.deepEqual(restoreWalk(nav,landing),landing)
    assert.ok(Math.hypot(landing.x-s.x,landing.z-s.z)<.01)

    // Shooting through an actual building roof must trigger contact before
    // street level. A stranded jumper resumes outside with sky clearance.
    const obstacles={'dongfeng-road':[-24,6],shahe:[19,12],jieyang:[20.79,241.25],
      longdong:[88.43,-98.03],panyu:[-113,-151]}
    const [x,z]=obstacles[id]
    const t=trace({x,y:100,z},0,-100,0)
    assert.ok(t<.97,'missing roof '+id+' '+t)
    const impact={x,y:100*(1-t),z,yaw:0}
    const moved=safeLanding(nav,trace,impact,course)
    assert.ok(Math.hypot(moved.x-x,moved.z-z)>.1)
    assert.deepEqual(restoreWalk(nav,moved),moved)
    assert.equal(trace({x:moved.x,y:125,z:moved.z},0,moved.y+1.15-125,0),1)
    if(id==='longdong'||id==='jieyang'){
      const water=id==='longdong'?[-128,-37]:[47,75]
      const [u,v]=water
      assert.equal(ground(u,v),0)
      assert.equal(nav.level(u,v),null)
      assert.ok(restoreWalk(nav,safeLanding(nav,trace,{x:u,z:v,yaw:0},course)))
    }
  })
}
