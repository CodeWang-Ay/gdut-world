import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Color,Group,Raycaster,Vector3} from 'three'
import {stock,finishes,formatPlate,valid,updateFinish} from '../src/vehicleFinish.js'
import {buildRides,makeBike,vehicleFactories} from '../src/rides.js'
import {makeCar} from '../src/a5Sportback.js'
import {makeM4} from '../src/m4.js'
import {makeSU7} from '../src/su7.js'
import {makeMX5} from '../src/mx5.js'
import {makeE300} from '../src/e300.js'

test('Blue, green and bike registrations have separate formats and stock values',()=>{
  assert.deepEqual(Object.keys(finishes),Object.keys(vehicleFactories))
  for(const id of Object.keys(finishes))assert(valid(id,stock(id)))
  const audi=stock('a5')
  assert.equal(formatPlate('a5',audi),'粤A·GD532')
  assert.equal(formatPlate('bike',stock('bike')),'GD·001')
  assert(valid('a5',{...audi,green:true,plate:'沪BD23456'}))
  for(const plate of ['粤AIO456','粤A','粤AGD1234','粤112345','ABCDEF','粤A<1234'])
    assert(!valid('a5',{...audi,plate}))
  assert(!valid('bike',{...stock('bike'),plate:'9AM'}))
  assert(!valid('m4',{...stock('m4'),color:'546346'}))
  assert(!valid('a5',null))
})

test('E 300 follows the MX-5 and retains its paint and custom registration across saves',()=>{
  const keys=Object.keys(finishes)
  assert.equal(keys[keys.indexOf('mx5')+1],'e300')
  assert.equal(vehicleFactories.e300,makeE300)
  const base=stock('e300')
  assert.deepEqual(base,{color:'11151b',plate:'粤AE300X',green:false})
  assert.equal(formatPlate('e300',base),'粤A·E300X')
  for(const paint of finishes.e300.paint){
    const saved=JSON.parse(JSON.stringify({...base,color:paint.split(' ')[0],plate:'粤AW214X'}))
    assert(valid('e300',saved))
    assert.equal(formatPlate('e300',saved),'粤A·W214X')
  }
  assert(!valid('e300',{...base,color:stock('mx5').color}))
})

test('MX-5 starts in white with a fictional campus plate and saves a valid pop-up light mode',()=>{
  const v=stock('mx5')
  assert.equal(formatPlate('mx5',v),'粤A·MX532')
  assert.equal(v.color,'f2f5f1')
  assert.equal(v.green,false)
  assert.equal(v.lights,'auto')
  assert.equal(v.interior,'tan')
  assert(valid('mx5',{...v,interior:'ivory'}))
  const legacy={...v}
  delete legacy.interior
  assert(valid('mx5',legacy))
  for(const interior of ['other','toString',null,0])assert(!valid('mx5',{...v,interior}))
  const modes=[],model={root:new Group(),setLights:mode=>modes.push(mode)}
  for(const lights of ['auto','on','off','closed']){
    const saved=JSON.parse(JSON.stringify({...v,lights}))
    assert(valid('mx5',saved))
    updateFinish(model,'mx5',saved)
    assert.equal(modes.at(-1),lights)
  }
  for(const lights of ['unknown','toString',null,0])assert(!valid('mx5',{...v,lights}))
})

test('Studio paint changes leave the carbon roof intact and can be reset exactly',()=>{
  const m=makeM4(new Group())
  const attr=m.root.getObjectByName('冰川蓝灰 · 车身钣金').geometry.attributes.color
  const initial=attr.array.slice()
  updateFinish(m,'m4',{...stock('m4'),color:'08705c'})
  let body=0,roof=0
  const c=new Color()
  for(let i=0;i<attr.count;i++){
    const before=c.fromArray(initial,i*3).getHex()
    const after=c.fromBufferAttribute(attr,i).getHex()
    if(before===0xb5c6dc){body++;assert.equal(after,0x08705c)}
    if(before===0x14171b){roof++;assert.equal(after,before)}
  }
  assert(body>0&&roof>0)
  updateFinish(m,'m4',stock('m4'))
  assert.deepEqual(attr.array,initial)
})

