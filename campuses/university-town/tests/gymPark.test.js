import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {buildGymDeck} from '../src/gymDeck.js'
import {ringHeight,ringPoint,onRing} from '../src/ringDeck.js'
import {outdoor} from '../src/campus.js'
import {parkLinks} from '../src/campusLinks.js'
import {gymBridge,landing,parkHeight,plaza} from '../src/gymPark.js'
import {crossingHeight,gradedPlane} from '../src/eastGrade.js'
import {buildParkScenery} from '../src/parkScenery.js'
import {crestWalk,parkStop} from '../src/parkPlan.js'

const scene=new Group(),gym=buildGymDeck(scene)
scene.updateMatrixWorld(true)
test('the gym bridge meets the park at the crest, then follows the lawn both ways',()=>{
  const {top,head,x}=gymBridge
  let y=top
  for(const dir of [-1,1]){
    for(let i=0;i<=2160;i++){
      const z=(dir<0?466:250)+dir*i/10
      assert.equal(ringHeight(x,z,y),undefined,'road grabbed the pedestrian at '+z)
      const deck=gym.height(x,z,y,.235)
      assert.notEqual(deck,null,'blocked at '+z)
      if(z<head)assert(deck===undefined&&outdoor(x,z))
      const next=deck??crossingHeight(x,z)
      assert(Math.abs(next-y)<.013,'unexpected step at '+z)
      if(z>=plaza.north)assert.equal(next,top)
      y=next
    }
    assert.equal(y,dir<0?0:top)
  }
  for(const z of [352,360,372,392,405])assert.equal(gym.height(628.9,z,top),null)
  // Only the track-facing edge opens onto the side stair.
  assert.equal(gym.height(623.1,396,top),null)
  assert.equal(gym.height(628.9,396,top),top)
  const {local}=parkLinks()({x,z:402,ground:top},{key:'park'},outdoor)
  assert.deepEqual(local[0],[...landing,top])
  assert.deepEqual(local.at(-1),parkStop)
})

test('the terrain mesh and red path follow the same grade as the walker',()=>{
  const ground=gradedPlane(626,304,140,120)
  const positions=ground.attributes.position
  for(let i=0;i<positions.count;i++){
    const x=626+positions.getX(i),z=304+positions.getZ(i)
    assert(Math.abs(positions.getY(i)-parkHeight(x,z))<1e-5)
  }
  const park=new Group()
  buildParkScenery(park)
  const mesh=park.getObjectByName('南二路公园 · 红褐色步道')
  const ray=new Raycaster(undefined,new Vector3(0,-1,0))
  let height=gymBridge.top
  for(let i=2;i<crestWalk.length;i++){
    const [a,b]=crestWalk[i-1],[u,v]=crestWalk[i]
    for(let t=.025;t<1;t+=.05){
      const x=a+(u-a)*t,z=b+(v-b)*t,h=parkHeight(x,z)
      ray.ray.origin.set(x,20,z)
      const [hit]=ray.intersectObject(mesh)
      assert(hit&&hit.point.y>h&&hit.point.y-h<.06,'paving at '+[x,z])
      assert(h<=height&&height-h<.12)
      height=h
    }
  }
  assert(height<.2)
})
test('two park lanes and three gym lanes clear the span, with a solid landscaped divider',()=>{
  for(const offset of [-10.62,-6.45,.68,5.5,10.33]){
    for(let t=591;t<=654;t+=.5){
      const [x,z,h]=ringPoint(t,offset)
      assert.equal(parkHeight(x,z),0)
      const y=ringHeight(x,z,h,1.08)
      assert(y>0&&onRing(x,z,y))
      assert.notEqual(gym.height(x,z,y,1.08),null)
    }
    const [x,z,h]=ringPoint(626,offset)
    const ray=new Raycaster(new Vector3(x,h+.1,z),new Vector3(0,1,0))
    const [hit]=ray.intersectObject(scene,true)
    assert(hit&&hit.distance>5.5&&hit.distance<7.2)
  }
  const [x,z,y]=ringPoint(626,-3)
  assert.equal(ringHeight(x,z,y),null)
  assert.equal(ringHeight(x,z,7.2),undefined)
})
