import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {makeMX5,carLength,wheelbase} from '../src/mx5.js'
import {stock,updateFinish} from '../src/vehicleFinish.js'

function near(a,b,tolerance=.001){
  assert(Math.abs(a-b)<tolerance,`${a} expected to be near ${b}`)
}

test('NA body, axle centres and open cockpit share the same metre scale',()=>{
  const model=makeMX5(new Group(),true),{root}=model
  root.updateMatrixWorld(true)
  const paint=root.getObjectByName('经典白 · 车身钣金')
  const box=new Box3().setFromObject(paint,true)
  near(box.max.z-box.min.z,carLength)
  near(box.max.x-box.min.x,1.675)
  near(new Box3().setFromObject(root.getObjectByName('风挡框与外后视镜'),true).max.y,1.235,.002)
  const axles=root.getObjectsByProperty('name','车轴')
  const [left,right]=[-1,1].map(s=>axles.filter(o=>o.position.x*s>0).sort((a,b)=>a.position.z-b.position.z))
  near(left[0].position.distanceTo(right[0].position),1.405)
  near(left[1].position.distanceTo(right[1].position),1.42)
  near(left[1].position.z-left[0].position.z,wheelbase)
  near(right[1].position.x,model.rearAxle.halfTrack)
  near(right[1].position.z,model.rearAxle.z)
  for(const x of [-.342,.342]){
    const ray=new Raycaster(new Vector3(x,2,.32),new Vector3(0,-1,0))
    assert.equal(ray.intersectObject(paint).length,0)
    const hit=ray.intersectObject(root)[0]
    assert.match(hit.object.name,/驾驶席/)
    assert(hit.point.y<.53)
  }
  assert(!root.getObjectByName('广工学生'))
  model.animate({distance:.284,steer:.35})
  for(const [front,rear] of [left,right]){
    assert(front.rotation.y>.3)
    assert.equal(rear.rotation.y,0)
    for(const axle of [front,rear])near(axle.getObjectByName('合金轮毂').rotation.x,-1)
  }
  assert(left[0].rotation.y>right[0].rotation.y)
})

test('MX-5 showroom hinges fold flush and keep the rings dark until fully open',()=>{
  const model=makeMX5(new Group(),true)
  const {root}=model
  const left=root.getObjectByName('左跳灯'),right=root.getObjectByName('右跳灯')
  const rings=root.getObjectsByProperty('name','琥珀色光圈')
  assert.equal(rings.length,2)
  const lit=()=>rings.every(o=>o.material.emissiveIntensity>0)
  const mode=lights=>updateFinish(model,'mx5',{...stock('mx5'),lights})
  const up=left.rotation.x
  assert(up>.6&&lit())
  mode('closed')
  assert(model.tickLights(.2))
  assert(left.rotation.x>0&&left.rotation.x<up&&!lit())
  assert.equal(left.rotation.x,right.rotation.x)
  assert(model.tickLights(.5))
  near(left.rotation.x,0)
  assert.equal(model.tickLights(.01),false)
  root.updateMatrixWorld(true)
  for(const s of [-1,1])for(const z of [-1.7,-1.58,-1.49]){
    const ray=new Raycaster(new Vector3(s*.49,1,z),new Vector3(0,-1,0))
    assert.equal(ray.intersectObject(root.getObjectByName('车身'))[0].object.name,'跳灯盖板')
  }
  mode('on')
  model.tickLights(.2)
  assert(!lit())
  model.tickLights(.4)
  assert(lit())
  mode('off')
  assert(!lit())
  near(left.rotation.x,up)
  model.tickLights(.5)
  near(left.rotation.x,0)
  near(right.rotation.x,0)
})

test('Paint covers wing mirrors and both moving lids without recolouring the soft top',()=>{
  const model=makeMX5(new Group(),true)
  const colors=name=>model.root.getObjectsByProperty('name',name).map(obj=>obj.geometry.attributes.color.array)
  const paint=['经典白 · 车身钣金','风挡框与外后视镜','跳灯盖板'].flatMap(colors)
  const [trim]=colors('密封条、镀铬饰件与折叠软篷')
  const before=paint.map(a=>a.slice()),rubber=trim.slice()
  assert.equal(paint.length,4)
  updateFinish(model,'mx5',{...stock('mx5'),color:'c5222b'})
  paint.forEach((attr,i)=>assert.notDeepEqual(attr,before[i]))
  assert.deepEqual(trim,rubber)
  updateFinish(model,'mx5',stock('mx5'))
  paint.forEach((attr,i)=>assert.deepEqual(attr,before[i]))
})

test('Campus driver, mirrors, night lighting and brake/reverse lenses respond independently',()=>{
  const model=makeMX5(new Group())
  const obj=name=>model.root.getObjectByName(name)
  const lit=()=>obj('琥珀色光圈').material.emissiveIntensity>0
  model.animate({night:false})
  assert(!lit())
  assert(obj('广工学生').visible&&!obj('后视镜画面').visible)
  model.cockpit(true)
  assert(!obj('广工学生').visible&&obj('后视镜画面').visible)
  assert(obj('驾驶员双手').visible)
  model.animate({night:true,braking:true})
  model.tickLights(.45)
  assert(lit()&&obj('制动灯组').visible)
  assert.equal(obj('倒车灯').material.emissiveIntensity,0)
  model.setLights('closed')
  model.animate({night:true,reversing:true})
  assert(!lit()&&!obj('制动灯组').visible)
  assert(obj('倒车灯').material.emissiveIntensity>0)
  model.tickLights(.45)
  near(obj('左跳灯').rotation.x,0)
  model.cockpit(false)
  assert(obj('广工学生').visible)
})

