import controls from '../../../packages/atlas/controls.html?raw'
import activities from '../../../packages/atlas/activities.html?raw'
import {gameIcons} from '../../../packages/atlas/icons.mjs'
import {roamTools,challengeMenu} from '../../../packages/atlas/roam.js'
import {warehouse} from '../../../packages/profile/vault.js'
import {finishes} from '../../../packages/vehicles/finishes.js'

const $=s=>document.querySelector(s)
const campusId='university-town'

// Mount after the raid has captured the pristine document. Special modes keep
// their own controls and normal roaming delegates to the same game actions.
export function townRoam({gate,openEggs,startDive,vaults,pause}){
  $('.hud').insertAdjacentHTML('beforeend',controls)
  document.body.insertAdjacentHTML('beforeend',activities)
  for(const b of document.querySelectorAll('#playTools [data-icon],#walkPlaces,#walkGate,#school,#closeActivities')){
    b.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+gameIcons[b.dataset.icon]+'"/></svg>')
  }
  const {buttons,ride,sky}=roamTools(campusId)
  const click=id=>()=>$('#'+id).click()
  $('#walkPlaces').onclick=click('map')
  $('#walkGate').onclick=gate
  $('#cameraMode').onclick=click('lens')
  buttons.bike.onclick=click('bike')
  buttons.car.onclick=click('car')
  buttons.garage.onclick=click('openGarage')
  buttons.eggs.onclick=openEggs
  buttons.night.onclick=()=>$(buttons.night.getAttribute('aria-pressed')==='true'?'#day':'#night').click()
  buttons.fireworks.onclick=click('fireworks')
  $('#activityRace small').textContent='经典外环 · 东西区拉力赛 · 生死早八'
  const modes={race:click('openRace'),raid:click('openRaid'),dive:startDive}
  const menu=challengeMenu({campusId,landing:'北田径场',credits:()=>warehouse(vaults()).total,
    beforeOpen(){if(!active)return false;pause()},
    choose:id=>modes[id]()
  })
  menu.addEventListener('close',()=>{
    if(!document.querySelector('dialog[open]'))$('#game').focus({preventScroll:true})
  })

  const toggle=$('#townToggle'),options=$('#townOptions')
  const expanded=()=>toggle.getAttribute('aria-expanded')==='true'
  function collapse(){if(expanded())toggle.setAttribute('aria-expanded','false')}
  toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(!expanded()))
  document.addEventListener('pointerdown',e=>{
    if(!options.contains(e.target)&&!toggle.contains(e.target))collapse()
  })
  options.addEventListener('click',collapse)
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||!expanded())return
    collapse()
    toggle.focus({preventScroll:true})
    e.preventDefault()
    e.stopPropagation()
  },true)

  const location=$('#location'),caption=location.parentElement
  let active=false,lastCount,lastKind
  return {menu,sky,get active(){return active},
    update(show,rides,thirdPerson,emblems){
      if(active!==show){
        active=show
        const container=show?$('#walkingAt'):caption
        container.append(location)
        document.body.classList.toggle('roaming',show)
        collapse()
      }
      if(!active)return
      ride(rides.kind?rides.cockpit:!thirdPerson,rides.kind,finishes[rides.garageCar].name)
      if(lastCount!==emblems.count){
        lastCount=emblems.count
        $('#medalCount').textContent=lastCount+'/'+emblems.total
      }
      if(lastKind!==rides.kind){
        lastKind=rides.kind
        const key=lastKind==='car'?'⇧J':'J'
        $('#activities kbd').textContent=key
        $('#activities').title='校园挑战 ('+(lastKind==='car'?'Shift + J':'J')+')'
      }
    }
  }
}
