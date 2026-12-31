import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {spineHeight,spineY} from '../src/academicSpine.js'
import {academicPostOffsets,labPierRadius} from '../src/academicPlan.js'
import {buildEngineeringQuad} from '../src/engineeringQuad.js'
import {labBuildings} from '../src/labPlan.js'
import {computerPortal} from '../src/hallGalleries.js'

const scene=new Group()
const {labInteriors:labs}=buildEngineeringQuad(scene)
const wings=labBuildings.filter(b=>!b.science&&!b.office)
function hit(x,y,z,dx,dy,dz,far){
  return new Raycaster(new Vector3(x,y,z),new Vector3(dx,dy,dz),0,far).intersectObject(scene)[0]
}

test('中央天桥的玻璃门后直通回廊，原内门框、门楣和门牌均不挡路',()=>{
  for(const b of wings){
    const dir=b.eng?-1:1,x=b.eng?b.east:b.west
    const physics=b.key==='实四'
    labs.prepare({x,z:b.z,ground:spineY})
    scene.updateMatrixWorld(true)
    const offsets=physics?[-1,0,1]:[-4,-2,-1.6,0,1.6,2,4]
    for(const dz of offsets){
      const v=b.z+dz
      for(const dy of [.92,1.62,2.47,2.98,3.35]){
        const obstruction=hit(x-7*dir,spineY+dy,v,dir,0,0,8)
        assert(!obstruction,b.key+' '+obstruction?.object.name+' '+obstruction?.point.toArray())
      }
      for(let i=-70;i<=10;i++){
        const u=x+dir*i/10,lab=labs.height(u,v,spineY)
        assert.equal(lab===undefined?spineHeight(u,v,spineY):lab,spineY,b.key+' '+[u,v])
      }
      for(const u of [x-.25,x+.25]){
        const floor=hit(u,spineY+.5,v,0,-1,0,.6)
        assert(Math.abs(floor?.point.y-spineY)<.03,b.key+' 铺面 '+[u,v])
      }
    }
    if(physics)continue // 实四保留独立的门禁、值班台和侧窗。
    const face=b.x-dir*b.w/2
    for(const s of [-1,1]){
      const pane=hit(face+dir*1.4,spineY+1.62,b.z,0,0,s,3)
      assert.equal(pane?.object.name,b.key+' · 玻璃门扇')
      assert(Math.abs(pane.distance-computerPortal.half)<.001)
      assert.equal(labs.height(x,b.z+s*4.4,spineY),null)
    }
  }
})

test('实验楼东端两根圆柱在每层都能挡住人物，贴柱转弯不会卡进墙里',()=>{
  let count=0
  for(const b of wings.filter(t=>!t.eng)){
    const x=b.x+b.w/2-labPierRadius,[offset]=academicPostOffsets(b.d,true)
    for(const y of b.floors)for(const s of [-1,1]){
      const z=b.z+s*offset
      const column=hit(x-1.6,y+1.62,z,1,0,0,1.2)
      assert(Math.abs(column?.point.x-(x-labPierRadius))<.025,b.key+' 柱面')
      for(const r of [.15,.235,.32]){
        assert.equal(labs.height(x-labPierRadius-r-.02,z,y,r),y)
        assert.equal(labs.height(x-labPierRadius-r+.02,z,y,r),null)
        assert.equal(labs.height(x-.42,z,y,r),null)
      }
      const start={x:x-.46,z:z+s,ground:y}
      const [u,v]=labs.exit(start)[0]
      assert.equal(v,start.z)
      assert(u<x-1.5)
      for(let t=start.x;t>=u;t-=.08)assert.equal(labs.height(t,v,y),y)
      count++
    }
  }
  assert.equal(count,56)
})
