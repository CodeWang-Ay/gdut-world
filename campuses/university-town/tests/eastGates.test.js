import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Raycaster,Scene,Vector3} from 'three'
import {eastGates,eastWestGate,northGate,northeastGate,northeastBooth} from '../src/eastGatePlan.js'
import {northeastLane} from '../src/northeastAccess.js'
import {buildEastGates} from '../src/eastGates.js'
import {junctions,routeTo,boundary,inside} from '../src/campusPlan.js'
import {outdoor} from '../src/campus.js'
import {above,districtAt,viewpoint} from '../src/campusUI.js'

test('East directory keeps the West gate and both northern gates tappable on narrow screens',()=>{
  for(const [width,height] of [[320,680],[390,844],[1520,900]]){
    const view=above(viewpoint('eastMap'),width/height)
    const camera=new PerspectiveCamera(view.fov,width/height,1.5,12000)
    camera.position.set(view.x,view.y,view.z)
    camera.rotation.set(view.pitch,view.yaw,0,'YXZ')
    camera.updateMatrixWorld()
    for(const {center:[x,z],key} of eastGates){
      const point=new Vector3(x,5.85,z).project(camera)
      const left=(1+point.x)*width/2,top=(1-point.y)*height/2
      assert(Math.abs(point.z)<1&&left>=24&&left<=width-24&&top>=48&&top<=height-32,key+' on '+width)
    }
  }
})

test('East routes reach the proper gate and return to the same crossroads',()=>{
  for(const [gate,from,via,to] of [
    [northGate,'clinicCross','n15','northApron'],
    [northeastGate,'bend','eastFork','northeastApron'],
    [eastWestGate,'n5','n1','westJunction']
  ]){
    const route=routeTo(...junctions[from],to)
    assert.deepEqual(route.slice(-3),[junctions[via],gate.center,junctions[to]])
    assert.deepEqual(routeTo(...junctions[to],from).slice(-3),[gate.center,junctions[via],junctions[from]])
    assert.equal(districtAt(...gate.world(0,13)),'eastMap')
    if(gate.depth){
      const i=boundary.indexOf(gate.posts[0])
      assert(i>=0&&boundary[i+1]===gate.posts[1])
      assert(!inside(...junctions[to],boundary))
      // Beyond the apron the gate now joins the perimeter road.
      assert(outdoor(...gate.world(0,-gate.depth-3),1.08,'car'))
      assert(!outdoor(...gate.world(0,-55)))
      assert(!outdoor(...gate.world(gate.half+1,-3)))
    }
  }
})

test('all three gates keep both lanes open and the fence ends and booth solid',()=>{
  const scene=new Scene()
  buildEastGates(scene)
  scene.updateMatrixWorld(true)
  for(const g of eastGates){
    const booth=g===northeastGate?[northeastBooth.x,northeastBooth.z]:[7.18,1.72]
    for(const sign of [-1,1]){
      const lane=sign*(g===northeastGate?northeastLane:1)
      for(const [r,kind] of [[.25,null],[.4,'bike'],[1.08,'car']]){
        for(let d=-8;d<=13;d+=.25){
          assert(outdoor(...g.world(lane,d),r,kind),g.name+' at '+[lane,d]+' for '+kind)
        }
        assert(!outdoor(...g.world(sign*g.half,0),r,kind))
        assert(!outdoor(...g.world(...booth),r,kind))
        if(g===northeastGate){
          // Both ends of the raised island must allow for the traveller's radius.
          assert(!outdoor(...g.world(0,sign*(3.5+r-.05)),r,kind))
          assert(outdoor(...g.world(0,sign*(3.5+r+.05)),r,kind))
        }
      }
      const [x,z]=g.world(lane,7),[u,v]=g.world(lane,-7)
      const ray=new Raycaster(new Vector3(x,1.65,z),new Vector3(u-x,0,v-z).normalize(),0,14)
      assert.equal(ray.intersectObjects(scene.children,true).length,0)
      const [a,b]=g.world(sign*g.half,0)
      const pier=new Raycaster(new Vector3(a,1.65,b),new Vector3(0,1,0),0,6)
      assert(pier.intersectObjects(scene.children,true).length)
    }
  }
})
