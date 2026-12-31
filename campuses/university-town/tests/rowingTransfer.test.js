import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {buildRowingController} from '../src/rowingController.js'

// Opposite, oblique berths with independent deck heights and landing points.
function setup({stations=['南岸','北岸'],yaw=.89,fitsLake=()=>true,localOnly=-1}={}){
  const dockHeight=.77
  const berths=[yaw,yaw+Math.PI].map((yaw,i)=>{
    const x=i*22*Math.sin(yaw),z=i*22*Math.cos(yaw)
    return {x,z,yaw,landX:x+3.3*Math.sin(yaw),landZ:z+3.3*Math.cos(yaw),ground:i?1.2:dockHeight}
  })
  if(localOnly>=0){
    berths[localOnly].localOnly=true
    berths.push({...berths[0],localOnly:false,x:24,landX:24})
  }
  const boardingPlace=p=>berths.findIndex(b=>
    p.x===b.landX&&p.z===b.landZ&&p.ground===b.ground)
  const rowing=buildRowingController(new Scene(),{value:0},{
    berths,stations,dockHeight,boardingPlace,fitsLake,water:.1
  })
  const p={x:berths[0].landX,z:berths[0].landZ,ground:dockHeight}
  function press(message=()=>{}){
    let title
    assert.ok(rowing.action(p,(label,run)=>{title=label;run()},message))
    return title
  }
  function step(n,dz=0){
    for(let i=0;i<n;i++)rowing.step(p,0,dz,1/30,false,false)
  }
  return {p,rowing,berths,boardingPlace,press,step}
}

test('either station can be reached, disembarked at and used for the return journey',()=>{
  const {p,rowing,berths,boardingPlace,press,step}=setup()
  for(const [i,from,to] of [[0,'南岸','北岸'],[1,'北岸','南岸']]){
    assert.equal(boardingPlace(p),i)
    let hint
    assert.match(press(text=>{hint=text}),/上船/)
    assert.match(hint,/到站可下船/)
    assert.equal(rowing.slot,i)
    assert.equal(rowing.activeStation,from)
    assert.equal(rowing.lastLanding,null)
    step(270,-1)
    const target=berths[1-i]
    const distance=Math.hypot(p.x-target.x,p.z-target.z)
    assert.ok(distance>=3.94&&distance<4.1,'the moored hull stops the arriving boat')
    assert.equal(rowing.landingAt(p),to)
    step(45)
    assert.ok(rowing.active&&!rowing.returning)
    assert.equal(press(),'靠岸下船')
    assert.equal(boardingPlace(p),1-i)
    assert.equal(p.yaw,target.yaw)
    assert.equal(rowing.slot,-1)
    assert.equal(rowing.activeStation,null)
    assert.equal(rowing.lastLanding,to)
    assert.equal(rowing.landingAt(p),null)
    for(const [j,boat] of rowing.fleet.children.entries()){
      assert.equal(boat.position.x,berths[j].x)
      assert.equal(boat.position.z,berths[j].z)
    }
  }
  rowing.reset()
  assert.equal(rowing.lastLanding,null)
})

test('rowing away from a station restores normal return, cancellation and retracing',()=>{
  const {p,rowing,boardingPlace,press,step}=setup()
  press()
  step(270,-1)
  assert.equal(rowing.landingAt(p),'北岸')
  step(85,1)
  assert.equal(rowing.landingAt(p),null)
  assert.equal(press(),'返航下船')
  step(26)
  assert.equal(rowing.landingAt(p),null)
  assert.equal(press(),'取消返航')
  assert.equal(rowing.landingAt(p),'北岸')
  step(85,1)
  assert.equal(press(),'返航下船')
  step(350)
  assert.equal(boardingPlace(p),0)
  assert.equal(rowing.lastLanding,'南岸')
})

test('a local-only slip allows home return but cannot depart for or receive a transfer',()=>{
  const {p,rowing,berths,boardingPlace,press,step}=setup({yaw:0,localOnly:0,stations:['南岸','北岸','南岸']})
  for(const i of [0,1]){
    const {landX,landZ,ground}=berths[i]
    Object.assign(p,{x:landX,z:landZ,ground})
    let hint
    press(text=>{hint=text})
    assert.equal(hint.includes('到站可下船'),i===1)
    step(270,-1)
    assert.equal(rowing.landingAt(p),null)
    assert.equal(press(),'返航下船')
    step(350)
    assert.equal(boardingPlace(p),i)
  }
  press()
  Object.assign(p,{x:24,z:-4.5})
  assert.equal(rowing.landingAt(p),'南岸')
  assert.equal(press(),'靠岸下船')
  assert.equal(boardingPlace(p),2)
})

test('a nearby slip behind a bank, the back of a pier or at the same station is unavailable',()=>{
  for(const options of [
    {yaw:0,fitsLake:(x,z)=>z>=-17||z<=-19},
    {stations:['同一站','同一站']}
  ]){
    const {p,rowing,press,step}=setup(options)
    let hint
    press(text=>{hint=text})
    if(options.stations)assert.doesNotMatch(hint,/到站可下船/)
    step(270,-1)
    assert.equal(rowing.landingAt(p),null)
    assert.equal(press(),'返航下船')
  }
  const {p,rowing,press}=setup({yaw:0})
  press()
  p.z=-26.5
  assert.equal(rowing.landingAt(p),null)
})
