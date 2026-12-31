import {createSpeedMeter} from '../vehicles/speedMeter.js'
import {cycleWeather} from '../events/weatherControls.js'
import {drivingButtons} from '../vehicles/driving.js'
import {bindHold} from '../../campuses/university-town/src/touchControls.js'
import {finishes} from '../vehicles/finishes.js'

const $=s=>document.querySelector(s)
const directions=['北','东北','东','东南','南','西南','西','西北']
function pressed(button,value){
  if(button.getAttribute('aria-pressed')!==String(value))button.setAttribute('aria-pressed',String(value))
}

export function atlasHud({walker,events,horn,ring,soundEnabled,redraw,tip}){
  const speed=$('#speed'),bell=$('#bikeBell'),honk=$('#carHorn')
  const drawMeter=createSpeedMeter(speed,walker.selectSpeedGear)
  const lamps=$('#headlights'),popup=$('#popupSwitch'),beam=$('#highBeam'),brake=$('#brake')
  const needle=$('#needle'),heading=$('#heading'),resize=$('#resizeMini')
  const toggle=$('#townToggle'),options=$('#townOptions')
  let bearing,menu
  function compass(yaw){
    const degrees=(Math.round(-yaw*180/Math.PI)%360+360)%360
    if(bearing===degrees)return
    bearing=degrees
    needle.style.transform='rotate('+(-degrees)+'deg)'
    needle.querySelector('text').setAttribute('transform','rotate('+degrees+' 40 12)')
    heading.textContent=directions[Math.round(degrees/45)%8]+' '+degrees+'°'
  }

  function expand(on){
    resize.setAttribute('aria-expanded',String(on))
    resize.title=on?'缩小地图':'放大小地图'
    resize.setAttribute('aria-label',resize.title)
  }
  resize.onclick=()=>expand(resize.getAttribute('aria-expanded')!=='true')
  const offroad=$('#offroadToggle'),recover=$('#recoverCar')
  function drivingAction(reset){
    const mode=walker.vehicles.driving,p=walker.position
    if(!p||walker.rides.kind!=='car'||document.body.dataset.activity||document.body.dataset.camera||mode.racing)return
    walker.release()
    const result=reset?mode.recover(p):mode.toggle(p)
    p.y=p.ground
    tip(!result?'附近没有可安全停靠的公路':reset?'已脱困，车辆已停在附近公路上':
      result==='returned'?'已返回公路，越野模式已关闭':mode.offroad?'越野模式已开启，可驶入草地和广场':'已切换到公路模式')
    redraw()
  }
  offroad.onclick=()=>drivingAction(false)
  recover.onclick=()=>drivingAction(true)
  $('#full').onclick=async()=>{
    try{
      if(document.fullscreenElement)await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    }catch{tip('当前浏览器不支持全屏')}
  }
  document.addEventListener('fullscreenchange',()=>{
    const label=document.fullscreenElement?'退出全屏':'全屏'
    $('#full').setAttribute('aria-label',label)
    $('#full').dataset.tip=label
  })
  function closeMenus(){
    if(!menu)return
    menu.setAttribute('aria-expanded','false')
    if(menu!==toggle)$('#'+menu.getAttribute('aria-controls')).hidden=true
    menu=null
  }
  for(const button of [toggle,$('#weather'),$('#flightMenu')]){
    button.onclick=()=>{
      const opening=menu!==button
      closeMenus()
      if(!opening)return
      menu=button
      menu.setAttribute('aria-expanded','true')
      if(menu!==toggle)$('#'+menu.getAttribute('aria-controls')).hidden=false
      pressed($('#dayMode'),!events.night)
      pressed($('#nightMode'),events.night)
      pressed($('#skyShow'),!!events.playing)
    }
  }
  const weather=[...document.querySelectorAll('#weatherList [data-weather]')]
  function selectWeather(mode){
    events.setWeather(mode)
    for(const option of weather)pressed(option,option.dataset.weather===mode)
  }
  for(const b of weather)b.onclick=()=>selectWeather(b.dataset.weather)
  for(const b of weather)pressed(b,b.dataset.weather===events.weather)
  $('#dayMode').onclick=()=>events.setNight(false)
  $('#nightMode').onclick=()=>events.setNight(true)
  $('#skyShow').onclick=()=>$('#fireworks').click()
  document.addEventListener('pointerdown',e=>{
    if(!e.target.closest('.walkMenu,.walkActions'))closeMenus()
  })
  document.addEventListener('click',e=>{
    if(menu===$('#weather')&&e.target.closest('[data-weather]'))return
    if(menu&&!menu.contains(e.target))closeMenus()
    if(!resize.contains(e.target)&&resize.getAttribute('aria-expanded')==='true')expand(false)
  })
  document.addEventListener('keydown',e=>{
    if(!walker.active||document.querySelector('dialog[open]'))return
    if(e.key==='Escape'&&(menu||resize.getAttribute('aria-expanded')==='true')){
      e.preventDefault()
      if(menu){
        const focus=toggle.offsetWidth?toggle:menu
        closeMenus()
        focus.focus({preventScroll:true})
      }else expand(false)
    }else if(e.key!=='Tab'&&!e.target.closest?.('button'))closeMenus()
  },true)
  window.addEventListener('resize',closeMenus)

  function setHorn(source,down){
    if(!down)horn.release(source)
    else if(walker.rides.kind==='car'&&soundEnabled())horn.press(walker.rides.car,source)
    honk.classList.toggle('held',horn.active)
  }
  const stopHorn=bindHold(honk,()=>setHorn('button',true),()=>setHorn('button',false))
  honk.onclick=e=>{
    if(e.detail===0){setHorn('button',true);setHorn('button',false)}
  }
  bell.onclick=()=>{if(soundEnabled())ring()}
  lamps.onclick=popup.onclick=()=>{
    walker.rides.toggleHeadlights()
    redraw()
  }
  beam.onclick=()=>{
    walker.rides.toggleHighBeam()
    redraw()
  }
  const stopBrake=bindHold(brake,()=>walker.brake(true),()=>walker.brake(false))
  brake.onkeydown=e=>{
    if(['Enter',' '].includes(e.key)){e.preventDefault();walker.brake(true)}
  }
  brake.onkeyup=brake.onblur=()=>walker.brake(false)
  function release(){
    stopHorn()
    stopBrake()
    honk.classList.remove('held')
    closeMenus()
  }
  $('#act').onclick=()=>walker.transport(null)
  function vehicle(rides){
    const {kind,car}=rides
    drivingButtons(walker.vehicles.driving,false,offroad,recover)
    const driving=!!kind,isCar=kind==='car',boat=kind==='boat',hasPopups=isCar&&!!finishes[car].lights
    document.body.classList.toggle('driving',driving)
    $('#driving').hidden=speed.hidden=brake.hidden=!driving
    brake.ariaLabel=boat?'停船':'刹车'
    brake.dataset.tip=(boat?'按住停船':'按住刹车')+' · 空格'
    for(const id of ['car','bike','openRace','openRaid','activities','garage','route'])$('#'+id).hidden=boat
    lamps.hidden=!isCar||hasPopups
    popup.hidden=!hasPopups
    beam.hidden=!isCar
    if(!driving)return
    speed.dataset.vehicle=isCar?car:kind
  }
  function update(rides){
    drivingButtons(walker.vehicles.driving,rides.kind==='car'&&!document.body.dataset.activity,offroad,recover)
    drawMeter(rides)
    pressed(brake,rides.braking)
    if(rides.kind!=='car')return
    const lamp=popup.hidden?lamps:popup
    pressed(lamp,rides.headlights)
    pressed(beam,rides.highBeam)
    const hint=popup.hidden?(rides.headlights?'关闭车灯':'打开车灯'):(rides.headlights?'熄灯并收起':'翻起并亮灯')
    if(lamp.dataset.tip!==hint+' · L')lamp.dataset.tip=hint+' · L'
    const high=rides.highBeam?'切回近光 · I':'打开远光 · I'
    if(beam.dataset.tip!==high)beam.dataset.tip=high
  }
  return {compass,vehicle,update,release,setHorn,nextWeather:()=>cycleWeather(weather,events.weather,selectWeather)}
}
