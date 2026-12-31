import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {hallKit} from '../src/campusHallKit.js'
import {buildAdministrationWashrooms,washroomZ} from '../src/administrationWashrooms.js'

function suite(level=4,y=13.8,h=2.98){
  const k=hallKit(new Group(),'行政楼',1207,1070)
  const washrooms=buildAdministrationWashrooms(k,level,y,h)
  k.finish()
  k.group.updateMatrixWorld(true)
  const blocked=(x,z)=>k.blocked(x,z,.235)||washrooms.blocked(x,z,.235)
  function action(x,z){
    let title,notice
    assert.equal(blocked(x,z),false,'interaction point blocked at '+[x,z])
    assert.ok(washrooms.action(x,z,(label,run)=>{title=label;run()},s=>{notice=s}))
    return {title,notice}
  }
  function walk(x,z,u,v){
    const length=Math.hypot(u-x,v-z)
    const start=k.group.localToWorld(new Vector3(x,y+1.28,z))
    const ray=new Raycaster(start,new Vector3(u-x,0,v-z).normalize(),0,length)
    assert.equal(ray.intersectObject(k.group).length,0,'hidden obstruction from '+[x,z]+' to '+[u,v])
    const n=Math.ceil(length/.08)
    for(let i=0;i<=n;i++){
      const a=x+(u-x)*i/n,b=z+(v-z)*i/n
      assert.equal(blocked(a,b),false,'blocked at '+[a,b])
    }
  }
  return {k,washrooms,blocked,action,walk}
}

for(let level=1;level<=8;level++)test(level+'F 两处卫生间从北廊进入，洗漱台在外侧，感应龙头停水',()=>{
  const Z=z=>washroomZ(level,z),axis=level===1?-8.68:-12.85667
  const {k,washrooms,action,walk,blocked}=suite(level)
  const stream=k.group.getObjectByName('行政楼 · 洗手池水流')
  for(const [entry,x,label] of [[-4.36,-7.26,'男卫生间'],[4.36,7.26,'女卫生间']]){
    walk(entry,axis,entry,Z(-13.91))
    walk(entry,Z(-10.53),x,Z(-10.53))
    assert.equal(washrooms.location(entry,axis),'')
    assert.equal(washrooms.location(entry,Z(-10.53)),label)
    for(const z of [-10.854,-10.206].map(Z)){
      assert.equal(action(x,z).title,'洗手')
      assert.ok(Math.abs(stream.position.z-z)<.01)
      assert.equal(stream.visible,true)
      washrooms.update(2)
      assert.equal(stream.visible,false)
    }
  }
  for(const [x,z] of [[0,-10.54],[-8.17,-12.85],[-8.18,-10.4],[8.18,-10.54],[1.5,-9.73]]){
    assert.ok(blocked(x,Z(z)))
  }
  for(const z of level===1?[-8.7]:[-13.52,axis,-12.18]){
    walk(-9,z,9,z)
    assert.equal(washrooms.action(-4.36,z,assert.fail,assert.fail),false)
  }
})

for(const level of [1,4])test(level+'F 男厕三间和女厕两排共六间，门扇与实际通行同步，进出均能开关',()=>{
  const {washrooms,action,walk,blocked}=suite(level)
  for(const [x,s] of [[-2.27,1],[2.06,-1],[6.59,1]]){
    for(const z of [-13.91,-12.85,-11.79].map(v=>washroomZ(level,v))){
      const outside=x-s*.71,inside=x+s*1.14
      if(blocked(x,z)){
        assert.equal(action(outside,z).title,'打开隔间门')
        washrooms.update(.3)
      }
      walk(outside,z,inside,z)
      assert.equal(action(inside,z).title,'关闭隔间门')
      washrooms.update(.3)
      assert.ok(blocked(x,z))
      assert.equal(action(inside,z).title,'打开隔间门')
      washrooms.update(.3)
      walk(inside,z,outside,z)
      assert.match(action(x,z).notice,/留出开门空间/)
      washrooms.update(.3)
      assert.ok(!blocked(x,z))
    }
  }
})

test('不同楼层的卫生间门状态独立，离开卫生间不触发互动',()=>{
  const a=suite(),b=suite(6,21.84,3.56),z=washroomZ(4,-13.91)
  assert.ok(a.blocked(-2.27,z)&&b.blocked(-2.27,z))
  a.action(-3,z)
  a.washrooms.update(.4)
  assert.ok(!a.blocked(-2.27,z)&&b.blocked(-2.27,z))
  assert.equal(a.washrooms.action(-4,-12.86,assert.fail,assert.fail),false)
})
