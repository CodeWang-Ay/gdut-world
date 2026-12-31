import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Box3,Texture} from 'three'
import {buildLibraryDock,libraryDock,libraryBoarding,libraryDockHeight,libraryDockClearance,libraryDockExit} from '../src/libraryDock.js'
import {buildCampusLibrary} from '../src/campusLibrary.js'
import {buildLibraryGrounds} from '../src/libraryGrounds.js'
import {outdoor} from '../src/campus.js'
import {junctions} from '../src/campusPlan.js'
import {berths} from '../src/rowingDock.js'
import {fitsLake} from '../src/rowingWater.js'
import {lakeWalk} from '../src/libraryGardenPlan.js'
import {onPromenade} from '../src/shorePromenade.js'

function follow(path,check){
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i],yaw=Math.atan2(x-u,z-v)
    const n=Math.ceil(Math.hypot(u-x,v-z)/.2)
    for(let j=0;j<=n;j++)check(x+(u-x)*j/n,z+(v-z)*j/n,yaw)
  }
}

test('图书馆码头 · 从道路经南阶连续走到登船点，并可沿原路上岸',()=>{
  const scene=new Scene(),grounds=buildLibraryGrounds(scene),library=buildCampusLibrary(scene,new Texture())
  buildLibraryDock(scene)
  const {name,path,landX,landZ,ground}=libraryDock
  assert.equal(path[0],junctions.rail)
  const box=new Box3().setFromObject(scene.getObjectByName(name))
  assert.ok(box.min.x<landX&&box.max.x>landX&&box.min.z<landZ&&box.max.z>landZ)
  for(const route of [path,path.toReversed()]){
    let previous
    follow(route,(x,z)=>{
      const y=libraryDockHeight(x,z,.235)
      assert.notEqual(y,null)
      assert.ok(outdoor(x,z,.235))
      assert.ok(!grounds.blocked(x,z,.235))
      assert.equal(library.height(x,z,0,.235),0,'路线不可穿过图书馆外阶 '+[x,z])
      const floor=y??grounds.height(x,z)
      if(previous!==undefined)assert.ok(Math.abs(floor-previous)<.2,'台阶或坡道断开 '+[x,z])
      previous=floor
    })
  }
  assert.equal(libraryDockHeight(landX,landZ,.235),ground)
  assert.ok(libraryBoarding({x:landX,z:landZ,ground}))
  assert.ok(!libraryBoarding({x:landX,z:landZ,ground:0}))
  assert.ok(!libraryBoarding({x:landX,z:landZ+1.1,ground}))
  assert.equal(libraryDockHeight(landX,landZ+1,.235),null)
  assert.equal(libraryDockHeight(landX+2.45,landZ,.235),null)
  assert.equal(libraryDockHeight(landX,808.4,.235),undefined)
  assert.ok(libraryDockClearance(landX,landZ))
  assert.ok(!libraryDockClearance(landX+15,landZ))
})

test('图书馆码头 · 甲板两端沿坡道中心上岸，红砖步道仍全宽齐平',()=>{
  for(const x of [1113,1115,1117]){
    const z=libraryDock.landZ,exit=libraryDockExit({x,z,ground:libraryDock.ground})
    assert.deepEqual(exit.at(-1),lakeWalk[0])
    if(x!==1115)assert.equal(exit[0][1],z)
    follow([[x,z],...exit],(u,v)=>assert.ok(outdoor(u,v,.235),'靠岸路线受阻 '+[u,v]))
  }
  assert.equal(libraryDockExit({x:1115,z:810}),undefined)
  for(let x=1112;x<=1118;x+=.1)for(let z=813;z<=821;z+=.1){
    if(onPromenade(x,z,-.01))assert.equal(libraryDockHeight(x,z,.235),undefined)
  }
})

test('南湖 · 图书馆码头和知行亭北侧三个泊位均可双向划行，船尾不会穿进台阶',()=>{
  const {x,z,yaw}=libraryDock
  assert.ok(fitsLake(x,z,yaw))
  assert.ok(!fitsLake(x,z-.2,yaw))
  assert.ok(!fitsLake(x-1.6,z-2,Math.PI/2))
  for(const b of berths.slice(0,3)){
    const path=[[b.x,b.z],[b.x,1065],[1158,1044],[1160,1026],[1160,990],
      [1170,942],[1146,878],[1130,852],[x,829],[x,z]]
    for(const route of [path,path.toReversed()]){
      follow(route,(u,v,heading)=>assert.ok(fitsLake(u,v,heading),'船身受阻 '+[u,v]))
    }
  }
})
