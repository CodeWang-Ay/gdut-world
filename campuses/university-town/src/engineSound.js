import {soundOutput} from './gameSound.js'
import {randomSource} from './materials.js'

// A four-stroke cycle lasts two crank revolutions. Render whole cycles at
// 1800 rpm so the pulse train loops without a splice, even at low speeds.
const referenceRPM=1800
function motorLoop(ctx,sport){
  const strength=sport?[1,.54,.9,.64,.78,.57]:[1,.6,.84,.54]
  const rate=ctx.sampleRate,cylinders=strength.length,cycles=30
  const buffer=ctx.createBuffer(1,Math.round(cycles*120*rate/referenceRPM),rate)
  const samples=buffer.getChannelData(0),random=randomSource(cylinders)
  // Reuse the pressure envelope, with different timing, strength and
  // turbulence for each firing. Wrap the last tails into the first cycle.
  const pulse=new Float32Array(Math.ceil(rate*.038)),noise=new Float32Array(pulse.length)
  for(let j=0;j<pulse.length;j++){
    const t=j/rate,attack=Math.min(1,t*3200)
    const body=Math.sin(t*555)*Math.exp(-t*125)
    const crack=(Math.cos(t*1810)+.52*Math.sin(t*3220))*Math.exp(-t*540)
    pulse[j]=attack*(.8*body+.76*crack)
    noise[j]=attack*1.2*Math.exp(-t*205)
  }
  const interval=samples.length/(cycles*cylinders)
  for(let i=0;i<cycles*cylinders;i++){
    const start=Math.round((i+.072*random())*interval)
    const power=strength[i%cylinders]*(.7+.6*random())
    for(let j=0;j<pulse.length;j++)
      samples[(start+j)%samples.length]+=power*(pulse[j]+noise[j]*(random()-.5))
  }
  return buffer
}

// A pair of close harmonics over a softer low motor note. All periods
// close on the one-second loop, including during regenerative deceleration.
function electricLoop(ctx){
  const buffer=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
  const samples=buffer.getChannelData(0)
  for(let i=0;i<samples.length;i++){
    const t=2*Math.PI*i/ctx.sampleRate
    samples[i]=.34*Math.sin(84*t)+.15*Math.sin(168*t)+.045*Math.sin(334*t)+.034*Math.sin(338*t)
  }
  return buffer
}

// Friction is broadband, with a narrow metallic resonance most audible
// just before the discs stop. Tyre scrub only joins in during a skid.
export function brakeTone({braking,speed,skid=0}){
  const rolling=braking?Math.min(1,speed/1.4):0
  const fast=Math.min(1,speed/24)
  return {
    pad:rolling*(.051+.056*fast),
    ring:rolling*(.19+.57*Math.exp(-speed/6)),
    scrub:rolling*skid*.46
  }
}

// Acoustic gearing only. Keep the vehicle's acceleration, brakes and HUD
// independent of the sound. Separate downshift thresholds avoid chatter.
const standard={shiftUp:[9,17,25],shiftDown:[0,7,14,22],rpmPerSpeed:[345,186,135,104]}
// Shorter first gears followed by a quiet overdrive at the campus speed cap.
// The E 300 instrument cluster uses these same ratios, also with audio muted.
const nineSpeed={
  shiftUp:[5.6,8.7,11.5,14.3,17.2,20.2,23.1,26],
  shiftDown:[0,4.3,7.1,9.8,12.4,15.2,18.1,20.9,23.7],
  rpmPerSpeed:[360,229,161,124,101,86,75,66,59]
}
const electricCar=car=>car==='su7'||car==='fsae'
export function engineTone({speed,gear,braking,thrust,car},pedal,ratio=0){
  const reverse=gear==='R',sport=car==='m4',comfort=car==='e300'
  const gas=braking?0:Math.min(1,Math.abs(pedal))
  const load=reverse ? .36*gas : .24*gas+.76*(gas?thrust:0)
  if(electricCar(car)){
    const rolling=Math.min(1,speed/3)
    return {ratio:0,rpm:0,rate:.74+.104*speed,load,gain:rolling*(.032+.15*load)+.018*gas}
  }
  const {shiftUp,shiftDown,rpmPerSpeed}=comfort?nineSpeed:standard
  if(reverse)ratio=0
  else{
    while(ratio<shiftUp.length&&speed>=shiftUp[ratio])ratio++
    while(ratio>0&&speed<shiftDown[ratio])ratio--
  }
  const rpm=(sport?830:comfort?730:760)+speed*(reverse?340:rpmPerSpeed[ratio])*(sport?1.12:1)+load*(comfort?840:1150)
  const rolling=Math.min(1,speed/4)
  const gain=gas||rolling ? .012+.052*rolling+.32*load : 0
  return {ratio,rpm,load,gain:comfort?gain*.7:gain}
}

