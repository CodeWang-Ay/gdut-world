import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Vector3} from 'three'
import {buildGrove} from '../src/trees.js'
import {boundary} from '../src/campusPlan.js'
import {chapterAt,chapters,duration,flightView,tours} from '../src/campusFlight.js'
import {promoOrbits} from '../src/promoTour.js'
import {lab620} from '../src/complexSixth.js'
import {automation} from '../src/campusHallAutomation.js'
import {buildSouthCourt} from '../src/southCourt.js'
import {buildCampusLibrary} from '../src/campusLibrary.js'
import {buildInnovationValley} from '../src/innovationValley.js'
import {galleries,lanes,westGap} from '../src/valleyPlan.js'
import {valleyStone} from '../src/valleyEntrance.js'
import {buildWorldCrossing} from '../src/worldCrossing.js'
import {teachingNodes} from '../src/teachingRoads.js'
import {crossingName} from '../src/crossingPlan.js'
import {buildFlightCollision} from '../src/flightCollision.js'
import {deckAt} from '../src/ringDeck.js'
import {landmarks,projectNames} from '../src/promoLabels.js'
import {academicBlocks,academicLabel,academicRows} from '../src/academicPlan.js'
import {spineStairs,spineX,spineY} from '../src/academicSpine.js'
import {teachingSites} from '../src/teachingDirectory.js'
import {westSites} from '../src/westDirectory.js'
import {campusDormZ,localDormZ} from '../src/campusDorm.js'
import {eastBuildings} from '../src/eastDirectory.js'
import {linkDecks} from '../src/eastBridges.js'
import {EAST_DECK} from '../src/eastPaths.js'

test('Distant flight views use solid crowns and restore the leaf cutouts on approach',()=>{
  const group=new Group(),previous=globalThis.document
  const ctx=new Proxy({},{get:()=>()=>{}})
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  let prepare
  try{
    prepare=buildGrove(group,[{x:100,y:0,z:200,h:12}],{flightLod:true})
  }finally{
    if(previous)globalThis.document=previous
    else delete globalThis.document
  }
  assert.equal(group.children.length,2)
  const full=group.children.map(m=>m.geometry)
  const leaves=group.children[1].material
  const transforms=group.children.map(m=>m.instanceMatrix.array.slice())
  const far={x:100,y:700,z:200,fov:56,flight:true,caption:{}}
  for(const [view,lite] of [[far,true],[{...far,y:50},false],[far,true],
    [{...far,caption:undefined},true],[{...far,flight:false,freeFlight:true},true],
    [{...far,flight:false,caption:undefined},false],[far,true],[{aerial:false},false]]){
    prepare(view)
    if(lite)assert.equal(group.children[1].material.alphaTest,0)
    else assert.equal(group.children[1].material,leaves)
    group.children.forEach((m,i)=>{
      assert.deepEqual(m.instanceMatrix.array,transforms[i])
      if(lite)assert.ok(m.geometry.index.count<full[i].index.count/2)
      else assert.equal(m.geometry,full[i])
    })
  }
})