test('Tyres meet the ground and contact shadows stay below the sidewalls on campus and in studio',()=>{
  for(const make of [makeCar,makeM4,makeSU7,makeMX5,makeE300])for(const studio of [true,false]){
    const {root}=make(new Group(),studio)
    root.updateMatrixWorld(true)
    const shade=root.children.find(o=>o.name==='车底阴影')
    assert.equal(shade.position.y,.012)
    const axles=root.getObjectsByProperty('name','车轴')
    assert.equal(axles.length,4)
    for(const axle of axles){
      const tyre=new Box3().setFromObject(axle.getObjectByName('合金轮毂'))
      assert(Math.abs(tyre.min.y)<.001)
      const contact=axle.getObjectByName('车底阴影').getWorldPosition(new Vector3())
      assert(contact.y>shade.position.y&&contact.y<.015)
    }
  }
})

for(const [name,make,dropAtNose] of [['M4',makeM4,.185],['A5',makeCar,.165]]){
  test(name+' bonnet slopes gently over the wheel and rolls down towards the grille',()=>{
    const body=make(new Group()).root.getObjectByName('车身')
    const paint=body.children.find(mesh=>mesh.name.endsWith('车身钣金'))
    paint.updateWorldMatrix(true,false)
    for(const x of [.15,.53]){
      const height=z=>new Raycaster(new Vector3(x,2,z),new Vector3(0,-1,0)).intersectObject(paint)[0].point.y
      const samples=[-1.1,-1.4,-1.7,-2,-2.3].map(height)
      let previous=0
      for(let i=1;i<samples.length;i++){
        const drop=samples[i-1]-samples[i]
        assert(drop>previous&&drop<.16)
        previous=drop
      }
      assert(samples[0]-samples.at(-1)>dropAtNose)
    }
  })

  test(name+' rear panel slopes evenly beside the plate and rounds into both rear wings',()=>{
    const body=make(new Group()).root.getObjectByName('车身')
    const paint=body.children.find(mesh=>mesh.name.endsWith('车身钣金'))
    paint.updateWorldMatrix(true,false)
    for(const side of [-1,1]){
      const hit=(x,y)=>new Raycaster(new Vector3(side*x,y,3),new Vector3(0,0,-1)).intersectObject(paint)[0]
      assert(hit(0,.44).point.z>=hit(.35,.44).point.z,'dent in the centre of the bumper')
      const panel=[.46,.52,.58,.64,.70].map(y=>hit(.52,y))
      for(let i=1;i<panel.length;i++){
        assert(panel[i].point.z<panel[i-1].point.z,'rear panel must recede towards the lamps')
        assert(panel[i].normal.angleTo(panel[i-1].normal)<8*Math.PI/180,'crease beside plate')
      }
      const corner=[.76,.78,.80,.82,.84].map(x=>hit(x,.57).normal)
      for(let i=1;i<corner.length;i++)
        assert(corner[i].angleTo(corner[i-1])<15*Math.PI/180,'sharp corner below tail lamp')
      const shoulder=y=>new Raycaster(new Vector3(2*side,y,2),new Vector3(-side,0,0))
        .intersectObject(paint)[0].distance
      assert(shoulder(.90)>shoulder(.89),'C pillar projects past the rear shoulder')
    }
  })
}

test('SU7 bonnet rolls down to the nose and clears the outer headlamp corners',()=>{
  const paint=makeSU7(new Group()).root.getObjectByName('珍珠白 · 车身钣金')
  paint.updateWorldMatrix(true,false)
  const height=(x,z)=>new Raycaster(new Vector3(x,2,z),new Vector3(0,-1,0)).intersectObject(paint)[0].point.y
  // Fade into the headlight tip without a blunt vertical step at the nose.
  const tip=height(.15,-2.47)
  assert(tip>.58&&tip<.61)
  assert(height(.15,-1.55)-tip>.27)
  for(const x of [.15,.53]){
    const samples=[-1.8,-2,-2.2,-2.4].map(z=>height(x,z))
    const drops=samples.slice(1).map((y,i)=>samples[i]-y)
    assert(drops[0]>0&&drops[0]<drops[1]&&drops[1]<drops[2])
    assert(samples[3]>.63&&samples[3]<.67)
  }
  for(const s of [-1,1])assert(height(s*.86,-2)>.76)
})

test('M4 rear lamps sit inboard of the bumper and the lower trim rises behind the wheel',()=>{
  const body=makeM4(new Group()).root.getObjectByName('车身')
  body.updateWorldMatrix(true,true)
  const paint=body.getObjectByName('冰川蓝灰 · 车身钣金')
  for(const s of [-1,1]){
    const rearAt=y=>new Raycaster(new Vector3(s*.65,y,3),new Vector3(0,0,-1)).intersectObject(paint)[0].point.z
    const setback=rearAt(.41)-rearAt(.77)
    assert(setback>.075&&setback<.14)
    const sideAt=z=>new Raycaster(new Vector3(2*s,.29,z),new Vector3(-s,0,0)).intersectObject(body)[0].object
    assert.equal(sideAt(1.74),paint)
    assert.equal(sideAt(1.97).name,'车窗饰条与车身细节')
  }
})

