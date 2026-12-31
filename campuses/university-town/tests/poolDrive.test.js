import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {poolDrive} from '../src/poolDrive.js'
import {buildRides} from '../src/rides.js'
import {buildGymDeck} from '../src/gymDeck.js'

test('泳池西坡道开车升至二层，沿停车区行驶后倒车下坡',()=>{
  const rides=buildRides(new Group())
  const p={x:530,z:555.8,yaw:-Math.PI/2,ground:0}
  const allowed=(x,z,r,y)=>poolDrive(x,z,y,r)!=null
  assert(rides.mount('car',p,allowed))
  // Reverse at the same parking bays, leaving room to brake before the wall.
  for(let frame=0;frame<600&&p.x<=620;frame++)rides.step(p,0,-1,1/60,false,false)
  assert(p.x>620)
  assert.equal(p.ground,3.6)
  for(let i=0;i<28;i++)rides.step(p,0,1,1,false,false)
  assert.equal(rides.contact,false)
  assert(p.x<541)
  assert.equal(p.ground,0)
})
test('二层车道隔离地面车流，车位和护栏不可穿越',()=>{
  const gym=buildGymDeck(new Group())
  assert.equal(poolDrive(594.25,558,3.6,1),null)
  assert.equal(gym.height(594.25,558,3.6),null)
  assert.equal(poolDrive(580,558,0),undefined)
  assert.equal(poolDrive(550,554.1,1,1),null)
  let y=0
  for(let i=0;i<=400;i++){
    y=gym.height(540+i/10,555.8,y)??(i<10?0:null)
    assert.notEqual(y,null)
  }
  assert.equal(y,3.6)
})
