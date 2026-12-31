import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Color,Group,Raycaster,Vector3} from 'three'
import {buildRides} from '../src/rides.js'
import {carMirrors} from '../src/a5Mirrors.js'

const open=()=>true,closed=()=>false
const person=()=>({area:'campus',ground:0,x:0,z:0,yaw:0,pitch:-.2})
const rig=()=>{
  const group=new Group()
  return {group,rides:buildRides(group),p:person()}
}

test('rental respects free space and never loses an active vehicle on failure',()=>{
  const {rides,p,group}=rig()
  assert.equal(rides.kind,null)
  assert.equal(rides.mount('other',p,open),false)
  assert.equal(rides.mount('car',p,closed),false)
  assert.deepEqual(p,person())
  assert.equal(rides.mount('bike',p,open),true)
  assert.equal(rides.mount('car',p,closed),false)
  assert.equal(rides.kind,'bike')
  assert.equal(rides.dismount(p,closed),false)
  assert.equal(rides.kind,'bike')
  assert.ok(rides.dismount(p,x=>x>0))
  assert.ok(p.x>0)
  assert.equal(rides.kind,null)
  assert.ok(group.children.every(c=>!c.visible))
  assert.equal(rides.dismount(p,open),false)
})

for(const kind of ['bike','car']){
  test(kind+' goes forward, coasts, brakes, reverses and turns right',()=>{
    const {p,rides}=rig()
    rides.mount(kind,p,open)
    rides.step(p,0,-1,.5,false,false)
    const initial=rides.speed,z=p.z
    assert.ok(z<0&&initial>0)
    rides.step(p,0,0,.2,false,false)
    assert.ok(p.z<z&&rides.speed>0&&rides.speed<initial)
    rides.step(p,0,-1,.5,true,true)
    assert.equal(rides.speed,0)
    const stopped=p.z
    rides.step(p,0,1,.5,false,false)
    assert.ok(p.z>stopped&&rides.speed>0)
    rides.step(p,0,0,1,false,true)
    rides.step(p,1,-1,.6,false,false)
    assert.ok(p.x>0&&p.yaw<0)
    rides.reset()
    assert.equal(rides.speed,0)
    assert.equal(rides.kind,null)
  })
  test(kind+' follows yaw and reaches the same travel at 30 and 120 fps',()=>{
    const {p,rides}=rig()
    function result(fps){
      Object.assign(p,person(),{yaw:-Math.PI/2})
      rides.mount(kind,p,open)
      for(let i=0;i<fps*5;i++)rides.step(p,0,-1,1/fps,true,false)
      assert.ok(p.x>20&&Math.abs(p.z)<1e-8)
      assert.equal(rides.speed,(kind==='car'?100:50)/3.6)
      return p.x
    }
    assert.ok(Math.abs(result(30)-result(120))<.01)
  })
  test(kind+' does not tunnel through a thin barrier, and slides alongside it',()=>{
    const {p,rides}=rig()
    const clear=(x,z,r)=>z-r>=-8||z+r< -8.02
    rides.mount(kind,p,clear)
    for(let i=0;i<4;i++)rides.step(p,0,-1,1,true,false)
    const length=kind==='bike'?.90:4.765/2
    assert.ok(p.z>=-8+length&&p.z<-8+length+.14)
    assert.equal(rides.speed,0)
    Object.assign(p,person(),{yaw:-Math.PI/4})
    rides.mount(kind,p,clear)
    for(let i=0;i<4;i++)rides.step(p,0,-1,1,true,false)
    assert.ok(p.z>-8&&p.x>9)
  })
}

// When a wall obstructs the chase camera, return to the actual seat for that
// model. Explicit first-person mode must use that same seat in open space.
for(const [id,back] of [['bike',.134],['a5',.19],['m4',.24],['su7',.19],['ae86',.205],['mx5',.36],['e300',.24]]){
  test(id+' shortens the follow camera near a wall and restores it in the open',()=>{
    const {p,rides}=rig()
    const bike=id==='bike'
    if(!bike)assert.ok(rides.selectCar(id))
    const wall=bike?1.46:2.7
    const clear=(x,z,r)=>z+r<wall
    assert.ok(rides.mount(bike?'bike':'car',p,clear))
    const near=rides.view(p)
    assert.equal(near.z,p.z+back)
    rides.step(p,0,-1,.5,true,false,open)
    const follow=rides.view(p)
    assert.equal(follow.area,p.area)
    assert.ok(follow.z-p.z>3&&follow.y>2)
    assert.ok(rides.toggleView())
    const first=rides.view(p)
    assert.equal(first.z,p.z+back)
    assert.equal(first.y,near.y)
    assert.ok(first.y<1.6)
    assert.equal(rides.toggleView(),false)
    assert.deepEqual(rides.view(p),follow)
  })
}

