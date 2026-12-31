import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {buildCampusHalls} from '../src/campusHalls.js'
import {diningX as X,diningZ as Z,diningViews,diningLocation,balcony,plinth,galleryHeight,diningFloor,diningExit,stairs} from '../src/secondDiningPlan.js'
import {upperMenu,upperTables} from '../src/secondDiningLayout.js'

const group=new Group(),halls=buildCampusHalls(group)
function visit(x,z,ground=balcony){
  const p={x:x+X,z:z+Z,ground}
  function go(u,v){
    const n=Math.ceil(Math.hypot(X+u-p.x,Z+v-p.z)/.12)
    for(let i=n;i;i--){
      const x=p.x+(X+u-p.x)/i,z=p.z+(Z+v-p.z)/i
      assert(!halls.blocked(x,z,.235,p.ground),'blocked at '+[x-X,z-Z,p.ground])
      const h=galleryHeight(x,z,p.ground)??diningFloor(x,z)
      assert(Math.abs(h-p.ground)<.17,'level jump at '+[x-X,z-Z,p.ground,h])
      Object.assign(p,{x,z,ground:h})
    }
  }
  function press(label){
    let action
    halls.action(p,(text,fn)=>{assert.match(text,label);action=fn},()=>{})
    assert(action,'missing '+label)
    action()
  }
  return {p,go,press}
}

test('yellow stairs and the three upper entrances connect to the counters and the indoor stair',()=>{
  const {go,p}=visit(stairs.foot+1,stairs.z,0)
  go(12,stairs.z);go(12,-25);go(16.9,-25);go(16.9,-11)
  assert.equal(diningLocation(p),'二饭 · 二楼餐厅')
  go(34.5,-11)
  assert.equal(diningLocation(p),'二饭 · 二楼外廊')
  go(16.9,-11);go(16.9,1);go(1.3,1);go(1.3,32.5);go(1.3,1);go(-22.5,1)
  go(-31.5,1);go(-31.5,-1);go(-22.5,-1)
  assert.equal(p.ground,plinth)
  go(-22.5,1.1);go(13,1.1);go(13,-12)
})

test('each upstairs counter serves a meal, with a seat on the right floor and a working return station',()=>{
  for(const {x,name} of upperMenu){
    const {p,go,press}=visit(x,.3)
    press(new RegExp(name))
    go(16.9,.3);go(16.9,-7);go(18.3,-7)
    press(/坐下吃/)
    assert.equal(p.ground,balcony)
    const tray=group.getObjectByName('二饭餐盘').parent
    assert(tray.visible&&Math.abs(tray.position.y+plinth-balcony)<1e-6)
    press(/起身/)
    assert(!tray.visible)
    go(16.9,-7);go(16.9,1);go(-20,0)
    press(/归还餐盘/)
    assert(!halls.seated())
  }
})

test('upper furniture and walls block walking but the exit path runs down to street level',()=>{
  for(const {x,z} of upperTables)assert.equal(galleryHeight(X+x,Z+z,balcony),null)
  for(const [x,z] of [[24,-23],[33,0],[-2,31],[-12,14],[-28,8],[-6,-2],[7,11]])
    assert.equal(galleryHeight(X+x,Z+z,balcony),null)
  const start=diningViews['erfan-upstairs']
  for(const [a,b,h] of [[start.x-X,start.z-Z,balcony],[-22.5,1,balcony],[26,17,balcony],[1.3,30.8,balcony],[-31.5,1,(plinth+balcony)/2]]){
    const {p,go}=visit(a,b,h)
    const path=diningExit(p)
    assert(path?.length,"No exit from "+[a,b])
    for(const [x,z] of path)go(x-X,z-Z)
    assert.equal(p.ground,0)
  }
})
