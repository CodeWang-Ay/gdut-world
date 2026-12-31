import {createShowroom} from '../vehicles/showroom.js'
import {basketballEgg} from '../../campuses/university-town/src/basketballEgg.js'
import eggArt from '../../campuses/university-town/src/eggChick.png'
import {gdutEmblemUrl} from '../../campuses/university-town/src/gdutEmblem.js'
import {unlocked} from '../profile/profile.js'
import {renderAlbums} from '../profile/book.js'
import {personalResults} from '../profile/results.js'

const $=s=>document.querySelector(s)
function button(target,label,click){
  const b=document.createElement('button')
  b.textContent=label
  b.onclick=click
  $(target).append(b)
  return b
}

export function playPanel({campusId,spots,walker,garage,progress,save,tip,redraw}){
  const panel=$('#playPanel'),note=$('#garageNote')
  const egg=basketballEgg(panel)
  let tab,model,frame
  function commit(id,draft,go){
    const data=garage(),rides=walker.rides,kind=id==='bike'?'bike':'car'
    if(go&&rides.kind==='boat'){
      note.textContent='请先返航下船，再换乘。'
      return
    }
    if(go&&kind==='car'&&!walker.selectCar(id)){
      note.textContent='这里空间不足，请在开阔处换车。'
      return
    }
    data.cars[id]=draft
    rides.customize(data.cars)
    if(go){
      data.selected=id
      data.lastCar=rides.garageCar
    }
    const saved=save(data)
    if(go){
      panel.close()
      if(rides.kind!==kind)walker.transport(kind)
    }else note.textContent=saved?'外观已保存':'仅本次漫游有效，浏览器未允许存档'
    redraw()
  }

  const showroom=createShowroom(panel,{
    load(id){model=id;return garage().cars[id]},
    canDepart:id=>id!=='fsae'||unlocked(progress()),
    unlockLabel:'查看解锁线索 →',unlock:()=>switchTab('medalBook'),commit
  })
  function draw(now){
    if(!panel.open)return
    if(tab==='medalBook')egg.tick(now)
    else showroom.tick(now)
    frame=requestAnimationFrame(draw)
  }
  function book(){
    if(!$('#eggArt').src)$('#eggArt').src=eggArt
    const p=progress()
    const best=personalResults(campusId,p.results)[campusId]?.dive
    $('#diveBest').textContent=best==null?'在绿色提示区离机':'最佳偏差 '+best.toFixed(2)+' m'
    renderAlbums($('#medalProgress'),p,campusId)
    $('#reward').textContent=unlocked(p)?'广工 FSAE 已解锁 · 两套常规涂装和四套 989 冠军涂装均可跨校驾驶。':
      '集齐任一校区的全部校徽，或完成大学城校园问答，一次解锁广工 FSAE 全部六套涂装。'
    const clues=$('#clues')
    clues.style.setProperty('--seal','url("'+gdutEmblemUrl+'")')
    clues.replaceChildren()
    spots.forEach((spot,i)=>{
      const found=p[campusId].includes(spot.id)
      const b=button('#clues',found?spot.title+' · 已收集':spot.hint,()=>{
        panel.close()
        walker.arrival(spot.place)
        tip(found?spot.title:spot.hint)
      })
      b.dataset.number=String(i+1).padStart(2,'0')
      b.classList.toggle('found',found)
    })
  }

  const mini=$('#showMini'),sensitivity=$('#sensitivity'),droneVolume=$('#droneVolume')
  const localKey='gdut.atlas.controls.v1'
  function apply(){
    document.body.classList.toggle('hideMini',!mini.checked)
    walker.sensitivity=Number(sensitivity.value)/100
  }
  try{
    const prefs=JSON.parse(localStorage.getItem(localKey))
    mini.checked=prefs?.mini!==false
    sensitivity.value=prefs?.sensitivity??100
    droneVolume.value=prefs?.droneVolume??45
  }catch{}
  apply()
  mini.onchange=sensitivity.onchange=droneVolume.onchange=()=>{
    apply()
    try{
      localStorage.setItem(localKey,JSON.stringify({mini:mini.checked,sensitivity:sensitivity.value,droneVolume:droneVolume.value}))
      $('#prefNote').textContent='已保存到本机'
    }catch{$('#prefNote').textContent='浏览器未允许保存，本次漫游有效'}
  }
  $('#soundEnabled').onchange=()=>$('#soundToggle').click()
  $('#nightEnabled').onchange=()=>$('#night').click()
  function switchTab(next){
    cancelAnimationFrame(frame)
    showroom.release()
    egg.stop()
    tab=next
    for(const b of panel.querySelectorAll('[data-tab]')){
      const active=b.dataset.tab===tab
      b.setAttribute('aria-pressed',String(active))
      $('#'+b.dataset.tab).hidden=!active
    }
    panel.scrollTop=0
    if(tab==='showroom')showroom.show(model)
    if(tab==='medalBook')book()
    if(tab==='prefs'){
      $('#soundEnabled').checked=progress().sound!==false
      $('#nightEnabled').checked=!!progress().night
      $('#prefNote').textContent=''
    }
    if(tab==='showroom'||tab==='medalBook')frame=requestAnimationFrame(draw)
  }
  function open(next){
    walker.release()
    const rides=walker.rides
    model=rides.kind==='bike'?'bike':rides.kind==='car'?rides.car:garage().selected
    panel.showModal()
    switchTab(next)
    $('#closePlay').focus({preventScroll:true})
  }
  for(const b of panel.querySelectorAll('[data-tab]'))b.onclick=()=>{if(tab!==b.dataset.tab)switchTab(b.dataset.tab)}
  $('#garage').onclick=()=>open('showroom')
  $('#eggs').onclick=()=>open('medalBook')
  $('#settingsBtn').onclick=()=>open('prefs')
  $('#closePlay').onclick=()=>panel.close()
  panel.oncancel=e=>{
    if(egg.playing){e.preventDefault();egg.stop()}
    else if(showroom.collapse())e.preventDefault()
  }
  panel.onclose=()=>{
    showroom.release()
    egg.stop()
    cancelAnimationFrame(frame)
    $('#viewport').focus({preventScroll:true})
    redraw()
  }
  return panel
}
