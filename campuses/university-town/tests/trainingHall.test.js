import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3,PerspectiveCamera} from 'three'
import {techBlocks,techStart,stairAxis,eastLab,northLab,frontLab,driveAxis} from '../src/techPlan.js'
import {hallWest,galleryEast,galleryAxis} from '../src/teachingShift.js'
import {above,districtAt,districtOrbit} from '../src/campusUI.js'
import {buildInnovationValley} from '../src/innovationValley.js'
import {outdoor} from '../src/campus.js'
import {buildEastArcade} from '../src/eastArcade.js'
import {training} from '../src/teachingDirectory.js'
import {trainingHeight,trainingExit} from '../src/trainingHall.js'

test('科创实训楼 A 栋 has a clear central passage between solid wings',()=>{
  const [x,z,,depth]=training
  const arcade=buildEastArcade(new Group())
  for(const u of [x-4,x,x+4]){
    for(let v=z-depth/2-1;v<=445;v+=.25){
      assert(outdoor(u,v,.45)&&!arcade.blocked(u,v,.45),u+','+v)
    }
  }
  for(const u of [x-21,x+13])assert(!outdoor(u,z,.4))
  assert(arcade.blocked(stairAxis,442,.4))
  assert(arcade.blocked(x+6.62,z+7.7,.4))
})

test('科技楼 keeps the light court open between the stepped roofs and the staggered east wings',()=>{
  const scene=new Group()
  const arcade=buildEastArcade(scene)
  scene.updateMatrixWorld(true)
  function heights(x,z){
    const ray=new Raycaster(new Vector3(x,48,z),new Vector3(0,-1,0))
    return ray.intersectObject(scene).map(hit=>hit.point.y).filter(y=>y>.2)
  }
  // An open courtyard and an actual aperture in the trellis, not a dark roof.
  assert.deepEqual(heights(1261,416),[])
  assert.deepEqual(heights(1204,419),[])
  for(const [x,z] of [[1130,428],[1181,410],[1258,398],[1261,430],[1361.5,380],[1366.5,418]]){
    assert(heights(x,z)[0]>29,[x,z])
  }
  assert.deepEqual(heights(1358.5,407),[])
  assert(outdoor(1358.5,407,.45)&&!arcade.blocked(1358.5,407,.45))
  assert(!outdoor(1361.5,380,.45))
  assert(arcade.blocked(1336.9,394.6,.45))
  // The low landing and three upper galleries sit below a perforated grid.
  const slabs=heights(1204,425).map(y=>Math.round(y*10)/10)
  assert.deepEqual(slabs,[22.2,15.1,8,4])
  assert(heights(1204,425.9)[0]>29)
  assert(heights(1293,428)[0]<12)
})

test('科技楼东翼两栋等距东移，三层平台接回原实训楼及教学连廊',()=>{
  assert.deepEqual(northLab.slice(0,4),[1356,382.5,57,21])
  assert.deepEqual(eastLab.slice(0,4),[1376.5,425.75,93,23.5])
  assert.equal(northLab[0]-northLab[2]/2,galleryEast)
  assert.equal(driveAxis,1248)
  const west=frontLab[0]+frontLab[2]/2,east=eastLab[0]-eastLab[2]/2
  assert.equal(west,1287)
  assert.equal(east-west,43)
  const scene=new Group(),arcade=buildEastArcade(scene)
  scene.updateMatrixWorld(true)
  const ray=(x,y,z,dir,length)=>new Raycaster(new Vector3(x,y,z),new Vector3(...dir),0,length).intersectObject(scene)[0]
  for(const y of [4,8,11.55])for(const x of [west+.4,1292,1305.5,1315,east-.4]){
    assert(Math.abs(ray(x,y+.7,431,[0,-1,0],1)?.point.y-y)<.001,'missing deck at '+[x,y])
  }
  assert.equal(galleryEast-hallWest,4.5)
  for(const x of [hallWest+.1,galleryAxis,galleryEast-.1]){
    assert(!ray(x,8.85,438,[0,0,-1],2.9),'blocked gallery at '+x)
    assert(ray(x,9.55,438,[0,0,-1],3.6),'missing door at '+x)
  }
  for(const x of [1292,hallWest-.3,galleryEast+.3])assert(ray(x,8.85,438,[0,0,-1],1))
  assert(!arcade.blocked(1312.4,394.6,.45))
  assert(!ray(1315,12,403.5,[0,-1,0],10))
  for(const y of [4,8])assert(Math.abs(ray(1339.5,y+.7,403.5,[0,-1,0],1)?.point.y-y)<.001)
})

test('the palm lawn returns to the technology building camera in either orientation',()=>{
  const {x,z}=techStart
  const scene=new Group(),arcade=buildEastArcade(scene),valley=buildInnovationValley(scene)
  assert.equal(districtAt(x,z),'tech')
  assert(outdoor(x,z,.45)&&!arcade.blocked(x,z,.45)&&!valley.blocked(x,z,.45))
  const orbit=districtOrbit('tech')
  for(const aspect of [1.5,.79,390/844]){
    const view=above(orbit,aspect)
    const camera=new PerspectiveCamera(view.fov,aspect,1.5,12000)
    camera.position.set(view.x,view.y,view.z)
    camera.rotation.set(view.pitch,view.yaw,0,'YXZ')
    camera.updateMatrixWorld()
    for(const [cx,cz,w,d] of techBlocks){
      for(const dx of [-w/2,w/2])for(const dz of [-d/2,d/2])for(const h of [0,33]){
        const v=new Vector3(cx+dx,h,cz+dz).project(camera)
        assert(Math.abs(v.x)<1&&Math.abs(v.y)<1&&Math.abs(v.z)<1,[aspect,cx,cz,v.x,v.y])
      }
    }
  }
})

test('the four lanes of the lab entrance stair share a level landing and a clear route back down',()=>{
  for(const offset of [-4.95,-1.65,1.65,4.95]){
    const x=stairAxis+offset
    let y=0
    for(let i=0;i<=100;i++){
      y=trainingHeight(x,445.62-i*.072,y,.4)
      assert(Number.isFinite(y))
    }
    assert.equal(y,4)
    const exit=trainingExit({x,z:438.42,ground:y})
    assert.equal(exit.at(-1)[1],451)
    for(let i=0;i<=100;i++){
      y=trainingHeight(exit[0][0],438.42+i*.072,y,.4)
      assert(Number.isFinite(y))
    }
    assert.equal(y,0)
  }
  assert.equal(trainingHeight(stairAxis,442,2.16),null)
  assert.equal(trainingHeight(stairAxis-1.65,442,0),null)
  assert.equal(trainingHeight(stairAxis,438.44,4),4)
  assert.equal(trainingHeight(stairAxis,437.68,4),null)
})
