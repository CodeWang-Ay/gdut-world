// Measure in screen pixels so HUD zoom and a compact landscape stick both
// have the same travel. Keep the existing full-speed threshold.
export function stickInput(x,y,rect){
  const radius=Math.min(rect.width,rect.height)*32/104
  const dx=x-rect.left-rect.width/2,dz=y-rect.top-rect.height/2
  const length=Math.hypot(dx,dz)
  if(!radius||length<radius*.08)return {x:0,z:0}
  const scale=Math.max(length,radius)
  return {x:dx/scale,z:dz/scale}
}

// A second thumb on a held control must not release the first one.
export function bindHold(button,press,release,move){
  let owner=null
  function reset(){
    if(owner===null)return
    const id=owner
    owner=null
    if(button.hasPointerCapture(id))button.releasePointerCapture(id)
    button.classList.remove('held')
    release()
  }
  button.onpointerdown=e=>{
    if(owner!==null||e.button!==0)return
    e.preventDefault()
    owner=e.pointerId
    button.setPointerCapture(owner)
    button.classList.add('held')
    press()
    move?.(e)
  }
  if(move)button.onpointermove=e=>{if(e.pointerId===owner)move(e)}
  button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>{
    if(e.pointerId===owner)reset()
  }
  return reset
}

export function pinchGap(fingers){
  if(fingers.size!==2)return 0
  const pair=fingers.values(),a=pair.next().value,b=pair.next().value
  // Overlapping fingertips still form a pinch, never a one-finger turn.
  return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))
}
