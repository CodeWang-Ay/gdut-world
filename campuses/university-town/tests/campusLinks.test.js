import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {junctions} from '../src/campusPlan.js'
import {outdoor} from '../src/campus.js'
import {buildCampusLibrary} from '../src/campusLibrary.js'
import {buildingLinks,continuation,libraryRamp} from '../src/campusLinks.js'
import {buildLibraryGrounds} from '../src/libraryGrounds.js'
import {gardenBridges,groveBank,grovePath,lakeWalk,palmWalk,shoreLink} from '../src/libraryGardenPlan.js'
import {buildSportsFence} from '../src/sportsFence.js'
import {buildSportsHill} from '../src/sportsHill.js'
import {buildSouthFields} from '../src/southFields.js'
import {sportsPaths,sportsWalks} from '../src/sportsWalk.js'
import {hillHeight,hillGates,SPORTS_Y} from '../src/sportsPlan.js'
import {districtAt,districtOrbit} from '../src/campusUI.js'

const scene=new Group(),library=buildCampusLibrary(scene)
const sites=[buildLibraryGrounds(scene),buildSportsFence(scene),buildSportsHill(scene),buildSouthFields(scene)]
const open=(x,z)=>outdoor(x,z)&&sites.every(s=>!s.blocked(x,z,.235))
const paths=sportsPaths(junctions,{x:893.5,z:735.58})
const onHill=sportsWalks(paths,junctions)
const links=buildingLinks(null,library,onHill)

test('the three lower court approaches and the dorm open on the intended local aerial',()=>{
  for(const [x,z] of [junctions.b,junctions.c,junctions.fork]){
    const view=districtOrbit(districtAt(x,z))
    assert.equal(view.zone,'courts')
    assert.equal(view.yaw,0)
    assert(view.pitch< -1.5)
  }
  assert.equal(districtAt(...junctions.dorm),'dorm')
})

test('walking directions approach the atrium from the relevant side of campus',()=>{
  for(const [x,z,side] of [[1158,207,'north'],[799,700,'west'],[1248,727,'east'],[1115,799,'south']]){
    const {trail,inside}=links.toLibrary({x,z,ground:0})
    assert.deepEqual(trail.at(-1),library.bases[side])
    assert.deepEqual(inside.at(-1),[library.spots[0].x,library.spots[0].z])
  }
})

test('routes leaving the library arcade stay on the plaza until reaching the street',()=>{
  const routes=buildingLinks({inside:()=>false},library,onHill)
  const p=library.groundSpot
  assert.deepEqual(routes.toLibrary(p).local.at(-1),[library.spots[0].x,library.spots[0].z])
  for(const [x,z,side] of [[1158,207,'north'],[799,700,'west'],[1248,727,'east'],[1115,799,'south']]){
    const path=routes.leave(p,{x,z})
    assert(path.some(([u,v,y])=>y===0&&Math.hypot(u-library.bases[side][0],v-library.bases[side][1])<.01))
  }
  // Join a real street at the far side of each plaza.
  assert.deepEqual(routes.leave({x:1168.3,z:726.2,ground:0},{x:1248,z:727}),[junctions.rail])
  assert.deepEqual(routes.leave({x:1062.2,z:725.8,ground:0},{x:799,z:700})[0],[1053,714])
})

test('lake walks rejoin the stairs, sports hill and street without clipping the bridge ends',()=>{
  const routes=buildingLinks({inside:()=>false},library,onHill)
  const atrium=library.spots[0]
  const starts=gardenBridges.map(([[x,z],[u,v]])=>[(x+u)/2,(z+v)/2])
  const [a,b]=grovePath[0],[u,v]=grovePath.at(-1)
  // Approach the stair from both bends on the bank and resume midway up.
  const turn=groveBank.findIndex(([x,z])=>Math.hypot(x-u,z-v)<.1)
  assert(turn>0&&turn<groveBank.length-1)
  starts.push(...groveBank.slice(turn-1,turn+2),[(a+u)/2,(b+v)/2],shoreLink[1],shoreLink.at(-1))
  for(const [x,z] of [...starts,lakeWalk[5],palmWalk[3],[1043,680],[1043,672]]){
    for(const destination of ['lib','a','street']){
      const p={x,z,ground:sites[0].height(x,z)}
      const d=([u,v])=>Math.hypot(u-p.x,v-p.z)
      const arrived=()=>destination==='lib'?d([atrium.x,atrium.z])<.8&&p.ground>4:
        destination==='a'?p.x<997.6&&Math.abs(p.z-libraryRamp[1][1])<1:p.x>1241.9||p.z<653.1
      let path
      for(let i=0;i<2300&&!arrived();i++){
        if(i%3===0){
          if(destination==='lib'){
            const route=routes.toLibrary(p,open)
            path=route.local??[...continuation(p,route.trail),...route.inside]
          }else{
            path=destination==='a'?routes.shortcut(p,'a',open):
              routes.leave(p,{x:1158,z:207,key:'dorm'},open)
          }
        }
        const target=path?.find(point=>d(point)>.57)
        assert(target,'no turn at '+[p.x,p.z,destination,x,z])
        const step=.135/d(target)
        p.x+=(target[0]-p.x)*step;p.z+=(target[1]-p.z)*step
        assert(open(p.x,p.z),'blocked at '+[p.x,p.z,destination])
        const y=hillHeight(p.x,p.z)||sites[0].height(p.x,p.z)||library.height(p.x,p.z,p.ground)
        assert(y!==null&&Math.abs(y-p.ground)<.16,'missed step at '+[p.x,p.z,destination])
        p.ground=y
      }
      assert(arrived(),'stalled from '+[x,z,destination]+' at '+[p.x,p.z])
    }
  }
})

