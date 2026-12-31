import assert from 'node:assert/strict'
import test from 'node:test'
import {Group,Matrix4} from 'three'
import {buildInnovationValley} from '../src/innovationValley.js'
import {stairs,stairHeight,stairGates,valleyStairs} from '../src/valleyStairs.js'
import {hallKit} from '../src/campusHallKit.js'
import {inspectionCamera,thirdPersonCamera} from '../src/playerCamera.js'

test('following either direction along a flight keeps the camera clear of the avatar',()=>{
  const t=stairs[0]
  for(const yaw of [Math.PI/2,-Math.PI/2]){
    const p={x:t.x,z:t.z+t.s*8.86,yaw,ground:1,pitch:0}
    const camera=inspectionCamera(p,{angle:0,height:1.45,pitch:0,distance:2.05,traceSteps:true},
      thirdPersonCamera(p),stairHeight,true)
    assert(Math.abs(camera.x-p.x)>2)
    assert(Math.abs(camera.y-2.45)<.001)
  }
})

test('rendered stair slabs and handrails follow the two-metre rise of each half flight',()=>{
  const k=hallKit(new Group(),'stairs',0,0)
  valleyStairs(k);k.finish()
  const m=new Matrix4(),slabs=[0,0],rails=[0,0]
  k.group.traverse(mesh=>{
    if(!mesh.isInstancedMesh||mesh.geometry.type!=='BoxGeometry')return
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,m)
      const [run,rise]=m.elements
      if(Math.abs(run-5.2)>.001||Math.abs(Math.abs(rise)-2)>.001)continue
      const thickness=m.elements[10]
      if(Math.abs(thickness-1.72)<.001)slabs[Number(rise>0)]++
      if(Math.abs(thickness-.071)<.001)rails[Number(rise>0)]++
    }
  })
  const flights=stairs.reduce((n,s)=>n+s.n-1,0)
  assert.deepEqual(slabs,[flights,flights])
  assert.deepEqual(rails,[6*flights,6*flights])
})

test('all twenty external staircases ascend and descend through each corridor gate',()=>{
  assert.equal(stairs.length,20)
  const floors=new Map(),valley=buildInnovationValley(new Group())
  for(const t of stairs){
    const [a,b]=t.gate,west=(a+b)/2,east=t.x+3.5
    assert(stairGates(t.z,t.s).some(([l,r])=>a===l&&b===r))
    assert.deepEqual(stairGates(t.z,-t.s),[])
    let y=0
    const path=[[west,6.55],[west,8.86],[east,8.86],[east,10.58],[west,10.58],[west,6.55]]
    function follow(points){
      for(let j=1;j<points.length;j++){
        const [u,v]=points[j-1],[a,b]=points[j],n=Math.ceil(Math.hypot(a-u,b-v)/.16)
        for(let i=0;i<=n;i++){
          const x=u+(a-u)*i/n,z=t.z+t.s*(v+(b-v)*i/n)
          let next=valley.height(x,z,y,.4)
          if(next===undefined&&!valley.blocked(x,z,.4))next=0
          assert(Number.isFinite(next)&&Math.abs(y-next)<.08,`x=${x} z=${z}, ${y} → ${next}`)
          y=next
        }
      }
    }
    for(let i=1;i<t.n;i++){
      follow(path);assert.equal(y,4*i)
    }
    floors.set(t.building,t.n)
    path.reverse()
    for(let i=t.n-2;i>=0;i--){
      follow(path);assert.equal(y,4*i)
    }
  }
  assert.deepEqual([...floors.keys()].sort(),[3,4,5,6])
})

test('rails, empty flights and unconnected landings stop lateral shortcuts',()=>{
  for(const {x,z,s,n,gate} of stairs){
    const sample=(u,d,h)=>stairHeight(x+u,z+s*d,h)
    assert.equal(sample(0,8,0),null)
    assert.equal(sample(0,8.86,0),null)
    assert.equal(sample(0,8.86,1),1)
    assert.equal(sample(0,9.72,1),null)
    assert.equal(sample(0,10.58,1),null)
    assert.equal(sample(0,10.58,3),3)
    assert.equal(sample(0,11.44,3),null)
    assert.equal(sample(3.5,9.72,0),null)
    assert.equal(sample(3.5,9.72,2),2)
    assert.equal(sample(-2.52,10.58,0),null)
    assert.equal(sample(-2.52,8.86,4*(n-1)),null)
    assert.equal(stairHeight(gate[0]+.9,z+s*8,4*(n-1)),4*(n-1))
    assert.equal(sample(0,7.8,0),undefined)
  }
})
