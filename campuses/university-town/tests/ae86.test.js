import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Box3,Raycaster,Vector3} from 'three'
import {makeAE86,wheelbase,carLength} from '../src/ae86.js'
import {stock,valid,updateFinish,formatPlate,restoreFinish} from '../src/vehicleFinish.js'
import {cars} from '../src/raceRules.js'

const near=(value,target,eps=.0006)=>assert(Math.abs(value-target)<eps,value+' expected near '+target)

test('AE86 three-door shell, wheel arches, axle spacing and tyre contacts use metre scale',()=>{
  const model=makeAE86(new Group(),true),{root}=model
  root.updateMatrixWorld(true)
  const envelope=new Box3(),panels=root.getObjectByName('车身').children
  let width=0
  for(const panel of panels.filter(o=>o.isMesh)){
    envelope.union(new Box3().setFromObject(panel,true))
    const p=panel.geometry.attributes.position
    // Exclude the two projecting door mirrors above the beltline.
    for(let i=0;i<p.count;i++)if(p.getY(i)<.83)width=Math.max(width,Math.abs(p.getX(i)))
  }
  near(envelope.max.y,1.335)
  near(envelope.max.z-envelope.min.z,4.205)
  near(carLength,4.205)
  near(width*2,1.625)
  near(wheelbase,2.4)
  const axles=root.getObjectsByProperty('name','车轴')
  assert.equal(axles.length,4)
  for(const side of [-1,1]){
    const [front,rear]=axles.filter(a=>a.position.x*side>0)
    near(rear.position.z-front.position.z,wheelbase)
    near(rear.position.z,model.rearAxle.z)
    near(rear.position.x,model.rearAxle.halfTrack*side)
    for(const axle of [front,rear])
      near(new Box3().setFromObject(axle.getObjectByName('AE86 · 高胎壁轮胎'),true).min.y,0)
  }
  model.animate({distance:.287,steer:.25})
  for(const axle of axles){
    near(axle.getObjectByName('AE86 · 八辐轮毂').rotation.x,-1)
    assert.equal(axle.rotation.y>0,axle.position.z<0)
  }
})

test('AE86 lamp doors follow the bonnet, illuminate at full lift and return after a front pass',()=>{
  const model=makeAE86(new Group(),true)
  const {root}=model,left=root.getObjectByName('左跳灯'),right=root.getObjectByName('右跳灯')
  const lamps=root.getObjectsByProperty('name','矩形卤素大灯')
  assert.equal(lamps.length,2)
  assert(lamps.every(m=>m.material.emissiveIntensity>0))
  const lift=left.rotation.x
  model.setLights('off')
  assert(lamps.every(m=>!m.material.emissiveIntensity))
  model.tickLights(.22)
  assert(left.rotation.x>0&&left.rotation.x<lift)
  near(right.rotation.x,left.rotation.x)
  model.tickLights(.3)
  root.updateMatrixWorld(true)
  for(const side of [-1,1])for(const z of [-1.92,-1.82,-1.71]){
    const ray=new Raycaster(new Vector3(side*.493,1.4,z),new Vector3(0,-1,0))
    const [cover,deck]=ray.intersectObject(root.getObjectByName('车身'))
    assert.equal(cover.object.name,'跳灯盖板')
    assert(deck.distance-cover.distance<.006)
  }
  model.tickLights(.2,-2.4)
  assert(model.popupsOn&&!model.headlightsLit)
  model.tickLights(.3,-2.8)
  assert(model.headlightsLit)
  model.tickLights(.5)
  assert(!model.headlightsLit)
  near(left.rotation.x,0)
  model.setLights('on')
  model.tickLights(.44)
  model.tickLights(.45,Math.PI)
  near(left.rotation.x,0)
  for(let i=0;i<30;i++)model.tickLights(.05,Math.PI)
  assert(model.headlightsLit)
})

