import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3,Raycaster} from 'three'
import {sightings,sightingSite} from '../packages/events/sightings.mjs'
import {encounter,trajectory} from '../campuses/university-town/src/ufoEvent.js'
import {campuses} from '../packages/travel/campuses.js'

for(const {id} of campuses.slice(1)){
  test(id+' sighting is outdoors with a clear approach, local scan and drone response',async()=>{
    const {campus}=await import('../campuses/'+id+'/src/campus.mjs')
    const {makeNavigation,stops}=await import('../campuses/'+id+'/src/navigation.mjs')
    const camp=campus(),nav=makeNavigation(camp)
    const site=sightingSite(id,nav,stops)
    assert.equal(site.place,sightings[id][0])
    assert.ok(Math.abs(nav.level(site.x,site.z,site.ground)-site.ground)<.01)
    const eye=new Vector3(site.x,site.ground+1.63,site.z)
    camp.updateMatrixWorld()
    for(const second of [8,10,14,19,29]){
      const {x,y,z}=trajectory(second,site)
      const delta=new Vector3(x,y,z).sub(eye)
      const ray=new Raycaster(eye,delta.clone().normalize(),0,delta.length()-2)
      const obstacle=ray.intersectObject(camp)[0]
      assert.ok(!obstacle,second+'s approach blocked by '+obstacle?.object.name)
    }
    const event=encounter(Math.random,site)
    event.start(true)
    let state
    for(let i=0;i<215;i++)state=event.step(.1,{eligible:true,player:site})
    assert.ok(state.contact>0&&!state.lift)
    const away={...site,x:site.x+10}
    assert.equal(event.step(.1,{eligible:true,player:away}).contact,0)
    for(let i=0;i<32;i++)state=event.step(.1,{eligible:true,player:site})
    assert.ok(state.lift)
    assert.equal(event.step(6,{eligible:true}).wake,true)
    event.start(true)
    const near=event.step(.1,{eligible:true,drone:trajectory(8.1,site)})
    assert.ok(near.droneNear&&near.evade>0)
    assert.ok(trajectory(74,site).tail.every(Number.isFinite))
  })
}
