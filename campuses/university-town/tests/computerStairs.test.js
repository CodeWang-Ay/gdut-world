import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {hallKit} from '../src/campusHallKit.js'
import {computerFloors} from '../src/computerPlan.js'
import {buildComputerStairs,computerStairHeight,descendComputerStairs} from '../src/computerStairs.js'

const lobby={x:1345,z:994.705,ground:computerFloors.at(-1)}
test('工一内厅左侧楼梯从二楼折返上到八楼，踏面与行走高度一致',()=>{
  const scene=new Group(),k=hallKit(scene,'工一内梯',0,0)
  buildComputerStairs(k)
  k.finish()
  scene.updateMatrixWorld(true)
  const route=descendComputerStairs(lobby).reverse()
  assert.equal(route[0][2],computerFloors[0])
  assert(route[0][1]<993)
  let [x,z,h]=route[0]
  for(const [a,b,target] of route.slice(1)){
    const n=Math.ceil(Math.hypot(x-a,z-b)/.12)
    for(let j=1;j<=n;j++){
      const u=x+(a-x)*j/n,v=z+(b-z)*j/n
      const y=computerStairHeight(u,v,h)
      assert(y!==null&&Math.abs((y??h)-h)<.1)
      h=y??h
      if(u>1346.5&&j%5===0){
        const ray=new Raycaster(new Vector3(u,h+.25,v),new Vector3(0,-1,0),0,.45)
        const hit=ray.intersectObject(scene)[0]
        assert(hit&&Math.abs(hit.point.y-h)<.115)
      }
    }
    assert(Math.abs(h-target)<.001)
    x=a;z=b
  }
  assert.equal(h,lobby.ground)
})

test('内梯中栏只在半层让行，楼梯旁通道和架空层保持独立',()=>{
  const [a,b]=computerFloors,m=(a+b)/2
  assert.equal(computerStairHeight(1352,993.63,m),null)
  assert.equal(computerStairHeight(1353.1,993.63,m),m)
  assert.equal(computerStairHeight(1346.5,992.555,lobby.ground),null)
  assert.equal(computerStairHeight(1350.5,997,b),undefined)
  assert.equal(computerStairHeight(1350.5,992.555,0),undefined)
})

test('工一内梯半途重新导航不会在掉头处往返',()=>{
  let {x,z,ground}=lobby,last,path
  const distance=([u,v])=>Math.hypot(u-x,v-z)
  const steps=(computerFloors.length-1)*200
  for(let i=0;i<steps&&ground>computerFloors[0];i++){
    if(!last||distance(last)>.36){
      path=descendComputerStairs({x,z,ground})
      last=[x,z]
    }
    const next=path.find(p=>distance(p)>.55)
    assert(next)
    const d=.12/distance(next)
    x+=(next[0]-x)*d;z+=(next[1]-z)*d
    const y=computerStairHeight(x,z,ground)
    assert(y!==null&&Math.abs((y??ground)-ground)<.1)
    ground=y??ground
  }
  assert.equal(ground,computerFloors[0])
})
