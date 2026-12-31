import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {buildEngineeringQuad} from '../src/engineeringQuad.js'
import {bridgeExit,bridgeY,engineeringHeight,galleryY,halls} from '../src/engineeringBridge.js'
import {hallAxis} from '../src/hallGalleries.js'
import {labBuildings} from '../src/labPlan.js'

const scene=new Group()
const {labInteriors}=buildEngineeringQuad(scene)
function height(x,z,y){
  const floor=labInteriors.height(x,z,y)
  return floor===undefined?engineeringHeight(x,z,y):floor
}
function firstHit(x,y,z,dx,dy,dz,range){
  return new Raycaster(new Vector3(x,y,z),new Vector3(dx,dy,dz),0,range).intersectObject(scene)[0]
}
function walk(path,y){
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i]
    const length=Math.hypot(u-x,v-z)
    const hit=firstHit(x,y+1.62,z,(u-x)/length,0,(v-z)/length,length)
    assert(!hit,hit?.object.name+' '+hit?.point.toArray())
    const count=Math.ceil(length/.08)
    for(let j=0;j<=count;j++){
      const a=x+(u-x)*j/count,b=z+(v-z)*j/count
      assert.equal(height(a,b,y),y,'通道受阻 '+[a,b])
    }
  }
}

for(const {short,end,z} of halls){
  if(short==='工一')continue
  const {west}=labBuildings.find(b=>b.key===short)
  // 工三 keeps its separate lower landing and stair to 1F.
  for(const y of short==='工三'?[galleryY]:[bridgeY,galleryY]){
    test(short+(y===bridgeY?'二':'三')+'楼西厅与回廊平接，内侧没有第二道门框或横向护栏',()=>{
      const start=end-2.7,stop=west+1
      labInteriors.prepare({x:stop,z,ground:y})
      scene.updateMatrixWorld(true)
      for(const offset of [-4,-1.6,0,1.6,4]){
        const v=z+offset
        for(let x=start;x<=stop;x+=.1)assert.equal(height(x,v,y),y,'通道受阻 '+[x,v])
        for(const h of [.96,1.62,2.96,3.35]){
          const hit=firstHit(start,y+h,v,1,0,0,stop-start)
          assert(!hit,hit?.object.name+' '+hit?.point.toArray())
        }
      }
      for(const side of [-1,1]){
        const v=z+side*3.8
        // The aisle beside the former recess must have a floor on both
        // sides of the join, with a solid wall along its outer edge.
        for(const x of [end+1,west-.24,west+.24]){
          const floor=firstHit(x,y+1,v,0,-1,0,1.1)
          assert(Math.abs(floor?.point.y-y)<.03,'缺少楼板 '+[x,v])
        }
        const x=end+1
        const wall=firstHit(x,y+1.5,v,0,0,side,1)
        assert(Math.abs(Math.abs(wall?.point.z-z)-4.385)<.01)
        assert.equal(height(x,z+side*4.32,y),null)
      }
    })
    test(short+(y===bridgeY?'二':'三')+'楼从西桥绕过外门可双向转入两翼，返程避开端墙',()=>{
      labInteriors.prepare({x:west+1,z,ground:y})
      scene.updateMatrixWorld(true)
      for(const side of [-1,1]){
        const v=z+side*3.8,aisle=z+side*6.4
        const path=[[hallAxis,z],[end-2.7,z],[end-2.7,v],[west+.8,v],[west+.8,aisle],[west+8,aisle]]
        walk(path,y)
        walk(path.toReversed(),y)
        // Start on the bridge, at the join and just behind the return.
        for(const [x,w] of [[end+1,v],[west-.6,z+side*4.12],[west+.45,aisle]]){
          const p={x,z:w,ground:y}
          const route=labInteriors.exit(p)??bridgeExit(p)
          const turn=route.findIndex(([u])=>u===hallAxis)
          assert(turn>=0,'返程未接回西桥')
          walk([[x,w],...route.slice(0,turn+1)],y)
          assert.equal(route.at(-1)[2],0)
        }
      }
    })
  }
}
