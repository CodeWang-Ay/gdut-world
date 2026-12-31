import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {valleyBridge as bridge} from '../src/valleyBridge.js'
import {groveGround,groveStart,grovePath,sidePath,fireNodes,flights,sideFlights,stepLevel,pinkTrees,
  groveBackdrop,inPinkGrove,entrance,north} from '../src/pinkGrovePlan.js'
import {buildInnovationValley} from '../src/innovationValley.js'
import {buildEastArcade} from '../src/eastArcade.js'
import {districtAt} from '../src/campusUI.js'
import {outdoor} from '../src/campus.js'
import {junctions,nearestLane,routeTo} from '../src/campusPlan.js'

const scene=new Group(),valley=buildInnovationValley(scene),arcade=buildEastArcade(scene)
function sample(points,visit){
  for(let j=1;j<points.length;j++){
    const [x,z]=points[j-1],[u,v]=points[j],n=Math.ceil(Math.hypot(x-u,z-v)/.12)
    for(let i=0;i<=n;i++)visit(x+(u-x)*i/n,z+(v-z)*i/n)
  }
}

test('教六 · both stair flights and the curved walk reach the plaza without hitting piers or trunks',()=>{
  assert.equal(districtAt(groveStart.x,groveStart.z),'pinkGrove')
  assert.equal(stepLevel(12,flights),stepLevel(12,sideFlights))
  assert.ok(pinkTrees.length>=36)
  const trees=pinkTrees.concat(groveBackdrop)
  for(const path of [grovePath,sidePath]){
    let previous=0,top=0
    sample(path,(x,z)=>{
      const h=groveGround(x,z)
      assert.ok(Math.abs(h-previous)<.15,'vertical gap at '+[x,z])
      previous=h;top=Math.max(h,top)
      assert.ok(outdoor(x,z,.38)&&!valley.blocked(x,z,.38)&&!arcade.blocked(x,z,.38))
      assert.ok(trees.every(t=>Math.hypot(x-t.x,z-t.z)>1.32))
    })
    assert.ok(top>2.4)
  }
  assert.deepEqual(grovePath.at(-1),[1030,434])
  const [u,v]=sidePath.at(-1)
  assert.ok(grovePath.some(([x,z])=>Math.hypot(x-u,z-v)<.45))
})

test('教六 · pedestrians can enter the flower slope while the fire lane stays clear for traffic',()=>{
  const [x,z]=entrance(6)
  assert.ok(inPinkGrove(x,z)&&outdoor(x,z))
  for(const kind of ['car','bike'])assert.ok(!outdoor(x,z,.38,kind))
  const route=routeTo(...junctions.pinkGrove,'fireNorth')
  assert.ok(route.includes(junctions.fireBend))
  sample(Object.values(fireNodes),(u,v)=>{
    assert.ok(nearestLane(u,v).d<.001)
    assert.ok(outdoor(u,v,1.2,'car')&&!valley.blocked(u,v,1.2)&&!arcade.blocked(u,v,1.2))
    assert.equal(groveGround(u,v),0)
  })
})

test('the pink canopy extends behind the crest, with the fire lane and bridge approach open',()=>{
  const back=pinkTrees.filter(t=>t.z<north(t.x))
  assert.ok(back.length>=5)
  assert.ok(Math.min(...back.map(t=>t.x))<=1051&&Math.max(...back.map(t=>t.x))>1080)
  assert.ok(groveBackdrop.some(t=>t.x<1049.5&&t.z>437))
  for(const t of pinkTrees){
    assert.ok(t.x>=1049.5)
    assert.ok(t.x<1091.55)
    assert.ok(t.z<435.5||t.x<=1068.4||t.x>=1075.8)
    assert.ok(!groveBackdrop.some(g=>Math.hypot(g.x-t.x,g.z-t.z)<2))
  }
})

test('教六 · 高架旁一路到消防通道弯角都是花树，西端保留绿树带',()=>{
  for(let x=1050;x<=1091;x++){
    assert.ok(pinkTrees.some(t=>Math.hypot(t.x-x,t.z-407)<t.r),'missing flowers near '+x)
  }
  assert.ok(groveBackdrop.every(t=>t.x<1049.5))
  assert.ok(groveBackdrop.some(t=>t.x<1049.5&&t.z<416))
})

test('the institute stair meshes follow both flights and leave the lower entrance clear',()=>{
  scene.updateMatrixWorld(true)
  const {lowerX,upperX,turnZ,head}=bridge
  const down=new Vector3(0,-1,0)
  for(const lateral of [-.55,0,.55]){
    const a=lowerX+lateral,b=upperX+lateral
    let h=0
    sample([[a,head+1.9],[a,turnZ],[b,turnZ],[b,head+1.9]],(x,z)=>{
      const y=valley.height(x,z,h)
      h=y===undefined?0:y
      assert.ok(Number.isFinite(h)&&!arcade.blocked(x,z,.24))
      const ray=new Raycaster(new Vector3(x,h+1.6,z),down,0,1.9)
      const hit=ray.intersectObject(scene)[0]
      assert.ok(hit&&Math.abs(hit.point.y-h)<.2,'obstructed tread at '+[x,z])
    })
    assert.equal(h,bridge.y)
  }
})

test('the 2F gallery covers only the inner flight and the inner side of the landing',()=>{
  scene.updateMatrixWorld(true)
  const {lowerX,upperX,back,bend,head,left,right,midY,flightWidth}=bridge
  const ray=new Raycaster(new Vector3(),new Vector3(0,1,0),0,3)
  function checkCover(x,z){
    const height=midY*Math.min(1,(head-z)/(head-bend))
    ray.ray.origin.set(x,height+1.62,z)
    const hit=ray.intersectObject(scene)[0]
    assert.ok(hit&&hit.point.y>=height+2.1&&hit.point.y<=bridge.y,'missing or low cover at '+[x,z])
  }
  for(const z of [back+.2,bridge.turnZ,bend-.2]){
    sample([[bridge.edge+.2,z],[right-.22,z]],checkCover)
    sample([[left+.22,z],[bridge.edge-.22,z]],(x,z)=>{
      ray.ray.origin.set(x,midY+1.1,z)
      assert.equal(ray.intersectObject(scene).length,0,'roof still over open turn at '+[x,z])
    })
  }
  for(const dx of [-flightWidth/2+.2,0,flightWidth/2-.2]){
    sample([[lowerX+dx,bend],[lowerX+dx,head-.12]],checkCover)
    sample([[upperX+dx,bend+.15],[upperX+dx,head-.12]],(x,z)=>{
      ray.ray.origin.set(x,bridge.y+.04,z)
      assert.equal(ray.intersectObject(scene).length,0,'covered upper flight at '+[x,z])
    })
  }
})