test('wheels and pedals track actual travel, and stopped motion freezes them',()=>{
  const {group,p,rides}=rig()
  rides.mount('bike',p,open)
  const shoe=group.getObjectByName('运动鞋')
  const wheel=group.getObjectByName('单车轮组')
  const start=shoe.position.clone()
  rides.step(p,.6,-1,.7,false,false)
  assert.ok(shoe.position.distanceTo(start)>.01&&wheel.rotation.x<0)
  rides.step(p,0,0,.5,false,true)
  const stopped=wheel.rotation.x
  rides.step(p,0,0,.25,false,false)
  assert.equal(wheel.rotation.x,stopped)
  rides.toggleView()
  assert.equal(group.getObjectByName('广工学生').visible,false)
  rides.mount('car',p,open)
  assert.equal(group.children.filter(c=>c.visible).length,1)
  assert.equal(group.getObjectByName('驾驶舱').visible,false)
})

test('A5 Sportback uses the long wheelbase, independent steering angles and reversible lights',()=>{
  const {group,p,rides}=rig()
  assert(rides.mount('car',p,open))
  const car=group.getObjectByName('奥迪 A5 Sportback')
  const axles=car.getObjectsByProperty('name','车轴')
  const front=axles.filter(a=>a.position.z<0),rear=axles.filter(a=>a.position.z>0)
  assert.equal(front.length,2)
  assert.equal(rear.length,2)
  assert.equal(rear[0].position.z-front[0].position.z,2.826)
  const stop=car.getObjectByName('刹车灯').material
  const backup=car.getObjectByName('倒车灯').material
  const off=stop.emissiveIntensity
  rides.step(p,1,-1,.3,false,false)
  assert(front.every(a=>a.rotation.y<0)&&front[0].rotation.y!==front[1].rotation.y)
  assert(rear.every(a=>a.rotation.y===0))
  assert(axles.every(a=>a.getObjectByName('合金轮毂').rotation.x<0))
  assert.equal(backup.emissiveIntensity,0)
  rides.toggleView()
  assert(car.getObjectByName('驾驶舱').visible&&!car.getObjectByName('车身').visible)
  assert(car.getObjectByName('方向盘').rotation.z<0)
  rides.step(p,0,0,.3,false,true)
  assert(stop.emissiveIntensity>off)
  rides.step(p,0,1,.3,false,false)
  assert.equal(stop.emissiveIntensity,off)
  assert(backup.emissiveIntensity>0)
  rides.reset()
  rides.mount('car',p,open)
  assert.equal(backup.emissiveIntensity,0)
  assert(car.getObjectByName('车身').visible)
})

test('mirrors share one reversed rear view and suspend it outside the driving seat',()=>{
  const {group,p,rides}=rig()
  rides.mount('car',p,open)
  const root=group.getObjectByName('奥迪 A5 Sportback')
  const [left,centre,right]=['左后视镜','车内后视镜','右后视镜'].map(name=>root.getObjectByName(name))
  const bounds=m=>m.geometry.attributes
  assert([left,right].every(m=>m.material.map===centre.material.map))
  const {uv,position}=bounds(centre)
  for(let i=0;i<position.count;i++){
    assert((position.getX(i)<0)===(uv.getX(i)>.5))
    assert(bounds(left).uv.getX(i)>.5&&bounds(right).uv.getX(i)<.5)
  }
  let current=null,passes=0
  const renderer={
    getRenderTarget:()=>current,setRenderTarget:t=>current=t,
    render(scene,camera){
      assert.equal(scene,group)
      assert(!root.visible)
      assert.equal(current.texture,centre.material.map)
      assert(camera.getWorldDirection(new Vector3()).z>.9)
      passes++
    }
  }
  rides.renderMirrors(renderer,group,p)
  rides.toggleView()
  rides.renderMirrors(renderer,group,{...p,aerial:true})
  rides.renderMirrors(renderer,group,{...p,flight:true})
  assert.equal(passes,0)
  rides.renderMirrors(renderer,group,p)
  assert.equal(passes,1)
  assert(root.visible&&current===null)
  rides.dismount(p,open)
  rides.renderMirrors(renderer,group,p)
  assert.equal(passes,1)
})

