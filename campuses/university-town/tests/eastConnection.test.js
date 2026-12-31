import {crossingHeight,gradedPlane} from '../src/eastGrade.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {junctions,routeTo,segments} from '../src/campusPlan.js'
import {outdoor} from '../src/campus.js'
import {buildEastCrossing,deckAt} from '../src/eastCrossing.js'
import {buildEastArcade} from '../src/eastArcade.js'
import {valleyWalk,valleyStop,valleyStoneBack} from '../src/valleyEntrance.js'
import {buildInnovationValley,valleyBlocks} from '../src/innovationValley.js'
import {buildEngineeringQuad} from '../src/engineeringQuad.js'
import {buildLibraryGrounds} from '../src/libraryGrounds.js'
import {buildCampusLibrary} from '../src/campusLibrary.js'
import {rotatePoint} from './libraryRotation.js'
import {above,districtAt,districtOrbit} from '../src/campusUI.js'

const scene=new Group()
const crossing=buildEastCrossing(scene),valley=buildInnovationValley(scene)
const library=buildCampusLibrary(scene)
const areas=[crossing,valley,buildEastArcade(scene),buildLibraryGrounds(scene),buildEngineeringQuad(scene)]
function follow(points,ground=0,r=.235){
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i],n=Math.max(1,Math.ceil(Math.hypot(u-x,v-z)/.13))
    for(let j=0;j<=n;j++){
      const a=x+(u-x)*j/n,b=z+(v-z)*j/n
      assert(outdoor(a,b,r)&&!areas.some(o=>o.blocked(a,b,r)),'blocked at '+[a,b])
      const y=library.height(a,b,ground,r)
      assert(y!==null&&Math.abs(y-ground)<.18,'step at '+[a,b])
      ground=y
    }
  }
  return ground
}

test('East 9 cycle turns meet both straight lanes and leave the zebra visible',()=>{
  const turns=scene.getObjectByName('东九南门 · 骑行道双弯')
  scene.updateMatrixWorld(true)
  for(const side of [-1,1]){
    const path=[410,398,382,368,361].map(z=>[1000+side*6.54,z])
    for(let i=0;i<=16;i++){
      const a=i*Math.PI/32,dx=10.94-4.4*Math.cos(a)
      path.push([1000+side*dx,355.2-4.4*Math.sin(a)+(side>0?dx/18*Math.sin(a)**2:0)])
    }
    path.push([1000+side*18,350.8+(side>0?1:0)])
    follow(path,0,.42)
    for(const [x,z] of path){
      const hit=new Raycaster(new Vector3(x,1,z),new Vector3(0,-1,0)).intersectObject(turns)[0]
      assert(hit&&Math.abs(hit.point.y-crossingHeight(x,z)-.037)<.01)
      assert(turns.geometry.attributes.color.getZ(hit.face.a)>.45)
    }
    for(let i=0;i<4;i++){
      const ray=new Raycaster(new Vector3(1000+side*(i+.5),1,354.5),new Vector3(0,-1,0))
      assert(ray.intersectObject(turns.parent,true)[0].point.y>.05)
    }
  }
})

test('East 8 routes pass under the ring road with room for traffic on both levels',()=>{
  for(const name of ['valley','rail','lib']){
    const path=routeTo(...junctions.dorm,name)
    assert(path.includes(junctions.n10)&&path.includes(junctions.under))
    assert.equal(follow(path,0,.96),0)
  }
  assert(deckAt(1000).y>7)
  assert(deckAt(1260).z<deckAt(1000).z)
  assert(!crossing.blocked(989,386,.235))
  for(const x of [989,1011])for(const z of [378,394])assert(crossing.blocked(x,z,.235))
})
test('the campus streets stay clear of the supports and new landscaping',()=>{
  for(const {x,z,u,v,length,a,b} of segments){
    if(Math.max(x,u)<670||Math.max(z,v)<306)continue
    for(let i=0;i<=length;i+=.68){
      const X=x+i*(u-x)/length,Z=z+i*(v-z)/length
      assert(!areas.some(o=>o.blocked(X,Z,2.6)),a+' / '+b+' at '+[X,Z])
    }
  }
})
test('the covered east-west walk connects to the engineering halls in both directions',()=>{
  assert.equal(follow([[1000,568],[1292,568],[1292,952]],0,.78),0)
  assert.equal(follow([[1292,951],[1292,452]],0,.78),0)
  for(const [x,z] of valleyBlocks)assert(valley.blocked(x,z,.25))
})
test('walk south through all the courts, reach the library via the north plaza, then return',()=>{
  const north=library.bases.north
  const trail=[junctions.n10,junctions.under,junctions.art,...valleyWalk(),north,...library.path({x:north[0],z:north[1],ground:0}).map(([x,z])=>[x,z])]
  assert.equal(follow(trail),4.9)
  assert.equal(follow(trail.reverse(),4.9),0)
  assert.equal(library.height(1115,726,0),0)
})
test('the sheltered passage continues past the signs on both plazas',()=>{
  assert.equal(follow([rotatePoint(1105,772),rotatePoint(1105,664)],0,.78),0)
  assert.equal(follow([rotatePoint(1059,734.7),rotatePoint(1170,734.7)],0,.78),0)
})
test('all eight outside stairs reach the terrace and can be descended',()=>{
  for(const side of [-1,1]){
    for(const off of side===1?[-18.2,0,18.2]:[-17.64,9.72,35.46]){
      const x=1115+off+(off===0?0:1.48)
      const flight=library.groundPlan.flights.find(f=>f.nz===side&&f.u===off)
      const trail=Array.from({length:33},(_,i)=>{
        const d=flight.depth+1-(flight.depth+1.44)*i/32
        return rotatePoint(x+flight.shift(d),726.2+side*(flight.extent+d))
      })
      assert.equal(follow(trail),4.9)
      assert.equal(follow(trail.reverse(),4.9),0)
    }
    if(side===-1)for(const off of [-20.45,-.15]){
      const z=726.2+off+(off===-.15?0:1.52)
      const trail=[rotatePoint(1115+side*53,z),rotatePoint(1115+side*40,z)]
      assert.equal(follow(trail),4.9)
      assert.equal(follow(trail.reverse(),4.9),0)
    }
  }
})
test('local aerial presets keep the orientation of the reference photos on narrow screens',()=>{
  for(const [x,z,key] of [[1127,636,'valley'],[1000,409,'crossing'],[1115,769,'library'],[1248,727,'avenue']]){
    assert.equal(districtAt(x,z),key)
    const o=districtOrbit(key)
    for(const aspect of [.52,1.78]){
      const p=above(o,aspect)
      assert(p.local&&p.aerial&&p.zone===key&&p.yaw===o.yaw&&p.y>65)
      assert(p.fov<95)
    }
  }
})

