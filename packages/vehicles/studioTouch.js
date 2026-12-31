import {MathUtils,Spherical,Vector3} from 'three'

// Treat the car and its floating view buttons as one touch surface. Mouse
// input still goes to OrbitControls, and the cabin owns its own gestures.
export function studioTouch(canvas,control){
  const gallery=canvas.closest('.gallery'),dialog=canvas.closest('dialog')
  const fingers=new Map(),offset=new Vector3(),angles=new Spherical()
  let mode,active=false,ignoreClick=false
  function release(){
    fingers.clear()
    mode=null
    if(active)control.dispatchEvent({type:'end'})
    active=false
  }
  function start(){
    if(active)return
    active=true
    control.dispatchEvent({type:'start'})
  }
  function orbit(dx,dy){
    const unit=2*Math.PI/canvas.clientHeight
    angles.setFromVector3(offset.subVectors(control.object.position,control.target))
    angles.theta-=dx*unit*control.rotateSpeed
    angles.phi=MathUtils.clamp(angles.phi-dy*unit*control.rotateSpeed,control.minPolarAngle,control.maxPolarAngle)
    control.object.position.copy(control.target).add(offset.setFromSpherical(angles.makeSafe()))
    control.update()
  }
  gallery.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='touch'||!control.enabled)return
    // Do not let the canvas begin a separate one-finger rotation.
    e.stopPropagation()
    if(!fingers.size)ignoreClick=false
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    if(fingers.size>=2){
      mode='pinch'
      ignoreClick=true
      start()
    }
  },true)
  gallery.addEventListener('pointermove',e=>{
    const p=fingers.get(e.pointerId)
    if(!p)return
    const x=e.clientX,y=e.clientY,dx=x-p.x,dy=y-p.y
    if(fingers.size>=2){
      const [a,b]=fingers.values()
      const before=Math.hypot(a.x-b.x,a.y-b.y)
      p.x=x;p.y=y
      const after=Math.hypot(a.x-b.x,a.y-b.y)
      if(before>6&&after>6&&before!==after){
        offset.subVectors(control.object.position,control.target)
        control.object.position.copy(control.target).addScaledVector(offset,before/after)
        control.update()
      }
      return
    }
    // Lifting one finger after a pinch must not turn the last movement
    // into a fling or rotate the vehicle away from the chosen detail.
    if(mode==='pinch'){p.x=x;p.y=y;return}
    if(!mode){
      if(Math.hypot(dx,dy)<6)return
      const scrollable=!dialog.classList.contains('expanded')&&dialog.scrollHeight>dialog.clientHeight
      mode=scrollable&&Math.abs(dy)>Math.abs(dx)*1.25?'scroll':'orbit'
      ignoreClick=true
      if(mode==='orbit')start()
    }
    if(mode==='scroll')dialog.scrollTop-=dy
    else orbit(dx,dy)
    p.x=x;p.y=y
  },true)
  function finish(e){
    if(fingers.delete(e.pointerId)&&!fingers.size)release()
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])
    gallery.addEventListener(event,finish,true)
  gallery.addEventListener('click',e=>{
    if(ignoreClick&&e.detail&&e.pointerType!=='mouse'){
      e.preventDefault()
      e.stopPropagation()
    }
  },true)
  window.addEventListener('blur',release)
  return release
}