test('rear view throttles motion, handles weather changes and restores the main framebuffer on error',()=>{
  const root=new Group(),cab=new Group()
  root.add(cab)
  const render=carMirrors(root,cab)
  const scene={background:new Color(0xbde4ff)}
  let target=null,frames=0
  const renderer={getRenderTarget:()=>target,setRenderTarget:t=>target=t,render:()=>frames++}
  render(renderer,scene,0)
  root.position.z=-1
  render(renderer,scene,80)
  assert.equal(frames,1)
  render(renderer,scene,110)
  render(renderer,scene,220)
  assert.equal(frames,2)
  scene.background.set(0x192330)
  render(renderer,scene,225)
  assert.equal(frames,3)
  renderer.render=()=>{throw Error('test')}
  assert.throws(()=>render(renderer,scene,700),/test/)
  assert(root.visible&&target===null)
})

test('the car can be changed before or during a drive, keeping A5 available',()=>{
  const {group,p,rides}=rig()
  assert.equal(rides.car,'a5')
  assert.equal(rides.label,null)
  assert.equal(rides.selectCar('x5',p),false)
  assert.equal(rides.mount('car',p,open),true)
  const a5=group.getObjectByName('奥迪 A5 Sportback')
  assert(a5?.visible)
  assert.equal(rides.label,'奥迪 A5 Sportback')
  assert.equal(rides.selectCar('m4',p),true)
  assert.equal(rides.car,'m4')
  assert.equal(rides.kind,'car')
  assert.equal(rides.label,'宝马 M4 Competition')
  assert.equal(a5.visible,false)
  const m4=group.getObjectByName('宝马 M4 Competition')
  assert(m4?.visible)
  assert.equal(m4.getObjectsByProperty('name','车轴').length,4)
  assert.equal(m4.getObjectByName('车身').visible,true)
  assert.equal(rides.selectCar('m4',p),true)
  assert.equal(rides.selectCar('a5',p),true)
  assert.equal(m4.visible,false)
  assert.equal(a5.visible,true)
  assert.equal(rides.dismount(p,open),true)
  assert.equal(rides.mount('car',p,open),true)
  assert.equal(rides.label,'奥迪 A5 Sportback')
  assert.equal(rides.dismount(p,open),true)
  assert.equal(rides.selectCar('m4',p),true)
  assert.equal(rides.mount('car',p,open),true)
  assert.equal(rides.label,'宝马 M4 Competition')
  assert.equal(rides.selectCar('m4'),true)
  assert.equal(rides.reset(),undefined)
})

test('MX-5 fits a narrow bay and keeps its low driving position on a mid-drive swap',()=>{
  const {group,rides,p}=rig()
  const clear=(x,z,r)=>Math.abs(x)+r<=1&&z-r>=-9
  assert(!rides.mount('car',p,clear))
  assert(rides.selectCar('mx5'))
  assert(rides.mount('car',p,clear))
  assert.equal(rides.label,'马自达 MX-5')
  const roadster=group.getObjectByName(rides.label)
  assert(roadster.visible)
  for(let i=0;i<3;i++)rides.step(p,0,-1,1,true,false)
  assert.equal(rides.speed,0)
  assert(p.z>=-9+3.97/2&&p.z<-9+3.97/2+.14)
  assert(rides.toggleView())
  const eye=rides.view(p)
  assert.equal(eye.x,-.342)
  assert.equal(eye.y,1.075)
  assert.equal(eye.z,p.z+.36)
  assert(rides.selectCar('a5',p,open))
  assert(!roadster.visible)
  assert(rides.view(p).y>eye.y)
  assert(rides.selectCar('mx5',p))
  assert(roadster.visible)
  assert.deepEqual(rides.view(p),eye)
})