test('the lakeside footpath reaches the south track through the east gate',()=>{
  const [x,z]=gardenBridges[0][0]
  const p={x,z,ground:0}
  const route=links.shortcut(p,'southTrack',open)
  assert(route.includes(hillGates.east))
  const distance=([u,v])=>Math.hypot(u-p.x,v-p.z)
  for(let i=0;i<300&&p.x>980;i++){
    const path=links.shortcut(p,'southTrack',open)??onHill(p,'southTrack',open)
    const target=path.find(q=>distance(q)>.57)
    const t=.12/distance(target)
    p.x+=(target[0]-p.x)*t;p.z+=(target[1]-p.z)*t
    assert(open(p.x,p.z),'blocked at '+[p.x,p.z])
    const h=hillHeight(p.x,p.z)
    assert(Math.abs(h-p.ground)<.1)
    p.ground=h
  }
  assert(p.x<=980)
  assert.equal(p.ground,SPORTS_Y)
})

test('both directions between the library and each pitch use the north rim and open gates',()=>{
  const atrium=library.spots[0]
  for(const [venue,trail] of Object.entries(paths)){
    const [x,z]=trail.at(-1),court={x,z,ground:SPORTS_Y}
    const checks=[...libraryRamp,venue==='mini'?hillGates.mini:hillGates.a]
    if(venue==='southTrack')checks.push(hillGates.south)
    for(const [start,end,key] of [[court,atrium,'lib'],[atrium,court,venue]]){
      const p={...start},dist=([x,z])=>Math.hypot(x-p.x,z-p.z)
      const missing=new Set(checks)
      let path
      for(let i=0;i<6000&&dist([end.x,end.z])>.78;i++){
        if(i%3===0){
          path=links.shortcut(p,key,open)
          if(!path&&key==='lib'){
            const route=links.toLibrary(p,open)
            path=route.local??[...continuation(p,route.trail),...route.inside]
          }else if(!path)path=onHill(p,key,open)
        }
        const pt=path?.find(v=>dist(v)>.57)
        assert(pt,'no directions at '+[p.x,p.z,venue,key])
        const t=.12/dist(pt)
        p.x+=(pt[0]-p.x)*t;p.z+=(pt[1]-p.z)*t
        for(const point of missing)if(dist(point)<1.15)missing.delete(point)
        assert(open(p.x,p.z),'blocked at '+[p.x,p.z,venue,key])
        const y=p.x<1012?hillHeight(p.x,p.z):library.height(p.x,p.z,p.ground)
        assert(y!==null&&Math.abs(y-p.ground)<.15)
        p.ground=y
      }
      assert(dist([end.x,end.z])<=.78,'stalled at '+[p.x,p.z,venue,key])
      assert.deepEqual([...missing],[],'missed gate or ramp '+[venue,key])
    }
  }
})

test('the north steps connect all hill venues to the road without recalling westbound walkers',()=>{
  const [x,z]=junctions.canopy
  for(const [key,trail] of Object.entries(paths)){
    const [u,v]=trail.at(-1)
    const p={x,z}
    for(const inbound of [true,false]){
      let path,viaSteps=false
      const dist=([a,b])=>Math.hypot(p.x-a,p.z-b)
      const arrived=()=>inbound?dist([u,v])<.8:p.z<662
      for(let i=0;i<2600&&!arrived();i++){
        if(i%3===0)path=onHill(p,inbound?key:'dorm',open)??continuation(p,trail)
        const pt=path?.find(q=>dist(q)>.57)
        assert(pt,'lost the north path '+[p.x,p.z,key])
        const t=.12/dist(pt)
        p.x+=(pt[0]-p.x)*t;p.z+=(pt[1]-p.z)*t
        if(dist([922,680])<1)viaSteps=true
        assert(open(p.x,p.z),'blocked at '+[p.x,p.z,key])
      }
      assert(viaSteps&&arrived(),'missed north steps or destination '+[key,inbound])
    }
  }
  assert.equal(onHill({x:921,z:658.05},'b',open),undefined)
})

test('the southwest door and stairs connect A and the track with the B and C approach',()=>{
  for(const field of ['a','southTrack'])for(const key of ['b','c']){
    const [x,z]=paths[field].at(-1)
    const path=onHill({x,z},key,open)
    assert(path.includes(hillGates.west))
    assert.deepEqual(path.at(-1),junctions.afield)
    const points=[[x,z],...path]
    for(let i=1;i<points.length;i++){
      const [a,b]=points[i-1],[u,v]=points[i]
      const n=Math.ceil(Math.hypot(u-a,v-b)/.12)
      for(let j=0;j<=n;j++)assert(open(a+(u-a)*j/n,b+(v-b)*j/n))
    }
  }
})

test('图书馆附近的地面地点沿广场或花园步道抵达，无需进入中庭',()=>{
  for(const [x,z] of [[1195,726.2],[1157.8,726.2],[1019,693],[1019,671],[1011,787.56],[1106,850],lakeWalk[0],grovePath[1]]){
    const stop=links.libraryApproach({x,z,ground:0},open)
    assert(stop,[x,z].join())
    assert.deepEqual(stop.trail[0],junctions[stop.key])
    assert.deepEqual(stop.trail.at(-1),[x,z])
    for(let i=1;i<stop.trail.length;i++){
      const [a,b]=stop.trail[i-1],[c,d]=stop.trail[i]
      const n=Math.ceil(Math.hypot(c-a,d-b)/.2)
      for(let j=0;j<=n;j++){
        const u=a+(c-a)*j/n,v=b+(d-b)*j/n
        assert(open(u,v),'目标 '+[x,z]+' 在 '+[u,v]+' 受阻')
      }
    }
  }
})
