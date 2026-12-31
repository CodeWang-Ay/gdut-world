import {paintOptions,selectPaint} from './liveryMenu.js'
import {stock,finishes,valid,formatPlate,letters,provinces} from './finishes.js'
import {preferenceMenu} from '../../campuses/university-town/src/preferenceMenu.js'
import {vehicleStudio} from '../../campuses/university-town/src/vehicleStudio.js'
import {cabinControls} from '../../campuses/university-town/src/cabinControls.js'

// Edits stay local until the campus accepts the save or departure.
export function createShowroom(dialog,{load,canDepart,unlockLabel,unlock,commit}){
  const $=s=>dialog.querySelector(s),all=s=>dialog.querySelectorAll(s)
  const ids=Object.keys(finishes)
  let studio,tourControls,id,draft,last=0
  const popups=$('#studioPopups')
  const note=$('#garageNote'),number=$('#plateNumber'),province=$('#province'),city=$('#city')
  const drive=$('#driveNow'),driveLabel=drive.textContent
  for(const p of provinces)province.add(new Option(p,p))
  for(const c of letters)city.add(new Option(c,c))
  const bike=()=>id==='bike'
  const syncPlate=preferenceMenu($('#custom'))
  function preview(){
    const ok=valid(id,draft)
    $('#teamView').hidden=!studio||id!=='fsae'||draft.plate!=='989'
    $('#platePreview').textContent=formatPlate(id,draft)
    $('#platePreview').className=finishes[id].raceNumbers?'raceNumber':bike()?'bikePlate':draft.green?'greenPlate':''
    $('#saveModel').disabled=!ok
    const locked=!canDepart(id)
    $('#modelSeries').textContent=finishes[id].series+(locked?' · 待解锁':'')
    drive.textContent=locked?unlockLabel:driveLabel
    drive.disabled=!locked&&!ok
    note.textContent=ok?(studio?'':'设备不支持三维预览，仍可编辑和选车'):bike()?'请输入 3 位数字':'请输入 '+(draft.green?6:5)+' 位字母或数字，不含 I、O'
    if(ok)studio?.customize(draft)
  }
  function changeNumber(){
    number.value=number.value.toUpperCase().replace(bike()?/\D/g:/[^A-HJ-NP-Z0-9]/g,'')
    draft.plate=(bike()?'':province.value+city.value)+number.value
    preview()
  }
  number.oninput=city.onchange=province.onchange=changeNumber
  function setType(green){
    draft.green=green
    number.maxLength=bike()?3:green?6:5
    number.value=number.value.slice(0,number.maxLength)
    all('#plateType button').forEach((b,i)=>b.setAttribute('aria-pressed',String(!!i===green)))
    changeNumber()
  }
  all('#plateType button').forEach((b,i)=>b.onclick=()=>setType(!!i))
  $('#randomPlate').onclick=()=>{
    const chars=bike()?'0123456789':letters+'0123456789'
    number.value=Array.from({length:number.maxLength},()=>chars[Math.floor(Math.random()*chars.length)]).join('')
    changeNumber()
  }
  function spin(on){
    if(!studio)return
    studio.spin(on)
    $('#turntable').textContent=on?'暂停环绕':'自动环绕'
    $('#turntable').setAttribute('aria-pressed',on)
  }
  function modelOption(selector,key,choices){
    const modes=$(selector)
    modes.parentElement.hidden=!choices
    modes.replaceChildren()
    for(const [mode,label] of Object.entries(choices??{})){
      const button=document.createElement('button')
      button.textContent=label
      button.dataset[key]=mode
      if(mode==='auto')button.title='展台和夜间翻起亮灯，白天行驶时收起'
      button.setAttribute('aria-pressed',draft[key]===mode)
      button.onclick=()=>{
        draft[key]=mode
        for(const b of modes.children)b.setAttribute('aria-pressed',b===button)
        if(key==='lights')studio?.setLights(mode)
        preview()
        if(key==='interior'&&!studio?.tour)selectAngle('cab')
      }
      modes.append(button)
    }
  }
  function show(key,reset=false){
    id=key
    const saved=load(id)
    draft=reset?stock(id):{...saved}
    const item=finishes[id],numbers=item.raceNumbers
    $('#modelName').textContent=item.name
    $('#custom').scrollTop=0
    popups.hidden=!item.lights
    modelOption('#lightModes','lights',item.lights)
    modelOption('#trimModes','interior',item.interiors)
    modelOption('#frontWingModes','frontWing',item.frontWings)
    $('[data-angle=nose]').hidden=id!=='fsae'
    $('#garageIndex').textContent='0'+(ids.indexOf(id)+1)+'   /   0'+ids.length+'     '+(bike()?'自行车':numbers?'电动赛车':item.green?'纯电汽车':'汽车')
    $('#plateTitle').textContent=numbers?'赛车编号':bike()?'单车编号':'自定义车牌'
    $('#finishBox b').textContent=numbers?'车队涂装':'车身颜色'
    $('#randomPlate').hidden=$('.plateFields').hidden=!!numbers
    $('#plateType').hidden=bike()||!!numbers
    for(const el of [province,city,$('[data-angle=cab]')])el.hidden=bike()
    if(!bike()&&!numbers){province.value=draft.plate[0];city.value=draft.plate[1]}
    syncPlate()
    all('#models [data-model]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.model===id))
    if(!studio){
      try{studio=vehicleStudio($('#studio'))}
      catch{
        $('.angles').hidden=$('#expandStudio').hidden=true
      }
      if(studio){
        $('.angles').hidden=$('#expandStudio').hidden=false
        tourControls=cabinControls(dialog,studio,spin)
        studio.control.addEventListener('start',()=>{spin(false);markAngle()})
      }
    }
    studio?.show(id,draft);spin(false);markAngle();tourControls?.refresh()
    if(studio&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
      $('#studio').animate([{opacity:.3,transform:'translateX(12px)'},{opacity:1,transform:'none'}],{duration:320})
    const chips=$('#chips'),label=$('#finishName')
    paintOptions(chips,item,(color,number)=>{
      if(studio?.teamView&&number!=='989')selectAngle('home')
      draft.color=color
      if(number)draft.plate=number
      selectPaint(chips,label,color)
      preview()
    })
    selectPaint(chips,label,draft.color)
    if(numbers)return preview()
    number.value=draft.plate.slice(bike()?0:2)
    number.inputMode=bike()?'numeric':'text'
    setType(draft.green)
  }
  for(const key of ids){
    const b=document.createElement('button')
    b.dataset.model=key;b.textContent=finishes[key].name
    $('#models').append(b);b.onclick=()=>{show(key);dialog.scrollTop=0}
  }
  $('#restoreModel').onclick=()=>show(id,true)
  function markAngle(mode){
    for(const b of all('[data-angle]'))b.setAttribute('aria-pressed',b.dataset.angle===mode)
    $('#teamView').textContent=studio?.teamView?'查看整车':'冠军名单'
    $('#teamView').setAttribute('aria-pressed',String(!!studio?.teamView))
  }
  popups.onclick=()=>{
    if(!studio||popups.hidden)return
    const next=studio.popupsOn?'off':'on'
    $('#lightModes [data-lights="'+next+'"]').click()
  }
  $('#turntable').onclick=()=>{
    if(!studio)return
    if(studio.tour){spin(!studio.tour.spinning);return}
    markAngle()
    if(!studio.control.enabled)studio.view('home')
    spin(!studio.control.autoRotate)
  }
  function selectAngle(mode){
    if(mode==='team'&&studio?.teamView)mode='home'
    if(mode==='cab'&&studio?.tour)return tourControls.reset()
    studio?.view(mode);spin(false);markAngle(mode)
    tourControls?.refresh()
    if(mode==='team')dialog.scrollTop=0
  }
  for(const b of all('[data-angle]'))b.onclick=()=>selectAngle(b.dataset.angle)
  $('#expandStudio').onclick=()=>{
    const expanded=dialog.classList.toggle('expanded')
    $('#expandStudio').setAttribute('aria-pressed',String(expanded))
  }
  $('#saveModel').onclick=()=>{if(valid(id,draft))commit(id,{...draft},false)}
  drive.onclick=()=>{
    if(!canDepart(id))return unlock()
    if(valid(id,draft))commit(id,{...draft},true)
  }
  function collapse(){
    if(!dialog.classList.contains('expanded'))return false
    dialog.classList.remove('expanded')
    $('#expandStudio').setAttribute('aria-pressed','false')
    return true
  }
  return {show,refresh:preview,collapse,release(){studio?.releaseTouch();tourControls?.release();collapse()},tick(now){
    if(!studio)return
    const dt=Math.min(.08,(now-last)/1000)
    tourControls.tick(dt)
    studio.draw(dt)
    if(studio.tour&&!studio.tour.spinning&&$('#turntable').getAttribute('aria-pressed')==='true')spin(false)
    if(!popups.hidden&&popups.getAttribute('aria-pressed')!==String(studio.popupsOn)){
      popups.setAttribute('aria-pressed',String(studio.popupsOn))
      popups.title=studio.popupsOn?'熄灯并收起':'翻起并亮灯'
    }
    last=now
  }}
}
