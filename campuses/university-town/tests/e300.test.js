import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {makeE300,carLength,carWidth,carHeight,wheelbase} from '../src/e300.js'
import {stock,updateFinish} from '../src/vehicleFinish.js'

function near(x,y,tolerance=.002){
  assert(Math.abs(x-y)<tolerance,`${x} expected to be near ${y}`)
}

test('W214 body, contact patches and axle spacing share metre-scale coordinates',()=>{
  const {root,rearAxle,animate}=makeE300(new Group(),true)
  root.updateMatrixWorld(true)
  const axles=root.getObjectsByProperty('name','车轴')
  const bySide=s=>axles.filter(node=>node.position.x*s>0).sort((a,b)=>a.position.z-b.position.z)
  const [left,right]=[bySide(-1),bySide(1)]
  const bounds=new Box3()
  root.getObjectByName('车身').traverse(mesh=>{
    if(mesh.isMesh&&mesh.name!=='车底阴影')bounds.expandByObject(mesh,true)
  })
  const size=bounds.getSize(new Vector3())
  near(size.z,carLength)
  near(size.x,2.065)
  near(size.y,carHeight)
  near(bounds.min.y,0)
  const paint=root.getObjectByName('曜岩黑 · 车身钣金')
  near(new Box3().setFromObject(paint,true).getSize(new Vector3()).x,carWidth)
  near(left[1].position.z-left[0].position.z,wheelbase)
  near(left[0].position.z+carLength/2,.848)
  near(right[0].position.x-left[0].position.x,1.634)
  near(right[1].position.x-left[1].position.x,1.648)
  near(right[1].position.z,rearAxle.z)
  near(right[1].position.x,rearAxle.halfTrack)
  // The garage uses a separate panoramic headliner in the interior view.
  const exterior=[]
  root.traverseVisible(m=>{if(m.isMesh)exterior.push(m)})
  for(const sign of [-1,1]){
    const ray=new Raycaster(new Vector3(2*sign,.712,1.315),new Vector3(-sign,0,0))
    const [liner]=ray.intersectObjects(exterior,false)
    assert.equal(liner.object.name,'车顶玻璃与高光黑饰板')
  }
  animate({steer:.4,distance:.348,speed:8})
  assert(left[0].rotation.y>right[0].rotation.y&&right[0].rotation.y>0)
  for(const axle of axles)near(axle.getObjectByName('合金轮毂').rotation.x,-1)
})

test('The upright three-pointed star sits on the bonnet and remains visible in the driving view',()=>{
  const model=makeE300(new Group())
  const {root}=model
  model.cockpit(true)
  root.updateMatrixWorld(true)
  const hood=root.getObjectByName('曜岩黑 · 车身钣金')
  const star=root.getObjectByName('奔驰 · 三叉星立标')
  const daylight=star.material.emissiveIntensity
  model.animate({night:true})
  assert(star.material.emissiveIntensity<daylight)
  model.animate({night:false})
  assert.equal(star.material.emissiveIntensity,daylight)
  const box=new Box3().setFromObject(star,true)
  const target=box.getCenter(new Vector3())
  const [hit]=new Raycaster(new Vector3(0,2,target.z),new Vector3(0,-1,0)).intersectObject(hood)
  assert(hit.point.y>box.min.y&&hit.point.y<target.y)
  assert(target.z<-2.25&&box.max.y-hit.point.y>.09)
  const eye=new Vector3(-.375,1.215,.24),meshes=[]
  root.traverseVisible(node=>{if(node.isMesh)meshes.push(node)})
  function directView(mesh,to){
    const [first]=new Raycaster(eye,to.sub(eye).normalize()).intersectObjects(meshes,false)
    assert.equal(first?.object.name,mesh.name)
  }
  directView(star,new Vector3(0,box.max.y-.041,target.z))
  for(const name of ['左后视镜','右后视镜','车内后视镜']){
    const mirror=root.getObjectByName(name)
    for(const x of [-.048,0,.048])directView(mirror,mirror.localToWorld(new Vector3(x,0,0)))
  }
  model.cockpit(false)
  assert(!root.getObjectByName('后视镜画面').visible)
  assert(root.getObjectByName('弧面风挡与隔热侧窗').visible)
})