test('SU7 starts in pearl white with a green plate and keeps its black roof after a repaint',()=>{
  const model=makeSU7(new Group()),base=stock('su7')
  assert.equal(base.color,'f3f3f2')
  assert(base.green)
  const colors=name=>model.root.getObjectByName(name).geometry.attributes.color.array
  const paint=colors('珍珠白 · 车身钣金'),trim=colors('天幕、窗框与空气动力学套件')
  const white=paint.slice(),black=trim.slice()
  updateFinish(model,'su7',{...base,color:'45b7dc'})
  assert.notDeepEqual(paint,white)
  assert.deepEqual(trim,black)
  updateFinish(model,'su7',base)
  assert.deepEqual(paint,white)
})

test('Only the SU7 uses the blue cabin and floating central display',()=>{
  for(const make of [makeCar,makeM4]){
    const cab=make(new Group()).root.getObjectByName('驾驶舱')
    assert(cab.getObjectByName(make===makeCar?'打孔真皮方向盘':'M4 · 翻毛皮平底轮圈'))
    assert(!cab.getObjectByName('SU7 · 悬浮中控屏'))
    assert(!cab.getObjectByName('SU7 · 蓝黑软包门板'))
  }
  for(const studio of [true,false]){
    const model=makeSU7(new Group(),studio)
    const cab=model.root.getObjectByName('驾驶舱')
    assert(!cab.visible)
    model.cockpit(true)
    assert(cab.visible&&!model.root.getObjectByName('车身').visible)
    assert(cab.getObjectByName('SU7 · 蓝黑软包门板'))
    assert(cab.getObjectByName('碳纤维与翻毛皮轮圈'))
    assert.equal(!!cab.getObjectByName('驾驶员双手'),!studio)
    assert.equal(!!cab.getObjectByName('车内后视镜'),!studio)
    model.animate({speed:5,steer:.16,distance:1},{x:1000,z:700,yaw:0})
    assert(cab.getObjectByName('方向盘').rotation.z>0)
    assert.equal(cab.getObjectByName('SU7 · 窄幅仪表').rotation.z,0)
    model.cockpit(false)
    assert(!cab.visible&&model.root.getObjectByName('车身').visible)
  }
})

test('M4 curved screens stay fixed and legible in the studio and through a turn on campus',()=>{
  for(const studio of [true,false]){
    const group=new Group(),p={x:0,z:0,ground:0,yaw:0,pitch:0}
    const rides=buildRides(group)
    if(studio){
      const model=makeM4(group,true)
      model.cockpit(true)
      model.animate({speed:0,distance:0,steer:0},p)
    }else{
      assert(rides.selectCar('m4',p))
      assert(rides.mount('car',p,()=>true))
      rides.toggleView()
    }
    const root=group.getObjectByName('宝马 M4 Competition')
    const cab=root.getObjectByName('驾驶舱')
    assert(cab.visible&&!root.getObjectByName('车身').visible)
    assert(cab.getObjectByName('M4 · 碳纤维滑盖'))
    assert(cab.getObjectByName('M4 · 拉丝铝饰件'))
    assert.equal(!!cab.getObjectByName('车内后视镜'),!studio)
    assert(!cab.getObjectByName('打孔真皮方向盘'))
    const glass=cab.getObjectByName('M4 · 曲面双联屏')
    const wheel=cab.getObjectByName('方向盘')
    const angle=glass.quaternion.clone()
    for(const steer of studio?[0]:[0,1,-1]){
      if(!studio)rides.step(p,steer,0,.75,false,false)
      const eye=new Vector3(-.338,1.09,.206)
      if(!studio){
        const {x,y,z}=rides.view(p)
        eye.set(x,y,z)
      }
      root.updateMatrixWorld(true)
      assert(steer?wheel.rotation.z*steer<-.98:wheel.rotation.z===0)
      assert(glass.quaternion.equals(angle))
      function visible(name,x,y){
        const mesh=cab.getObjectByName(name)
        // Aim just behind the curved glass and check the first surface hit.
        const ray=mesh.localToWorld(new Vector3(x,y,-.012)).sub(eye)
        const [hit]=new Raycaster(eye,ray.normalize()).intersectObject(cab,true)
        assert(hit?.object===mesh,`${name} blocked by ${hit?.object.name} at ${x},${y}`)
      }
      for(const x of [-.076,.076])visible('M4 · 数字仪表',x,-.005)
      for(const x of [-.114,.087])visible('M4 · iDrive 中控屏',x,0)
      if(!studio)visible('车内后视镜',0,0)
    }
    if(!studio){
      rides.toggleView()
      assert(!cab.visible&&root.getObjectByName('车身').visible)
    }
  }
})

