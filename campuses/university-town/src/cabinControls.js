// The studio shares one canvas among all vehicles. Keep the tour bindings
// dormant outside this view, including while the plate field has focus.
export function cabinControls(dialog,studio,spin){
  const canvas=dialog.querySelector('#studio')
  const tools=dialog.querySelector('#cabinTools')
  const seatButtons=tools.querySelectorAll('[data-seat]')
  const modes=tools.querySelectorAll('[data-tour]')
  const motion=tools.querySelector('#cabinMotion')
  const hint=dialog.querySelector('.fleet span')
  const exteriorHint=hint.textContent,exteriorLabel=canvas.getAttribute('aria-label')
  const home=dialog.querySelector('[data-angle=home]')
  const interior=dialog.querySelector('[data-angle=cab]')
  const keys=new Set(),touches=new Map(),held=new Map()
  let lastTap,tapTimer,dragged=false

  function release(){
    keys.clear()
    held.clear()
    touches.clear()
    clearTimeout(tapTimer)
    lastTap=null
  }
  function update(){
    const tour=studio.tour
    tools.hidden=!tour
    home.textContent=tour?'车外':'复位'
    interior.textContent=tour?'回正':'内饰'
    hint.textContent=!tour?exteriorHint:tour.free?'WASD 移动 · Q/E 升降':'拖动环视 · 双击回正'
    if(!tour){
      canvas.removeAttribute('tabindex')
      canvas.setAttribute('aria-label',exteriorLabel)
      return
    }
    canvas.tabIndex=0
    canvas.setAttribute('aria-label','车内全景，可拖动或按方向键环视，滚轮或双指缩放，双击回正'+(tour.free?'，WASD 移动，Q 下降，E 上升':''))
    motion.hidden=!tour.free
    for(const b of modes)b.setAttribute('aria-pressed',(b.dataset.tour==='free')===tour.free)
    for(const b of seatButtons){
      b.hidden=!tour.seats.includes(b.dataset.seat)
      b.setAttribute('aria-pressed',!tour.free&&b.dataset.seat===tour.seat)
    }
  }
  function change(action){
    release()
    spin(false)
    action(studio.tour)
    update()
  }
  for(const b of modes)b.onclick=()=>change(tour=>tour.explore(b.dataset.tour==='free'))
  for(const b of seatButtons)b.onclick=()=>change(tour=>tour.select(b.dataset.seat))
  function reset(){change(tour=>tour.reset())}
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
  function tap(p){
    const now=performance.now()
    if(lastTap&&now-lastTap.time<300&&distance(lastTap,p)<24){
      reset()
      return
    }
    clearTimeout(tapTimer)
    lastTap={...p,time:now}
    const r=canvas.getBoundingClientRect()
    const seat=studio.tour.pick((p.x-r.left)*2/r.width-1,1-(p.y-r.top)*2/r.height)
    if(seat)tapTimer=setTimeout(()=>change(tour=>tour.select(seat)),305)
  }

  canvas.addEventListener('pointerdown',e=>{
    if(!studio.tour||e.button!==0&&e.button!==2)return
    if(studio.tour.spinning)spin(false)
    canvas.focus({preventScroll:true})
    canvas.setPointerCapture(e.pointerId)
    clearTimeout(tapTimer)
    dragged=touches.size>0||e.button===2
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,pan:e.button===2})
  })
  canvas.addEventListener('pointermove',e=>{
    const tour=studio.tour,p=touches.get(e.pointerId)
    if(!tour||!p)return
    const next={x:e.clientX,y:e.clientY}
    const dx=next.x-p.x,dy=next.y-p.y
    if(Math.hypot(next.x-p.x0,next.y-p.y0)>5){dragged=true;lastTap=null}
    const size=Math.max(220,Math.min(canvas.clientWidth,canvas.clientHeight))
    if(touches.size===2){
      const other=[...touches.values()].find(q=>q!==p)
      const a=distance(p,other),b=distance(next,other)
      if(a>6&&b>6)tour.zoom(b/a)
      if(tour.free)tour.move(-dx*.52/size,dy*.52/size,0)
    }else if(touches.size===1){
      if(p.pan&&tour.free)tour.move(-dx/size,dy/size,0)
      else tour.look(dx*2.1/size,dy*2.1/size)
    }
    Object.assign(p,next)
  })
  canvas.addEventListener('pointerup',e=>{
    const p=touches.get(e.pointerId)
    if(!touches.delete(e.pointerId)||!studio.tour)return
    if(!dragged&&touches.size===0)tap(p)
  })
  for(const type of ['lostpointercapture','pointercancel'])
    canvas.addEventListener(type,e=>touches.delete(e.pointerId))
  canvas.addEventListener('contextmenu',e=>{if(studio.tour)e.preventDefault()})
  canvas.addEventListener('wheel',e=>{
    if(!studio.tour)return
    e.preventDefault()
    if(studio.tour.spinning)spin(false)
    const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1)
    studio.tour.zoom(Math.exp(-Math.max(-.45,Math.min(.45,delta*.0019))))
  },{passive:false})

  function step(codes,dt){
    const tour=studio.tour
    const axis=(a,b)=>Number(codes.has(a))-Number(codes.has(b))
    const dx=axis('ArrowLeft','ArrowRight'),dy=axis('ArrowUp','ArrowDown')
    if(dx||dy)tour.look(dx*dt*1.45,dy*dt*1.45)
    const x=axis('KeyD','KeyA'),y=axis('KeyE','KeyQ'),z=axis('KeyW','KeyS')
    const k=.66*dt/Math.max(1,Math.hypot(x,y,z))
    if(x||y||z)tour.move(x*k,y*k,z*k)
  }
  for(const button of motion.querySelectorAll('[data-travel]')){
    const code=button.dataset.travel
    button.onpointerdown=e=>{
      if(e.button!==0)return
      if(studio.tour.spinning)spin(false)
      button.setPointerCapture(e.pointerId)
      held.set(e.pointerId,code)
      step(new Set([code]),.061)
    }
    button.onlostpointercapture=button.onpointercancel=button.onpointerup=e=>held.delete(e.pointerId)
    button.onclick=e=>{if(!e.detail)step(new Set([code]),.12)}
  }
  dialog.addEventListener('keydown',e=>{
    const tour=studio.tour
    if(!tour||!canvas.offsetWidth||e.ctrlKey||e.altKey||e.metaKey||e.target.closest('input,select,textarea,[contenteditable]'))return
    const code=e.code
    if(code==='Home')reset()
    else if(code==='Equal'||code==='Minus')tour.zoom(code==='Equal'?1.15:1/1.15)
    else if(code.startsWith('Arrow')||tour.free&&/^Key[WASDQE]$/.test(code)){
      if(!keys.has(code))step(new Set([code]),.04)
      keys.add(code)
    }else return
    e.preventDefault()
    e.stopPropagation()
  })
  dialog.addEventListener('keyup',e=>keys.delete(e.code))
  dialog.addEventListener('focusin',e=>{if(e.target.closest('input,select,textarea'))keys.clear()})
  window.addEventListener('blur',release)
  return {
    refresh(){release();update()},
    release,reset,
    tick(dt){
      const tour=studio.tour
      if(tour&&(keys.size||held.size))step(new Set([...keys,...held.values()]),dt)
    }
  }
}