test('AE86 showroom paint preserves the black bonnet and fictional rear registration',()=>{
  const model=makeAE86(new Group(),true)
  assert(cars.includes('ae86'))
  const base=stock('ae86')
  assert.equal(formatPlate('ae86',base),'粤A·AE086')
  const red={...base,color:'bd2827',lights:'off'}
  assert(valid('ae86',red))
  assert.deepEqual(restoreFinish('ae86',red),red)
  assert.deepEqual(restoreFinish('ae86',{...red,lights:'closed'}),base)
  const get=name=>model.root.getObjectByName(name).material.color
  const fixed=['AE86 · 黑色机盖与轮眉','跳灯盖板'].map(get)
  const before=fixed.map(c=>c.clone())
  const white=get('AE86 · 车身钣金').clone()
  updateFinish(model,'ae86',red)
  assert(!white.equals(get('AE86 · 车身钣金')))
  assert.deepEqual(fixed,before)
})

test('AE86 right-hand cockpit, steering, live gauges and rear lights respond on campus',()=>{
  const model=makeAE86(new Group())
  const get=name=>model.root.getObjectByName(name)
  assert(get('AE86 · 转向柱').position.x>0)
  model.cockpit(true)
  assert(get('后视镜画面').visible&&!get('广工学生').visible)
  const dial=get('车速指针'),start=dial.rotation.z
  model.animate({speed:14,night:true,steer:.27})
  model.tickLights(.5)
  assert(dial.rotation.z<start&&get('AE86 · 三辐方向盘').rotation.z>0)
  assert(model.headlightsLit)
  const red=get('刹车灯').material,reverse=get('倒车灯').material
  const tail=red.emissiveIntensity
  assert(tail>0&&!reverse.emissiveIntensity)
  model.animate({braking:true,reversing:true})
  assert(red.emissiveIntensity>tail&&reverse.emissiveIntensity>0)
  model.cockpit(false)
  assert(!get('后视镜画面').visible&&get('广工学生').visible)
})

test('AE86 driver can see both dial centres and the road over the straight wheel',()=>{
  const model=makeAE86(new Group())
  model.cockpit(true)
  model.root.updateMatrixWorld(true)
  const meshes=[]
  model.root.traverseVisible(obj=>{if(obj.isMesh&&!obj.material.transparent)meshes.push(obj)})
  const eye=new Vector3(.33,1.108,.205)
  const firstHit=point=>new Raycaster(eye,point.sub(eye).normalize()).intersectObjects(meshes,false)[0]
  for(const name of ['转速指针','车速指针']){
    const needle=model.root.getObjectByName(name)
    const hit=firstHit(needle.getWorldPosition(new Vector3()))
    assert.equal(hit.object.parent.name,name)
  }
  assert.equal(firstHit(new Vector3(.33,0,-9)),undefined)
})

test('AE86 roof and tail retain local radii on either side of the sloping glass and short ledge',()=>{
  const {root}=makeAE86(new Group(),true)
  root.updateMatrixWorld(true)
  const panels=['AE86 · 车身钣金','AE86 · 风挡与侧窗'].map(name=>root.getObjectByName(name))
  for(const x of [-.56,0,.56]){
    const height=z=>{
      const ray=new Raycaster(new Vector3(x,2,z),new Vector3(0,-1,0))
      const hit=ray.intersectObjects(panels)[0]
      assert(hit,'No surface at '+[x,z])
      return hit.point.y
    }
    // Sample the rendered surfaces, including the crown across the glass.
    const grades=(z,step,count)=>{
      const samples=Array.from({length:count+1},(_,i)=>height(z+i*step))
      return samples.slice(1).map((h,i)=>(samples[i]-h)/step)
    }
    const crown=grades(.665,.045,7)
    assert(crown[0]<.055&&crown[1]<.075&&crown.at(-1)>.32)
    for(let i=1;i<crown.length;i++){
      assert(crown[i]>crown[i-1])
      assert(crown[i]-crown[i-1]<.1)
    }
    assert(grades(1.05,.09,8).every(g=>g>.31&&g<.48))
    assert(grades(1.8,.02,5).every(g=>g>.1&&g<.21))
    const corner=grades(1.9,.01,8)
    assert(corner[0]<.21&&corner[4]>.65&&corner[4]<1&&corner.at(-1)>3)
    for(let i=1;i<corner.length;i++)assert(corner[i]>corner[i-1])
  }
})

