import test from 'node:test'
import assert from 'node:assert/strict'
import {above,schoolOrbit} from '../src/campusUI.js'
import {buildCampusPlaces} from '../src/campusPlaces.js'
import {teachingSites} from '../src/teachingDirectory.js'
import {landmarkShots,landmarkFrame,landmarkPreview} from '../src/landmarkPreview.js'

const {places}=buildCampusPlaces([{},{}],[{},{},{x:700}])
const training=teachingSites.find(site=>site.row==='training')
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' != '+b)

test('七处地标从当前鸟瞰镜头平滑飞入，横竖屏绕标记中心旋转，保留地图位置',()=>{
  assert.deepEqual(Object.keys(landmarkShots).sort(),['art','art2','auto','gym','lib','southGate','training'])
  for(const [key,shot] of Object.entries(landmarkShots)){
    const anchor=key==='training'?training:places.find(p=>p.spot.key===key).xyz
    for(const aspect of [16/9,390/844]){
      const orbit=Object.freeze({...schoolOrbit(),x:975,z:611,d:1085,yaw:3.05,pitch:-.41})
      const from=above(orbit,aspect)
      const frame=t=>landmarkFrame({shot,anchor,orbit,from},t,aspect)
      for(const field of ['x','y','z','yaw','pitch','fov'])close(frame(0)[field],from[field])
      let last=frame(0)
      for(let i=1;i<=320;i++){
        const p=frame(i/10)
        assert.ok(Math.abs(p.yaw-last.yaw)<.12)
        assert.ok(p.aerial&&p.flight&&p.y>shot.aim&&p.fov>0&&p.fov<=74.01)
        if(i>=30){
          const r=(shot.aim-p.y)/Math.tan(p.pitch)
          close(p.x-r*Math.sin(p.yaw),anchor.x)
          close(p.z-r*Math.cos(p.yaw),anchor.z)
          close(Math.abs(p.yaw-last.yaw),.024)
        }
        last=p
      }
    }
  }
})

test('只有主动确认才落地，等待、暂停、Esc 和返回不改变原来的落点',t=>{
  const media=globalThis.matchMedia
  let reduced=false
  globalThis.matchMedia=()=>({matches:reduced})
  t.after(()=>{if(media)globalThis.matchMedia=media;else delete globalThis.matchMedia})
  const nodes=new Map()
  function element(id){
    if(!nodes.has(id))nodes.set(id,{classList:{toggle(){}},querySelector:element})
    return nodes.get(id)
  }
  const dialog={querySelector:element,showModal(){this.open=true},close(){this.open=false}}
  const landings=[],preview=landmarkPreview(dialog,()=>{},spot=>landings.push(spot))
  const orbit=schoolOrbit(),from=above(orbit,1.6)
  const {spot,xyz}=places.find(p=>p.spot.key==='lib')
  const open=()=>preview.open(landmarkShots.lib,xyz,spot,orbit,from)
  const frame=dt=>preview.frame(dt,1.6)
  open()
  frame(.4)
  assert.ok(element('#previewPrompt').hidden)
  element('#previewLand').onclick()
  assert.ok(preview.active)
  frame(3)
  assert.equal(element('#previewPrompt').hidden,false)
  element('#previewSpin').onclick()
  assert.deepEqual(frame(0),frame(4))
  element('#previewSpin').onclick()
  assert.notEqual(frame(0).yaw,frame(1).yaw)
  frame(90)
  dialog.oncancel({preventDefault(){}})
  assert.equal(preview.active,false)
  open()
  element('#previewBack').onclick()
  assert.deepEqual(landings,[])
  open()
  frame(3)
  element('#previewLand').onclick()
  assert.equal(preview.active,false)
  assert.equal(landings[0],spot)
  reduced=true
  open()
  assert.equal(element('#previewPrompt').hidden,false)
  assert.deepEqual(frame(0),frame(1))
  dialog.oncancel({preventDefault(){}})
  assert.equal(landings.length,1)
})
