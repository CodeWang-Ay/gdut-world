import {eggShow} from './eggShow.js'

const holdTime=2500

// Drive the hold ring and playback from the settings frame loop. Nothing is
// scheduled after the tab closes, including when a finger is still down.
export function basketballEgg(dialog,createShow=eggShow){
  const ball=dialog.querySelector('#eggBall'),ring=dialog.querySelector('#eggProgress')
  const sky=dialog.querySelector('#eggSky'),close=dialog.querySelector('#stopEgg')
  const hint=dialog.querySelector('#eggHint'),bar=dialog.querySelector('.setbar')
  const prompt=hint.textContent
  let show,hold
  function cancel(){
    if(!hold)return
    hold=null
    ball.classList.remove('holding')
    ring.style.strokeDashoffset=1
  }
  function begin(input){
    if(hold||show?.playing)return
    hold={input,at:performance.now()}
    hint.textContent=prompt
    ball.classList.add('holding')
  }
  ball.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary)return
    ball.setPointerCapture(e.pointerId)
    begin(e.pointerId)
  }
  ball.onpointermove=e=>{
    if(hold?.input!==e.pointerId)return
    const {left,right,top,bottom}=ball.getBoundingClientRect()
    if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)cancel()
  }
  ball.onpointerup=ball.onpointercancel=ball.onlostpointercapture=e=>{
    if(hold?.input===e.pointerId)cancel()
  }
  ball.oncontextmenu=e=>e.preventDefault()
  ball.onkeydown=e=>{
    if(e.key!==' '&&e.key!=='Enter')return
    e.preventDefault()
    if(!e.repeat)begin(e.key)
  }
  ball.onkeyup=e=>{if(hold?.input===e.key)cancel()}
  ball.onblur=cancel
  window.addEventListener('blur',cancel)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()})

  function visible(playing){
    bar.inert=ball.hidden=hint.hidden=playing
    sky.hidden=close.hidden=!playing
  }
  function stop(){
    cancel()
    if(sky.hidden)return
    show?.stop()
    visible(false)
    if(dialog.open)ball.focus({preventScroll:true})
  }
  close.onclick=stop
  function tick(now){
    if(hold){
      const progress=Math.max(0,(now-hold.at)/holdTime)
      ring.style.strokeDashoffset=1-progress
      if(progress<1)return
      cancel()
      visible(true)
      try{
        show??=createShow(sky,dialog.querySelector('#eggArt'))
        show.start()
        sky.focus({preventScroll:true})
      }catch(err){
        stop()
        hint.textContent='彩蛋未能加载，请重试'
        console.error(err)
        return
      }
    }
    if(!sky.hidden){
      show.tick(now)
      if(!show.playing)stop()
    }
  }
  return {tick,stop,get playing(){return !sky.hidden}}
}
