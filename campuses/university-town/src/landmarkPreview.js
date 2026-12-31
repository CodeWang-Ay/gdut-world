import {MathUtils} from 'three'

// Aim at the map anchor, independently of the walkable entrance used on landing.
export const landmarkShots={
  gym:{name:'体育馆',zone:'gym',aim:5,radius:116,height:73,yaw:.65,fov:49},
  art2:{name:'文化活动中心',zone:'culture',aim:5,radius:116,height:66,yaw:1.3,fov:48},
  art:{name:'十字路口',zone:'worldCrossing',aim:0,radius:49,height:75,yaw:.22,fov:54},
  lib:{name:'图书馆',zone:'library',aim:10,radius:120,height:71,yaw:1.38,fov:49},
  auto:{name:'综合楼',zone:'complex',aim:10,radius:106,height:84,yaw:.36,fov:48},
  training:{name:'科创实训楼',zone:'tech',aim:8,radius:104,height:79,yaw:.26,fov:49},
  southGate:{name:'南门',zone:'southAccess',aim:3,radius:55,height:32,yaw:.1,fov:48}
}

const approach=2.2
export function landmarkFrame({shot,anchor,orbit,from},time,aspect){
  const {lerp,degToRad,radToDeg,smoothstep}=MathUtils
  const u=smoothstep(time,0,approach)
  const startY=orbit.targetY??0
  const distance=Math.hypot(from.x-orbit.x,from.y-startY,from.z-orbit.z)
  const startLens=Math.tan(degToRad(from.fov/2))
  // Fit the same landmark across portrait screens without an extreme wide angle.
  const lens=Math.tan(degToRad(shot.fov/2))*Math.max(1,1.22/aspect)
  const halfFov=lerp(startLens,Math.min(lens,Math.tan(degToRad(37))),u)
  const rise=shot.height-shot.aim
  const spanRatio=Math.hypot(shot.radius,rise)*lens/(distance*startLens)
  const scale=spanRatio**u
  const d=distance*startLens*scale/halfFov
  // Pan ahead of the zoom so even a pin on the edge stays in frame.
  const pan=1-(1-u)*scale
  const delta=shot.yaw-from.yaw
  const turn=Math.atan2(Math.sin(delta),Math.cos(delta))
  // A rotated or portrait atlas can face the opposite direction. Limit the
  // initial turn and ease into the same continuous sweep at any bearing.
  const sweep=time<approach?time*time/(2*approach):time-approach/2
  const yaw=from.yaw+MathUtils.clamp(turn,-1.24,1.24)*u+(turn<0?-.24:.24)*sweep
  const pitch=lerp(from.pitch,-Math.atan2(rise,shot.radius),u)
  const r=d*Math.cos(pitch)
  return {area:'campus',aerial:true,local:true,flight:true,filmTime:time,zone:shot.zone,
    x:lerp(orbit.x,anchor.x,pan)+Math.sin(yaw)*r,
    z:lerp(orbit.z,anchor.z,pan)+Math.cos(yaw)*r,
    y:lerp(startY,shot.aim,u)-Math.sin(pitch)*d,
    yaw,pitch,fov:radToDeg(2*Math.atan(halfFov))}
}

export function landmarkPreview(dialog,stop,jump){
  const back=dialog.querySelector('#previewBack'),spin=dialog.querySelector('#previewSpin')
  const prompt=dialog.querySelector('#previewPrompt'),land=dialog.querySelector('#previewLand')
  let current,time,paused
  function togglePause(value){
    paused=value
    spin.classList.toggle('paused',paused)
    spin.querySelector('span').textContent=paused?'继续环绕':'暂停环绕'
  }
  function open(shot,anchor,spot,orbit,from){
    stop()
    current={shot,anchor,spot,orbit,from}
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
    time=reduced?approach:0
    togglePause(reduced)
    dialog.querySelector('#previewName').textContent=shot.name
    prompt.hidden=spin.hidden=!reduced
    dialog.showModal()
  }
  function close(){
    if(!current)return
    current=null
    dialog.close()
    stop()
  }
  back.onclick=close
  dialog.oncancel=e=>{e.preventDefault();close()}
  spin.onclick=()=>togglePause(!paused)
  land.onclick=()=>{
    if(!current||prompt.hidden)return
    const {spot}=current
    close()
    jump(spot)
  }
  function frame(dt,aspect){
    if(!paused)time+=dt
    if(prompt.hidden&&time>=approach)prompt.hidden=spin.hidden=false
    return landmarkFrame(current,time,aspect)
  }
  return {open,close,frame,get active(){return dialog.open},get paused(){return paused}}
}
