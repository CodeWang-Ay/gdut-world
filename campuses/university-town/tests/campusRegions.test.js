import test from 'node:test'
import {PerspectiveCamera,Vector3} from 'three'
import assert from 'node:assert/strict'
import {blocks,inside,specials} from '../src/campusPlan.js'
import {academicBlocks} from '../src/academicPlan.js'
import {regions,regionById} from '../src/campusRegions.js'
import {above,atlasRegion,regionOrbit,schoolOrbit,viewpoint} from '../src/campusUI.js'

const matches=(x,z)=>regions.filter(r=>inside(x,z,r.outline)).map(r=>r.id)

test('Each campus footprint stays entirely in one region, including both sides of the hill',()=>{
  assert.equal(regions.length,7)
  for(const [x,z,w,d] of [...blocks,...specials]){
    const ids=matches(x,z)
    assert.equal(ids.length,1,`Building at ${x}, ${z}`)
    for(const dx of [-w/2,w/2])for(const dz of [-d/2,d/2]){
      assert.deepEqual(matches(x+dx,z+dz),ids,`Corner of building at ${x}, ${z}`)
    }
  }
  for(const [x,z] of academicBlocks)assert.deepEqual(matches(x,z),['research'])
  for(const [x,z,id] of [[858,290,'east'],[138,296,'west'],[880,531,'culture'],
    [727,677,'culture'],[931,881,'leisure'],[1115,728,'leisure'],[1346,1070,'leisure'],[1127,589,'teaching']]){
    assert.deepEqual(matches(x,z),[id])
  }
  assert.deepEqual(matches(640,260),['park'])
  assert.deepEqual(matches(708,-45),['park'])
  assert.equal(regions[6].title,'大学城南二路公园')
  assert.deepEqual(matches(755,380),['east'])
  assert.deepEqual(matches(755,381),['culture'])
})

test('Every region fits the viewport and stays centred through rotations and zoom',()=>{
  for(const aspect of [1.8,390/844,844/390,1]){
    const plain=above(schoolOrbit(),aspect)
    assert.equal(plain.region,undefined)
    for(const region of regions){
      assert.equal(regionById(region.id),region)
      const orbit=regionOrbit(region)
      const {x,z}=orbit
      assert.deepEqual(matches(x,z),[region.id])
      const target=new Vector3(x,0,z)
      for(const [yaw,pitch,zoom] of [[0,orbit.pitch,1],[.68,-.61,.5],[Math.PI,-1.52,1.3]]){
        const view=above({...orbit,yaw,pitch,d:orbit.d*zoom},aspect)
        const cam=new PerspectiveCamera(view.fov,aspect,80,12000)
        cam.position.set(view.x,view.y,view.z)
        cam.rotation.set(view.pitch,view.yaw,0,'YXZ')
        cam.updateMatrixWorld()
        const centre=target.clone().project(cam)
        assert(Math.hypot(centre.x,centre.y)<1e-8,region.id+' drifts at '+yaw)
        if(yaw===0)for(const [u,v] of region.outline){
          const screen=new Vector3(u,0,v).project(cam)
          assert(Math.abs(screen.x)<.94&&Math.abs(screen.y)<.8&&Math.abs(screen.z)<1,region.id+' is cropped')
        }
      }
      orbit.yaw+=.68;orbit.x-=70;orbit.d*=.5
      assert.equal(above(orbit,aspect).region,region)
      assert.equal(atlasRegion(orbit),region)
    }
    assert.deepEqual(above(schoolOrbit(),aspect),plain)
  }
})

test('Every local shortcut opens its own camera in full colour under its parent menu',()=>{
  for(const region of regions)for(const [id] of region.places){
    const orbit=viewpoint(id)
    assert.equal(atlasRegion(orbit),region,id)
    const camera=above(orbit,1.8)
    assert.equal(camera.region,undefined,id)
    assert.ok([camera.x,camera.y,camera.z,camera.fov].every(Number.isFinite),id)
  }
  for(const [id,parent] of [['dorm','east'],['gallery','culture'],['courts','culture'],
    ['teaching','teaching'],['avenue','leisure'],['gatePlan','leisure'],['aLayout','leisure']]){
    assert.equal(atlasRegion(viewpoint(id))?.id,parent,id)
  }
})
