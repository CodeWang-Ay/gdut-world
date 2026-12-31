import {ringPoint} from '../src/ringDeck.js'
import {eastWestGate} from '../src/eastGatePlan.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {inside,junctions,ponds,segments} from '../src/campusPlan.js'
import {fenceObstacle,fenceRuns} from '../src/campusFence.js'
import {campusGates,westEastGate,westWestGate} from '../src/campusGates.js'
import {westGatePosts} from '../src/westDirectory.js'
import {nantingGate} from '../src/westRoads.js'
import {outdoor} from '../src/campus.js'

test('perimeter follows the west gate and does not obstruct campus roads or exits',()=>{
  assert(fenceObstacle(36.5,265,.25))
  assert(fenceObstacle(35.25,241,.25))
  for(const {center:[x,z]} of campusGates)assert(!fenceObstacle(x,z,1.08))
  assert(!fenceObstacle(nantingGate.x,nantingGate.z,1.08))
  for(const s of segments){
    const steps=Math.ceil(s.length)
    for(let i=0;i<=steps;i++){
      const t=i/steps
      assert(!fenceObstacle(s.x+t*(s.u-s.x),s.z+t*(s.v-s.z),s.width/2),s.a+'–'+s.b)
    }
  }
})

test('the rendered fence blocks movement along its full length',()=>{
  for(const s of fenceRuns){
    for(const t of [0,.5,1]){
      const x=s.x+(s.u-s.x)*t,z=s.z+(s.v-s.z)*t
      assert(!outdoor(x,z,.235))
      assert(!outdoor(x,z,.36,'bike'))
      assert(!outdoor(x,z,1.08,'car'))
    }
  }
})

test('东区围栏接上西门两侧短墙，南侧仅在东区通道断开',()=>{
  for(const side of [-19,19])assert(fenceObstacle(...eastWestGate.world(side,0),.235))
  for(const [x,z] of [[822,35],[788,154],[780,346]])assert(fenceObstacle(x,z,.235))
  for(const x of [780,883,988,1012,1093,1176,1263,1303,1336]){
    const [u,v]=ringPoint(x,-22)
    assert(fenceObstacle(u,v,.235))
  }
  for(let x=990;x<=1010;x++)assert(!fenceObstacle(x,364,.96))
})

test('西区围墙沿河岸和中环西路连成五段，只在三座校门和两处西湖栈道断开',()=>{
  const key=(x,z)=>x.toFixed(3)+','+z.toFixed(3)
  const runs=new Map(fenceRuns.map(s=>[key(s.x,s.z),s]))
  const nameWall=gate=>gate.world(-gate.half-4.15,0)
  for(const [start,end] of [
    [westWestGate.posts[1],westGatePosts[0]],
    [westGatePosts[1],nameWall(westEastGate)],
    [westEastGate.posts[1],[206.7,407.61]],
    [[203.3,408.64],[58.7,327.74]],
    [[55.3,324.94],nameWall(westWestGate)]
  ]){
    let p=key(...start)
    while(p!==key(...end)){
      const run=runs.get(p)
      assert(run,'围墙未接通 '+p)
      runs.delete(p)
      const {x,z,u,v,length}=run,n=Math.ceil(length*2)
      for(let i=0;i<=n;i++){
        const a=x+(u-x)*i/n,b=z+(v-z)*i/n
        assert(!inside(a,b,ponds[1]),'河道内出现围墙 '+[a,b])
      }
      p=key(u,v)
    }
  }
  for(const [x,z] of [[500,99],[470,223],[465,337],[390,363],[254,430],[151,429],[76,342]]){
    assert(fenceObstacle(x,z,.235))
  }
  for(const [x,z] of [[205,408.125],[57,326.34]]){
    for(const offset of [-.8,0,.8])assert(!fenceObstacle(x+offset,z,.235))
  }
})

test('西区三个入口的道路都能步行、骑车和开车通过',()=>{
  for(const [from,to] of [['w0','canalSouth'],['third1','w2'],['westTop','kanglingGate']]){
    const [x,z]=junctions[from],[u,v]=junctions[to]
    for(let i=0;i<=100;i++){
      const a=x+(u-x)*i/100,b=z+(v-z)*i/100
      assert(outdoor(a,b,.235)&&outdoor(a,b,.36,'bike')&&outdoor(a,b,1.08,'car'),from+' '+[a,b])
    }
  }
})

test('大学城南二路公园三侧沿街开放，行人可从路边进入',()=>{
  for(const [x,z] of [[521,131],[508,178],[492,239],[490,290],[492,349],
    [580,354],[700,361],[766,346],[770,236],[775,142],[781,126]]){
    assert(!fenceObstacle(x,z,1.08),[x,z].join(','))
    assert(outdoor(x,z,.235),[x,z].join(','))
  }
})

test('公园对面围栏保留体育馆连廊和东区通道',()=>{
  for(const [x,z] of [[481.5,176],[788,154],[390,363],[403,401]]){
    assert(fenceObstacle(x,z,.235),[x,z].join(','))
  }
  for(const x of [840,883,988,1012,1050,1176,1263,1303]){
    assert(fenceObstacle(...ringPoint(x,-22).slice(0,2),.235))
    assert(fenceObstacle(...ringPoint(x,x>1050?14:18).slice(0,2),1))
  }
  for(const [x,z] of [[1000,404],[1000,364],[626,390],[770,232],[491,244]]){
    assert(!fenceObstacle(x,z,1.08),[x,z].join(','))
  }
})

test('广工二路口两条斑马线之间可沿街步行，南侧校园围栏连续封闭',()=>{
  for(let t=753;t<=793;t+=.25){
    const [x,z]=ringPoint(t,18)
    assert(fenceObstacle(x,z,.235))
    for(const [radius,ride] of [[.235,undefined],[.36,'bike'],[1.08,'car']])
      assert(!outdoor(x,z,radius,ride))
    const [u,v]=ringPoint(t,15.8)
    assert(outdoor(u,v,.235))
  }
})
