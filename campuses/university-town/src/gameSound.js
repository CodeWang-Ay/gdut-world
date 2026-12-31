// A final gate per AudioContext keeps each source's own volume and fades intact.
let enabled=true
const gates=new Set()
let music

export function soundOutput(ctx){
  const gate=ctx.createGain()
  gate.gain.value=enabled?1:0
  gate.connect(ctx.destination)
  gates.add(gate)
  ctx.onstatechange=()=>{
    if(ctx.state==='closed')gates.delete(gate)
  }
  return gate
}

export function registerMusic(audio){
  music=audio
  music.muted=!enabled
}

export function setSoundEnabled(on){
  enabled=on
  if(music)music.muted=!on
  for(const gate of gates)gate.gain.value=on?1:0
}
