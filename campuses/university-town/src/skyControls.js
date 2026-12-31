import {cycleWeather} from '../../../packages/events/weatherControls.js'
import {tours} from './campusFlight.js'
import {videoTime} from './flightVideo.js'
import {videoDialog} from './videoDialog.js'

const $=s=>document.querySelector(s)
const two=n=>String(n).padStart(2,'0')
const stamp=t=>two(Math.floor(t/60))+':'+two(Math.floor(t%60))
const rates=[1,1.5,2,.5]
const films=new Set([tours.promo,tours.scenic,tours.landmark])

export function skyControls(world,stop,invalidate,message,onSkyChange){
  const deck=$('#flightDeck'),slider=$('#flightTime'),pause=$('#pauseFlight')
  const sky=$('#weather'),menu=$('#flightMenu'),list=$('#flightList'),options=$('#weatherList')
  const climates=[...options.querySelectorAll('[data-weather]')]
  const modes=climates.map(b=>b.dataset.weather)
  const menus=[[menu,list],[sky,options]]
  const fly=$('#fly'),rate=$('#flightRate'),tabs=[...list.querySelectorAll('[data-tour]')]
  const title=$('#nowPlaying'),clock=$('#flightDeck time'),canvas=$('#game')
  let active=false,playing=false,time=0,justStarted=false,mode='clear',night=false
  let tour,choice,entries,selected,rateIndex=0,hideTimer,wakeTap=false
  let regularRate=1,raceNight=false
  const video=videoDialog(world,invalidate)
  $('#exportFlight').onclick=()=>{
    if(!active||video.busy)return
    const resume=playing
    expand(null)
    play(false)
    video.open({tour,time,rate:rates[rateIndex],name:$('#playingTour').textContent})
    $('#videoExport').onclose=()=>{
      if(active&&resume)play(true)
    }
  }
  function wake(){
    clearTimeout(hideTimer)
    document.body.classList.remove('flight-hidden')
    if(!playing||!list.hidden||!options.hidden)return
    hideTimer=setTimeout(()=>{
      // Hidden controls must not keep keyboard focus or accept the wake tap.
      if(document.activeElement?.closest('.hud'))canvas.focus({preventScroll:true})
      document.body.classList.add('flight-hidden')
    },3000)
  }
  function expand(target){
    for(const [button,panel] of menus){
      panel.hidden=button!==target
      button.setAttribute('aria-expanded',String(!panel.hidden))
    }
    if(target===menu)list.querySelector('.selected')?.scrollIntoView({block:'nearest'})
    if(active)wake()
  }
  for(const [button,panel] of menus)button.onclick=()=>expand(panel.hidden?button:null)
  document.addEventListener('pointermove',()=>{if(active)wake()})
  document.addEventListener('pointerdown',e=>{
    wakeTap=document.body.classList.contains('flight-hidden')
    if(active){
      if(wakeTap)e.preventDefault()
      wake()
      if(fly.contains(e.target))return
    }
    if(menus.some(([b,p])=>!p.hidden&&!b.contains(e.target)&&!p.contains(e.target)))expand(null)
  })
  // Mobile browsers may retarget the synthetic click to the newly visible
  // button under the finger. Consume only the click of that first gesture.
  document.addEventListener('click',e=>{
    if(!wakeTap||!e.detail)return
    wakeTap=false
    e.preventDefault()
    e.stopPropagation()
  },true)
  const fireworks=$('#fireworks'),nightShow=$('#nightShow')
  function syncFireworks(){
    const playing=world.weather.showingFireworks
    const label=playing?'停止烟花':'放烟花'
    for(const button of [fireworks,nightShow]){
      button.hidden=!night
      button.setAttribute('aria-pressed',String(playing))
      button.setAttribute('aria-label',label)
    }
    onSkyChange?.(night,playing)
    fireworks.dataset.tip=label+' · Y'
    nightShow.querySelector('span').textContent=label
  }
  function toggleFireworks(){
    if(!night)setWeather(mode,true)
    expand(null)
    canvas.focus({preventScroll:true})
    const hint=world.weather.toggleFireworks(world.camera,syncFireworks,!!world.campus?.rides?.kind)
    if(hint)message(hint)
    syncFireworks()
    invalidate()
  }
  fireworks.onclick=nightShow.onclick=toggleFireworks
  function setWeather(next=mode,dark=night){
    if(modes.includes(next))mode=next
    if(raceNight)dark=true
    if(night!==dark)world.east.setNight(dark)
    night=dark
    world.weather.set(mode,night)
    syncFireworks()
    for(const b of climates){
      const selected=b.dataset.weather===mode
      b.setAttribute('aria-pressed',String(selected))
      if(selected)sky.querySelector('span').textContent=night&&mode==='clear'?'晴夜':b.textContent
    }
    $('#day').setAttribute('aria-pressed',String(!night))
    $('#night').setAttribute('aria-pressed',String(night))
    const icon=mode==='clear'?(night?'moon':'sun'):mode
    sky.querySelector('use').setAttribute('href','#'+icon+'Icon')
    const status=mode==='sunset'?(night?'晚霞余晖':'晚霞'):mode==='clear'?(night?'晴夜':'晴天'):
      (night?'夜晚':'白天')+sky.querySelector('span').textContent
    sky.dataset.tip=status+' · T'
    sky.setAttribute('aria-label','天气与昼夜，当前'+status)
    invalidate()
  }
  for(const b of climates)b.onclick=()=>setWeather(b.dataset.weather)
  $('#day').onclick=()=>setWeather(mode,false)
  $('#night').onclick=()=>setWeather(mode,true)
  setWeather()

  function highlight(index){
    const button=entries[index]
    if(selected===button)return
    selected?.classList.remove('selected')
    selected=button
    selected?.classList.add('selected')
    const chapter=tour.chapters[index]
    title.textContent=chapter?.label??chapter?.title??''
  }
  function playAllTime(speed){
    const suffix=speed===1?'':' · '+speed+'×'
    $('#playAll time').textContent=stamp(tour.duration)+suffix
  }
  function selectTour(key){
    choice=key
    tour=tours[key]
    const {chapters,duration}=tour
    $('#playingTour').textContent=tabs.find(b=>b.dataset.tour===key).textContent
    slider.max=duration
    $('.flight-stops').replaceChildren(...chapters.map(chapter=>{
      const dot=document.createElement('i')
      dot.style.left=chapter.time/duration*100+'%'
      return dot
    }))
    for(const tab of tabs)tab.setAttribute('aria-pressed',String(tab.dataset.tour===key))
    entries=chapters.map(({time:t,title,label})=>{
      const button=document.createElement('button')
      const name=document.createElement('span'),at=document.createElement('time')
      name.textContent=label??title
      at.textContent=videoTime(t)
      button.append(name,at)
      button.onclick=()=>start(t,key)
      return button
    })
    $('#chapters').replaceChildren(...entries)
    $('#chapters').scrollTop=0
  }
  for(const tab of tabs)tab.onclick=()=>{
    const key=tab.dataset.tour
    if(!active||choice!==key||time===tour.duration)return start(0,key)
    expand(null)
    if(!playing)play(true)
    canvas.focus({preventScroll:true})
  }
  selectTour('long')
  setRate(regularRate)

  function seek(t){
    time=Math.min(tour.duration,Math.max(0,t))
    highlight(tour.chapterAt(time))
    const label=stamp(time)+' / '+stamp(tour.duration)
    if(clock.textContent!==label){
      clock.textContent=label
      slider.setAttribute('aria-valuetext',label)
    }
    // Range inputs round to the nearest step. Never show "finished" while
    // the play button still means pause in the last few frames.
    slider.value=Math.floor(time*10)/10
    slider.style.setProperty('--elapsed',time/tour.duration*100+'%')
    if(time===tour.duration||!playing)play(false)
    invalidate()
  }
  function play(on){
    playing=on
    justStarted=on
    pause.setAttribute('aria-label',on?'暂停航拍':time===tour.duration?'重新航拍':'继续航拍')
    pause.querySelector('path').setAttribute('d',on?'M5 4h5v16H5zm9 0h5v16h-5z':'M6 3v18l15-9Z')
    wake()
  }
  function start(t=0,tourKey='long'){
    stop()
    expand(null)
    const key=Object.hasOwn(tours,tourKey)?tourKey:'long'
    if(choice!==key||!active){
      if(choice!==key)selectTour(key)
      setRate(tour.defaultRate??regularRate)
    }
    active=true
    document.body.classList.remove('cleanView')
    document.body.classList.add('flying')
    deck.hidden=false
    fly.dataset.tip='航拍选景'
    fly.setAttribute('aria-label','打开航拍选景')
    play(true)
    seek(t)
    if(films.has(tour)&&playing){
      clearTimeout(hideTimer)
      document.body.classList.add('flight-hidden')
    }
    canvas.focus({preventScroll:true})
  }
  function exit(){
    video.close()
    playing=false
    expand(null)
    if(!active)return
    active=false
    deck.hidden=true
    document.body.classList.remove('flying')
    fly.dataset.tip='全校航拍 · H'
    fly.setAttribute('aria-label','一键航拍大学城校区')
    highlight(-1)
    playAllTime(tour.defaultRate??regularRate)
    stop()
    canvas.focus({preventScroll:true})
  }
  const playSelected=()=>start(0,choice)
  fly.onclick=()=>active?menu.click():playSelected()
  $('#playAll').onclick=playSelected
  $('#exitFlight').onclick=exit
  function setRate(speed){
    rateIndex=rates.indexOf(speed)
    playAllTime(speed)
    rate.textContent=rates[rateIndex]+'×'
    rate.setAttribute('aria-label','播放速度 '+speed+' 倍，点击切换')
  }
  rate.onclick=()=>{
    setRate(rates[(rateIndex+1)%rates.length])
    if(!tour.defaultRate)regularRate=rates[rateIndex]
    wake()
  }
  pause.onclick=()=>{
    if(time>=tour.duration)seek(0)
    play(!playing)
  }
  $('#nextShot').onclick=()=>seek(tour.chapters[tour.chapterAt(time)+1]?.time??tour.duration)
  $('#prevShot').onclick=()=>seek(tour.chapters[Math.max(0,tour.chapterAt(time)-1)].time)
  slider.oninput=()=>{playing=false;seek(Number(slider.value))}
  function handleKey(e,code){
    if(active)wake()
    if(active&&(code==='KeyG'||code==='KeyV'))return false
    if(code==='Escape'&&(!list.hidden||!options.hidden)){expand(null);return true}
    if(!active&&!['KeyT','KeyN','KeyH','KeyY'].includes(code)){
      if(code!=='Tab'&&code!=='Enter')expand(null)
      return false
    }
    if(code==='Space'||code.startsWith('Arrow'))e.preventDefault()
    if(e.repeat)return true
    switch(code){
      case 'KeyT':{
        cycleWeather(climates,mode,setWeather)
        break
      }
      case 'KeyN':setWeather(mode,!night);break
      case 'KeyY':toggleFireworks();break
      case 'KeyH':if(active)exit();else playSelected();break
      case 'Escape':case 'KeyE':exit();break
      // Some touch browsers also click the last focused button on Space up.
      case 'Space':canvas.focus({preventScroll:true});pause.click();break
      case 'ArrowLeft':$('#prevShot').click();break
      case 'ArrowRight':$('#nextShot').click();break
      case 'KeyP':$('#photo').click();break
    }
    return true
  }
  return {get active(){return active},get exporting(){return video.busy},get title(){return title.textContent},
    nightRace(){
      const before=night
      raceNight=true
      setWeather(mode,true)
      return ()=>{raceNight=false;setWeather(mode,before)}
    },
    view:()=>tour.flightView(time,world.camera.aspect),start,exit,handleKey,setWeather,
    advance(dt){
      // Preserve real-time playback down to 10 fps. Don't turn a long GPU
      // stall into a one-second camera jump at the promo's default 2×.
      if(playing&&!document.hidden&&!justStarted&&dt>0){
        const limit=films.has(tour)?.1:.5
        seek(time+Math.min(dt,limit)*rates[rateIndex])
      }
      justStarted=false
    }}
}
