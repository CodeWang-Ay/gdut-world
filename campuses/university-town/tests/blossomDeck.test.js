import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Matrix4} from 'three'
import {buildInnovationValley} from '../src/innovationValley.js'
import {blossomDeck,onBlossomDeck} from '../src/blossomDeck.js'
import {bankHeight} from '../src/pinkGrovePlan.js'
import {buildFlightCollision} from '../src/flightCollision.js'

const scene=new Group(),valley=buildInnovationValley(scene)
const {x,y,north,south,west,east}=blossomDeck

test('教六 · climb the west stair, walk to the blossom lookout and return to ground level',()=>{
  const flight=[[1032,468.45],[1032,466.14],[1039,466.14],[1039,464.42],[1032,464.42],[1032,468.45]]
  const route=[...flight,...flight,[x,468.45],[x,north+.56]]
  function follow(points,ground){
    for(let j=1;j<points.length;j++){
      const [u,v]=points[j-1],[a,b]=points[j],n=Math.ceil(Math.hypot(a-u,b-v)/.15)
      for(let i=1;i<=n;i++){
        const px=u+(a-u)*i/n,pz=v+(b-v)*i/n
        let h=valley.height(px,pz,ground,.4)
        if(h===undefined&&!valley.blocked(px,pz,.4))h=0
        assert(Number.isFinite(h)&&Math.abs(h-ground)<.1,'blocked at '+[px,pz,ground])
        ground=h
      }
    }
    return ground
  }
  assert.equal(follow(route,0),y)
  assert.equal(follow(route.reverse(),y),0)
  assert.match(valley.location({x,z:north+.56,ground:y}),/赏花观景台/)
  assert(onBlossomDeck(x,north+.56,y))
})

test('the end rail spans all four bars, with only the third-floor entrance open',()=>{
  const matrix=new Matrix4(),levels=[]
  scene.traverse(mesh=>{
    if(!mesh.isInstancedMesh||mesh.geometry.type!=='CylinderGeometry')return
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,matrix)
      const e=matrix.elements
      if(Math.abs(e[12]-x)<.01&&Math.abs(e[14]-north)<.12&&Math.abs(e[4])>4.25)levels.push(e[13])
    }
  })
  assert.equal(levels.filter(h=>h>y&&h<y+1.2).length,4)
  for(const u of [west+.1,east-.1])assert.equal(valley.height(u,451,y),null)
  for(let u=west;u<=east;u+=.1)assert.equal(valley.height(u,north+.17,y),null)
  for(const h of [4,12])assert.equal(valley.height(x,south+.1,h),null)
  assert.equal(valley.height(x,south+.1,y),y)
})

test('the grove, the road and the open space between the piers stay accessible below',()=>{
  for(let z=north;z<south;z+=.15){
    const ground=bankHeight(x,z)
    assert.equal(valley.height(x,z,ground),undefined)
    assert.equal(valley.blocked(x,z,.4),false)
    assert(!onBlossomDeck(x,z,ground))
  }
  for(const u of [x-1.72,x+1.72]){
    for(const z of [441.2,445.9,456.1,464.4])assert(valley.blocked(u,z))
    for(let z=447.2;z<454.8;z+=.2)assert(!valley.blocked(u,z,.4))
  }
})

test('the drone can cross beneath the lookout but cannot fly through the slab',()=>{
  const fly=buildFlightCollision(scene),p={x:x-8,y:4,z:451}
  fly(p,8,0,0)
  assert.equal(p.x,x)
  fly(p,0,16,0)
  assert(p.y>y-1&&p.y<y)
  p.y=14
  fly(p,0,-16,0)
  assert(p.y>y&&p.y<y+.5)
})