test('AE86 hatch glass widens evenly from roof to sill without a bulge at the quarters',()=>{
  const {root}=makeAE86(new Group(),true)
  root.updateMatrixWorld(true)
  const glass=root.getObjectByName('AE86 · 风挡与侧窗')
  // Trace the actual opening from above. Ignore the near-vertical side windows.
  function halfWidth(s,z){
    const ray=new Raycaster(new Vector3(0,2,z),new Vector3(0,-1,0))
    let lo=.48,hi=.72
    for(let i=0;i<12;i++){
      const x=(lo+hi)/2
      ray.ray.origin.x=s*x
      if(ray.intersectObject(glass).some(hit=>hit.normal.y>.75))lo=x
      else hi=x
    }
    return lo
  }
  const widths=Array.from({length:11},(_,i)=>{
    const z=1+i*.074
    const w=halfWidth(1,z)
    near(w,halfWidth(-1,z))
    return w
  })
  assert(widths[0]>.53&&widths.at(-1)-widths[0]>.06)
  for(let i=1;i<widths.length;i++){
    assert(widths[i]>widths[i-1])
    near(widths[i],widths[0]+(widths.at(-1)-widths[0])*i/10,.0015)
  }
})

test('AE86 bumper wraps close to both lamp corners with a raised lower return',()=>{
  const {root}=makeAE86(new Group(),true)
  root.updateMatrixWorld(true)
  const trim=root.getObjectByName('AE86 · 防擦条、格栅与包围')
  const rail=root.getObjectByName('AE86 · 黑色机盖与轮眉')
  for(const s of [-1,1]){
    const side=new Raycaster(new Vector3(2*s,.56,2.01),new Vector3(-s,0,0))
    const x=Math.abs(side.intersectObject(rail)[0].point.x)
    assert(x>.75&&x<.778)
    const fromBelow=new Raycaster(new Vector3(.6*s,0,2.04),new Vector3(0,1,0))
    const y=fromBelow.intersectObject(trim)[0].point.y
    assert(y>.30&&y<.33)
  }
})

test('AE86 rear quarters have no crease past the window and both lamp assemblies follow the body',()=>{
  const {root}=makeAE86(new Group(),true)
  root.updateMatrixWorld(true)
  const paint=root.getObjectByName('AE86 · 车身钣金')
  const cover=root.getObjectByName('AE86 · 熏黑尾灯罩')
  const housing=root.getObjectByName('AE86 · 尾灯底座')
  for(const s of [-1,1]){
    const fromSide=(y,z)=>new Raycaster(new Vector3(2*s,y,z),new Vector3(-s,0,0))
    for(const z of [1.67,1.71,1.75,1.78]){
      const lower=fromSide(.88,z).intersectObject(paint)[0]
      const upper=fromSide(.94,z).intersectObject(paint)[0]
      near(upper.point.x,lower.point.x)
      assert(upper.normal.angleTo(lower.normal)<.04)
    }
    for(const y of [.61,.66,.71,.745]){
      const ray=new Raycaster(new Vector3(.55*s,y,3),new Vector3(0,0,-1))
      const depth=ray.intersectObject(paint)[0].distance-ray.intersectObject(cover)[0].distance
      assert(depth>0&&depth<.021,'lamp projection '+depth)
      const side=fromSide(y,1.987)
      const wrap=side.intersectObject(paint)[0].distance-side.intersectObject(housing)[0].distance
      assert(wrap>0&&wrap<.006,'indicator projection '+wrap)
    }
  }
})
