import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Matrix4} from 'three'
import {buildCampusLife} from '../src/campusLife.js'
import {studentSurface} from '../src/studentFooting.js'
import {bikeSurface} from '../src/bikeSurface.js'
import {plazaHeight} from '../src/libraryGrounds.js'
import {registerValleyPaving} from '../src/valleyPaving.js'
import {ringPoint} from '../src/ringDeck.js'

const near=(value,want)=>assert(Math.abs(value-want)<.001,`${value} vs ${want}`)
function setup(){
  const paving=bikeSurface(plazaHeight)
  paving.add(1241.815,708,2.93,15,.089)
  paving.add(1243.384,708,.265,15,.116)
  const scene=new Group(),life=buildCampusLife(scene,studentSurface(paving))
  const shoes=['左','右'].map(s=>scene.getObjectByName('Nike · '+s+'脚运动鞋'))
  const shadows=scene.getObjectByName('玩家 · 地面阴影')
  function pose(p,dt=0){
    life.avatar(p,true,dt)
    scene.updateMatrixWorld(true)
    return shoes.map(shoe=>new Box3().setFromObject(shoe,true).min.y)
  }
  return {pose,shadows}
}

test('广场地砖和路沿分脚接地，转身后脚下阴影也跟着换边',()=>{
  const {pose,shadows}=setup(),m=new Matrix4()
  for(const [x,z,yaw,left,right] of [[1200,708,0,.039,.039],[1290,715,1,.039,.039],
    [1242.33,708,0,.089,.089],[1243.55,708,0,.116,0],[1243.55,708,Math.PI,0,.116],
    [1243.75,708,Math.PI/2,.116,0],[1243.636,708,-Math.PI/2,0,.116]]){
    const p={x,z,yaw,ground:0}
    const bottom=pose(p)
    assert.equal(p.ground,0)
    assert.equal(shadows.count,3)
    for(const [i,floor] of [left,right].entries()){
      near(bottom[i],floor+.002)
      shadows.getMatrixAt(i+1,m)
      near(m.elements[13],floor+.007)
    }
  }
})

test('走、跑、转身和停步时鞋尖不穿地，腾空动作保留',()=>{
  const {pose}=setup(),p={x:1200,z:708,ground:0,yaw:0}
  pose(p)
  for(const speed of [1.4,5.8,0]){
    const highest=[0,0],lowest=[Infinity,Infinity]
    for(let i=0;i<90;i++){
      p.yaw+=.04
      p.x-=Math.sin(p.yaw)*speed/60
      p.z-=Math.cos(p.yaw)*speed/60
      const bottom=pose(p,1/60)
      for(const [j,y] of bottom.entries()){
        assert(y>=.039)
        highest[j]=Math.max(highest[j],y)
        lowest[j]=Math.min(lowest[j],y)
        if(!speed&&i>30)near(y,.041)
      }
    }
    for(const y of lowest)near(y,.041)
    if(speed)for(const y of highest)assert(y>(speed>2?.24:.12))
  }
})

test('减速带和花桥加上面层，楼上与高架不叠加下方路面的高度',()=>{
  const paving=bikeSurface(plazaHeight)
  registerValleyPaving(paving)
  const floor=studentSurface(paving)
  near(floor(1000,629.13,0),.104)
  near(floor(1195,1121.8,1.68),1.729)
  near(floor(557,556,1.8),1.815)
  near(floor(570,556,0),0)
  near(floor(1200,708,4.9),4.9)
  const [x,z,y]=ringPoint(1000,8)
  paving.add(x,z,4,4,.116)
  near(floor(x,z,y),y)
})
