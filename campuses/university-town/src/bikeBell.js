import {soundOutput} from './gameSound.js'

let bellSound,bellOutput,bellTimer
export function ringBell(){
  try{
    if(!bellSound||bellSound.state==='closed'){
      bellSound=new AudioContext()
      bellOutput=soundOutput(bellSound)
    }
    const sound=bellSound,start=sound.currentTime
    if(sound.state==='suspended')sound.resume().catch(()=>{})
    for(const delay of [0,.14]) for(const f of [1650,2650,3660]) {
      const o=sound.createOscillator(),gain=sound.createGain()
      o.frequency.value=f
      o.connect(gain);gain.connect(bellOutput)
      gain.gain.setValueAtTime(.045,start+delay)
      gain.gain.exponentialRampToValueAtTime(.00001,start+delay+1)
      o.start(start+delay);o.stop(start+delay+1.02)
    }
    clearTimeout(bellTimer)
    bellTimer=setTimeout(()=>sound.close(),1400)
  }catch{}
}
