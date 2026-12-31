import {createShowroom} from '../../../packages/vehicles/showroom.js'
import {restoreGarage} from '../../../packages/profile/profile.js'
import {roamStore} from './raidInstance.js'
import {basketballEgg} from './basketballEgg.js'
import {setSoundEnabled} from './gameSound.js'
import {preferenceMenu} from './preferenceMenu.js'
import {finishes} from './vehicleFinish.js'

const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s)
const storeKey='gdut.garage.v1'
const options=['quality','miniZoom','hudScale','sensitivity','soundEnabled','engineVolume','droneVolume','showMini','hints','climate','timeOfDay']
// Browser hardware hints can be absent or deliberately rounded. Recommend
// an option without overriding the user's saved setting or video dimensions.
export function qualityTip({deviceMemory,hardwareConcurrency},touch,pixelRatio){
  if(deviceMemory<=4||hardwareConcurrency<=4||touch&&pixelRatio>=2)
    return '建议选「流畅」减轻渲染负担。画面精度可随时切换。'
  return '建议从「标准」开始。若转向时卡顿，可切换到「流畅」。'
}
export function settings(world,flight,pause,depart,resume,dismount){
  const dialog=$('#settings'),{rides,emblems,parking}=world.campus
  const note=$('#garageNote')
  const hunt=document.createElement('button'),count=document.createElement('span')
  hunt.id='garageHunt';hunt.type='button';hunt.hidden=true
  hunt.setAttribute('aria-controls','emblemHunt')
  hunt.append(count,'集齐解锁 · 看线索 →')
  $('#custom').prepend(hunt)
  let saved={},id,tab
  try{saved=JSON.parse(roamStore.getItem(storeKey))||{}}catch{}
  const ids=Object.keys(finishes)
  const garage=restoreGarage(saved,emblems.unlocked)
  const {cars}=garage
  const prefs={}
  const availableCar=key=>ids.includes(key)&&key!=='bike'&&rides.canSelectCar(key)?key:'a5'
  let selected=garage.selected
  function install(model){
    rides.customize(cars)
    parking.customize(cars)
    rides.selectCar(model)
  }
  install(garage.lastCar)
  function restore(profile){
    if(profile.garage){
      const next=restoreGarage(profile.garage,emblems.unlocked)
      Object.assign(cars,next.cars)
      selected=next.selected
      install(next.lastCar)
    }
    if(typeof profile.sound==='boolean'){
      prefs.soundEnabled=$('#soundEnabled').checked=profile.sound
      apply('soundEnabled')
    }
    if(typeof profile.night==='boolean'){
      prefs.timeOfDay=$('#timeOfDay').value=profile.night?'night':'day'
      apply('timeOfDay')
    }
    if(profile.garage)save()
  }
  function snapshot(){
    return {cars,selected,lastCar:rides.garageCar}
  }
  function save(){
    const lastCar=availableCar(selected==='bike'?rides.garageCar:selected)
    try{roamStore.setItem(storeKey,JSON.stringify({cars,prefs,selected,lastCar}));return true}
    catch{return false}
  }
  const sound=$('#soundToggle')
  sound.onclick=()=>$('#soundEnabled').click()
  function apply(key){
    if(!key||key==='soundEnabled'){
      setSoundEnabled(prefs.soundEnabled)
      sound.setAttribute('aria-checked',String(prefs.soundEnabled))
      sound.dataset.tip=prefs.soundEnabled?'全部静音 · U':'开启声音 · U'
    }
    document.body.dataset.hints=prefs.hints
    document.body.classList.toggle('hideMini',!prefs.showMini)
    document.body.style.setProperty('--hudScale',prefs.hudScale)
    $('#radar').dataset.zoom=prefs.miniZoom
    world.renderer.domElement.dataset.quality=prefs.quality
    if(!key||key==='quality')world.resize()
    if(!key||key==='climate'||key==='timeOfDay')flight.setWeather(prefs.climate,prefs.timeOfDay==='night')
  }
  for(const key of options){
    const el=$('#'+key),value=saved.prefs?.[key]
    if(el.type==='checkbox')el.checked=value!==false
    else if(typeof value==='string'&&(el.type==='range'||Array.from(el.options).some(o=>o.value===value)))el.value=value
    const read=()=>prefs[key]=el.type==='checkbox'?el.checked:el.value
    read()
    el.onchange=()=>{
      read();apply(key)
      $('#prefNote').textContent=save()?'已保存到本机':'浏览器未允许保存，本次游戏内有效'
    }
  }
  apply()
  const syncMenu=preferenceMenu($('#prefs')),egg=basketballEgg(dialog)
  for(const [keys,label] of [['W A S D','移动 / 驾驶'],['Shift','奔跑 / 加速'],['1 / 2','单车 · 30 / 50 km/h'],['1 / 2 / 3','汽车 · 80 / 100 / 140 km/h'],['Q','骑行响铃 / 驾车鸣笛，按住持续响'],['空格','刹车 / 飞行上升'],['E','交互 / 上下车'],['1 / 2','罚球线大风车 / 晃倒'],['3 / 4 / 5','过人后胯下换手 / 背扣 / 360° 转身'],['Z / L','上床或起床 / 寝室灯'],['B / F','召唤单车 / 汽车'],['Z','驾车时切换公路 / 越野模式'],['0','车辆脱困，返回附近公路'],['K','我的车库'],['L','开关车灯 / AE86、MX-5 跳灯'],['I','切换远光 / 近光'],['U','全局声音开关'],['J','车载音乐播放 / 暂停'],['[ / ]','上一首 / 下一首'],['C / O','切换视角 / 360° 展示'],['M / R','地点 / 路线导航'],['G / V','全校鸟瞰'],['V / Esc','退出鸟瞰'],['X / Q','无人机起降 / 下降'],['1 / 2 / 3','无人机慢拍 / 巡航 / 极速'],['C','无人机跟拍 / 第一视角'],['H / P','航拍 / 拍照'],['T / N','天气 / 昼夜'],['Y','夜间烟花秀'],['Tab / ?','纯净模式 / 操作指南']]){
    const row=document.createElement('div')
    row.innerHTML='<span>'+label+'</span><kbd>'+keys+'</kbd>'
    $('#keys').append(row)
  }
  const bike=()=>id==='bike'
  const recall=$('#recallVehicle'),status=$('#returnStatus')
  function showReturn(){
    const vehicle=parking.personal(bike()?'bike':'car')
    const driving=vehicle&&vehicle===parking.current
    recall.disabled=!vehicle||!!(driving&&world.campus.driving.racing)
    const state=driving?(bike()?'骑行中':'驾驶中'):'已停放'
    status.textContent=vehicle?(bike()?'自有单车':finishes[vehicle.id].name)+' · '+state:
      (bike()?'自有单车':'自有汽车')+'已入库'
  }
  recall.onclick=()=>{
    const type=bike()?'bike':'car',vehicle=parking.personal(type)
    if(!vehicle||recall.disabled)return
    if(vehicle===parking.current&&!dismount()){
      status.textContent='空间不足，请挪车后再回收'
      return
    }
    const result=parking.recall(type)
    showReturn()
    if(result)status.textContent=(bike()?'单车':finishes[vehicle.id].name)+' · 已回收'+(result==='session'?'（仅本次）':'')
  }
  const canDepart=()=>bike()||rides.canSelectCar(id)
  const quiz=$('#fsaeQuiz')
  const showroom=createShowroom(dialog,{
    load(model){
      id=model
      showReturn()
      hunt.hidden=canDepart()
      if(!hunt.hidden)count.textContent='金色校徽　'+emblems.count+' / '+emblems.total
      return cars[id]
    },
    canDepart,unlockLabel:'答一题解锁赛车 →',unlock:()=>quiz.showModal(),
    commit(model,draft,go){
      cars[model]=draft
      rides.customize(cars)
      parking.customize(cars)
      if(go)selected=model
      const ok=save()
      note.textContent=ok?'外观已保存':'仅本次游戏有效，浏览器未允许保存'
      if(go){dialog.close();depart(model,ok)}
    }
  })
  quiz.addEventListener('close',()=>{
    if(tab==='garage'&&id==='fsae'&&canDepart()){
      hunt.hidden=true
      showroom.refresh()
      note.textContent=emblems.saved?'答对了！六套涂装均已解锁':'答对了！仅本次游戏解锁'
    }
  })
  function switchTab(next){
    showroom.release()
    if(tab==='eggs')egg.stop()
    tab=next
    for(const b of all('[data-tab]')){
      const active=b.dataset.tab===tab
      b.setAttribute('aria-pressed',active)
      $('#'+b.dataset.tab).hidden=!active
    }
    dialog.scrollTop=0
    if(tab==='garage')showroom.show(id)
    if(tab==='prefs'){
      $('#qualityTip').textContent=qualityTip(navigator,matchMedia('(pointer:coarse)').matches,devicePixelRatio)
      prefs.climate=$('#climate').value=$('[data-weather][aria-pressed=true]')?.dataset.weather??prefs.climate
      prefs.timeOfDay=$('#timeOfDay').value=$('#night').getAttribute('aria-pressed')==='true'?'night':'day'
      syncMenu()
    }
  }
  function open(next='garage',model){
    if(flight.active||dialog.open)return
    pause()
    id=ids.includes(model)?model:rides.kind==='bike'?'bike':rides.kind==='car'?rides.car:selected
    dialog.showModal()
    switchTab(next)
  }
  hunt.onclick=()=>{
    switchTab('eggs')
    $('#eggs').scrollTop=0
    $('#emblemHunt').focus({preventScroll:true})
  }
  $('#emblemGarage').onclick=()=>{
    id='fsae'
    switchTab('garage')
    $('#models [data-model=fsae]').focus({preventScroll:true})
  }
  for(const b of all('[data-tab]'))b.onclick=()=>{if(tab!==b.dataset.tab)switchTab(b.dataset.tab)}
  $('#settingsBtn').onclick=()=>open('prefs')
  $('#openGarage').onclick=()=>open()
  $('#leaveSet').onclick=()=>dialog.close()
  dialog.oncancel=e=>{
    if(egg.playing){e.preventDefault();egg.stop()}
    else if(showroom.collapse())e.preventDefault()
  }
  dialog.onclose=()=>{showroom.release();egg.stop();resume()}
  return {open,restore,snapshot,get soundEnabled(){return prefs.soundEnabled},get engineVolume(){return Number(prefs.engineVolume)/100},get droneVolume(){return Number(prefs.droneVolume)/100},get sensitivity(){return Number(prefs.sensitivity)},tick(now){
    if(tab==='eggs')egg.tick(now)
    if(tab==='garage')showroom.tick(now)
  }}
}
