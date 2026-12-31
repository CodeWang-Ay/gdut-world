import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {buildSportsFence} from '../src/sportsFence.js'
import {underTrackRoof} from '../src/trackShelter.js'
import {buildSouthFields} from '../src/southFields.js'
import {buildSportsHill} from '../src/sportsHill.js'
import {hillHeight,sportBounds,aRows,hillGates,trackRoof,entrances,SPORTS_Y,flight,courtBanks} from '../src/sportsPlan.js'
import {sportsPaths,sportsWalks,sharedCourtPath} from '../src/sportsWalk.js'
import {outdoor} from '../src/campus.js'
import {junctions,segments,routeTo} from '../src/campusPlan.js'
import {districtAt,above,districtOrbit} from '../src/campusUI.js'
import {hillCourt} from '../src/hoopsCourt.js'

const g=new Group()
const fence=buildSportsFence(g),fields=buildSouthFields(g),hill=buildSportsHill(g)
const clear=(x,z,r=.235)=>outdoor(x,z,r)&&![fence,hill,fields].some(site=>site.blocked(x,z,r))

test('the five hill gates match the aerial reference and the old openings are closed',()=>{
  const east=sportBounds.north[1]
  for(const [x,z] of [[east,548],[680,532],[725,453],[728,611],[east-1,611],[east-1,453],
    [846,735],[895,696],[922,735],[986,742],[930,788],[968,690],
    [865,899],[986,890],[940,967],[846,727],[922,743],[891,788],[953,690],[953,788],[865,888],[929,967]]){
    assert(fence.blocked(x,z),'missing wall '+[x,z])
  }
  for(const [x,z] of [[east,532],[east,602],[735,611],[680,558],
    [915,696],[929,690],[885,788],[865,781],[986,795.5]]){
    assert(clear(x,z,1.1),'gate blocked '+[x,z])
  }
})
test('北田径场东墙让出双直道两侧的铺面，两个场门通向路边',()=>{
  const east=sportBounds.north[1]
  const road=segments.find(s=>s.a==='nTrack'&&s.b==='stand')
  assert(east+.4<road.x-road.width/2-road.verge)
  for(const z of [532,602]){
    for(let x=783;x<=road.x;x+=.25)assert(clear(x,z),'入口受阻 '+[x,z])
  }
  for(let z=490;z<=571;z+=.5){
    for(const x of [783,786.5,789])assert(clear(x,z),'场内受阻 '+[x,z])
    assert(clear(792,z))
  }
  assert(!outdoor(789,548,.25,'bike'))
})
test('north, southwest and lakeside stairs meet the hill with clear landings',()=>{
  assert.deepEqual(entrances.map(e=>[e.x,e.z]),[[922,675],[851,781],[997.5,795.5]])
  for(const {x,z,dx,dz,width} of entrances){
    assert.equal(hillHeight(x,z),0)
    const summit=hillHeight(x+flight*dx,z+flight*dz)
    assert(Math.abs(summit-SPORTS_Y)<1e-6)
    for(const s of [-1,0,1]){
      let last=0
      for(let u=-.5;u<flight+1;u+=.12){
        const a=x+u*dx-s*dz,b=z+u*dz+s*dx
        assert(clear(a,b),'blocked stair '+[a,b])
        const h=hillHeight(a,b)
        assert(h>=last-1e-5&&h-last<.1)
        last=h
      }
    }
    assert(hill.blocked(x+dx*4-dz*width/2,z+dz*4+dx*width/2))
  }
})
test('the courts meet the track at one fence without a cross-campus aisle',()=>{
  for(const [west,east,north,south] of [...aRows,sportBounds.mini,sportBounds.south]){
    for(let x=west;x<=east;x+=2)for(let z=north;z<=south;z+=2){
      assert.equal(hillHeight(x,z),SPORTS_Y,'slope on a court at '+[x,z])
      assert(!outdoor(x,z,.36,'bike'))
    }
  }
  assert.equal(sportBounds.south[2],sportBounds.a[3])
  assert.equal(sportBounds.south[2],sportBounds.mini[3])
  for(let x=865;x<=986;x+=.25){
    if(Math.abs(x-hillGates.south[0])>3)assert(fence.blocked(x,788))
    if(x<884)continue
    assert(fence.blocked(x,x<=922?696:690)===(
      Math.abs(x-hillGates.a[0])>2.75&&Math.abs(x-hillGates.mini[0])>2.75
    ),'north edge '+x)
  }
  for(const [x,,top,bottom] of aRows)for(let z=top;z<=bottom;z+=.2)if(x!==865||Math.abs(z-781)>3)assert(fence.blocked(x,z))
  for(let x=846;x<=884;x+=.2)assert(fence.blocked(x,726))
  for(let x=846;x<=865;x+=.2)assert(fence.blocked(x,758))
  for(let z=690;z<=788;z+=.2)assert(fence.blocked(922,z))
  for(let z=690;z<=967;z+=.2){
    assert.equal(fence.blocked(986,z),Math.abs(z-hillGates.east[1])>2.765,'east edge '+z)
  }
  for(let x=sportBounds.south[0];x<=986;x+=.2)assert(fence.blocked(x,967))
  for(const s of segments){
    for(let i=0;i<=s.length;i++){
      const x=s.x+(s.u-s.x)*i/s.length,z=s.z+(s.v-s.z)*i/s.length
      assert.equal(hillHeight(x,z),0,'bank on road '+[s.a,s.b])
      assert(!fence.blocked(x,z,2.6))
    }
  }
})
test('the west net runs straight from A past the shelter to the far bend',()=>{
  const [west,,,south]=sportBounds.south
  const [courtWest,,,join]=aRows[2]
  assert.equal(west,courtWest)
  for(let z=join-3.5;z<=south;z+=.125){
    assert(fence.blocked(west,z),'gap in west wall at '+z)
    assert.equal(hillHeight(west,z),SPORTS_Y)
    if(z>join+.5&&z<south-.5)assert(!fence.blocked(877,z),'old wall at '+z)
  }
  // Check the visible mesh too, including both sides of the shared post.
  const pos=g.getObjectByName('运动场 · 菱形拦球网').geometry.attributes.position
  const runs=[]
  for(let i=0;i<pos.count;i+=4){
    if(pos.getX(i)===west&&pos.getX(i+1)===west&&pos.getZ(i+1)>join-1)
      runs.push([pos.getZ(i),pos.getZ(i+1),pos.getY(i+2)])
  }
  runs.sort((a,b)=>a[0]-b[0])
  let end=join-1
  for(const [a,b,top] of runs){
    assert(a<=end+.001,'break in mesh at '+end)
    assert.equal(top,runs[0][2])
    end=b
  }
  assert.equal(end,south)
})
test('all B and C gates climb from street level, with flat playing surfaces and a free shared lane',()=>{
  for(const {key,height,runs,gates} of courtBanks){
    assert(height>0&&height<SPORTS_Y)
    const [w,e,n,s]=sportBounds[key]
    for(let i=w;i<=e;i+=1)for(let j=n;j<=s;j+=1)assert.equal(hillHeight(i,j),height)
    for(const [a,b,dx,dz,run] of [[gates.westPool==null?null:w,gates.westPool,-1,0,runs[0]],[w,gates.west,-1,0,runs[0]],[e,gates.east,1,0,runs[1]],[gates.north,n,0,-1,runs[2]],[gates.south,s,0,1,runs[3]]]){
      if(a==null)continue
      for(let j=0;j<=50;j++){
        const u=a+dx*j*run/50,v=b+dz*j*run/50
        assert(Math.abs(hillHeight(u,v)-height*(1-j/50))<1e-6)
        assert(clear(u,v,1.1))
      }
    }
  }
  for(const d of [-2.75,2.75]){
    assert(hill.blocked(668,644.5+d))
    assert(!hill.blocked(668,660+d))
    assert(!hill.blocked(627+d,619))
  }
  for(let z=620;z<705;z++)for(const x of [669.3,672,674.7])assert.equal(hillHeight(x,z),0)
})
test('approaching B and C from an angle lines up with the ramp before entering the gate',()=>{
  for(const [key,p] of [['b',{x:796,z:693}],['c',{x:642,z:719.55}]]){
    const path=sharedCourtPath(p,key,clear)
    for(const [x,z] of path){
      const n=Math.ceil(Math.hypot(x-p.x,z-p.z)/.12)
      for(let i=1;i<=n;i++)assert(clear(p.x+(x-p.x)*i/n,p.z+(z-p.z)*i/n))
      Object.assign(p,{x,z})
    }
  }
})
test('footpaths connect all three playing areas through the actual openings',()=>{
  const trails=sportsPaths(junctions,{x:hillCourt.matchX,z:hillCourt.z-6.42})
  const route=sportsWalks(trails)
  for(const [key,trail] of Object.entries(trails)){
    for(const [from,source] of Object.entries(trails)){
      const [x,z]=source.at(-1)
      const path=key===from?trail:[[x,z],...route({x,z},key,clear)]
      assert.deepEqual(path.at(-1),trail.at(-1))
      for(let j=1;j<path.length;j++){
        const [a,b]=path[j-1],[u,v]=path[j],n=Math.ceil(Math.hypot(u-a,v-b)/.14)
        for(let i=0;i<=n;i++)assert(clear(a+(u-a)*i/n,b+(v-b)*i/n),from+' to '+key)
      }
    }
  }
})
test('the sports aerial camera faces the library from the basketball side',()=>{
  for(const [x,z] of [[890,742],[939,743],[899,888]]){
    assert.equal(districtAt(x,z),'sports')
    const camera=above(districtOrbit('sports'),1.8)
    assert(camera.x<859&&camera.y>100&&camera.aerial)
  }
})