test('E 300 clears a bay by its mirrors and stops at the front bumper in either camera view',()=>{
  const {group,rides,p}=rig()
  assert(rides.selectCar('e300'))
  assert(!rides.mount('car',p,(x,z,r)=>Math.abs(x)+r<1.03))
  const wall=-12
  assert(rides.mount('car',p,(x,z,r)=>Math.abs(x)+r<1.07&&z-r>=wall))
  assert.equal(rides.label,'奔驰 E 300')
  const car=group.getObjectByName(rides.label)
  assert(car.visible)
  rides.step(p,0,-1,1,true,false)
  assert(rides.toggleView())
  const eye=rides.view(p)
  assert.equal(eye.x,-.375)
  assert.equal(eye.y,1.215)
  assert.equal(eye.pitch,-.236)
  rides.step(p,0,-1,1,true,false)
  assert.equal(rides.speed,0)
  assert(p.z>=wall+4.949/2&&p.z<wall+4.949/2+.14)
  rides.step(p,0,1,.5,false,false)
  assert.equal(rides.gear,'R')
  assert(car.getObjectByName('倒车灯').material.emissiveIntensity>0)
})

test('A5 rear glass flows down into a short upturned hatch lip',()=>{
  const {group,rides,p}=rig()
  assert(rides.mount('car',p,open))
  const body=group.getObjectByName('奥迪 A5 Sportback').getObjectByName('车身')
  body.updateMatrixWorld(true)
  for(const x of [.16,.44]){
    const hit=z=>new Raycaster(new Vector3(x,2,z),new Vector3(0,-1,0)).intersectObject(body)[0]
    assert.equal(hit(2).object.name,'前后风挡与无框侧窗')
    const heights=[1.88,1.95,2.02,2.09,2.16].map(z=>hit(z).point.y)
    for(let i=1;i<heights.length;i++){
      const drop=heights[i-1]-heights[i]
      assert.ok(drop>.007&&drop<.04,'hatch should slope continuously down to the lip')
    }
    const rise=hit(2.21).point.y-heights.at(-1)
    assert.ok(rise>0&&rise<.015)
    // The bumper projects past the hatch and rolls back in below the reflector.
    const rearAt=y=>new Raycaster(new Vector3(x,y,3),new Vector3(0,0,-1)).intersectObject(body)[0].point.z
    const bumper=rearAt(.43)
    assert.ok(bumper-rearAt(.9)>.08)
    assert.ok(bumper-rearAt(.24)>.09)
  }
})

test('M4 coupe has a wider track and a shorter rear window than the A5 Sportback',()=>{
  const {group,rides,p}=rig()
  assert(rides.mount('car',p,open))
  const a5=group.getObjectByName('奥迪 A5 Sportback')
  assert(rides.selectCar('m4',p))
  const m4=group.getObjectByName('宝马 M4 Competition')
  const track=car=>Math.abs(car.getObjectByName('车轴').position.x)*2
  const screenEnd=car=>{
    const glass=car.getObjectByName('前后风挡与无框侧窗')
    glass.geometry.computeBoundingBox()
    return glass.geometry.boundingBox.max.z
  }
  assert(track(m4)>track(a5))
  assert(screenEnd(a5)-screenEnd(m4)>.18)
  // Check the silhouette off centre to avoid the antenna and brake light.
  const body=m4.getObjectByName('车身')
  body.updateMatrixWorld(true)
  const roof=z=>new Raycaster(new Vector3(.16,2,z),new Vector3(0,-1,0)).intersectObject(body)[0]
  const heights=[1,1.3,1.6,1.9,2.2].map(z=>roof(z).point.y)
  assert.equal(roof(1.6).object.name,'前后风挡与无框侧窗')
  assert.ok(roof(1.9).object.name.endsWith('车身钣金'))
  for(let i=1;i<heights.length;i++){
    const drop=heights[i-1]-heights[i]
    assert.ok(drop>0&&drop<.115,'M4 rear roof must descend gradually into the boot')
  }
  const stop=m4.getObjectByName('刹车灯').material
  const off=stop.emissiveIntensity
  rides.step(p,0,0,.3,false,true)
  assert(stop.emissiveIntensity>off)
  rides.step(p,0,1,.3,false,false)
  assert(m4.getObjectByName('倒车灯').material.emissiveIntensity>0)
})

