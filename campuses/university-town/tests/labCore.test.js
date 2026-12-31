import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {buildLabCore} from '../src/labCore.js'
import {labBuildings} from '../src/labPlan.js'

const buildings=labBuildings.filter(b=>!b.first&&!b.highBay)

test('实验区各楼的中梯逐层折返，梯面、导航和可走高度一致',()=>{
  for(const b of buildings){
    const scene=new Group(),{stairHeight,descend}=buildLabCore(scene,b)
    scene.updateMatrixWorld(true)
    const {core:x,z,floors}=b
    const start={x:x-5.5,z:z-2.295,ground:floors.at(-1)}
    const route=[[start.x,start.z,start.ground],...descend(start)]
    assert.equal(route.at(-1)[2],floors[0])
    assert.equal(stairHeight(x-4,z-4.445,0),undefined)
    assert.equal(stairHeight(x-4,z-4.445,start.ground),null)
    assert.equal(stairHeight(x-4,z-2.295,floors[0]),null)
    assert.equal(stairHeight(x,z,floors[0]),undefined)
    for(const path of [route,route.toReversed()]){
      let [u,v,h]=path[0]
      for(const [a,c,target] of path.slice(1)){
        const n=Math.ceil(Math.hypot(u-a,v-c)/.11)
        for(let i=1;i<=n;i++){
          const px=u+(a-u)*i/n,pz=v+(c-v)*i/n
          const y=stairHeight(px,pz,h)
          assert(y!==null&&Math.abs((y??h)-h)<.09,b.key+' 中梯在 '+[px,pz,h]+' 受阻')
          h=y??h
          if(px>x-4&&i===Math.ceil(n/2)){
            const ray=new Raycaster(new Vector3(px,h+.23,pz),new Vector3(0,-1,0),0,.46)
            const hit=ray.intersectObject(scene)[0]
            assert(hit&&Math.abs(hit.point.y-h)<.105,b.key+' 踏步高度')
          }
        }
        assert(Math.abs(h-target)<.001)
        u=a;v=c
      }
    }
  }
})

test('每台中厅客梯在本楼选层，门前进出和复位均不穿过井壁',()=>{
  for(const b of buildings){
    const scene=new Group(),{lift}=buildLabCore(scene,b)
    const {core:x,z,key,floors}=b
    const p={x:x-5.5,z:z+3.42,yaw:-Math.PI/2,pitch:0,ground:floors[0]}
    const sight=i=>{
      scene.updateMatrixWorld(true)
      const ray=new Raycaster(new Vector3(x-5.5,floors[i]+1.62,z+3.6),new Vector3(1,0,0),0,3.75)
      return ray.intersectObject(scene)[0]?.object.name
    }
    function finish(i){
      for(let frame=0;lift.moving&&frame<120;frame++)lift.update(p,.05,()=>{})
      assert(!lift.moving&&lift.inside(p))
      assert.equal(p.ground,floors[i])
      assert.equal(lift.level,i)
      assert.equal(sight(i),undefined)
      for(let u=x-5.5;u<=p.x;u+=.1)assert(!lift.blocked(u,p.z,.235,i))
      assert(lift.blocked(x-.2,p.z,.235,i))
    }
    assert.equal(sight(0),key+' · 2F 客梯门')
    assert(!lift.action({...p,z},()=>{}))
    lift.action(p,(_,enter)=>enter())
    finish(0)
    assert.equal(floors.length,b.science||b.office?5:7)
    for(const i of [...floors.keys()].reverse()){
      const level=lift.level
      lift.action(p,(_,open)=>open(),(from,ride,dir)=>{
        assert.equal(dir.name,key)
        assert.equal(dir.firstFloor,2)
        assert.equal(dir.titles.length,floors.length)
        const rooms=b.levels[i].rooms
        assert.equal(dir.notes[i],rooms[0].code+'–'+rooms.at(-1).code)
        assert.equal(from,level)
        assert(!ride(from)&&!ride(floors.length)&&ride(i))
      })
      finish(i)
      assert.equal(sight(level),key+' · '+(level+2)+'F 客梯门')
    }
    lift.reset()
    assert.equal(sight(0),key+' · 2F 客梯门')
  }
})