test('MX-5 analog gauges stay visible through the wheel in the studio and on campus',()=>{
  for(const studio of [true,false]){
    const model=makeMX5(new Group(),studio)
    const cab=model.root.getObjectByName('驾驶舱')
    const eye=studio?new Vector3(-.32,1.06,.38):new Vector3(-.342,1.075,.36)
    model.cockpit(true)
    const needle=cab.getObjectByName('车速表指针')
    function visible(origin){
      model.root.updateMatrixWorld(true)
      for(const dial of ['车速表','转速表']){
        const face=cab.getObjectByName('MX-5 · '+dial+'盘')
        const ray=face.getWorldPosition(new Vector3()).sub(origin).normalize()
        const [hit]=new Raycaster(origin,ray).intersectObject(cab,true)
        assert.equal(hit?.object.name,dial+'指针')
      }
    }
    // Both photographic views are taken with the wheels straight.
    if(studio){
      visible(new Vector3(0,1.295,.827))
      model.setInterior('ivory')
      visible(new Vector3(-.685,1.043,.514))
    }
    let parked
    for(const steer of [0,.6,-.6]){
      model.animate({speed:steer?14:0,distance:0,steer},{x:0,z:0,yaw:0})
      if(!steer)parked=needle.rotation.z
      else assert.notEqual(needle.rotation.z,parked)
      visible(eye)
    }
  }
})

test('The SU7 gauge and navigation stay clear of the dashboard and wheel in both views',()=>{
  for(const studio of [true,false]){
    const model=makeSU7(new Group(),studio)
    model.cockpit(true)
    model.animate({speed:0,distance:0,steer:0},{x:1000,z:700,yaw:0})
    model.root.updateMatrixWorld(true)
    const cab=model.root.getObjectByName('驾驶舱')
    const eye=studio?new Vector3(-.205,1.08,.224):new Vector3(-.367,1.208,.19)
    function visible(name,x,y){
      const ray=cab.getObjectByName(name).localToWorld(new Vector3(x,y,0)).sub(eye)
      const sightline=new Raycaster(eye,ray.clone().normalize(),0,ray.length()-.0001)
      const [hit]=sightline.intersectObject(cab,true)
      assert(!hit,`${name} blocked by ${hit?.object.name} at ${x},${y} (studio=${studio})`)
    }
    visible('SU7 · 窄幅仪表',0,0)
    visible('SU7 · 悬浮中控屏',0,0)
    for(const x of [-.115,.115])for(const y of [-.075,.075])visible('SU7 · 悬浮中控屏',x,y)
    if(!studio)visible('车内后视镜',.015,.022)
  }
})

test('Studio bike has no rider, riding bike still has one and the gauge follows travel',()=>{
  const group=new Group()
  assert(!makeBike(group,true).root.getObjectByName('广工学生'))
  const rides=buildRides(group),p={x:0,z:0,ground:0,yaw:0}
  assert(rides.mount('bike',p,()=>true))
  assert(group.getObjectByName('广工学生'))
  assert.equal(rides.gear,'P')
  rides.step(p,0,-1,.2,false,false)
  assert.equal(rides.gear,'D')
  rides.step(p,0,0,.4,false,true)
  assert(rides.braking)
  rides.step(p,0,1,.2,false,false)
  assert.equal(rides.gear,'R')
})

test('Bike livery switches in the studio and on campus',()=>{
  for(const display of [false,true]){
    const model=makeBike(new Group(),display)
    const signs=model.root.getObjectByName('美团单车 · 车架字标')
    assert(signs.visible)
    updateFinish(model,'bike',{...stock('bike'),color:'15847d'})
    assert(!signs.visible)
    updateFinish(model,'bike',stock('bike'))
    assert.equal(model.brand,'美团单车')
    assert(signs.visible)
  }
})
