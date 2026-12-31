import {drivingShortcut} from '../vehicles/driving.js'
import {atlasHud} from './hud.mjs'
import {cameraViews} from './camera.mjs'
import {roamTools} from './roam.js'
import {personalResults} from '../profile/results.js'
import {activities} from './activities.mjs'
import {ringBell} from '../../campuses/university-town/src/bikeBell.js'
import {createEvents} from '../events/atlas.mjs'
import {gameToast} from '../events/gameToast.js'
import {campusSightings} from '../events/sightings.mjs'
import {fields} from '../skydive/course.mjs'
import {campusSpots} from '../profile/landmarks.js'
import {findCampus} from '../travel/campuses.js'
import {atlasTravel} from '../travel/atlas.js'
import {connectTravel} from '../travel/bridge.js'
import {gameTravel} from '../profile/travel.js'
import {atlasOpening} from './opening.mjs'
import {playPanel} from './play-panel.mjs'
import {mergeProfile,restoreGarage,unlocked} from '../profile/profile.js'
import {finishes} from '../vehicles/finishes.js'
import {engineSound} from '../../campuses/university-town/src/engineSound.js'
import {carHorn} from '../../campuses/university-town/src/carHorn.js'
import {setSoundEnabled} from '../../campuses/university-town/src/gameSound.js'
import {carMusic} from '../../campuses/university-town/src/carMusic.js'

