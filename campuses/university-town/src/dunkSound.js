import {soundOutput} from './gameSound.js'

// Unlock in the button/keyboard gesture, then fire on the contact frame.
// A late download must never play after the dunk has already finished.
export function dunkSound(){
  let ctx,output,buffer,loading,voice
  function prepare(){
    if(typeof AudioContext==='undefined')return
    try{
      if(!ctx||ctx.state==='closed'){
        ctx=new AudioContext()
        output=soundOutput(ctx)
      }
      if(ctx.state!=='running')ctx.resume().catch(()=>{})
      if(!buffer&&!loading){
        loading=fetch(new URL('./dunk.mp3',import.meta.url))
          .then(r=>r.arrayBuffer()).then(data=>ctx.decodeAudioData(data))
          .then(decoded=>{buffer=decoded}).catch(()=>{}).finally(()=>{loading=null})
      }
    }catch{/* Silent play is available without Web Audio. */}
  }
  function stop(){
    voice?.stop()
    voice=null
  }
  function hit(){
    if(!buffer||ctx.state!=='running')return
    stop()
    const source=ctx.createBufferSource()
    source.buffer=buffer
    source.connect(output)
    source.onended=()=>{
      source.disconnect()
      if(voice===source)voice=null
    }
    voice=source
    source.start()
  }
  return {prepare,hit,stop}
}