function motor(ctx,car){
  const sport=car==='m4',electric=electricCar(car)
  const master=ctx.createGain()
  master.connect(soundOutput(ctx))
  const exhaust=ctx.createBufferSource(),out=ctx.createGain()
  exhaust.buffer=electric?electricLoop(ctx):motorLoop(ctx,sport)
  exhaust.loop=true
  out.gain.value=0
  // The body and muffler resonate at fixed frequencies as rpm changes.
  const bass=ctx.createBiquadFilter(),pipe=ctx.createBiquadFilter(),tone=ctx.createBiquadFilter()
  bass.type='highpass';bass.frequency.value=44
  pipe.type='peaking';pipe.frequency.value=sport?185:137;pipe.Q.value=1.1;pipe.gain.value=electric?0:4
  tone.type='lowpass';tone.Q.value=0
  exhaust.connect(bass).connect(pipe).connect(tone).connect(out).connect(master)
  // Intake noise follows load without being pitch-locked to the motor.
  // The wider band above it lingers briefly when the throttle snaps shut.
  const air=ctx.createBufferSource(),random=randomSource(74)
  air.buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
  const noise=air.buffer.getChannelData(0)
  for(let i=0;i<noise.length;i++)noise[i]=random()*2-1
  air.loop=true
  function band(frequency,q){
    const filter=ctx.createBiquadFilter(),gain=ctx.createGain()
    filter.type='bandpass';filter.frequency.value=frequency;filter.Q.value=q
    gain.gain.value=0
    air.connect(filter).connect(gain).connect(master)
    return {level:gain.gain,frequency:filter.frequency}
  }
  const intake=band(sport?245:192,.88),rush=band(1380,1.2)
  const pad=band(1320,1.4),ring=band(2460,125),scrub=band(860,14)
  exhaust.start();air.start()
  let ratio=0,shiftEnd=0,parked=false,brakesOn=false
  return {
    drive(rides,pedal,volume){
      const next=engineTone(rides,pedal,ratio),now=ctx.currentTime
      if(parked&&!next.gain)return
      parked=!next.gain
      master.gain.value=volume
      if(next.ratio>ratio)shiftEnd=now+.105
      ratio=next.ratio
      const shift=now<shiftEnd,level=next.gain*(shift ? .52 : 1)
      exhaust.playbackRate.setTargetAtTime(next.rate??next.rpm/referenceRPM,now,shift ? .052 : .095)
      tone.frequency.setTargetAtTime(440+(sport?2120:1510)*next.load+next.rpm*.1,now,.055)
      out.gain.setTargetAtTime(level,now,next.load ? .033 : .078)
      intake.level.setTargetAtTime(electric?rides.speed*.004:level*1.7,now,.048)
      rush.level.setTargetAtTime(next.load*(electric ? .024 : .115)+rides.speed*.002,now,.14)
      if(rides.braking||brakesOn){
        const friction=brakeTone(rides)
        brakesOn=friction.pad>0
        const time=brakesOn ? .025 : .045
        pad.level.setTargetAtTime(friction.pad,now,time)
        ring.level.setTargetAtTime(friction.ring,now,time)
        scrub.level.setTargetAtTime(friction.scrub,now,time)
        ring.frequency.setTargetAtTime(2090+rides.speed*15+29*Math.sin(now*36),now,.024)
        scrub.frequency.setTargetAtTime(705+rides.speed*25+48*Math.sin(now*21)+23*Math.sin(now*43),now,.04)
      }
    },
    stop(){
      const now=ctx.currentTime
      master.gain.setTargetAtTime(0,now,.012)
      exhaust.stop(now+.08);air.stop(now+.08)
    }
  }
}

// Only open the device from a driving gesture. One voice lasts through
// repeated presses and coasting, and fades away on pause or dismount.
export function engineSound(){
  let ctx,voice
  function start(){
    try{
      ctx??=new AudioContext()
      if(ctx.state!=='running')ctx.resume().catch(()=>{})
    }catch{stop()} // Audio may be unavailable in embedded browsers.
  }
  function stop(){
    if(!ctx)return
    const old=ctx
    voice?.stop()
    ctx=voice=null
    setTimeout(()=>old.close().catch(()=>{}),100)
  }
  function drive(rides,pedal,volume){
    if(rides.kind!=='car'||!volume)return stop()
    if(!ctx)return
    if(!voice){
      if(rides.braking ? !rides.speed : !pedal)return
      try{voice=motor(ctx,rides.car)}catch{return stop()}
    }
    voice.drive(rides,pedal,volume)
  }
  return {start,drive,stop}
}
