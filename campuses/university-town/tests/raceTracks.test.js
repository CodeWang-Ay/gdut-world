import test from 'node:test'
import assert from 'node:assert/strict'
import {cars,course,gateCount,getTrack,limitMs,tracks,validEntry,validLap} from '../src/raceRules.js'
import {junctions,routeTo} from '../src/campusPlan.js'
import {ringCourse} from '../src/ringRoads.js'
import {ringHeight} from '../src/ringDeck.js'
import {crossingHeight} from '../src/eastGrade.js'
import {outdoor} from '../src/campus.js'

const length=([x,z],[u,v])=>Math.hypot(u-x,v-z)
function lap(track,speed,path=track.preview??track.points){
  const gates=[]
  let ms=0
  for(let i=1;i<path.length;i++){
    ms+=Math.ceil(length(path[i-1],path[i])*1000/speed)
    if(path[i]===track.points[gates.length+1]){
      const [x,z]=path[i]
      gates.push([x,z,ms])
    }
  }
  return gates
}

test('七条赛道保留原版外环的起点、检查点顺序、车型和计时限制',()=>{
  assert.deepEqual(tracks.map(t=>t.id),['ring','campus','nanting','eight','snake','morning','free'])
  assert.deepEqual(course,ringCourse(junctions))
  assert.equal(getTrack('ring').points,course)
  assert.equal(gateCount,86)
  assert.equal(limitMs,1800000)
  assert.equal(getTrack('unknown'),undefined)
  assert(!validEntry('a5','unknown'))
  assert(!validEntry('m4','tech'))
  assert(!validLap('a5',[],'unknown'))
  assert(validLap('m4',lap(getTrack('ring'),20)))
  for(const t of tracks){
    assert(t.targets[1]<t.targets[0]&&t.targets[0]*1000<t.limitMs)
    assert(length(t.points[0],t.points[1])>2*t.radius)
    assert.equal(validEntry('bike',t.id),t.id==='morning')
    for(const car of cars)assert.equal(validEntry(car,t.id),t.id!=='morning')
  }
})

test('东西区拉力赛依次经过图书馆、板球场、西区宿舍、一饭和东八，穿桥底后回挑战路',()=>{
  const t=getTrack('campus')
  assert.equal(t.points.length,101)
  assert.equal(t.points[0],junctions.art2)
  assert.equal(t.points.at(-1),t.points[0])
  assert.equal(new Set(t.preview).size,t.preview.length-1)
  assert.deepEqual(t.preview.filter(p=>t.points.includes(p)),t.points)
  assert.equal(Math.round(t.distance),6343)
  assert(t.legDistances.every(d=>d>t.radius*2))
  assert(Math.abs(t.legDistances.reduce((sum,d)=>sum+d,0)-t.distance)<.001)
  const keys='libWest lib collegeStair lakeEnd southTrack oval29 w2 west5 west16 westTop n1 canteen dorm under art'
  let last=0
  for(const key of keys.split(' ')){
    const i=t.points.indexOf(junctions[key])
    assert(i>last,key)
    last=i
  }
  const gates=lap(t,16)
  for(const key of ['lib','west16','canteen','dorm']){
    const i=t.points.indexOf(junctions[key])-1
    const missed=gates.with(i,[...gates[i+1].slice(0,2),gates[i][2]])
    assert(!validLap('mx5',missed,t.id),key)
  }
})

test('汽车圈速按赛道验证检查点、速度、时序和提交体积',()=>{
  for(const t of tracks.filter(t=>validEntry('a5',t.id))){
    const gates=lap(t,20)
    assert(validLap('a5',gates,t.id))
    assert(JSON.stringify({gates}).length<15000)
    const top=lap(t,140/3.6),tooFast=lap(t,180/3.6)
    for(const car of cars){
      assert(validLap(car,top,t.id),t.id+' / '+car)
      assert(!validLap(car,tooFast,t.id),t.id+' / '+car)
    }
    assert(!validLap('bike',gates,t.id))
    assert(!validLap('a5',gates.slice(1),t.id))
    assert(!validLap('a5',gates.toReversed(),t.id))
    const [x,z,ms]=gates[0]
    gates[0]=[x+t.radius+.1,z,ms]
    assert(!validLap('a5',gates,t.id))
  }
})