test('the road and cycle lanes under the decks are level from junction to junction',()=>{
  for(let z=346;z<=418;z+=.25){
    for(const x of [989,991.5,993.5,996,1000,1004,1006.5,1008.5,1011])
      assert.equal(crossingHeight(x,z),0)
    for(const x of [993.5,1000,1006.5])assert(!crossing.blocked(x,z,.96))
  }
  // The bollards outside the spans must still block movement on flat ground.
  for(const x of [991.06,1008.94])for(const z of [356,407])
    assert(crossing.blocked(x,z,.235))
})

test('rendered terrain follows the road elevations',()=>{
  const g=gradedPlane(904,648,2048,1536)
  const {position}=g.attributes
  for(let i=0;i<position.count;i++){
    const y=crossingHeight(904+position.getX(i),648+position.getZ(i))
    assert(Math.abs(y-position.getY(i))<.00001)
  }
  g.dispose()
})

test('教三 garden connects the north gallery, west terrace and south stepping stones',()=>{
  // The palm bed cuts across the north rim. Follow the paved U around
  // the central lawn, keeping to the inside of the red seat.
  function gardenWalk(points){
    for(let j=1;j<points.length;j++){
      const [x,z]=points[j-1],[u,v]=points[j]
      for(let i=0;i<=80;i++){
        const a=x+(u-x)*i/80,b=z+(v-z)*i/80
        assert.equal(valley.height(a,b,4,.35),4,'garden blocked at '+[a,b])
      }
    }
  }
  const walk=[]
  for(let i=0;i<=30;i++){
    const a=-Math.PI/4+i*Math.PI/24
    const r=5.65-.7*Math.max(0,1-Math.abs(a-1)*2)
    walk.push([1163.94+r*Math.cos(a),603.73+r*Math.sin(a)])
  }
  gardenWalk([[1178.4,589],[1178.4,591.7],[1172,599.4],...walk])
  gardenWalk([[1161.8,608.7],[1161.24,610.2],[1160.35,613.45]])
  assert(valley.blocked(1193.5,590.47))
})

test('the fifth court has a clear promenade, two boardwalk entrances and an east exit',()=>{
  const walk=points=>follow(points.map(([u,v])=>[1148+(u-385)*.03,532+(v-125)*.04]),0,.35)
  assert.equal(walk([[370,307],[1370,297],[1520,196]]),0)
  assert.equal(walk([[370,623],[562,620],[709,565],[843,635],[1090,616],[1290,599],[1550,667]]),0)
  assert.equal(walk([[595,310],[601,485],[672,567]]),0)
  assert.equal(walk([[1450,262],[1450,342],[1326,461],[1300,605]]),0)
  assert(valley.blocked(1161.29,536.82,.25)) // west bench
})

test('the two faces of the valley stone have independent, readable inscriptions',()=>{
  const stone=scene.getObjectByName('工大创谷 · 题名石')
  stone.updateWorldMatrix(true,false)
  const {x,z}=valleyStoneBack
  assert(!valley.blocked(x,z,.8))
  for(const [side,start,index] of [[1,z,1],[-1,valleyStop[1],0]]){
    const hits=[-1,0,1].map(dx=>new Raycaster(new Vector3(x-side*dx,1.1,start),new Vector3(0,0,side)).intersectObject(stone)[0])
    assert(hits.every(hit=>hit.face.materialIndex===index))
    assert(hits[0].uv.x<hits[1].uv.x&&hits[1].uv.x<hits[2].uv.x)
  }
  const night=scene.getObjectByName('工大创谷 · 题名石夜灯')
  assert.equal(night.children[0].material[1].visible,false)
})

test('the entrance stone and flowerbed are solid with clear approaches on both sides',()=>{
  assert(valley.blocked(1127,635.6))
  assert(valley.blocked(1127,639.5))
  assert(!valley.blocked(...valleyStop,.8))
  assert.equal(follow([junctions.valley,valleyStop],0,.8),0)
  for(const side of [-1,1]){
    const lane=valleyWalk(side)
    assert.equal(follow(lane,0,.78),0)
    assert.equal(follow(lane.reverse(),0,.78),0)
  }
})