test('the perimeter forks around A into the curved south road and the diagonal library road',()=>{
  const {southC,tree,fork,turn,libWest,southTrack}=junctions
  const library=routeTo(...southC,'libWest').slice(1)
  const south=routeTo(...southC,'southTrack').slice(1)
  assert.deepEqual(library.slice(0,library.indexOf(tree)+1),south.slice(0,south.indexOf(tree)+1))
  assert(library.includes(fork)&&!library.includes(turn))
  assert(south.includes(turn)&&!south.includes(fork))
  assert(routeTo(...southTrack,'libWest').includes(junctions.a))
  for(let i=1;i<library.length;i++){
    const [x,z]=library[i-1],[u,v]=library[i]
    assert(u>x)
    assert(x<tree[0]?v>z:v<=z)
  }
  assert(libWest[1]<tree[1]-80)
  for(const s of segments.filter(s=>s.width<9)){
    const dx=(s.u-s.x)/s.length,dz=(s.v-s.z)/s.length
    for(let i=0;i<=s.length;i+=.5)for(const sign of [-1,1]){
      const d=(s.width/2+s.verge)*sign
      assert.equal(hillHeight(s.x+i*dx-d*dz,s.z+i*dz+d*dx),0,'road verge under bank at '+s.a)
    }
  }
})