const $=s=>document.querySelector(s)
export function atlasGame({campusId,where,scene,sun,sky,fill,camp,redraw}){
  const {message:tip,emblem}=gameToast($('#toast'),2300)
  const tools=roamTools(campusId)
  for(const [id,button] of Object.entries(tools.buttons))button.id=id
  const localKey='gdut.'+campusId+'.game.v1'
  const spots=campusSpots[campusId],name=findCampus(campusId).name
  let walker,panel,garage,hub,hud,views,sighting,previousKind,previousCar,intro
  let profile=mergeProfile(null,null)
  try{profile=mergeProfile(null,JSON.parse(localStorage.getItem(localKey)))}catch{}
  const engine=engineSound(),horn=carHorn()
  const stereo=carMusic($('#stereo'),title=>walker?.rides?.setMusic(title),tip)
  function save(data){
    if(data)profile.garage=data
    try{localStorage.setItem(localKey,JSON.stringify(profile));return true}catch{return false}
  }
  function counts(){
    $('#medalCount').textContent=profile[campusId].length+'/'+spots.length
  }
  const events=createEvents({
    campusId,spots,where,scene,sun,sky,fill,camp,redraw,
    getBeam:()=>walker.rides.beam,
    onCollect(id){
      profile[campusId].push(id)
      counts()
      const saved=save()
      emblem({title:spots.find(s=>s.id===id).title,count:profile[campusId].length,
        total:spots.length,saved,sound:profile.sound!==false})
    },
    onChange(){
      tools.sky(events.night,events.playing)
      if(!hub?.current&&profile.night!==events.night){profile.night=events.night;save()}
    }
  })
  function sound(on){
    setSoundEnabled(on)
    views?.syncSound()
    $('#soundToggle').setAttribute('aria-checked',String(on))
    $('#soundToggle').dataset.tip=on?'全部静音 · U':'开启声音 · U'
    if(!on)stopSound()
  }
  function restore(incoming){
    profile=mergeProfile(profile,incoming)
    garage=profile.garage??restoreGarage(null,false)
    sound(profile.sound!==false)
    events.setCollected(profile[campusId])
    events.setNight(!!profile.night)
    counts()
    tools.sky(events.night,false)
    if(incoming)save()
  }
  function arrive(){
    sighting??=campusSightings({campusId,walker,scene,events,stopSound,redraw})
    lastVisit=null
    $('#currentLocation').hidden=true
    walker.rides.customize(garage.cars)
    walker.rides.selectCar(garage.lastCar)
    if(!!profile.firstPerson!==walker.walkFirstPerson)walker.toggleCamera()
    hub.arrived()
  }
  function stopSound(){engine.stop();horn.stop();hud?.release()}
  function syncDrive(){
    const rides=walker.rides,kind=rides.kind
    tools.ride(walker.firstPerson,kind,finishes[rides.garageCar].name)
    if(!hub.current&&!kind&&profile.firstPerson!==walker.walkFirstPerson){
      profile.firstPerson=walker.walkFirstPerson
      save()
    }
    if(kind!==previousKind||rides.car!==previousCar){
      previousKind=kind
      previousCar=rides.car
      stopSound()
      hud.vehicle(rides)
    }
    if(!kind)return
    hud.update(rides)
    engine.drive(rides,rides.thrust,profile.sound===false?0:.35)
  }
  const actions={KeyJ:'activities',KeyK:'garage',KeyN:'night',KeyY:'fireworks',KeyU:'soundToggle',KeyL:'headlights',KeyI:'highBeam',
    KeyO:'inspect',KeyV:'view',KeyX:'freeFly',KeyH:'fly',KeyT:'weather'}
  let lastVisit
  function attach(player,{locate,enterWalk,home}){
    const here=$('#currentLocation')
    here.onclick=()=>{if(lastVisit)locate(lastVisit.point)}
    function resume(){
      const visit=lastVisit
      enterWalk()
      if(visit)walker.resumeVisit(visit)
    }
    $('#walk').addEventListener('click',e=>{
      if(!lastVisit||!$('#focus').hidden)return
      e.stopImmediatePropagation()
      resume()
    },true)
    window.addEventListener('keydown',e=>{
      if(intro||walker.active||e.metaKey||e.ctrlKey||e.altKey||e.repeat||document.querySelector('dialog[open]')||
        !$('#list').hidden||document.body.classList.contains('measuring'))return
      if(e.code==='KeyG')home()
      else if(e.code==='KeyV'||lastVisit&&(e.code==='KeyE'||e.code==='Escape'))resume()
      else return
      e.preventDefault()
      e.stopImmediatePropagation()
    },true)
    walker=player
    hud=atlasHud({walker,events,horn,ring:ringBell,soundEnabled:()=>profile.sound!==false,redraw,tip})
    restore()
    panel=playPanel({campusId,spots,walker,garage:()=>garage,progress:()=>profile,save,tip,redraw})
    hub=activities({campusId,walker,scene,sky,sun,camp,events,redraw,tip,profile:()=>profile,save,stopSound})
    const dive=$('#diveStart'),landing=fields[campusId][0]
    dive.querySelector(':scope > span').textContent=landing+' · 精准降落'
    dive.setAttribute('aria-label','高空跳伞 · '+landing+'精准降落，开始挑战')
    function startEgg(start){
      if(walker.rides.kind==='boat'){
        panel.close()
        return tip('请先返航下船')
      }
      panel.close()
      views?.close()
      start()
    }
    dive.onclick=()=>startEgg(hub.startDive)
    $('#ufoStart').onclick=()=>startEgg(sighting.start)
    $('#bike').onclick=()=>walker.transport('bike')
    $('#car').onclick=()=>walker.transport('car')
    $('#cameraMode').onclick=()=>tip(walker.toggleCamera()?'第一人称':'第三人称')
    $('#night').onclick=()=>events.setNight(!events.night)
    $('#fireworks').onclick=()=>{
      const hint=events.toggleFireworks()
      if(hint)tip(hint)
    }
    $('#soundToggle').onclick=()=>{
      profile.sound=profile.sound===false
      sound(profile.sound)
      save()
      if(!panel.open)tip(profile.sound?'声音已开启':'已静音')
    }
    addEventListener('keydown',e=>{
      if(!walker.active||views?.current||sighting?.current||document.querySelector('dialog[open]')||!$('#list').hidden||e.ctrlKey||e.altKey||e.metaKey||
        e.target.closest?.('input,select,textarea')||e.repeat)return
      const rides=walker.rides
      if(rides.kind==='boat'&&['KeyK','KeyJ'].includes(e.code)){
        e.preventDefault()
        return tip('请先返航下船')
      }
      if(hub.current&&(hub.current.id==='dive'||e.code in actions&&!['KeyL','KeyI'].includes(e.code)))return
      if(!hub.current&&rides.kind==='car'&&!e.shiftKey&&stereo.handleKey(e,e.code))return
      const shortcut=drivingShortcut(e.code)
      if(!hub.current&&rides.kind==='car'&&shortcut){
        e.preventDefault()
        $('#'+shortcut).click()
        return
      }
      if(e.code in actions){
        if(e.defaultPrevented)return
        e.preventDefault()
        if(e.code==='KeyT')hud.nextWeather()
        else $('#'+actions[e.code]).click()
      }else if(rides.kind==='bike'&&e.code==='KeyQ'){
        tip('叮铃！')
        if(profile.sound!==false)ringBell()
      }else if(rides.kind==='car'&&profile.sound!==false){
        if(e.code==='KeyQ')hud.setHorn('keyboard',true)
        if(['KeyW','KeyS','ArrowUp','ArrowDown'].includes(e.code))engine.start()
      }
      if(rides.speedGear&&/^(Digit|Numpad)[123]$/.test(e.code)){
        e.preventDefault()
        walker.selectSpeedGear(Number(e.code.at(-1)))
      }
    })
    $('#joy').addEventListener('pointerdown',()=>{
      if(!views?.current&&walker.rides?.kind==='car'&&profile.sound!==false)engine.start()
    })
    addEventListener('keyup',e=>{if(e.code==='KeyQ')hud.setHorn('keyboard',false)})
    addEventListener('blur',stopSound)
    addEventListener('blur',()=>stereo.driving(false))
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stereo.driving(false)})
    panel.addEventListener('beforetoggle',stopSound)
  }
  return {
    attach,arrive,tip,
    get opening(){return intro},
    hooks:{
      emblems:{get unlocked(){return unlocked(profile)}},
      night:{get value(){return events.night}},
      onOverview(visit){
        lastVisit=visit
        $('#currentLocation').hidden=!visit
      },
      activity:()=>hub?.current??views?.current??sighting?.current,
      skyView:p=>sighting?.active&&p.pitch>.3,
      onFrame(dt,p,camera,background,input){
        if(views?.current){
          stereo.driving(false)
          views.frame(dt,p,camera,input)
          if(views.filming)return !views.paused
          hud.compass(camera.rotation.y)
          events.update(dt,p,camera,background,true)
          sighting.frame(dt,p,input,views)
          return true
        }
        hud.compass(camera.rotation.y)
        syncDrive()
        const rides=walker.rides
        const drivingCar=rides.kind==='car'?rides.car:null
        stereo.driving(!!drivingCar&&!input.frozen&&!document.hidden&&!hub.current,drivingCar)
        if(hub.current){
          if(sighting.active)sighting.clear()
          events.update(dt,p,camera,background,true)
          hub.current.mode.frame(dt,p,camera,input)
          return !input.frozen
        }
        const effects=events.update(dt,p,camera,background,input.skipCollection,input.rideStart)
        return sighting.frame(dt,p,input,views)||effects
      },
      onExit(){views?.close();sighting?.clear();events.exit();stopSound();stereo.driving(false,null)}
    },
    connect(sites,enterWalk,showOverview){
      views=cameraViews({campusId,name,daylight(){
        // Suspend the sky effects without changing the player's saved weather.
        events.exit()
        sighting.clear()
      },walker,sites,scene,camp,sky,sun,redraw,stopSound,tip,soundEnabled:()=>profile.sound!==false})
      const travel=atlasTravel(walker,sites,enterWalk,showOverview)
      const snapshot=travel.snapshot
      travel.snapshot=()=>hub.current?null:snapshot()
      travel.blocked=()=>sighting?.current?'请等待飞碟活动结束':views.current?'请先返回漫游':panel.open?'请先关闭设置面板':hub.blocked
      return connectTravel(gameTravel(travel,{
        profile:()=>({...profile,results:personalResults(campusId,profile.results),cockpit:hub.current?.visit?.vehicle.cockpit??!!walker.rides?.cockpit}),
        restore,ride:()=>walker.active&&!hub.current?walker.rides.kind:null,
        mount(kind,cockpit){
          if(walker.transport(kind)&&cockpit)walker.toggleCamera()
        }
      }),(launch,back)=>{
        intro=atlasOpening({campusId,walker,sites,scene,camp,redraw,back,enter(place){
          intro=null
          launch(place)
        }})
      })
    }
  }
}
