import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Scene,Vector3} from 'three'
import {outdoor} from '../src/campus.js'
import {junctions,routeTo} from '../src/campusPlan.js'
import {residenceHeight} from '../src/eastBridges.js'
import {westStarts,westDestination} from '../src/westDestinations.js'
import {allWestRows} from '../src/westDormPlan.js'
import {buildWestDorms} from '../src/westDorms.js'

test('西区 16 个传送点保留原楼层，一楼导航到中梯，寝室和天桥导航到对应楼入口',()=>{
  const upper={'west-bridge':10,'west11-532':11,'west-3f':7,'west9-332':9}
  assert.equal(westStarts.length,16)
  assert.equal(new Set(westStarts.map(s=>s.viewId)).size,16)
  assert.equal(westDestination({viewId:'south'}),undefined)
  for(const start of westStarts){
    const {viewId,ground}=start
    const goal=westDestination({viewId})
    const row=allWestRows[(upper[viewId]??Number(viewId.slice(4)))-1]
    assert.equal(start.area,'campus')
    assert.equal(goal.ground,0)
    if(upper[viewId]){
      assert(ground>0)
      assert.equal(goal.via,row.name+' · 一楼入口')
      assert.equal(goal.x,row.x)
      assert.equal(goal.z,row.name==='西十'?row.n-.6:row.s+.6)
    }else{
      assert.equal(ground,0)
      assert.equal(goal.via,'')
      assert.deepEqual([goal.x,goal.z],[start.x,start.z])
      assert.equal(goal.z,row.Z(row.stairs[1].up))
    }
  }
})

test('西区末段接入南门路网，逐步通过碰撞检测，沿途箭头和视线不穿宿舍墙柱',()=>{
  const scene=new Scene(),prepare=buildWestDorms(scene)
  scene.updateMatrixWorld()
  for(const start of westStarts){
    const {key,trail,x,z}=westDestination(start)
    assert(junctions[key])
    assert.deepEqual(routeTo(...junctions.south,key).at(-1),trail[0])
    assert.deepEqual(trail[0],junctions[key])
    assert.deepEqual(trail.at(-1),[x,z])
    prepare({x,z,y:1.62})
    const meshes=[]
    scene.traverseVisible(o=>{if(o.isMesh)meshes.push(o)})
    for(let j=1;j<trail.length;j++){
      const [u,v]=trail[j-1],[a,b]=trail[j]
      const length=Math.hypot(a-u,b-v),steps=Math.ceil(length/.12)
      assert(length>0)
      for(let i=0;i<=steps;i++){
        const px=u+(a-u)*i/steps,pz=v+(b-v)*i/steps
        const h=residenceHeight(px,pz,0,.235)
        assert(h===0||h===undefined&&outdoor(px,pz,.235),start.viewId+' blocked at '+[px,pz])
      }
      for(const height of [.145,1.62]){
        const ray=new Raycaster(new Vector3(u,height,v),new Vector3(a-u,0,b-v).normalize(),0,length)
        const hits=ray.intersectObjects(meshes,false)
        assert.equal(hits.length,0,start.viewId+' '+hits[0]?.object.name)
      }
    }
  }
})