test('court exits pass through gates, with a direct pedestrian link between B and C',()=>{
  const trails=sportsPaths(junctions,{x:hillCourt.matchX,z:hillCourt.z-6.42})
  const exit=sportsWalks(trails,junctions)
  const b={x:718.925,z:670.58},c={x:617.5,z:653.58}
  assert.equal(exit(b,'b',clear),undefined)
  assert.equal(exit(c,'c',clear),undefined)
  assert.deepEqual(exit(b,'lib',clear).slice(-2),[[777,677],junctions.b])
  assert.deepEqual(exit(c,'dorm',clear).slice(-2),[[627,699],junctions.c])
  const link=[[677,677],[672,677],[672,644.5],[667,644.5]]
  assert.deepEqual(sharedCourtPath(b,'c',clear).slice(-5,-1),link)
  assert.deepEqual(sharedCourtPath(c,'b',clear).slice(-5,-1),link.reverse())
  assert.deepEqual(sharedCourtPath({x:676,z:677},'c',clear)[0],[672,677])
  assert.deepEqual(sharedCourtPath({x:668,z:644.5},'b',clear)[0],[672,644.5])
  assert.deepEqual(sharedCourtPath({x:672,z:660},'c',clear)[0],[672,644.5])
  assert.deepEqual(sharedCourtPath({x:664,z:644.5},'c',clear)[0],[627,644.5])
  assert.equal(exit({x:803,z:725.5},'lib',clear),undefined,'do not turn back after leaving the west steps')
})

