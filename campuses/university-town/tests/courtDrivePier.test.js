import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {administrationRoofHeight} from '../src/administration.js'
import {atDrivePier,drivePiers} from '../src/administrationDrive.js'
import {buildSouthCourt} from '../src/southCourt.js'
import {stepHeight} from '../src/southSteps.js'
import {adminDriveAxis as driveAxis} from '../src/administrationPlan.js'

test('行政楼车道外侧四根圆柱从地面接到同一根屋梁，柱旁车道和步道畅通',()=>{
  const scene=new Group(),court=buildSouthCourt(scene,{height:stepHeight,blocked:()=>false})
  scene.updateMatrixWorld(true)
  const x=driveAxis+8.72
  for(const z of [drivePiers[0],1060.45,1079.55,drivePiers[1]]){
    assert.ok(atDrivePier(x,z,1.11))
    assert.ok(!atDrivePier(driveAxis+3.4,z,1.11))
    for(const y of [.15,2,12,administrationRoofHeight-1.3]){
      const ray=new Raycaster(new Vector3(x-1,y,z),new Vector3(1,0,0),0,1)
      const hit=ray.intersectObject(scene)[0]
      assert(hit&&hit.distance>.27&&hit.distance<.41,'pier at '+[x,y,z])
    }
    assert.equal(court.height(x,z,0),null)
    assert.equal(court.height(x+.53,z,0),null)
    assert.equal(court.height(x+1,z,0),0)
    assert.equal(court.height(driveAxis+3.4,z,0,1.11),0)
  }
  const [north,south]=drivePiers
  for(const z of [north+1,(north+south)/2,south-1]){
    const ray=new Raycaster(new Vector3(x,administrationRoofHeight-2,z),new Vector3(0,1,0),0,1.1)
    assert(ray.intersectObject(scene).length,'roof beam at '+z)
  }
})
