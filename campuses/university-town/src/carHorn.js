import {soundOutput} from './gameSound.js'

// Horn frequencies in Hz and relative harmonic levels. The older cars
// have single disc horns, the saloons use two staggered trumpet voices.
const horns={
  a5:  [[400,500],[1,.60,.34,.18,.08]],
  m4:  [[375,475],[.8,.95,.63,.48,.25,.14]],
  e300:[[335,415],[1,.54,.20,.10,.04]],
  su7: [[435,548],[1,.27,.12,.03]],
  ae86:[[410],[.46,1,.62,.36,.18,.08]],
  mx5: [[510],[1,.50,.72,.17,.10]],
  fsae:[[615],[1,.18,.44,.07,.15]]
}

function honk(ctx,output,[tones,harmonics]){
  const now=ctx.currentTime,volume=ctx.createGain()
  volume.connect(output)
  volume.gain.setValueAtTime(0,now)
  volume.gain.linearRampToValueAtTime(.18/tones.length,now+.009)
  volume.gain.linearRampToValueAtTime(.14/tones.length,now+.044)
  const wave=ctx.createPeriodicWave(new Float32Array(harmonics.length+1),new Float32Array([0,...harmonics]))
  const voices=tones.map((hz,i)=>{
    const voice=ctx.createOscillator(),start=now+i*.006
    voice.setPeriodicWave(wave)
    voice.frequency.setValueAtTime(hz*.94,start)
    voice.frequency.exponentialRampToValueAtTime(hz,start+.027)
    voice.connect(volume)
    voice.start(start)
    return voice
  })
  return ()=>{
    // A quick tap still gets a complete attack. A held horn has no loop seam.
    const end=Math.max(now+.095,ctx.currentTime)
    volume.gain.setTargetAtTime(0,end,.012)
    for(const voice of voices)voice.stop(end+.07)
  }
}

export function carHorn(){
  let ctx,output,release
  const held=new Set()
  function stop(){
    held.clear()
    if(!ctx)return
    const old=ctx
    output?.gain.setTargetAtTime(0,old.currentTime,.005)
    ctx=output=release=null
    setTimeout(()=>old.close().catch(()=>{}),35)
  }
  return {
    get active(){return held.size>0},
    press(car,source){
      if(!horns[car])return
      held.add(source)
      if(release)return
      try{
        ctx??=new AudioContext()
        output??=soundOutput(ctx)
        if(ctx.state!=='running')ctx.resume().catch(()=>{})
        release=honk(ctx,output,horns[car])
      }catch{stop()}
    },
    release(source){
      if(!held.delete(source)||held.size)return
      // Some touch browsers allow audio activation only on pointer-up.
      if(ctx.state==='suspended')ctx.resume().catch(()=>{})
      release()
      release=null
    },
    stop
  }
}
