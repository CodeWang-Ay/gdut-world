import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {hallKit} from '../src/campusHallKit.js'
import {twinBuildings} from '../src/twinPlan.js'
import {buildTwinStair,twinClimb,twinStairHeight} from '../src/twinStairs.js'

const tower=twinBuildings[0].towers[1]
const at=(x,z,h=0,r)=>twinStairHeight(tower,tower.x+x,tower.z+z,h,r)

test('five floors connect by four reversible switchbacks through the same north gallery',()=>{
  for(const radius of [.235,.4]){
    let h=0
    for(const dir of [1,-1]){
      const route=twinClimb(tower)
      if(dir<0)route.reverse()
      for(let level=0;level<4;level++){
        const start=h
        for(let j=1;j<route.length;j++){
          const [x,z]=route[j-1],[u,v]=route[j],steps=Math.ceil(Math.hypot(u-x,v-z)/.125)
          for(let i=1;i<=steps;i++){
            const px=x+(u-x)*i/steps,pz=z+(v-z)*i/steps
            const y=twinStairHeight(tower,px,pz,h,radius)
            if(y===undefined){
              assert(pz<tower.z-5.25)
              assert.equal(h%4,0)
            }else{
              assert(Number.isFinite(y)&&Math.abs(y-h)<.06&&dir*(y-h)>=0)
              h=y
            }
          }
        }
        assert.equal(h,start+dir*4)
      }
    }
    assert.equal(h,0)
  }
})

test('the stair rejects shortcuts through the central rail, landing edges and roof',()=>{
  assert.equal(at(0,-5.26),undefined)
  assert.equal(at(0,-5.25),0)
  assert.equal(at(1,-2.78),null)
  assert.equal(at(-1,-2.78,16),null)
  assert.equal(at(0,-3.9,20),null)
  assert.equal(at(0,3.9,0),null)
  for(const y of [0,4,8,12]){
    assert.equal(at(0,3.9,y+2),y+2)
    assert.equal(at(0,5.3,y+2),null)
    assert.equal(at(0,2.5,y+2),null)
    assert.equal(at(-1,0,y+3),null)
    assert.equal(at(1,0,y+1),null)
    for(const side of [-1,1]){
      assert.equal(at(side*2.22,-3.9,y),null)
      assert.equal(at(side*1.65,-5,y),null)
    }
  }
})

test('rendered tread tops follow the walking surface and keep the switchbacks clear overhead',()=>{
  const scene=new Group(),k=hallKit(scene,'教二',0,0)
  buildTwinStair(k,tower)
  k.finish()
  scene.updateMatrixWorld(true)
  const ray=new Raycaster()
  for(const [x,z,y] of [[0,-4,0],[0,4,2],[0,-4,16],[-1,0,5],[1,0,7],[-1,-2,12.23],[1,-2,15.77]]){
    const position=new Vector3(tower.x+x,at(x,z,y)+1.65,tower.z+z)
    ray.set(position,new Vector3(0,-1,0))
    const below=ray.intersectObject(scene)[0]
    assert(below&&Math.abs(below.distance-1.65)<.165)
    ray.set(position,new Vector3(0,1,0))
    const above=ray.intersectObject(scene)[0]
    assert(above&&above.distance>1.5)
  }
})
