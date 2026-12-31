import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Raycaster,Vector3} from 'three'
import {eastCourt,residenceHeight,buildEastInfill,residences} from '../src/eastBridges.js'
import {northCourt,northRows} from '../src/northDormPlan.js'
import {elevenCourt,splitRows} from '../src/splitDormPlan.js'
import {buildNorthDorms} from '../src/northDorms.js'
import {buildSplitDorms} from '../src/splitDorms.js'
import {buildFlightCollision} from '../src/flightCollision.js'
import {outdoor} from '../src/campus.js'
import {crossingHeight} from '../src/eastGrade.js'
import {splitAxis} from '../src/eastDirectory.js'

test('东四至东八及北区楼间门两侧可通行，东十一独立南北门保持原状',()=>{
  const scene=new Scene()
  buildEastInfill(scene)
  buildNorthDorms(scene)
  buildSplitDorms(scene)
  const fly=buildFlightCollision(scene)
  const meshes=[]
  scene.traverseVisible(o=>{if(o.isMesh)meshes.push(o)})
  const ray=(x,z,alongZ,y=1.08)=>new Raycaster(new Vector3(x-(alongZ?1:0),y,z-(alongZ?0:1)),
    new Vector3(alongZ?1:0,0,alongZ?0:1),0,2).intersectObjects(meshes,false)
  assert.deepEqual([eastCourt,elevenCourt,northCourt].map(c=>c.gates.length),[3,2,4])
  for(const court of [eastCourt,elevenCourt,northCourt]){
    for(const {x,z,length,alongZ,railing} of court.walls){
      assert(ray(x,z,alongZ,railing?.76:1.08).length,'缺少围栏 '+[x,z])
      for(let t=-length/2;t<=length/2;t+=.2){
        const u=x+(alongZ?0:t),v=z+(alongZ?t:0)
        assert.equal(residenceHeight(u,v),null,'围栏可穿过 '+[u,v])
        assert(!outdoor(u,v))
      }
    }
    for(const {x,z,alongZ,label,post,outer} of court.gates){
      const offsets=[-1.5,0,1.5]
      if(court!==elevenCourt){
        assert.equal(ray(x,z,alongZ,2.75).length,0,label)
        for(const side of [-1,1]){
          offsets.push(side*(post+outer)/2)
          for(const off of [post,outer,outer+1]){
            const v=z+side*off
            assert(ray(x,v,true,.76).length,'缺少门柱或侧栏 '+[label,x,v])
            assert(!outdoor(x,v),label)
            const p={x:x+1,y:1.6,z:v}
            fly(p,-2,0,0)
            assert(p.x>x,label)
          }
        }
      }
      for(const offset of offsets){
        const u=x+(alongZ?0:offset),v=z+(alongZ?offset:0)
        assert.equal(ray(u,v,alongZ).length,0,label)
        const dx=alongZ?1:0,dz=alongZ?0:1
        const p={x:u-dx,y:crossingHeight(u,v)+1.6,z:v-dz}
        fly(p,2*dx,0,2*dz)
        assert.deepEqual([p.x,p.z],[u+dx,v+dz],label)
        for(let t=-1;t<=1;t+=.1){
          const a=u+(alongZ?t:0),b=v+(alongZ?0:t)
          const h=residenceHeight(a,b)
          assert(h===0||h===undefined&&outdoor(a,b),label+' '+[a,b])
        }
      }
    }
  }
})

test('东十一门洞对准桥下通道，东四南端和东五北端围到东楼梯，北区门洞对准院路',()=>{
  for(const z of [splitRows[0].n,splitRows[0].s]){
    assert.equal(residenceHeight(splitAxis,z),0)
    for(const x of [934,970,1026])assert.equal(residenceHeight(x,z),null)
  }
  for(const z of [residences[2].n,residences[3].s])
    for(let x=1071;x<1145.6;x+=.25)assert.equal(residenceHeight(x,z),null,[x,z].join())
  for(const b of northRows.slice(0,2))
    for(let x=797;x<=905;x+=.2)assert(outdoor(x,b.streetAt(x),1.08,'car'))
})
