import {finishes} from '../vehicles/finishes.js'

// Both scene renderers use the same DOM, subject names and inspection state.
export function showcaseControls(canvas,photo,exit,redraw){
  const $=id=>document.getElementById(id)
  const panel=$('showControls'),spin=$('spin'),popups=$('showPopups')
  let state,subject
  function sync(){
    if(!state)return
    if(spin.getAttribute('aria-pressed')!==String(state.auto)){
      spin.textContent=state.auto?'暂停环绕':'自动环绕'
      spin.setAttribute('aria-pressed',String(state.auto))
    }
    if(!popups.hidden&&popups.getAttribute('aria-pressed')!==String(subject.headlights))
      popups.setAttribute('aria-pressed',String(subject.headlights))
  }
  const focus=()=>canvas.focus({preventScroll:true})
  spin.onclick=()=>{
    if(!state)return
    state.auto=!state.auto
    sync()
    focus()
    redraw()
  }
  popups.onclick=()=>{$('popupSwitch').click();sync();focus()}
  $('capture').onclick=()=>{photo.click();focus()}
  $('endShow').onclick=()=>{exit();focus()}
  return {
    open(observing,rides){
      state=observing
      subject=rides
      document.body.classList.add('showcase')
      panel.hidden=false
      $('showName').textContent=rides.label||'主角'
      popups.hidden=rides.kind!=='car'||!finishes[rides.car]?.lights
      sync()
      focus()
    },
    sync,
    close(){
      state=subject=null
      document.body.classList.remove('showcase')
      panel.hidden=true
    }
  }
}

export function playerFov(kind,aspect,show){
  const degrees=kind==='car'?46:kind==='bike'?52:60
  return show&&aspect>1.4?degrees:Math.max(63,Math.min(91,2*Math.atan(1.07/aspect)*180/Math.PI))
}
