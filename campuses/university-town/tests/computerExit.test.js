import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {buildComputerLift} from '../src/computerLift.js'
import {computerFloors as floors,computerAxis as axis,coreFront,courtStart,courtEnd,crossing,lobbyStart} from '../src/computerPlan.js'
import {engineeringHeight,bridgeExit} from '../src/engineeringBridge.js'

// Follow the live guide, recalculating before each waypoint is reached.
function follow(x,z,ground,lift){
  const start=[x,z,ground],distance=([a,b])=>Math.hypot(x-a,z-b)
  let last,path
  lift?.reset({x,z,ground})
  for(let i=0;i<1800;i++){
    if(x<lobbyStart-.6){
      assert.equal(ground,floors[0])
      assert(Math.abs(z-axis)<.7)
      return
    }
    if(!last||distance(last)>.36){
      last=[x,z]
      path=bridgeExit({x,z,ground})
    }
    const next=path.find(p=>distance(p)>.55)
    assert(next)
    const step=.12/distance(next)
    x+=(next[0]-x)*step
    z+=(next[1]-z)*step
    const y=engineeringHeight(x,z,ground,.235,lift)
    assert(Number.isFinite(y)&&Math.abs(y-ground)<.1,`从 ${start} 出发在 ${x},${z},${ground} 受阻`)
    ground=y
    lift?.update({x,z,ground},.04,()=>{})
  }
  assert.fail(`从 ${start} 出发未能离开内厅`)
}

test('工一南北回廊和天井东端均可沿楼梯返回二层西厅',()=>{
  for(const h of floors){
    for(const side of [-1,1]){
      follow(courtStart+.95,axis+side*6.15,h)
      follow(courtEnd+1.8,axis+side*6.15,h)
    }
    follow(courtEnd+1.8,axis,h)
  }
})

test('工一内梯入口与半层转弯处重新导航不折回',()=>{
  for(const [i,h] of floors.entries()){
    if(!i)continue
    follow(coreFront-.27,axis-2.295,h)
    follow(coreFront+6.6,axis-3.37,(h+floors[i-1])/2)
  }
  follow(coreFront,axis-4.445,floors[0])
})

test('工一二楼从种植池边、花架和西侧柱旁可绕开障碍返回',()=>{
  for(const [x,d] of [[courtStart+.25,0],[courtStart+.95,0],[crossing,0],
    [courtStart+9,-4.1],[courtEnd-1.75,0],[coreFront+.67,-6.85]])
    follow(x,axis+d,floors[0])
})

test('工一各层从电梯轿厢两侧起步均能通过开门处离开内厅',()=>{
  const lift=buildComputerLift(new Group())
  for(const h of floors)for(const side of [-1,1])follow(coreFront+2.24,axis+3.42+side,h,lift)
})