test('SU7 Max uses the full scale body and asymmetric axle positions, with no gap at the rear glass',()=>{
  const {group,rides,p}=rig()
  assert(rides.selectCar('su7'))
  assert(rides.mount('car',p,open))
  assert.equal(rides.label,'小米 SU7 Max')
  const body=group.getObjectByName('车身'),bounds=new Box3()
  const close=(a,b)=>assert.ok(Math.abs(a-b)<.001,`${a} expected ${b} m`)
  for(const mesh of body.children)if(mesh.isMesh)bounds.expandByObject(mesh,true)
  close(bounds.max.z-bounds.min.z,4.997)
  close(bounds.max.y,1.44)
  const panels=new Box3().setFromObject(body.getObjectByName('珍珠白 · 车身钣金'),true)
  close(panels.max.x-panels.min.x,1.963)
  const axles=body.getObjectsByProperty('name','车轴')
  const front=axles.filter(o=>o.position.z<0),rear=axles.filter(o=>o.position.z>0)
  assert.equal(front.length,2)
  assert.equal(rear.length,2)
  close(front[0].position.distanceTo(front[1].position),1.693)
  close(rear[0].position.distanceTo(rear[1].position),1.699)
  close(front[0].position.z-bounds.min.z,.975)
  close(rear[0].position.z-front[0].position.z,3)
  // Check the actual silhouette away from the roof sensor. The rear
  // screen should slope all the way to the lip, including the closed wing.
  let previous=Infinity
  for(const [z,y] of [[1.15,1.36],[1.43,1.29],[1.68,1.21],[1.91,1.126],
    [1.96,1.108],[2.02,1.086],[2.08,1.065],[2.24,1.021],[2.38,.995]]){
    const down=new Raycaster(new Vector3(.18,2,z),new Vector3(0,-1,0))
    const height=down.intersectObject(body)[0]?.point.y
    assert.ok(Math.abs(height-y)<.018&&height<previous,'fastback profile at '+z)
    previous=height
  }
  const glass=body.getObjectByName('全景天幕与无框侧窗')
  for(const side of [-1,1]){
    const windowAt=(z,y)=>new Raycaster(new Vector3(side,y,z),new Vector3(-side,0,0),0,.3)
      .intersectObject(glass).length>0
    assert(windowAt(1.42,1.12))
    assert(!windowAt(1.42,1.04))
    assert(!windowAt(1.5,1.12))
  }
  rides.step(p,.5,-1,.5,true,false)
  assert(front.every(o=>o.rotation.y<0)&&rear.every(o=>o.rotation.y===0))
  assert(!body.getObjectByName('加速尾焰'))
  assert(rides.toggleView())
  assert(!body.visible&&group.getObjectByName('驾驶舱').visible)
  rides.toggleView()
  assert(body.visible)
  rides.step(p,0,0,1,false,true)
  rides.step(p,0,1,.2,false,false)
  assert(body.getObjectByName('倒车灯').material.emissiveIntensity>0)
})

test('A5 and M4 exterior cabins have open footwells and upholstered front and rear seats',()=>{
  const {group,rides,p}=rig()
  assert(rides.mount('car',p,open))
  assert(rides.selectCar('m4',p))
  for(const name of ['奥迪 A5 Sportback','宝马 M4 Competition']){
    const body=group.getObjectByName(name).getObjectByName('车身')
    body.updateWorldMatrix(true,true)
    const trim=body.getObjectByName('车窗饰条与车身细节')
    const paint=body.children.find(mesh=>mesh.name.endsWith('车身钣金'))
    for(const x of [-.368,.368]){
      const footwell=new Raycaster(new Vector3(x,1.1,-.16),new Vector3(0,-1,0),0,.64)
      assert.equal(footwell.intersectObject(paint).length,0)
      assert.ok(footwell.intersectObject(trim).length)
      for(const z of [.17,1.07]){
        const back=new Raycaster(new Vector3(x,.8,z-.22),new Vector3(0,0,1),0,.35)
        assert.ok(back.intersectObject(trim).length)
      }
    }
  }
})

