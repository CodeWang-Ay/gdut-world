import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {hillHeight} from '../src/sportsPlan.js'
import {inletHeight} from '../src/inletBridges.js'
import {outdoor} from '../src/campus.js'
import {drivePiers} from '../src/administrationDrive.js'
import {junctions,nearestLane,inside,ponds,routeTo} from '../src/campusPlan.js'
import {bridgeFrame,bridgeHalf,gardenTrails,groveBank,grovePath,groveWidth,
  lakeSteps,lakeWalk,palmWalk,shoreLink,shoreSteps} from '../src/libraryGardenPlan.js'
import {buildLibraryGrounds} from '../src/libraryGrounds.js'
import {above,districtOrbit} from '../src/campusUI.js'

const scene=new Group(),garden=buildLibraryGrounds(scene)
test('the west and south gardens are free of traffic and car routes end on the avenue',()=>{
  const beds=[]
  for(let z=683;z<=798;z+=3)beds.push([1000,z])
  for(let x=1000;x<=1217;x+=3)beds.push([x,778])
  for(const [x,z] of beds){
    const lane=nearestLane(x,z)
    assert(lane.d>lane.s.width/2+6)
    assert(!outdoor(x,z,.96,'car'))
  }
  assert.deepEqual(junctions.lib,[1248,751])
  for(const key of ['dorm','canopy','auto','b']){
    const points=routeTo(...junctions[key],'lib')
    assert.deepEqual(points.at(-1),junctions.lib)
    assert(points.every(([x,z])=>x<990||x>1230||z<661||z>878))
  }
})
test('both crossings are walkable over water and keep traffic and pedestrians inside their limits',()=>{
  scene.updateMatrixWorld(true)
  const ray=new Raycaster()
  for(const {x,z,dx,dz,length,arch} of bridgeFrame){
    const u=x+dx*length/2,v=z+dz*length/2
    assert(inside(u,v,ponds[0]))
    assert(outdoor(u,v))
    assert(garden.height(u,v)>3.9)
    const vault=scene.getObjectByName(arch.name+' · 拱券')
    assert.ok(vault)
    for(let t=.001;t<length;t+=.13){
      const a=x+dx*t,b=z+dz*t,h=inletHeight(a,b,.235)
      assert.ok(Math.abs(garden.height(a,b)-h)<1e-6)
      ray.set(new Vector3(a,8,b),new Vector3(0,-1,0))
      assert.ok(Math.abs(ray.intersectObject(vault)[0].point.y-h)<.01)
    }
    for(const t of [-2,0,2]){
      ray.set(new Vector3(u+dx*t,.09,v+dz*t),new Vector3(0,1,0))
      assert.ok(ray.intersectObject(vault)[0].distance>2.8)
    }
    for(const kind of ['car','bike'])assert(!outdoor(u,v,.35,kind))
    for(const sign of [-1,1]){
      const offset=sign*(bridgeHalf-.1)
      assert(!outdoor(u+dz*offset,v-dx*offset))
      assert(!outdoor(u+3*dz*offset,v-3*dx*offset))
    }
  }
})
test('the paths between plaza, bridges and peninsula clear trees and shore walls',()=>{
  for(const trail of [...gardenTrails,palmWalk,lakeWalk,shoreLink,groveBank,grovePath]){
    let last=garden.height(...trail[0])
    for(let i=1;i<trail.length;i++){
      const [x,z]=trail[i-1],[u,v]=trail[i],n=Math.ceil(Math.hypot(u-x,v-z)/.14)
      for(let j=0;j<=n;j++){
        const a=x+(u-x)*j/n,b=z+(v-z)*j/n,h=garden.height(a,b)
        assert(outdoor(a,b)&&!garden.blocked(a,b,.235),'blocked at '+[a,b])
        assert(Math.abs(h-last)<.13,'step at '+[a,b])
        last=h
      }
    }
  }
})
test('the diagonal through the grove stays clear across the steps and meets the bank at grade',()=>{
  const [x,z]=grovePath[0],[u,v]=grovePath.at(-1)
  const length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length
  assert(groveBank.some(([a,b])=>Math.hypot(a-u,b-v)<.1))
  assert.equal(garden.height(u,v),0)
  for(const tree of garden.trees){
    const a=tree.x-x,b=tree.z-z,d=a*dx+b*dz
    if(d>=0&&d<=length)assert(Math.abs(b*dx-a*dz)>groveWidth/2,'tree on path at '+[tree.x,tree.z])
  }
  scene.updateMatrixWorld(true)
  const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
  // Walk uphill from the turn. The camera follows a gentle grade while
  // the actual paving has distinct rises separated by flat treads.
  for(const side of [-2,0,2]){
    let last=0,peak=0,previous,risers=0
    for(let d=0;d<length;d+=.12){
      const a=u-d*dx-side*dz,b=v-d*dz+side*dx,h=garden.height(a,b)
      assert(outdoor(a,b)&&!garden.blocked(a,b,.235),'blocked grove walk at '+[a,b])
      assert(Math.abs(h-last)<.12,'abrupt grade at '+[a,b])
      last=h;peak=Math.max(peak,h)
      if(d>length/2)continue
      ray.ray.origin.set(a,3,b)
      const [hit]=ray.intersectObject(scene)
      assert(hit,'missing paving at '+[a,b])
      const y=hit.point.y
      assert(Math.abs(y-h)<.22,'paving and walk disagree at '+[a,b])
      if(previous!==undefined&&y-previous>.07&&y-previous<.19)risers++
      previous=y
    }
    assert(peak>.35&&peak<.65&&last<.05)
    assert(risers>=2,'missing shallow steps on lane '+side)
  }
})
test('both south approaches have open landings, continuous side rails and individual lakeside treads',()=>{
  scene.updateMatrixWorld(true)
  const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
  function surface(x,z){
    ray.ray.origin.set(x,4,z)
    return ray.intersectObject(scene)[0].point.y
  }
  const [west,main]=lakeSteps
  assert(west.width<main.width&&west.end<main.end)
  for(const s of lakeSteps){
    const crest=s.end-s.count*s.tread,top=s.count*s.rise
    const base=surface(s.endX,s.end+s.pad/2)
    for(const offset of [-s.width/2+.65,0,s.width/2-.65]){
      const x=s.endX+offset
      const midX=(s.x+s.endX)/2+offset,midZ=(s.z+s.level)/2
      assert(Math.abs(surface(midX,midZ)-base-top/2)<.012)
      assert(Math.abs(garden.height(midX,midZ)-top/2)<.01)
      assert(Math.abs(surface(x,(s.level+crest)/2)-base-top)<.012)
      for(let i=0;i<s.count;i++){
        const z=s.end-(i+.5)*s.tread
        assert(Math.abs(surface(x,z)-base-(i+1)*s.rise)<.012,'missing tread at '+[x,z])
        assert(Math.abs(garden.height(x,z)-(i+.5)*s.rise)<.01)
      }
    }
    for(let z=s.z;z<s.end;z+=.12){
      const x=s.x+(s.endX-s.x)*Math.min(1,(z-s.z)/(s.level-s.z))
      for(const side of [-1,1]){
        const rail=x+side*(s.width/2-.1)
        assert(garden.blocked(rail,z,.235),'rail gap at '+[rail,z])
        assert(!garden.blocked(rail-side*.6,z,.235),'blocked alongside rail at '+[rail,z])
      }
    }
    for(const [x,z] of [[s.x,s.z-.5],[s.endX,s.end+.6]]){
      assert.equal(garden.height(x,z),0)
      for(const side of [-1,0,1])assert(!garden.blocked(x+side*(s.width/2-.1),z,.235))
    }
  }
})
test('the small pitch stair descends across its full width to the brick path',()=>{
  const {north,south,base,count,rise,crest,foot}=shoreSteps
  const top=base+count*rise
  for(const z of [north+1,(north+south)/2,south-1]){
    let last=top
    for(let x=crest-2;x<=foot+1.2;x+=.12){
      assert(outdoor(x,z)&&!garden.blocked(x,z,.235),'blocked stair at '+[x,z])
      const y=hillHeight(x,z)
      assert.equal(garden.height(x,z),y)
      assert(y<=last&&last-y<.06)
      last=y
    }
    assert.equal(last,base)
  }
  for(let z=north;z<=south;z+=.12){
    const x=foot+1.1
    assert(outdoor(x,z)&&!garden.blocked(x,z,.235))
    assert.equal(hillHeight(x,z),base)
  }
  // Sample each visible tread independently of the smooth walking slope.
  scene.updateMatrixWorld()
  const ray=new Raycaster(new Vector3(foot,4,north+1),new Vector3(0,-1,0))
  for(let i=0;i<count;i++){
    ray.ray.origin.x=foot-(i+.5)*(foot-crest)/count
    const [hit]=ray.intersectObject(scene)
    assert(Math.abs(hit.point.y-(base+(i+1)*rise))<.025)
  }
})
test('north-up aerials frame the gardens and the three hill gates on desktop and mobile',()=>{
  for(const zone of ['garden','sportsMap','aLayout'])for(const aspect of [.46,1.8]){
    const p=above(districtOrbit(zone),aspect)
    assert.equal(p.yaw,0)
    assert(p.pitch< -1.55&&p.fov<95)
  }
})

test('创新大道从知行大道经综合楼、行政楼直达南门',()=>{
  const [x,start]=junctions.cross
  const route=routeTo(x,start,'ringSouthGate')
  for(const [i,[u,v]] of route.entries()){
    if(v<=junctions.collegeStair[1]||v===junctions.collegeExit[1]||v>=junctions.lakeEnd[1])assert.equal(u,x)
    else if(v<junctions.collegeExit[1])assert(u>x&&u<=1255.75)
    else assert(u>x&&u<=1250.6)
    if(i===0||v>junctions.southApron[1])continue
    const [a,b]=route[i-1]
    for(let z=b;z<v;z++){
      const center=a+(u-a)*(z-b)/(v-b)
      assert(nearestLane(center,z).d<1e-6)
      const pier=drivePiers.some(p=>Math.abs(p-z)<1.85)
      assert.equal(outdoor(center,z,.96,'car'),!pier)
      if(z>=1045&&z<=1095)for(const side of [-1,1])assert(outdoor(center+side*2.25,z,1.11,'car'))
    }
  }
  for(const key of ['collegeNorth','collegeSouth','auto','collegeExit','underHall','lakeEnd','southGate'])assert(route.includes(junctions[key]))
})
