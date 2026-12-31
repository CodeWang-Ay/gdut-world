import {gdutEmblemUrl} from '../../campuses/university-town/src/gdutEmblem.js'
import {soundOutput} from '../../campuses/university-town/src/gameSound.js'

// A short metallic ping with a longer ring for the last medal.
function chime(complete){
  try{
    const ctx=new AudioContext(),out=soundOutput(ctx),t=ctx.currentTime
    const length=complete?1.2:.64
    for(const [hz,level] of [[1180,.05],[2410,.026],[3810,.012]]){
      const tone=ctx.createOscillator(),gain=ctx.createGain()
      tone.frequency.value=hz
      gain.gain.setValueAtTime(0,t)
      gain.gain.linearRampToValueAtTime(level,t+.008)
      gain.gain.exponentialRampToValueAtTime(.00001,t+length)
      tone.connect(gain).connect(out)
      if(hz===1180)tone.onended=()=>ctx.close()
      tone.start(t);tone.stop(t+length)
    }
  }catch{}
}

// A clue and the pickup that follows it share a timer. Replacing either
// notice cancels its pending dismissal, including the end of the fade.
export function gameToast(node,defaultDuration=2100){
  const hideWhenIdle=node.hidden
  node.setAttribute('role','status')
  node.style.setProperty('--seal','url("'+gdutEmblemUrl+'")')
  let timer
  function clear(){
    node.classList.remove('emblemGot')
    if(hideWhenIdle)node.hidden=true
  }
  function dismiss(){
    clearTimeout(timer)
    node.classList.remove('on')
    if(node.classList.contains('emblemGot'))timer=setTimeout(clear,200)
    else clear()
  }
  function message(text,duration=defaultDuration){
    clearTimeout(timer)
    node.classList.remove('emblemGot')
    node.hidden=false
    node.textContent=text
    node.classList.add('on')
    timer=setTimeout(dismiss,duration)
  }
  function emblem({title,count,total,saved,sound}){
    const complete=count===total
    const status=complete?'校徽集齐！广工 FSAE 已解锁，去车库选涂装吧':title+' · 获得金色校徽'
    message(status+'　'+count+' / '+total+(saved?'':'（仅本次有效）'),complete?6000:3200)
    node.classList.add('emblemGot')
    if(sound)chime(complete)
  }
  return {message,emblem,dismiss}
}
