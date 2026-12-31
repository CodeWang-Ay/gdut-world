import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {createVehicles} from '../packages/vehicles/atlas.mjs'
import {createVehicles as longdongFleet} from '../campuses/longdong/src/vehicles.mjs'
import {atlasTracks} from '../packages/racing/tracks.mjs'
import {raceGuide,sectorGates} from '../campuses/university-town/src/raceCourse.js'
import {cars,countdown,getTrack,tracks,validEntry,validLap} from '../campuses/university-town/src/raceRules.js'
import {api} from '../campuses/university-town/race/worker.js'
import {database} from '../campuses/university-town/race/local.js'
import {showMap} from '../campuses/university-town/src/raceMap.js'

// Follow the centre line by steering, never by moving the car directly between
// gates. These inputs intentionally take tight corners at a modest speed.
function steering(p,track,next,speed){
  const look=track.bike?2.8:5
  for(let i=next;i<track.points.length;i++){
    const [u,v]=track.points[i]
    if(Math.hypot(u-p.x,v-p.z)<look&&i<track.points.length-1)continue
    const [a,b]=track.points[i-1],dx=u-a,dz=v-b,d=Math.hypot(dx,dz)
    const s=Math.max(0,Math.min(1,((p.x-a)*dx+(p.z-b)*dz)/d/d+look/d))
    const x=a+s*dx-p.x,z=b+s*dz-p.z,turn=Math.atan2(-x,-z)-p.yaw
    return -Math.atan((track.bike?2.2:5.7)*Math.sin(turn)/Math.max(2,Math.hypot(x,z)))*
      (1+.011*speed**2)/(track.bike?.65:.67)
  }
}

for(const campusId of ['longdong','dongfeng-road','shahe','panyu','jieyang']){
  test(campusId+' timed courses are clear and accepted by the race service',async()=>{
    const base='../campuses/'+campusId+'/src/'
    const {makeNavigation}=await import(base+'navigation.mjs')
    const {campus}=await import(base+'campus.mjs')
    const camp=campus(),nav=makeNavigation(camp)
    const fleet=(campusId==='longdong'?longdongFleet:createVehicles)({camp,nav,scene:new Group(),emblems:{unlocked:true}})
    const local=atlasTracks.filter(track=>track.campusId===campusId)
    assert.deepEqual(local.map(t=>t.kind),['gate','tour','bike'])
    for(const track of local){
      const sprint=track.kind==='gate'
      assert.equal(getTrack(track.id),track)
      assert.equal(new Set(sectorGates(track)).size,3)
      assert.equal(validEntry(track.bike?'a5':'bike',track.id),false)
      const svg={}
      showMap(svg,track,{roads:camp.userData.lanes.map(([path])=>path),water:[],footprints:camp.userData.foot.map(f=>f.p)})
      assert.doesNotMatch(svg.innerHTML,/NaN|undefined/)
      for(const car of track.bike?['bike']:cars){
        const ctx=track.id+' / '+car
        fleet.reset()
        const gates=[]
        let frame=0
        const guide=raceGuide(track,p=>gates.push([p.x,p.z,Math.round(frame*1000/30)]))
        const {x,z,yaw}=guide,y=nav.level(x,z)
        assert.ok(Number.isFinite(y),ctx)
        const p={x,z,yaw,y,ground:y,pitch:0}
        if(!track.bike)assert.ok(fleet.selectCar(car,p),ctx)
        assert.ok(fleet.mount(track.bike?'bike':'car',p),ctx)
        assert.ok(Math.hypot(p.x-x,p.z-z)<.2,ctx+' spawn moved')
        // Target 18 km/h (5 m/s) on the tight tours regardless of first-gear speed.
        const throttle=sprint?1:track.bike?.63:18/fleet.rides.speedLimit
        while(++frame<30*350){
          const turn=sprint?0:steering(p,track,gates.length+1,fleet.rides.speed)
          fleet.step(p,turn,-throttle,1/30,sprint,false)
          if(!guide.nextPath(p).length)break
        }
        assert.equal(gates.length,track.points.length-1,ctx)
        assert.equal(fleet.rides.contact,false,ctx)
        assert.ok(validLap(car,gates,track.id),ctx)
        assert.equal(validLap(car,gates.slice(1),track.id),false)
      }
    }
  })
}

test('all 22 courses have separate IDs, boards and track-locked invitations',async t=>{
  assert.equal(new Set([...tracks,...atlasTracks].map(track=>track.id)).size,22)
  const db=database()
  t.after(()=>db.close())
  let now=Date.UTC(2026,0,5)
  async function post(action,data,status=200){
    const req=new Request('https://campus.test/api/race/'+action,{
      method:'POST',headers:{'content-type':'application/json'},
      body:JSON.stringify({secret:'3'.repeat(32),...data})
    })
    const response=await api(req,db,now),result=await response.json()
    assert.equal(response.status,status,result.error)
    return result
  }
  for(const {id:track,bike,points} of atlasTracks){
    const car=bike?'bike':'a5'
    const {code:room}=await post('create',{title:'校际杯',track,hours:1})
    assert.equal((await post('board',{room})).track,track)
    await post('start',{room,track:'ring',car:'a5',nickname:'校友'},409)
    const {id}=await post('start',{room,track,car,nickname:'校友'})
    const speed=bike?10:140/3.6
    let ms=0
    const gates=points.slice(1).map(([x,z],i)=>{
      ms+=Math.ceil(Math.hypot(x-points[i][0],z-points[i][1])*1000/speed)
      return [x,z,ms]
    })
    now+=countdown+ms
    await post('finish',{id,room,track,gates})
    assert.equal((await post('board',{room})).results[0].ms,ms)
    assert.equal((await post('board',{track})).results.length,0)
  }
})
