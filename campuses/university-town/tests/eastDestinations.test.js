import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Scene,Vector3} from 'three'
import {outdoor} from '../src/campus.js'
import {junctions,routeTo} from '../src/campusPlan.js'
import {residenceHeight} from '../src/eastBridges.js'
import {crossingHeight} from '../src/eastGrade.js'
import {northSpots,northRows} from '../src/northDormPlan.js'
import {splitSpots,splitDoorSpot,splitRows} from '../src/splitDormPlan.js'
import {buildNorthDorms} from '../src/northDorms.js'
import {buildSplitDorms} from '../src/splitDorms.js'
import {eastDestination} from '../src/eastDestinations.js'

const starts=[...northSpots,...splitSpots,splitDoorSpot]

test('东区一楼走廊可直接带路，天桥和寝室保留原传送高度并引导至对应楼下',()=>{
  const upper={'north-link':'东十二',east11:'东十一',east10:'东十',east9:'东九','east9-522':'东九'}
  assert.equal(eastDestination({viewId:'east8'}),undefined)
  assert.equal(eastDestination({}),undefined)
  for(const {viewId,x,z,ground} of starts){
    const goal=eastDestination({viewId})
    assert.equal(goal.ground,0)
    if(!upper[viewId]){
      assert.equal(ground,0)
      assert.deepEqual([goal.x,goal.z],[x,z])
      assert.equal(goal.via,'')
      continue
    }
    const row=[...northRows,...splitRows].find(b=>b.name===upper[viewId])
    assert(ground>0)
    assert.equal(goal.via,row.name+' · 一楼入口')
    assert.equal(goal.x,row.road[0])
    // East 9 and 12 open north onto the shared courtyard, all others face south.
    const gap=['东九','东十二'].includes(row.name)?row.n-goal.z:goal.z-row.s
    assert(gap>0&&gap<1,viewId)
  }
})

test('东九至东十四末段接入南门路网，步行通过坡道、院门和宿舍架空层',()=>{
  const scene=new Scene()
  buildNorthDorms(scene)
  buildSplitDorms(scene)
  scene.updateMatrixWorld(true)
  const meshes=[]
  scene.traverseVisible(o=>{if(o.isMesh)meshes.push(o)})
  for(const start of starts){
    const {trail,key,x,z}=eastDestination(start)
    assert.deepEqual(trail[0],junctions[key])
    assert.deepEqual(routeTo(...junctions.southGate,key).at(-1),trail[0])
    assert.deepEqual(trail.at(-1),[x,z])
    let h=crossingHeight(...trail[0])
    for(let j=1;j<trail.length;j++){
      const [a,b]=trail[j-1],[u,v]=trail[j]
      const length=Math.hypot(u-a,v-b),steps=Math.ceil(length/.1)
      assert(length>0)
      for(let i=1;i<=steps;i++){
        const px=a+(u-a)*i/steps,pz=b+(v-b)*i/steps
        let next=residenceHeight(px,pz,h)
        if(next===undefined&&outdoor(px,pz,.235))next=crossingHeight(px,pz)
        assert(Number.isFinite(next)&&Math.abs(next-h)<.18,start.viewId+' blocked at '+[px,pz])
        h=next
      }
      for(const y of [.145,1.62]){
        const ray=new Raycaster(new Vector3(a,y,b),new Vector3(u-a,0,v-b).normalize(),0,length)
        const hits=ray.intersectObjects(meshes,false)
        assert.equal(hits.length,0,start.viewId+' '+hits[0]?.object.name)
      }
    }
    assert.equal(h,0)
  }
})