test('default link is the long take and all edits can seek to every chapter',()=>{
  assert.equal(duration,216)
  assert.equal(tours.short.duration,66)
  assert.equal(tours.promo.defaultRate,2)
  assert.equal(tours.promo.duration/tours.promo.defaultRate,131)
  assert.equal(tours.promo.chapters.length,31)
  assert.equal(chapters,tours.long.chapters)
  assert.equal(chapterAt,tours.long.chapterAt)
  for(const {chapters,duration,chapterAt,flightView} of Object.values(tours)){
    chapters.forEach(({time,zone},i)=>{
      assert.equal(chapterAt(time),i)
      assert.equal(flightView(time,1).zone,zone)
      if(i)assert.equal(chapterAt(time-.001),i-1)
    })
    assert.deepEqual(flightView(-1,2),flightView(0,2))
    assert.deepEqual(flightView(duration+1,2),flightView(duration,2))
    assert.deepEqual(flightView(NaN,2),flightView(0,2))
    assert.ok(flightView(0,.5).fov>flightView(0,1.8).fov)
  }
})
test('continuous camera motion, stable horizon and bounded turn rate except at explicit cuts',()=>{
  for(const tour of Object.values(tours)){
    let prev=tour.flightView(0,1.6)
    for(let i=1;i<=tour.duration*60;i++){
      const t=i/60,next=tour.flightView(t,1.6)
      if(tour===tours.promo&&(t<10||t>=tour.duration-10)){
        // For a campus-wide zoom, bound the relative change in scale.
        assert.ok(next.model&&next.y>=19&&next.y<3600)
        assert.ok(next.pitch>=-1.31&&next.pitch<0&&Math.abs(next.roll)<.01)
        assert.ok(next.fov>=34&&next.fov<=53)
        assert.ok(Math.abs(next.yaw-prev.yaw)*60<.07)
        assert.ok(Math.abs(next.pitch-prev.pitch)*60<.34)
        assert.ok(Math.abs(next.fov-prev.fov)*60<5.4)
        assert.ok(Math.abs(Math.log(next.y/prev.y))*60<1.4)
        assert.ok(Math.hypot(next.x-prev.x,next.z-prev.z)*60/prev.y<1.8)
        prev=next
        continue
      }
      assert.equal(next.model,undefined)
      const fpv=tour===tours.promo&&[[10,77],[130,214],[217,246]].some(([a,b])=>t>=a&&t<=b)
      assert.ok(next.y>=(fpv?2.4:13)&&next.y<=275&&next.pitch<(fpv?.32:.035))
      assert.ok(next.fov>40&&next.fov<(fpv?84:65)&&Math.abs(next.roll)<(fpv?.26:.022))
      if(tour!==tours.short||tour.chapterAt(t)===tour.chapterAt((i-1)/60)){
        assert.ok(Math.abs(next.yaw-prev.yaw)*60<(fpv?1.25:.35),'azimuth at '+t)
        assert.ok(Math.abs(next.pitch-prev.pitch)*60<(fpv?.7:.16),'tilt at '+t)
        assert.ok(Math.abs(next.fov-prev.fov)*60<(fpv?11:3),'zoom at '+t)
        assert.ok(Math.hypot(next.x-prev.x,next.y-prev.y,next.z-prev.z)*60<(fpv?78:72))
        if(fpv)assert.ok(Math.abs(next.roll-prev.roll)*60<.52,'bank at '+t)
      }
      prev=next
    }
  }
})
test('scenic stays on a single level, fixed-lens rail across every chapter and orientation',()=>{
  const {flightView,chapters,duration,defaultRate}=tours.scenic
  assert.equal(duration,38)
  assert.equal(defaultRate,1)
  assert.deepEqual(chapters.map(c=>c.time),[0,4,8,13,18,24,28,32])
  for(const aspect of [16/9,9/16,.46]){
    let prev=flightView(0,aspect)
    for(let i=1;i<=duration*60;i++){
      const v=flightView(i/60,aspect)
      assert.equal(v.roll,0)
      assert.equal(v.caption,undefined)
      assert.ok(v.y>44)
      assert.ok(Math.abs(v.fov-prev.fov)<1e-8)
      assert.ok(Math.abs(v.yaw-prev.yaw)*60<14*Math.PI/180)
      assert.ok(Math.abs(v.pitch-prev.pitch)*60<4.1*Math.PI/180)
      const speed=Math.hypot(v.x-prev.x,v.y-prev.y,v.z-prev.z)*60
      assert.ok(speed<68&&speed/v.y<.7)
      if(i>60&&i<(duration-1)*60)assert.ok(speed>5)
      prev=v
    }
    // No jump or restart at a chapter, even when seeking between frames.
    for(const {time} of chapters.slice(1)){
      const a=flightView(time-.001,aspect),b=flightView(time,aspect),c=flightView(time+.001,aspect)
      for(const k of ['x','y','z','yaw','pitch']){
        assert.ok(Math.abs(c[k]-a[k])<.14)
        assert.ok(Math.abs(c[k]-2*b[k]+a[k])<.0001)
      }
    }
    // The two outside corners of the east-facing library must both fit.
    const cam=new PerspectiveCamera(prev.fov,aspect,.4,12000)
    cam.rotation.set(prev.pitch,prev.yaw,0,'YXZ')
    cam.position.set(prev.x,prev.y,prev.z)
    cam.updateMatrixWorld()
    for(const z of [685.7,766.7])assert.ok(Math.abs(new Vector3(1145.6,32,z).project(cam).x)<.96)
  }
})
test('promo bookends frame the campus clear of the lettering in both orientations',()=>{
  const {duration}=tours.promo
  for(const a of [.4,.56,1,1.19,1.2,1.6,16/9,2.4]){
    for(const t of [0,2,3,duration-2,duration]){
      const p=tours.promo.flightView(t,a)
      assert.equal(p.model.opacity,1)
      assert.equal(p.caption.end,t>=duration-10)
      if(t>0)assert.equal(p.caption.opacity,1)
      const c=new PerspectiveCamera(p.fov,a,p.y*.03,12000)
      c.setViewOffset(a,1,-p.model.spread*a,-p.model.drop,a,1)
      c.rotation.set(p.pitch,p.yaw,p.roll,'YXZ')
      c.position.set(p.x,p.y,p.z)
      c.updateMatrixWorld()
      for(const [x,z] of boundary){
        const pt=new Vector3(x,0,z).project(c)
        assert.ok(Math.abs(pt.x)<.97&&Math.abs(pt.y)<.97&&Math.abs(pt.z)<1)
        assert.ok(p.caption.stacked?pt.y<.35:pt.x>-.24)
      }
    }
  }
  for(const tour of [tours.long,tours.short])assert.equal(tour.flightView(0).caption,undefined)
})
test('promo fades location titles at chapter changes and holds the closing title',()=>{
  const {chapters,flightView,duration}=tours.promo
  for(const [i,{time,title}] of chapters.entries()){
    assert.equal(flightView(time).caption.opacity,0)
    if(i)assert.equal(flightView(time-.001).caption.opacity,0)
    if(i===0||i===chapters.length-1)continue
    const {caption}=flightView(time+2)
    assert.equal(caption.title,title)
    if(title==='620')assert.equal(caption.english,'')
    else assert.ok(caption.english)
    assert.equal(caption.opacity,1)
  }
  assert.deepEqual(flightView(duration),flightView(duration+1))
})
test('both gate transitions connect to the route without a cut',()=>{
  const {flightView,duration}=tours.promo
  for(const a of [.46,1,1.6,2.1]){
    for(const t of [10,duration-10]){
      const before=flightView(t-.00001,a),after=flightView(t,a)
      for(const key of ['x','y','z','pitch','yaw','roll','fov']){
        assert.ok(Math.abs(before[key]-after[key])<.001,key)
      }
      assert.equal((before.model??after.model).opacity,0)
    }
    assert.deepEqual(flightView(duration-2,a).model,flightView(duration,a).model)
  }
})
test('Promo threads both library colonnades on a 270 degree pass from NE to SE',()=>{
  const {start,end,centre:[cx,,cz]}=promoOrbits[0]
  for(const aspect of [16/9,.46]){
    let travel=0,last
    const gaps=new Set()
    for(let i=start*60;i<=end*60;i++){
      const {x,y,z}=tours.promo.flightView(i/60,aspect)
      // The library front faces east. The side colonnades run east-west.
      const u=Math.abs(z-cz),v=x-cx,angle=Math.atan2(x-cx,z-cz)
      if(last!==undefined){
        const step=Math.atan2(Math.sin(angle-last),Math.cos(angle-last))
        assert.ok(step>0&&step<.3/60)
        travel+=step
      }
      last=angle
      if(u>40.5||Math.abs(v)>30.6)continue
      assert.ok(y>6.5&&y<12&&u>34&&v>14)
      if(Math.abs(v-29.32)<.6){
        assert.ok(u>32.5&&u<38.3)
        gaps.add(z<cz?'NE':'SE')
      }
      if(Math.abs(u-39.22)<.6){
        assert.ok(v>14.5&&v<21.3)
        gaps.add(z<cz?'north':'south')
      }
    }
    assert.deepEqual([...gaps],['NE','north','south','SE'])
    assert.ok(Math.abs(travel-1.5*Math.PI)<1e-6)
  }
})
test('Promo takes a single 270 degree arc around the second canteen with its roof pin in view',()=>{
  assert.deepEqual(promoOrbits.map(o=>o.name),['图书馆','二饭'])
  for(const [w,h] of [[1440,810],[390,844]]){
    const camera=new PerspectiveCamera(50,w/h,.4,12000)
    for(const {name,start,end,centre:[x,y,z]} of promoOrbits.slice(1)){
      assert.equal((end-start)/tours.promo.defaultRate,7)
      const site=landmarks.find(s=>s.name===name)
      assert.ok(Math.hypot(x-site.x,z-site.z)<3)
      let previous,travel=0
      for(let i=start*30;i<=end*30;i++){
        const t=i/30,p=tours.promo.flightView(t,w/h)
        const angle=Math.atan2(p.x-x,p.z-z)
        if(previous!==undefined){
          const delta=angle-previous
          const step=Math.atan2(Math.sin(delta),Math.cos(delta))
          assert.ok(step>0&&step<.4/30,name+' reverses or jumps at '+t)
          travel+=step
        }
        previous=angle
        camera.position.set(p.x,p.y,p.z)
        camera.rotation.set(p.pitch,p.yaw,p.roll,'YXZ')
        camera.fov=p.fov
        camera.updateProjectionMatrix()
        camera.updateMatrixWorld()
        const aim=new Vector3(x,y,z).project(camera)
        assert.ok(Math.hypot(aim.x,aim.y)<1e-6,name+' drift at '+t)
        const pin=projectNames(camera,t,w,h).find(p=>p.site===site)
        assert.ok(pin?.alpha>.95,name+' hidden at '+t)
      }
      assert.ok(Math.abs(travel-1.5*Math.PI)<1e-6,name)
    }
  }
})
test('Low passes clear both 620 approaches, the library, valley galleries and world crossing',()=>{
  const scene=new Group()
  buildSouthCourt(scene,{height:()=>null,blocked:()=>false})
  automation(scene)
  buildCampusLibrary(scene)
  const {courtyardTrees}=buildInnovationValley(scene)
  buildWorldCrossing(scene,{add(){}})
  const {trace}=buildFlightCollision(scene)
  // Sweep between samples as well, so a thin wall cannot fall between frames.
  for(const aspect of [16/9,.46]){
    for(const [start,end] of [[11,72],[177,187],[225,237]]){
      let prev=tours.promo.flightView(start,aspect)
      for(let i=start*60+1;i<=end*60;i++){
        const p=tours.promo.flightView(i/60,aspect)
        assert.equal(trace(prev,p.x-prev.x,p.y-prev.y,p.z-prev.z),1,'collision at '+i/60)
        // Leaf cards aren't solid. Allow half a tree height for the crown
        // so the courtyard pass also keeps the lens clear of the branches.
        if(i>=65*60&&i<=72*60)for(const tree of courtyardTrees){
          assert.ok(Math.hypot(p.x-tree.x,p.z-tree.z)>tree.h/2,'tree canopy at '+i/60)
        }
        prev=p
      }
    }
  }
})
test('620 is shown twice, with the return looking at the northwest seat before exiting through the east office',()=>{
  const {flightView,chapters}=tours.promo
  const {x,y,z}=lab620
  assert.deepEqual(chapters.filter(c=>c.title==='620').map(c=>c.time),[14,226])
  for(const [w,h] of [[1440,810],[390,844]]){
    const camera=new PerspectiveCamera(50,w/h,.4,12000)
    for(const t of [17.7,17.9,18.1,228.7,229,229.3]){
      const p=flightView(t,w/h)
      camera.position.copy(p)
      camera.rotation.set(p.pitch,p.yaw,p.roll,'YXZ')
      camera.fov=p.fov
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      const plate=new Vector3(x,y+3.22,z+.212).project(camera)
      assert.ok(Math.abs(plate.x)<.45&&Math.abs(plate.y)<.45&&Math.abs(plate.z)<1)
      assert.equal(projectNames(camera,t,w,h).length,0)
    }
    for(let i=14.5*60;i<=19.8*60;i++){
      const p=flightView(i/60,w/h)
      assert.ok(p.y>y+1.5&&p.y<y+2.5)
      if(p.x>=1174)assert.ok(p.z>z+.8)
      if(p.x>1191&&p.x<1224)assert.ok(p.z<990.4)
    }
    assert.ok(flightView(15,w/h).x>x&&flightView(19,w/h).x<x)
    assert.ok(flightView(227,w/h).x<x)
    for(const t of [232,232.4,232.8]){
      const p=flightView(t,w/h)
      camera.position.copy(p)
      camera.rotation.set(p.pitch,p.yaw,p.roll,'YXZ')
      camera.fov=p.fov
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      const seat=new Vector3(x-3.55,y+1,986.78).project(camera)
      assert.ok(Math.abs(seat.x)<.65&&Math.abs(seat.y)<.5&&Math.abs(seat.z)<1)
    }
    for(let i=230*60;i<=236*60;i++){
      const p=flightView(i/60,w/h)
      if(Math.abs(p.z-z)<.4)assert.ok(Math.abs(p.x-x)<.46&&p.y>y+1.5&&p.y<y+2.4)
      if(Math.abs(p.z-984.985)<.33)assert.ok(Math.abs(p.x-(x+1.04))<.34&&p.y<y+2)
      if(Math.abs(p.z-981.62)<.33)assert.ok(Math.abs(p.x-(x+1.04))<.34&&p.y>y+1.75)
    }
    assert.ok(flightView(231.5,w/h).z<z-1&&flightView(236,w/h).z<979)
  }
})
test('the A courts stay centred for 1.5 seconds and the final gate for two seconds at default speed',()=>{
  const {flightView,defaultRate}=tours.promo
  for(const [w,h] of [[1440,810],[390,844]]){
    const camera=new PerspectiveCamera(50,w/h,.4,12000)
    for(const [t,seconds,x,y,z] of [[219,1.5,884,7,742],[247,2,1298.42,13,1098]]){
      for(let i=0;i<=seconds*defaultRate*30;i++){
        const time=t+i/30,p=flightView(time,w/h)
        camera.position.copy(p)
        camera.rotation.set(p.pitch,p.yaw,p.roll,'YXZ')
        camera.fov=p.fov
        camera.updateProjectionMatrix()
        camera.updateMatrixWorld()
        const point=new Vector3(x,y,z).project(camera)
        assert.ok(Math.abs(point.z)<1&&Math.hypot(point.x,point.y)<.2)
        if(t===219){
          assert.ok(projectNames(camera,time,w,h).some(pin=>pin.site.name==='A 区篮球场'&&pin.alpha>.9))
        }else{
          assert.equal(p.caption.title,'大学城南门')
          // The portrait camera steps back to include both wings of the gate.
          const gateZ=w<h?1201:1190
          assert.ok(Math.abs(p.x-1298.42)<5&&Math.abs(p.z-gateZ)<4&&p.y<19)
          assert.ok(Math.abs(p.roll)<.01)
        }
      }
    }
  }
})
test('Promo enters East 8 from the east and passes 532 once without stopping in the corridor',()=>{
  for(const [w,h] of [[1440,810],[390,844]]){
    const camera=new PerspectiveCamera(50,w/h,.4,12000)
    let previous=Infinity,glance=0
    for(let i=148*60;i<=155.2*60;i++){
      const t=i/60,p=tours.promo.flightView(t,w/h)
      assert.equal(p.orbitName,'东八')
      assert.ok(p.x<previous&&p.y>14.45&&p.y<15.6&&localDormZ(p.z)>9.15&&localDormZ(p.z)<10.4)
      if(i===148*60)assert.ok(p.x>1146)
      previous=p.x
      camera.position.copy(p)
      camera.rotation.set(p.pitch,p.yaw,p.roll,'YXZ')
      camera.fov=p.fov
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      assert.equal(projectNames(camera,t,w,h).length,0)
      const plate=new Vector3(1106,15.915,campusDormZ(8.205)).project(camera)
      if(Math.abs(plate.x)<.3&&Math.abs(plate.y)<.3&&Math.abs(plate.z)<1&&Math.abs(p.x-1106)<3)glance++
    }
    assert.ok(previous<1064)
    const seconds=glance/60/tours.promo.defaultRate
    assert.ok(seconds>.35&&seconds<.9)
  }
})
test('The last research district view slows down with all twelve roof labels visible',()=>{
  const camera=new PerspectiveCamera(60,16/9,.4,12000)
  const names=academicBlocks.map(academicLabel)
  // As the chapter title clears, the nearest pin fades into its place.
  for(let i=206.8*30;i<=209.5*30;i++){
    const t=i/30,p=tours.promo.flightView(t)
    if(i>206.8*30)assert.ok(camera.position.distanceTo(p)*30<16)
    camera.position.copy(p)
    camera.rotation.set(p.pitch,p.yaw,p.roll,'YXZ')
    camera.fov=p.fov
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    const pins=projectNames(camera,t,1440,810).filter(pin=>pin.alpha>.55)
    for(const name of names)assert.ok(pins.some(pin=>pin.site.name===name),name+' at '+t)
  }
})
test('The valley inscription and world crossing stay in focus on both landscape and portrait screens',()=>{
  const [x,z]=teachingNodes.art
  for(const [w,h] of [[1440,810],[390,844]]){
    const camera=new PerspectiveCamera(50,w/h,.4,12000)
    for(const [from,to,site,name] of [[55.5,57.5,valleyStone,'工大创谷'],[180.5,182.2,{x,y:0,z},crossingName]]){
      for(let i=from*30;i<=to*30;i++){
        const t=i/30,p=tours.promo.flightView(t,w/h)
        camera.position.copy(p)
        camera.rotation.set(p.pitch,p.yaw,p.roll,'YXZ')
        camera.fov=p.fov
        camera.updateProjectionMatrix()
        camera.updateMatrixWorld()
        const aim=new Vector3().copy(site).project(camera)
        assert.ok(Math.hypot(aim.x,aim.y)<1e-6&&Math.abs(aim.z)<1,name+' at '+t)
        assert.equal(p.caption.title,name)
        const pins=projectNames(camera,t,w,h)
        if(site===valleyStone){
          assert.ok(p.z>site.z&&camera.position.distanceTo(site)<13)
          assert.equal(pins.length,0)
        }else{
          assert.ok(p.y>28&&p.pitch<-.6)
          assert.ok(pins.some(pin=>pin.site.name===name&&pin.alpha>.9))
        }
      }
    }
  }
})
test('FPV crosses under four Innovation Valley gallery roofs and exits through the open west frontage',()=>{
  const central=galleries.filter(g=>g.lo<westGap[0]&&g.hi>westGap[1]).reverse()
  assert.equal(central.length,4)
  const bays=[...central,{x:lanes[0],lo:westGap[0],hi:westGap[1]}]
  for(const aspect of [16/9,.46]){
    const seen=new Set()
    for(let i=65*60;i<=72*60;i++){
      const {x,y,z,yaw}=tours.promo.flightView(i/60,aspect)
      for(const {x:axis,n,lo,hi} of bays){
        if(Math.abs(x-axis)>2.3)continue
        assert.ok(Math.sin(yaw)>.97&&z>lo+.5&&z<hi-.5)
        if(n){
          const deck=(n-1)*4
          assert.ok(y>deck+1.8&&y<deck+2.8)
          for(let j=1;j<=4;j++)assert.ok(Math.abs(z-(lo+j*(hi-lo)/6))>1.2)
        }else assert.ok(y>9.8&&y<10.8)
        seen.add(axis)
      }
    }
    assert.deepEqual([...seen],bays.map(({x})=>x))
  }
})
test('FPV crosses the full East 8–7 gap at 5–10 m',()=>{
  for(const aspect of [16/9,.46]){
    const crossed=new Set()
    let first,last
    for(let i=135*60;i<=140*60;i++){
      const {x,y,z,yaw}=tours.promo.flightView(i/60,aspect)
      if(x<1055||x>1150)continue
      assert.ok(y>=5&&y<=10&&z>202.25&&z<211.5&&Math.sin(yaw)<-.98)
      for(const deck of linkDecks){
        if(x<deck.left-.4||x>deck.right+.4||z<deck.north||z>deck.south)continue
        // The beam hangs 0.485 m below the walk. Allow for the 0.4 m near plane.
        assert.ok(y<EAST_DECK-.485-.4,'underpass at '+i/60)
        crossed.add(deck.side)
      }
      if(x>=1072&&x<=1138)assert.ok(z>210.8&&y<6)
      first??=x
      last=x
    }
    assert.ok(first<1056&&last>1149)
    assert.deepEqual([...crossed],[-1,1])
  }
})
test('Promo follows the central skywalk south from 实四 to 理学院 under the roof lattices',()=>{
  const north=spineStairs.find(s=>s.dir<0),south=spineStairs.find(s=>s.dir>0)
  for(const aspect of [16/9,.46]){
    const rows=academicRows.map(([,lab])=>lab[1]),seen=new Set()
    let first,last
    for(let i=193*60;i<=202*60;i++){
      const {x,y,z,yaw}=tours.promo.flightView(i/60,aspect)
      // The fly-through passes 实四 over the forecourt before climbing the stairs.
      if(Math.abs(z-693)<1){
        assert.ok(z<north.foot&&Math.abs(x-spineX)<.25&&y>spineY+2&&y<12)
        seen.add(693)
      }
      if(z<north.foot||z>south.foot)continue
      first??=z
      if(last!==undefined)assert.ok(z>last)
      last=z
      assert.ok(Math.abs(x-spineX)<.25&&y>spineY+2,'stair or railing at '+z)
      if(z<north.z||z>south.z)continue
      assert.ok(Math.cos(yaw)<-.98&&y<27,'turn or climb before the last roof at '+z)
      if(z<965)assert.ok(y<12)
      for(const row of rows)if(Math.abs(z-row)<1)seen.add(row)
    }
    assert.ok(first<north.foot+1&&last>south.foot-1)
    assert.deepEqual([...seen],rows)
  }
})
test('Promo flies under both gate roofs and along the elevated road',()=>{
  for(const a of [16/9,.46]){
    const seen=new Set()
    for(const [start,end] of [[10,14.4],[177,179.5]]){
      for(let i=start*30;i<=end*30;i++){
        const {x,y,z}=tours.promo.flightView(i/30,a)
        if(start===10){
          if(Math.abs(z-1098)<2)assert.ok(x<1296.42)
          for(const [lo,hi,left,right] of [[1049,1091,1278,1310],[979,1015,1245,1288]]){
            if(z<lo||z>hi)continue
            assert.ok(x>left&&x<right&&y>17&&y<27)
            if(lo===979){
              for(const [u,v] of [[1266.5,1010],[1266.5,992],[1255.8,991.66],[1248,991.66]]){
                assert.ok(Math.hypot(x-u,z-v)>1.35)
              }
            }
            seen.add(lo)
          }
        }else if(x>965&&x<1040){
          const deck=deckAt(x)
          assert.ok(Math.abs(z-deck.z)<9&&y-deck.y>5&&y-deck.y<12)
          seen.add('bridge')
        }
      }
    }
    assert.equal(seen.size,3)
  }
})
test('every named building gets a readable uninterrupted label at 2×, including portrait',()=>{
  const required=['工大创谷','广工天桥',crossingName,'图书馆','综合楼','行政楼','东八','一饭','二饭','东区超市','文化活动中心','体育馆',
    ...academicBlocks.map(academicLabel),...teachingSites.map(s=>s.label),
    ...eastBuildings.map(s=>s[5]),...westSites.map(s=>s.label)]
  const names=new Set(landmarks.map(s=>s.name))
  for(const name of required)assert.ok(names.has(name),name)
  for(const [w,h] of [[1440,810],[2513,1082],[390,844],[844,390]]){
    const camera=new PerspectiveCamera(50,w/h,.4,12000)
    const runs=new Map(),best=new Map()
    for(let i=0;i<tours.promo.duration*10;i++){
      const t=i/10,p=tours.promo.flightView(t,w/h)
      camera.position.set(p.x,p.y,p.z)
      camera.rotation.set(p.pitch,p.yaw,p.roll,'YXZ')
      camera.fov=p.fov
      if(p.model)camera.setViewOffset(w/h,1,-p.model.spread*w/h,-p.model.drop,w/h,1)
      else if(camera.view?.enabled)camera.clearViewOffset()
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      const pins=projectNames(camera,t,w,h).filter(pin=>pin.alpha>.55)
      if(t<7||t>=tours.promo.duration-10)assert.equal(pins.length,0)
      for(const [j,pin] of pins.entries()){
        const {site,x,y,scale}=pin
        assert.ok(x>pin.w/2&&x<w-pin.w/2&&y>46*scale&&y<h)
        for(let k=0;k<j;k++){
          const other=pins[k]
          assert.ok(Math.abs(x-other.x)>(pin.w+other.w)/2||Math.abs(y-other.y)>29*scale)
        }
        const last=runs.get(site.name)
        const count=last?.i===i-1?last.count+1:1
        runs.set(site.name,{count,i})
        best.set(site.name,Math.max(best.get(site.name)??0,count))
      }
    }
    for(const name of names)assert.ok(best.has(name),w+' missing '+name)
    for(const name of required)assert.ok(best.get(name)>=20,w+' less than a second for '+name)
  }
})
test('the long take passes left of the flag and below both roof grids, short film clears the roof',()=>{
  let grids=new Set()
  for(let i=0;i<=60*20;i++){
    const {x,y,z}=flightView(i/60)
    if(Math.abs(z-1098)<2)assert.ok(x<1296.42)
    for(const [front,back,l,r] of [[1091,1049,1276,1312],[1015,979,1267,1290]]){
      if(z>=back&&z<=front){
        assert.ok(y>17&&y<27&&x>l+2&&x<r-2)
        grids.add(front)
      }
    }
    if(i/60>=5&&i/60<11){
      const short=tours.short.flightView(i/60)
      if(short.z<1093)assert.ok(short.y>34)
    }
  }
  assert.equal(grids.size,2)
})
test('the camera orbits the library and the East Eight street with focus fixed on each landmark',()=>{
  for(const [a,b,x,y,z] of [[90,101,1115,16,726],[119,128,1106,13,165]]){
    for(let i=a*30;i<=b*30;i++){
      const p=flightView(i/30)
      const dx=x-p.x,dy=y-p.y,dz=z-p.z
      const distance=Math.hypot(dx,dy,dz)
      const dot=dy*Math.sin(p.pitch)-Math.cos(p.pitch)*(dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw))
      assert.ok(Math.abs(dot-distance)<1e-6)
    }
    assert.ok(Math.abs(flightView(a).yaw-flightView(b).yaw)>2.2)
  }
})
