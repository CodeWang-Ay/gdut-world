import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {courtyardGardenZ,eastBuildings,eastStop,eastName,marketSite} from '../src/eastDirectory.js'
import {buildEastMarket,marketCounter,marketEntrance,marketPoint} from '../src/eastMarket.js'
import {districtAt} from '../src/campusUI.js'
import {junctions,routeTo} from '../src/campusPlan.js'
import {outdoor} from '../src/campus.js'

test('East directory covers the numbered dorms, teachers and hospital with walkable stops',()=>{
  const dorms='一 二 三 四 五 六 七 八 九 十 十一 十二 十三 十四'.split(' ').map(n=>'东'+n)
  const faculty=['教师公寓1栋','教师公寓2栋','教师公寓3栋']
  assert.deepEqual([...eastBuildings.map(b=>b[5]),'东八'].sort(),[...dorms,...faculty,'校医院'].sort())
  for(const block of eastBuildings){
    const stop=eastStop(block,outdoor)
    assert(stop&&outdoor(stop.x,stop.z,.45),block[5])
    if(block[5]==='东七')assert.deepEqual([stop.x,stop.z],junctions.eastBay)
    else if(block[5]==='东六')assert.deepEqual([stop.x,stop.z],[1149,courtyardGardenZ])
    else if(['东四','东五'].includes(block[5]))assert.deepEqual([stop.x,stop.z],[1149,junctions.east45[1]])
    else if(['东一','东二'].includes(block[5]))assert.deepEqual([stop.x,stop.z],[1252.5,junctions.eastTip[1]])
    else assert.equal(eastName(stop.x,stop.z),block[5])
  }
})

test('Market faces south with a pedestrian entrance in the middle east bay',()=>{
  const [x,z,w,d]=marketSite
  const scene=new Scene(),shop=buildEastMarket(scene)
  const facade=scene.getObjectByName('东区商业中心').localToWorld(new Vector3(0,0,d/2))
  assert.deepEqual([facade.x,facade.z],[x,z+14])
  assert.deepEqual(marketPoint(0,d/2),[x,z+14,0])
  for(let u=w/2+3;u>=3.5;u-=.125){
    assert(outdoor(x+u,z,.24))
    assert.notEqual(shop.height(x+u,z,0),null)
  }
  for(const v of [-4,-1.35,1.35,4])assert.equal(shop.height(x+w/2,z+v,0),null)
  assert.equal(shop.height(x+w/2,z,marketCounter.ground),null)
  assert.equal(shop.height(x,z+d/2,0),0)
  assert.equal(marketEntrance.yaw,0)
  assert.equal(marketEntrance.x,x)
  assert(marketEntrance.z>z+d/2)
  assert.equal(districtAt(x,marketEntrance.z),'market')
  const path=routeTo(...junctions.canteen,'market')
  assert.deepEqual(path.slice(-2),[junctions.n7,junctions.market])
  assert.equal(junctions.market[0],x)
  assert(junctions.market[1]>marketEntrance.z)
  for(let v=junctions.market[1];v>=z+9;v-=.25){
    assert(outdoor(x,v,.24))
    assert.notEqual(shop.height(x,v,0),null)
  }
})