test('早八两条支路使用同一组门，按实际支路距离验速，超过 90 秒无效',()=>{
  const t=getTrack('morning')
  assert.equal(t.paths.length,2)
  assert.deepEqual(t.targets,[60,45])
  assert.equal(t.limitMs,90000)
  assert.deepEqual(t.paths.map(path=>path[2]),[junctions.n8,junctions.eastLink45])
  for(const path of t.paths){
    assert.deepEqual(path.filter(p=>t.points.includes(p)),t.points)
    const gates=lap(t,50/3.6,path)
    assert(validLap('bike',gates,t.id))
    assert(!validLap('m4',gates,t.id))
    assert(!validLap('bike',lap(t,20,path),t.id))
    gates.at(-1)[2]=90000
    assert(validLap('bike',gates,t.id))
    gates.at(-1)[2]++
    assert(!validLap('bike',gates,t.id))
  }
  // At top speed, cutting diagonally through the dorms would save two seconds.
  assert(!validLap('bike',lap(t,50/3.6),t.id))
})

test('地标自由赛只需按顺序经过四站，参考线遵循可驾路网并避开岗亭和行政楼中柱',()=>{
  const t=getTrack('free')
  assert.deepEqual(t.stops,['south','libWest','w8','canteen','dorm'])
  assert.deepEqual(t.points,t.stops.map(key=>junctions[key]))
  assert.equal(t.labels.length,t.points.length)
  assert.deepEqual(t.preview.filter(p=>t.points.includes(p)),t.points)
  const route=[t.points[0]]
  for(const [i,key] of t.stops.slice(1).entries()){
    route.push(...routeTo(...t.points[i],key,0,true).slice(2))
  }
  assert.equal(route.length,t.preview.length)
  for(const [i,p] of route.entries()){
    // Only the inbound lane through the booth and pillars is off-centre.
    if(p[1]>=1038&&p[1]<=1144)assert(length(p,t.preview[i])<=4)
    else assert.equal(p,t.preview[i])
  }
  // After leaving the underpass, choose the western streets by the market.
  // Only the four landmark samples should be needed even on this longer line.
  const detour=[...t.preview.slice(0,t.preview.indexOf(junctions.n10)+1),
    ...routeTo(...junctions.n10,'n6',0,true).slice(2),
    ...routeTo(...junctions.n6,'canteen',0,true).slice(2),
    ...t.preview.slice(t.preview.indexOf(junctions.canteen)+1)]
  const gates=lap(t,18,detour)
  assert.equal(gates.length,4)
  assert(gates.at(-1)[2]>lap(t,18).at(-1)[2])
  assert(validLap('m4',gates,t.id))
  assert(!validLap('m4',lap(t,140/3.6,t.points),t.id))
  const [first,second,third,last]=gates
  assert(!validLap('m4',[first,third,second,last],t.id))
})

test('逐段检查车辆前后端净空，按行驶顺序爬上高架并从同一座桥下穿过',()=>{
  for(const t of tracks){
    const bike=t.id==='morning',kind=bike?'bike':'car',r=bike?.36:1.11
    const offsets=bike?[-.54,0,.54]:[-1.45,0,1.45]
    for(const path of t.paths??[t.preview??t.points]){
      let ground=0,over=false,under=false
      for(let i=1;i<path.length;i++){
        const [x,z]=path[i-1],[u,v,y]=path[i],d=length(path[i-1],path[i])
        const dx=(u-x)/d,dz=(v-z)/d,n=Math.ceil(d/.5)
        for(let k=0;k<=n;k++){
          const a=x+dx*d*k/n,b=z+dz*d*k/n
          for(const offset of offsets){
            const px=a+offset*dx,pz=b+offset*dz,h=ringHeight(px,pz,ground,r)
            assert(h===undefined?outdoor(px,pz,r,kind,ground):h!==null,t.id+' blocked at '+[px,pz])
          }
          ground=ringHeight(a,b,ground,0)??crossingHeight(a,b)
          if(Math.abs(a-1000)<1&&Math.abs(b-394)<1){
            if(ground>7)over=true
            else if(over&&ground===0)under=true
          }
        }
        if(y!==undefined)assert(Math.abs(y-ground)<.1)
      }
      if(t.id==='eight')assert(over&&under)
    }
  }
})
