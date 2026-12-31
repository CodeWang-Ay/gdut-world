import {reportDrop} from '../../../packages/profile/results.js'
import {roamStore} from './raidInstance.js'
import {Vector3} from 'three'
import {flightLead,distanceToTarget,openingHeight,rating,northField} from './skydive.js'

const phaseNames={plane:'运输机巡航',fall:'自由落体',opening:'开伞中',glide:'滑翔',landed:'已落地'}
const put=(el,value)=>{if(el.textContent!==value)el.textContent=value}
const format=d=>d<10?d.toFixed(1):String(Math.round(d))

export function skydiveUI({start,action,quit,course=northField}){
  const {bullseye,route,lead:release,name}=course
  const recordKey='gdut.skydive.'+(course.id??'north')+'.best'
  const el=name=>document.getElementById('dive'+name)
  const hud=el('Hud'),button=el('Action'),cue=el('Cue'),pin=el('Pin')
  const strip=el('Route'),planeIcon=strip.querySelector('svg')
  const point=new Vector3(),score=el('Score')
  const touch=matchMedia('(pointer: coarse)')
  const tape=el('Alt').querySelector('i')
  let timer
  if(name){
    put(hud.querySelector('.diveTitle strong'),name)
    put(pin.querySelector('span'),name)
    hud.setAttribute('aria-label',name+'精准空降')
    const zone=strip.querySelector('i')
    zone.style.left=(route.start-release)/(route.start-route.end)*100+'%'
    zone.style.width=(1.6*route.speed)/(route.start-route.end)*100+'%'
  }
  // The atlas egg button also closes its panel and checks the current visit.
  if(el('Start'))el('Start').onclick??=start
  el('Retry').onclick=start
  el('Done').onclick=hideScore
  el('Quit').onclick=quit
  button.onclick=action
  function hideScore(){
    clearTimeout(timer)
    score.hidden=true
  }
  function showScore(s,moved){
    const distance=s.distance
    reportDrop(distance)
    let best
    try{
      const previous=roamStore.getItem(recordKey)
      best=previous===null?distance:Math.min(distance,Number(previous))
      if(!Number.isFinite(best))best=distance
      roamStore.setItem(recordKey,String(best))
    }catch{}
    put(score.querySelector('strong'),rating(distance)+'　距靶心 '+distance.toFixed(2)+' m')
    put(score.querySelector('span'),(moved?'已移至附近安全地面':'已恢复步行')+
      (best!=null?'　个人最佳 '+best.toFixed(2)+' m':''))
    score.hidden=false
    timer=setTimeout(hideScore,9000)
  }
  function toggle(active){
    hideScore()
    document.body.classList.toggle('skydiving',active)
    hud.hidden=!active
  }
  function draw(s,camera){
    const d=distanceToTarget(s),plane=s.phase==='plane',fall=s.phase==='fall'
    if(hud.dataset.phase!==s.phase){
      hud.dataset.phase=s.phase
      put(el('Phase'),phaseNames[s.phase])
      put(el('SpeedName'),plane?'航速':'下降速度')
      put(button.querySelector('kbd'),plane?'F':'空格')
      put(button.querySelector('strong'),plane?'跳伞':'开伞')
      button.hidden=!plane&&!fall
      button.setAttribute('aria-keyshortcuts',plane?'F':'Space')
      strip.hidden=!plane
      if(!plane)strip.classList.remove('ready')
    }
    put(el('Height'),format(Math.max(0,s.y-bullseye.y)))
    put(el('Speed'),format(plane?route.speed:s.vy))
    put(el('Range'),format(d))
    tape.style.setProperty('--alt',Math.max(0,s.y/route.altitude*100)+'%')
    if(plane){
      const lead=flightLead(s)
      planeIcon.style.left=(route.start-lead)/(route.start-route.end)*100+'%'
      const seconds=(lead-release)/route.speed
      const ready=Math.abs(seconds)<.8
      strip.classList.toggle('ready',ready)
      put(cue,ready?'进入建议跳伞区':seconds>0?'建议 '+seconds.toFixed(1)+' 秒后跳伞':
        lead>0?'已过建议点，离机后可调整方向':'已飞过靶心，稍后再次飞越')
    }else{
      const steer=touch.matches?'推动摇杆':'WASD'
      put(cue,fall?openingHeight+' m 自动开伞':s.phase==='opening'?'降落伞展开中':
        s.phase==='landed'?rating(s.distance):d<1?'已对准靶心，松开方向控制':
        steer+' 向黄点移动，松开减速')
    }
    // The small dial stays usable when the canopy covers the field.
    const yaw=camera.rotation.y,dx=bullseye.x-s.x,dz=bullseye.z-s.z
    const side=dx*Math.cos(yaw)-dz*Math.sin(yaw),ahead=-dx*Math.sin(yaw)-dz*Math.cos(yaw)
    // The gold circle is 10 m. Keep the bearing at the rim beyond dial range.
    const scale=40/Math.max(d,40/1.7)
    el('Dot').setAttribute('cx',side*scale)
    el('Dot').setAttribute('cy',-ahead*scale)
    el('Bearing').setAttribute('transform','rotate('+Math.atan2(side,ahead)*180/Math.PI+')')
    el('Bearing').style.visibility=d<1?'hidden':'visible'
    point.set(bullseye.x,bullseye.y,bullseye.z).project(camera)
    pin.hidden=s.y<48||s.open>.1&&d<16||Math.abs(point.z)>1||Math.abs(point.x)>.82||point.y>.75||point.y<-.56
    if(!pin.hidden){
      pin.style.left=(1+point.x)*50+'%'
      pin.style.top=(1-point.y)*50+'%'
    }
  }
  return {toggle,draw,hideScore,showScore}
}