test('Both smoked rear clusters cover two independent annular reflectors and a narrow reversing lamp',()=>{
  const model=makeMX5(new Group(),true)
  const obj=name=>model.root.getObjectByName(name)
  const rings=obj('刹车灯'),glass=obj('双圆尾灯 · 熏黑灯罩')
  model.root.updateMatrixWorld(true)
  const ray=(x,y)=>new Raycaster(new Vector3(x,y,2.4),new Vector3(0,0,-1))
  assert(glass.material.transparent)
  for(const s of [-1,1]){
    for(const x of [.409,.593]){
      assert(!ray(s*x,.592).intersectObject(rings).length)
      for(const y of [.549,.635]){
        const [cover]=ray(s*x,y).intersectObject(glass)
        const [ring]=ray(s*x,y).intersectObject(rings)
        assert(cover.distance<ring.distance)
      }
    }
    assert(ray(s*.501,.592).intersectObject(obj('倒车灯')).length>0)
  }
  const brightness=state=>{
    model.animate(state)
    return rings.material.emissiveIntensity
  }
  const unlit=brightness({}),night=brightness({night:true}),braking=brightness({braking:true})
  assert.equal(unlit,0)
  assert(night>unlit&&braking>night)
})

test('Both exhaust tips project below the bumper, with the jets aligned to the openings',()=>{
  const model=makeMX5(new Group())
  const body=model.root.getObjectByName('车身')
  model.animate({thrust:.8,engineTime:2})
  body.updateWorldMatrix(true,true)
  const jet=body.getObjectByName('加速尾焰').geometry.attributes.jet
  const tips=new Set()
  for(let i=0;i<jet.count;i++){
    const x=jet.getX(i),y=jet.getY(i),z=jet.getZ(i)
    if(tips.has(x))continue
    tips.add(x)
    near(Math.abs(x),.49)
    const depth=offset=>{
      const ray=new Raycaster(new Vector3(x,y+offset,2.4),new Vector3(0,0,-1))
      return ray.intersectObject(body)[0].point.z
    }
    const core=depth(0),lip=depth(.046)
    near(z-core,.063)
    assert(lip>core&&lip<z&&z-lip<.005)
  }
  assert.equal(tips.size,2)
})

test('Red-brown and ivory interiors share one orange wood wheel and working gear indicator',()=>{
  const model=makeMX5(new Group(),true)
  const get=part=>model.root.getObjectByName('MX-5 · '+part)
  const colors=part=>get(part).geometry.attributes.color.array
  const wheel=colors('红棕色实木轮圈').slice(),seat=colors('驾驶席坐垫').slice()
  const phone=get('手机支架'),holder=get('可拆杯架'),lamp=get('挡位指示灯')
  model.cockpit(true)
  assert(!phone.visible&&!holder.visible&&!get('驾驶座').visible)
  updateFinish(model,'mx5',{...stock('mx5'),interior:'ivory',color:'c5222b'})
  assert(phone.visible&&holder.visible&&get('驾驶座').visible)
  assert.notDeepEqual(colors('驾驶席坐垫'),seat)
  assert.deepEqual(colors('红棕色实木轮圈'),wheel)
  updateFinish(model,'mx5',stock('mx5'))
  assert.deepEqual(colors('驾驶席坐垫'),seat)
  assert.deepEqual(colors('红棕色实木轮圈'),wheel)
  assert(!phone.visible&&!holder.visible)
  model.cockpit(false)
  assert(get('驾驶座').visible)
  for(const [speed,reversing,z] of [[6,false,.068],[2,true,.023],[0,false,0]]){
    model.animate({speed,reversing})
    near(lamp.position.z,z)
  }
})

test('Garage turntable dips the raised pair once per front pass and restores the chosen mode',()=>{
  const model=makeMX5(new Group(),true)
  const pod=model.root.getObjectByName('左跳灯'),up=pod.rotation.x
  model.tickLights(.21,-2.23)
  assert(pod.rotation.x>0&&pod.rotation.x<up&&!model.headlightsLit)
  model.tickLights(.3,-2.29)
  near(pod.rotation.x,0)
  for(let i=0;i<30;i++)model.tickLights(.05,-2.4)
  near(pod.rotation.x,up)
  assert(model.headlightsLit)
  // Passing through ±π and small changes in angle do not trigger another cycle.
  for(const a of [-3.14,3.14,2.15,2.3,2.14,2.3]){
    model.tickLights(.12,a)
    assert(model.headlightsLit)
  }
  model.tickLights(.1,0)
  model.tickLights(.45,-2.6)
  near(pod.rotation.x,0)
  model.tickLights(.5)
  assert(model.headlightsLit)
  model.setLights('off')
  model.tickLights(.5)
  model.tickLights(.5,Math.PI)
  assert(model.headlightsLit)
  model.tickLights(.5)
  near(pod.rotation.x,0)
})
