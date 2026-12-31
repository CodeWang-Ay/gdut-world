import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Scene,Vector3} from 'three'
import {buildEastNorth} from '../src/eastNorth.js'
import {clinic,clinicWings,clinicCars,eastStop,facultyHomes,marketSite,northDorms,northSites} from '../src/eastDirectory.js'
import {outdoor} from '../src/campus.js'
import {junctions,nearestLane} from '../src/campusPlan.js'
import {districtAt} from '../src/campusUI.js'

const scene=new Scene()
buildEastNorth(scene)
scene.updateMatrixWorld(true)
function roof(x,z){
  const ray=new Raycaster(new Vector3(x,60,z),new Vector3(0,-1,0))
  return ray.intersectObjects(scene.children,true)[0]?.point.y??0
}

test('Faculty 1 stands south of 2 and 3, with a clear break between the north houses',()=>{
  const [one,two,three]=facultyHomes.map(h=>h.site)
  assert(two[1]===three[1]&&two[1]<junctions.n16[1]&&junctions.n16[1]<one[1])
  const left=two[0]+two[2]/2,right=three[0]-three[2]/2
  assert(left<right&&one[0]<right)
  assert.equal(roof((left+right)/2,two[1]),0)
  assert(outdoor((left+right)/2,two[1]))
  for(const {site:[x,z,w],units} of facultyHomes){
    assert(roof(x,z)>20)
    for(let i=0;i<units;i++){
      const tower=x-w/2+(i+.5)*w/units
      assert(roof(tower,z-8)>roof(x,z)+2)
    }
  }
  assert(roof(...one)<roof(...two))
})

test('East 14, 13 and 12 align at the east end with three open wells per dorm',()=>{
  let last=facultyHomes[0].site[1]
  const end=northDorms[0][0]+northDorms[0][2]/2
  for(const [x,z,w] of northDorms){
    assert(z>last&&z<junctions.n5[1])
    last=z
    assert.equal(x+w/2,end)
    for(const u of [x-w/3,x,x+w/3]){
      assert.equal(roof(u,z),0)
      assert(roof(u,z-6)>20&&roof(u,z+6)>20)
    }
    for(const t of [-.46,-.18,.18,.46])assert(roof(x+t*w,z)>24)
  }
})

test('Clinic is northwest of the market with an open court and parking to its east',()=>{
  const [x,z,w,d]=clinic
  assert(x<marketSite[0]&&z+d/2<marketSite[1]-marketSite[3]/2)
  assert(z-d/2>junctions.clinicNorth[1])
  assert.equal(roof(x,z-3),0)
  for(const [u,v] of clinicWings){
    assert(roof(u,v)>7)
    assert(!outdoor(u,v))
  }
  for(const [u,v] of clinicCars){
    assert(u>x+w/2&&u<junctions.n15[0])
    assert(!outdoor(u,v))
  }
  assert(outdoor(x+w/2+9,z))
})

test('All seven roof pins lead to the entrance walk clear of traffic',()=>{
  for(const block of northSites){
    const {x,z,label}=eastStop(block,outdoor)
    const lane=nearestLane(x,z)
    assert.equal(x,block[0],label)
    assert(block===northDorms[2]?z<block[1]-block[3]/2:z>block[1]+block[3]/2,label)
    assert(lane.d>lane.s.width/2+.45,label)
    assert.equal(districtAt(x,z),'faculty',label)
  }
})
