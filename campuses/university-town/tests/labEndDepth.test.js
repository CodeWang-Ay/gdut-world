import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {buildEngineeringQuad} from '../src/engineeringQuad.js'
import {labBuildings} from '../src/labPlan.js'

const scene=new Group()
buildEngineeringQuad(scene)
scene.updateMatrixWorld(true)
const wings=labBuildings.filter(b=>!b.office&&!b.science)

function checkFace(group,b,dir,y,dz){
  const x=dir<0?b.west:b.east,z=b.z+dz
  const ray=new Raycaster(new Vector3(x+dir*.8,y,z),new Vector3(-dir,0,0),0,1)
  const [front,...hits]=ray.intersectObject(group)
  const at=b.key+' '+[x,y,z].join(',')
  assert.ok(front&&Math.abs(front.point.x-x)<.035,'端面缺口 '+at)
  // A ray may hit both triangles on a shared diagonal of a single box.
  const next=hits.find(h=>h.object!==front.object||h.instanceId!==front.instanceId)
  assert.ok(!next||next.distance-front.distance>.005,'端面重叠 '+at)
}

test('八栋楼的回廊端窗、门厅侧墙和层间楼板连续，窗顶与灯槽端头不叠面',()=>{
  assert.equal(wings.length,8)
  for(const b of wings){
    const shell=scene.getObjectByName(b.key+' · 两翼实验室')
    for(const [i,l] of b.levels.entries())for(const dir of [-1,1]){
      // 工一 uses the computer lobby on the west. The four 2F east
      // entrances facing 博雅路 have their own glass facade at the bridge.
      if(dir<0&&b.first||dir>0&&!b.eng&&i===0)continue
      for(const side of [-1,1]){
        const dz=side*5.25
        checkFace(shell,b,dir,l.y+1.62,dz)
        checkFace(shell,b,dir,l.y+l.ceil-.016,side*(b.wall-1.12))
        const above=b.levels[i+1]
        if(!above)continue
        // Sample both sides of the soffit and tile bed at 1 mm, plus
        // the middle of the former 19 cm overlap on the slab fascia.
        for(const drop of [.401,.399,.305,.013,.011])
          checkFace(shell,b,dir,above.y-drop,dz)
      }
    }
  }
})

test('中央天桥两侧的二楼吊顶封板接到三楼板底',()=>{
  for(const b of wings){
    const dir=b.eng?1:-1
    for(const drop of [.401,.399,.355])checkFace(scene,b,dir,b.floors[1]-drop,.55)
  }
})