test('routes from the library enter both uphill gates near their centre without grazing posts',()=>{
  const trails=sportsPaths(junctions,{x:hillCourt.matchX,z:hillCourt.z-6.42})
  const route=sportsWalks(trails,junctions)
  for(const [key,p] of [['mini',{x:988.4,z:687}],['a',{x:922.7,z:745.82}],['southTrack',{x:929,z:695}]]){
    const path=route(p,key,clear)
    assert(path)
    for(const [x,z] of path){
      const n=Math.ceil(Math.hypot(x-p.x,z-p.z)/.05)
      for(let i=1;i<=n;i++)assert(clear(p.x+(x-p.x)*i/n,p.z+(z-p.z)*i/n))
      Object.assign(p,{x,z})
    }
  }
})

test('the enlarged shelter meets the west wall and the shared fence without closing the gate',()=>{
  const {west,north,width,depth}=trackRoof
  assert.equal(west,sportBounds.south[0])
  assert.equal(north,aRows[2][3])
  assert(width>=20&&depth>=16)
  for(let d=0;d<=depth;d+=.1){
    assert(fence.blocked(west,north+d))
    assert(underTrackRoof(west+.1,north+d))
    assert(!underTrackRoof(west-.1,north+d))
  }
  for(let u=aRows[2][0];u<=west+width;u+=.1){
    assert.equal(fence.blocked(u,north),Math.abs(u-hillGates.south[0])>2.765)
  }
  for(const u of [west+.64,west+width-.64]){
    for(const d of [.65,depth/2,depth-.65])assert(fields.blocked(u,north+d))
  }
  assert(!underTrackRoof(west+width+.1,north+1))
  assert(!underTrackRoof(west+1,north+depth+.1))
})

test('red shelter leaves the track gate open and dispenses one drink per purchase',()=>{
  const [x,gate]=hillGates.south
  const z=gate+7.3
  for(let v=gate;v<=gate+trackRoof.depth+1;v+=.25)assert(clear(x,v))
  assert(!clear(x-3,z))
  assert(clear(x+6.4,z))
  const messages=[]
  function at(u,v){
    let prompt
    fields.action({x:u,z:v,ground:SPORTS_Y},(label,press)=>{prompt={label,press}},s=>messages.push(s))
    return prompt
  }
  assert.equal(at(x-4,z),undefined)
  assert.equal(at(x,z+2.3),undefined)
  for(const [offset,name,price] of [[-1.45,'矿泉水',2],[0,'运动饮料',4],[1.45,'冰红茶',3]]){
    const buy=at(x,z+offset)
    assert.equal(buy.label,'购买'+name+' · ¥'+price)
    buy.press()
    buy.press()
    const collect=at(x,z-offset)
    assert.equal(collect.label,'取出'+name)
    collect.press()
    assert.equal(at(x,z+offset).label,buy.label)
  }
  assert.equal(messages.filter(m=>m.includes('支付')).length,3)
  at(x,z).press()
  fields.reset()
  assert.match(at(x,z).label,/购买/)
})
