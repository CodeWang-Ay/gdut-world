import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {campusSpots} from '../packages/profile/landmarks.js'
import {createEvents} from '../packages/events/atlas.mjs'
import {emblemInReach,rideStepStart} from '../packages/events/emblemPickup.js'

test('pickup checks the current step, not the camera, a previous road or another floor',()=>{
  const spot={x:0,z:0,ground:0}
  const p={x:1.8,z:0,ground:0}
  const from=rideStepStart({...p,x:-1.8},'car')
  assert.equal(emblemInReach(spot,p,from),true)
  assert.equal(emblemInReach(spot,p,rideStepStart(p,'car')),false)
  assert.equal(emblemInReach(spot,p,rideStepStart({...p,x:3},'car')),false)
  assert.equal(emblemInReach(spot,{...p,z:1.36},{...from,z:1.36}),false)
  assert.equal(emblemInReach(spot,p,{...from,ground:4}),false)
  assert.equal(emblemInReach(spot,{...p,ground:4},from),false)
  assert.equal(emblemInReach(spot,{...spot,ground:.55}),false)
  assert.equal(emblemInReach(spot,{...spot,ground:NaN}),false)
})

for(const [campusId,spots] of Object.entries(campusSpots)){
  test(campusId+' collects on foot, bike and car once per emblem, never from a boat or during a challenge',()=>{
    for(const kind of [null,'bike','car']){
      const found=[]
      const events=createEvents({scene:new Group(),camp:new Group(),campusId,spots,
        onCollect:id=>found.push(id)})
      for(const spot of spots){
        const p={x:spot.x,z:spot.z,ground:spot.ground,driving:!!kind}
        const frame=(start,challenge=false)=>events.update(.13,p,null,null,challenge,start)
        frame(rideStepStart(p,'boat'))
        frame(rideStepStart(p,kind),true)
        assert.equal(found.includes(spot.id),false)
        if(kind==='car')p.x-=1.8
        const start=rideStepStart(p,kind)
        if(kind==='car')p.x+=3.6
        frame(start)
        assert.ok(found.includes(spot.id),kind+' '+spot.id)
        frame(start)
      }
      assert.deepEqual(found,spots.map(s=>s.id))
    }
  })
}