test('Paint selection colours the wing mirrors and body, preserving the star, grille and wheels',()=>{
  const model=makeE300(new Group(),true)
  const colors=name=>model.root.getObjectByName(name).geometry.attributes.color.array.slice()
  const paint=['曜岩黑 · 车身钣金','车身同色后视镜']
  const fixed=['奔驰 · 三叉星立标','立标版 · 三道镀铬横栅','E 300 · 19 英寸双色多辐轮毂']
  const samples=[...paint,...fixed].map(colors)
  const finish=stock('e300')
  updateFinish(model,'e300',{...finish,color:'f2f3f0'})
  for(const [i,key] of paint.entries())assert.notDeepEqual(colors(key),samples[i])
  for(const [i,key] of fixed.entries())assert.deepEqual(colors(key),samples[i+paint.length])
  updateFinish(model,'e300',finish)
  for(const [i,key] of paint.entries())assert.deepEqual(colors(key),samples[i])
})

test('The EXCLUSIVE grille has three pairs of chrome slats and both projectors sit behind each lens',()=>{
  const {root}=makeE300(new Group(),true)
  root.updateMatrixWorld(true)
  const metal=root.getObjectByName('立标版 · 三道镀铬横栅')
  const body=root.getObjectByName('车身')
  const fromFront=(x,y)=>new Raycaster(new Vector3(x,y,-3),new Vector3(0,0,1),0,1)
  for(const s of [-1,1]){
    // Scan a vertical line through the grille, away from its centre spine.
    const edges=[]
    for(let mm=480;mm<720;mm+=2){
      const hit=fromFront(s*.25,mm/1000).intersectObject(metal,false).length>0
      if(hit!==(edges.length%2===1))edges.push(mm)
    }
    assert.equal(edges.length,12)
    for(let i=0;i<12;i+=4){
      const gap=edges[i+2]-edges[i+1]
      assert(gap>=4&&gap<=12)
      if(i>0)assert(edges[i]-edges[i-1]>30)
    }
    for(const [x,y] of [[.598,.677],[.745,.71]]){
      const [lens,bulb]=fromFront(s*x,y).intersectObject(body,true)
      assert.equal(lens.object.name,'数字大灯 · 透明灯罩')
      assert.equal(bulb.object.name,'数字大灯 · 近光')
    }
  }
})

test('Each rear lens covers two separate light guides and the brake and reverse signals work independently',()=>{
  const {root,animate}=makeE300(new Group(),true)
  root.updateMatrixWorld(true)
  const guides=root.getObjectByName('E 300 · 双星导光轮廓')
  const lens=root.getObjectByName('E 300 · 红色尾灯罩')
  const brake=root.getObjectByName('制动灯组'),reverse=root.getObjectByName('倒车灯')
  for(const s of [-1,1]){
    const fromRear=x=>new Raycaster(new Vector3(s*x,.786,3),new Vector3(0,0,-1),0,1)
    for(const x of [.514,.738]){
      // The horizontal section crosses both edges of each triangular guide.
      for(const sign of [-1,1]){
        let found=false
        for(let mm=20;mm<78;mm+=2){
          const ray=fromRear(x+sign*mm/1000)
          const [rim]=ray.intersectObject(guides,false)
          if(!rim)continue
          const [glass]=ray.intersectObject(lens,false)
          assert(glass&&glass.distance<rim.distance)
          found=true
          break
        }
        assert(found)
      }
    }
    assert.equal(fromRear(.624).intersectObject(guides,false).length,0)
  }
  const state={steer:0,speed:0,distance:0,headlights:true}
  animate(state)
  const running=guides.material.emissiveIntensity
  assert(running>0&&!brake.visible)
  animate({...state,braking:true})
  assert(guides.material.emissiveIntensity>running&&brake.visible)
  assert.equal(reverse.material.emissiveIntensity,0)
  animate({...state,reversing:true})
  assert(reverse.material.emissiveIntensity>0&&!brake.visible)
  animate({...state,headlights:false})
  assert.equal(guides.material.emissiveIntensity,0)
  assert.equal(reverse.material.emissiveIntensity,0)
})
