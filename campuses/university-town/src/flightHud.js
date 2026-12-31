import {droneGears,setDroneGear,zoomDrone} from './freeFlight.js'

const $=s=>document.querySelector(s)
function put(element,text){
  if(element.textContent!==text)element.textContent=text
}

// Both renderers use the same instruments. Read the current aircraft on
// demand so a new flight never inherits the previous one's controls.
export function flightHud(canvas,current,redraw){
  const height=$('#flightHeight'),speed=$('#flightSpeed'),mode=$('#flightMode')
  const gears=droneGears.map(({label,speed,boost},i)=>{
    const button=document.createElement('button'),gear=i+1
    button.innerHTML='<kbd>'+gear+'</kbd>'+label
    button.title=label+' · '+speed+' m/s · Shift 加速至 '+boost+' m/s'
    button.setAttribute('aria-label',gear+' 挡'+label+'，每秒 '+speed+' 米')
    button.setAttribute('aria-keyshortcuts',String(gear))
    button.onclick=()=>select(gear)
    $('#flightGears').append(button)
    return button
  })
  function showZoom(f){
    const label=Number(f.magnification.toFixed(1))+'×'
    put($('#flightZoom'),label)
    $('#flightZoom').setAttribute('aria-label','镜头倍率 '+label+'，点击切换')
  }
  function sync(){
    const f=current(),active=!!f
    $('#freeFly').setAttribute('aria-pressed',String(active))
    $('#freeFly').dataset.tip=active?'着陆 · X':'无人机自由飞行 · X'
    $('#freeFly').setAttribute('aria-label',active?'结束自由飞行':'无人机自由飞行')
    $('#flightHelp').hidden=$('#flightReadout').hidden=!active
    $('#flightVertical').classList.toggle('active',active)
    document.body.classList.toggle('free-flight',active)
    if(!f)return
    gears.forEach((button,i)=>button.setAttribute('aria-pressed',String(f.gear===i+1)))
    $('#flightZoomHint').textContent=f.follow?'滚轮调距':'滚轮变焦'
    $('#flightFollow').setAttribute('aria-pressed',String(f.follow))
    $('#flightLens').setAttribute('aria-pressed',String(!f.follow))
    $('#flightSteady').hidden=$('#flightZoom').hidden=f.follow
    $('#flightSteady').setAttribute('aria-pressed',String(f.stabilized))
    if(!f.follow)showZoom(f)
  }
  function changed(){
    sync()
    canvas.focus({preventScroll:true})
    redraw()
  }
  function select(gear){
    const f=current()
    if(f&&setDroneGear(f,gear))changed()
  }
  function view(follow){
    const f=current()
    if(!f)return
    f.follow=follow??!f.follow
    changed()
  }
  function zoom(delta){
    const f=current()
    if(!f)return
    zoomDrone(f,delta)
    if(!f.follow)showZoom(f)
    redraw()
  }
  $('#flightFollow').onclick=()=>view(true)
  $('#flightLens').onclick=()=>view(false)
  $('#flightSteady').onclick=()=>{
    const f=current()
    f.stabilized=!f.stabilized
    changed()
  }
  $('#flightZoom').onclick=()=>{
    const value=current().magnification
    const next=value<1.95?2:value<2.95?3:1
    zoom(Math.log(value/next))
    canvas.focus({preventScroll:true})
  }
  function update(visible){
    const f=current()
    put(height,f.pose.y.toFixed(1))
    put(speed,f.speed.toFixed(1))
    put(mode,f.follow&&!visible?'避障':'跟拍')
  }
  return {sync,select,view,zoom,update}
}