for(const [id,pipes] of [['a5',2],['m4',4],['ae86',1],['mx5',2],['e300',2]]){
  test(id+' keeps each exhaust jet active at sprint speed while boost is held',()=>{
    const {group,rides,p}=rig()
    rides.selectCar(id)
    rides.mount('car',p,open)
    assert.equal(group.getObjectByName('加速尾焰'),undefined)
    rides.step(p,0,-1,.3,false,false)
    const fire=group.getObjectByName('加速尾焰')
    assert.ok(fire.visible)
    assert.equal(fire.geometry.instanceCount,pipes*20)
    const {power,time}=fire.material.uniforms
    const start=power.value,clock=time.value
    rides.step(p,0,-1,.3,true,false)
    assert.ok(power.value>start&&time.value>clock)
    rides.step(p,0,0,.25,false,false)
    assert.ok(!fire.visible)
    rides.step(p,0,-1,.2,true,false)
    rides.step(p,0,-1,.01,true,true)
    assert.ok(!fire.visible)
    rides.step(p,0,1,1,true,false)
    assert.ok(!fire.visible)
    for(let i=0;i<6;i++)rides.step(p,0,-1,1,true,false)
    const topSpeed=rides.speed,atLimit=time.value
    assert.equal(topSpeed*3.6,100)
    for(let i=0;i<3;i++){
      rides.step(p,0,-1,1,true,false)
      assert.equal(rides.speed,topSpeed)
      assert.ok(fire.visible&&power.value>.99&&time.value>atLimit)
    }
    rides.step(p,0,-1,.25,false,false)
    assert.ok(!fire.visible)
    for(let i=0;i<5;i++)rides.step(p,0,-1,1,false,false)
    assert.ok(!fire.visible)
    rides.step(p,0,-1,.3,true,false)
    assert.ok(fire.visible)
    rides.step(p,0,0,.25,true,false)
    assert.ok(!fire.visible)
  })
}

for(const id of ['a5','m4','su7','e300']){
  test(id+' lights both brake panels and the high stop only during braking',()=>{
    const {group,rides,p}=rig()
    rides.selectCar(id)
    rides.mount('car',p,open)
    const lamps=group.getObjectByName('制动灯组')
    lamps.geometry.computeBoundingBox()
    const {min,max}=lamps.geometry.boundingBox
    assert.ok(min.x<-.7&&max.x>.7&&max.y>1)
    assert.equal(lamps.visible,false)
    rides.step(p,0,-1,.5,true,false)
    assert.equal(lamps.visible,false)
    rides.step(p,0,1,.05,false,false)
    assert.ok(lamps.visible)
    rides.step(p,0,0,.5,false,true)
    assert.equal(rides.speed,0)
    assert.ok(lamps.visible)
    rides.step(p,0,0,.02,false,false)
    assert.equal(lamps.visible,false)
    rides.step(p,0,1,.2,false,false)
    assert.equal(lamps.visible,false)
  })
}

test('bike gears hold 30 and 50 km/h, Shift is temporary and remounting resets the preset',()=>{
  const {rides,p}=rig()
  const forward=(shift=false)=>{
    for(let i=0;i<5;i++)rides.step(p,0,-1,1,shift,false)
  }
  rides.mount('bike',p,open)
  assert.deepEqual(rides.speedLimits,[30,50])
  assert.equal(rides.speedGear,1)
  forward()
  assert.equal(rides.speed,30/3.6)
  forward(true)
  assert.equal(rides.speed,50/3.6)
  assert.equal(rides.speedGear,1)
  assert.equal(rides.speedLimit,50)
  rides.step(p,0,-1,1/60,false,false)
  assert.equal(rides.speedLimit,30)
  assert(rides.speed>30/3.6&&rides.speed<50/3.6)
  forward()
  assert.equal(rides.speed,30/3.6)
  assert(rides.selectSpeedGear(2))
  assert(!rides.selectSpeedGear(3))
  forward()
  const z=p.z
  rides.step(p,0,-1,1,true,false)
  assert.equal(rides.speed,50/3.6)
  assert(Math.abs(z-p.z-50/3.6)<1e-6)
  assert(rides.selectSpeedGear(1))
  forward()
  assert.equal(rides.speed,30/3.6)
  rides.selectSpeedGear(2)
  forward()
  for(let i=0;i<3;i++)rides.step(p,0,-1,1,false,true)
  assert.equal(rides.speed,0)
  rides.step(p,0,1,1,true,false)
  assert.equal(rides.speed,1.8)
  assert.equal(rides.gear,'R')
  assert(rides.dismount(p,open))
  assert(!rides.selectSpeedGear(1))
  rides.mount('bike',p,open)
  assert.equal(rides.speedLimit,30)
})
