import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {noonRush,rushLanes} from '../src/noonRush.js'

test('noon queues slow near the centre and disperse on four arms',()=>{
  const lanes=rushLanes()
  const exits=new Set()
  for(const {samples,duration,count} of lanes){
    const {x,z,time}=samples.at(-1)
    exits.add(Math.abs(x)>Math.abs(z)?Math.sign(x):2*Math.sign(z))
    assert.equal(time,duration)
    assert.ok(count>0)
    for(let i=1;i<samples.length;i++){
      const a=samples[i-1],b=samples[i]
      const speed=Math.hypot(b.x-a.x,b.z-a.z)/(b.time-a.time)
      assert.ok(speed>1.4&&speed<4.2)
      if(Math.hypot(b.x,b.z)<10)assert.ok(speed<1.5)
    }
  }
  assert.equal(exits.size,4)
})
test('hundreds of riders share five batches across repeated loops',()=>{
  const rush=noonRush(new Scene())
  assert.ok(rush.count>=400)
  assert.equal(rush.root.children.length,5)
  rush.update(0)
  const body=rush.root.children[0].instanceMatrix.array,initial=body.slice()
  for(const dt of [.1,10,31,125]){
    rush.update(dt)
    for(const mesh of rush.root.children)assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
    assert.notDeepEqual(body,initial)
  }
})
