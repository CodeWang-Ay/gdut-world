import {findCampus} from '../travel/campuses.js'
import {mobile} from '../travel/mobile.js'
import {phoneControls} from './phone.js'

const $=s=>document.querySelector(s)
function pressed(button,on){
  if(button.getAttribute('aria-pressed')!==String(on))button.setAttribute('aria-pressed',String(on))
}

// Keep the same controls in both renderers. The town also has native buttons
// for its flight, race and raid views, so address actions within the toolbar.
export function roamTools(campusId){
  const campus=findCampus(campusId)
  $('#walkPlaces small').textContent=campus.name+'校区'
  const gate='回到'+campus.gate
  $('#walkGate span').textContent=gate
  $('#walkGate').title=gate
  $('#walkGate').setAttribute('aria-label',gate)
  const bar=$('#playTools'),more=$('#morePlay')
  const buttons=Object.fromEntries([...bar.querySelectorAll('[data-action]')].map(b=>[b.dataset.action,b]))
  const phone=mobile?phoneControls(campus,buttons):null
  const expanded=()=>more.getAttribute('aria-expanded')==='true'
  function collapse(){
    if(expanded())more.setAttribute('aria-expanded','false')
  }
  more.onclick=()=>more.setAttribute('aria-expanded',String(!expanded()))
  bar.addEventListener('click',e=>{if(!more.contains(e.target))collapse()})
  document.addEventListener('pointerdown',e=>{if(!bar.contains(e.target))collapse()})
  document.addEventListener('keydown',e=>{
    if(!expanded()||document.querySelector('dialog[open]'))return
    if(e.key==='Escape'){
      e.preventDefault()
      e.stopPropagation()
      more.focus({preventScroll:true})
    }
    if(e.key!=='Tab'&&!(e.target.closest?.('#playTools')&&['Enter',' '].includes(e.key)))collapse()
  },true)

  let previousFirst,previousKind,previousName
  function ride(first,kind,name){
    if(previousFirst!==first){
      previousFirst=first
      pressed($('#cameraMode'),first)
      phone?.camera(first)
      $('#cameraMode').title=(first?'切换至第三人称':'切换至第一人称')+' (C)'
    }
    if(previousKind===kind&&previousName===name)return
    previousKind=kind
    previousName=name
    for(const type of ['bike','car']){
      const riding=kind===type,b=buttons[type]
      pressed(b,riding)
      b.querySelector('span').textContent=riding?'下车':type==='bike'?'单车':'开车'
      b.querySelector('kbd').textContent=riding?'E':type==='bike'?'B':'F'
      b.title=riding?'下车 (E)':type==='bike'?'骑单车 (B)':'驾驶'+name+' (F)'
    }
  }
  function sky(night,playing){
    pressed(buttons.night,night)
    pressed(buttons.fireworks,playing)
    phone?.sky(playing)
    buttons.night.querySelector('span').textContent=night?'白天':'夜晚'
    buttons.fireworks.querySelector('span').textContent=playing?'停止':'烟花'
  }
  return {buttons,ride,sky}
}

export function challengeMenu({campusId,landing,credits,beforeOpen,choose}){
  const menu=$('#challengeMenu')
  $('#challengeCampus').textContent=findCampus(campusId).name+'校区'
  $('#challengeLanding').textContent=landing+' · 精准降落'
  $('#activities').onclick=()=>{
    if(beforeOpen()===false)return
    $('#challengeVault').textContent='六校仓库 · '+credits().toLocaleString('zh-CN')+' 学分'
    menu.showModal()
  }
  $('#closeActivities').onclick=()=>menu.close()
  for(const button of menu.querySelectorAll('[data-mode]'))button.onclick=()=>{
    menu.close()
    choose(button.dataset.mode)
  }
  return menu
}
