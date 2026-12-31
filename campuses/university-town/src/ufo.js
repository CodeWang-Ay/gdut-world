import {roamStore} from './raidInstance.js'
import {Vector3} from 'three'
import {encounter,plaza} from './ufoEvent.js'
import {saucer} from './ufoModel.js'
import {soundOutput} from './gameSound.js'

function hum(){
  let ctx,volume,tone,pan
  function start(){
    try{
      if(!ctx){
        ctx=new AudioContext()
        volume=ctx.createGain();volume.gain.value=0
        pan=ctx.createStereoPanner()
        volume.connect(pan);pan.connect(soundOutput(ctx))
        tone=ctx.createOscillator()
        tone.type='triangle';tone.frequency.value=64
        tone.connect(volume);tone.start()
      }
      if(ctx.state==='suspended')ctx.resume().catch(()=>{})
    }catch{ctx=null}
  }
  function update(s,camera){
    if(!s){
      if(ctx)volume.gain.setTargetAtTime(0,ctx.currentTime,.06)
      return
    }
    const offset=new Vector3(s.x,s.y,s.z).sub(camera.position)
    const distance=offset.length()
    if(!ctx&&distance<220)start()
    if(!ctx)return
    offset.applyQuaternion(camera.quaternion.clone().invert())
    const now=ctx.currentTime
    pan.pan.setTargetAtTime(offset.x/Math.max(1,distance),now,.1)
    tone.frequency.setTargetAtTime(68+5*Math.sin(s.age*2)+18*s.beam+14*s.lift+35*s.evade,now,.08)
    volume.gain.setTargetAtTime(.14*Math.max(0,1-distance/220)**2*s.power*(1-s.fade),now,.1)
  }
  return {start,update}
}

const titles=['我相信','有图有真相','第三类接触','消失的夜晚','近距离接触']
const $=id=>document.getElementById(id)
export function ufoEvent(world,{wake,stop,site=plaza}){
  const event=encounter(Math.random,site),audio=hum(),camera=world.camera,point=new Vector3()
  const key='gdut.ufo.v1',reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let mask=0,model,state,noticeTimer,oldView,muted=false
  try{mask=Number(roamStore.getItem(key))&31}catch{}
  function records(){
    $('ufoRecords').textContent='目击档案 '+titles.filter((_,i)=>mask&(1<<i)).length+' / 5'
    $('ufoBadges').textContent=titles.map((t,i)=>mask&(1<<i)?t:'？').join(' · ')
  }
  records()
  function notify(text,ms=2600){
    clearTimeout(noticeTimer)
    $('ufoNotice').textContent=text
    $('ufoNotice').hidden=false
    noticeTimer=setTimeout(()=>$('ufoNotice').hidden=true,ms)
  }
  function unlock(i){
    if(mask&(1<<i))return
    mask|=1<<i
    try{roamStore.setItem(key,mask)}catch{}
    records()
    if(i!==3&&!(i===0&&!$('ufoNotice').hidden))notify('目击档案　·　'+titles[i])
  }
  function visible(){
    if(!state||!state.power||state.lift)return false
    if(site===plaza&&camera.position.y<32&&Math.abs(camera.position.x-1115)<31&&Math.abs(camera.position.z-726.2)<40)return false
    point.set(state.x,state.y,state.z)
    if(point.distanceTo(camera.position)>400)return false
    point.project(camera)
    return Math.abs(point.x)<1&&Math.abs(point.y)<1&&point.z>0&&point.z<1
  }
  function silence(){
    if(!muted)audio.update(null)
    muted=true
  }
  function clear(){
    if(event.active)event.end()
    state=null;model?.hide();silence()
    clearTimeout(noticeTimer)
    $('ufoNotice').hidden=true
    document.body.classList.remove('ufoLift')
    $('ufoVeil').style.opacity='0'
    $('ufoContact').hidden=true
  }
  function start(){
    clear();audio.start();event.start(true)
    notify((site.name??'图书馆广场')+'　·　留在原地等待扫描，走开可避开光束',6000)
  }
  function tick(dt,{eligible,paused,player,drone}){
    if(paused){silence();return false}
    if(!eligible&&event.active&&!event.lifting){clear();return true}
    const lifting=event.lifting
    const next=event.step(dt,{eligible,player,drone})
    if(!next)return false
    if(next.done||next.wake){
      clear()
      if(next.wake){
        unlock(3);wake()
        $('ufoVeil').animate([{opacity:1},{opacity:0}],{duration:1000})
        notify('07:55　你还有 5 分钟就要上早八了！',8500)
      }
      return true
    }
    state=next
    model??=saucer(world.scene)
    model.draw(state)
    muted=false;audio.update(state,camera)
    if(visible())unlock(0)
    if(state.droneNear)unlock(4)
    if(state.contact)unlock(2)
    const info=$('ufoContact')
    info.hidden=!state.contact||!!state.lift
    if(!info.hidden)info.textContent='光束锁定　'+Math.ceil(3-state.contact)+' 秒　·　移动可脱离'
    if(state.lift){
      if(!lifting){
        oldView={...player}
        stop();document.body.classList.add('ufoLift')
        if(document.pointerLockElement)document.exitPointerLock()
      }
      $('ufoVeil').style.opacity=state.fade
    }
    return true
  }
  function liftPose(){
    const {rise,x,y,z}=state
    const actor={...oldView,x:oldView.x+(x-oldView.x)*rise,z:oldView.z+(z-oldView.z)*rise,
      ground:oldView.ground+(y-7-oldView.ground)*rise}
    const distance=reduced.matches?10:5+9*rise
    const pitch=reduced.matches?.17:.32-.48*Math.sin(rise*Math.PI)
    return {actor,view:{...actor,x:actor.x+distance*Math.sin(site.yaw),z:actor.z+distance*Math.cos(site.yaw),
      y:actor.ground+1-distance*Math.tan(pitch),yaw:site.yaw,pitch}}
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()})
  return {tick,start,clear,silence,liftPose,get active(){return event.active},get lifting(){return event.lifting},
    photograph(){if(visible())unlock(1)}}
}
