import {matchingPlaces} from './placeDirectory.js'

export function placePicker(dialog,directory,{jump,guideTo,openMap}){
  const $=selector=>dialog.querySelector(selector)
  const search=$('#placeSearch'),list=$('#destinations'),count=$('#placeCount')
  const modes=dialog.querySelectorAll('[data-travel]'),areas=dialog.querySelectorAll('[data-area]')
  let routing=false,area='campus'
  function showResults(){
    const matches=matchingPlaces(directory[area],search.value)
    const buttons=matches.map(({label,spot,route,via},i)=>{
      const button=document.createElement('button'),number=document.createElement('b')
      number.textContent=String(i+1).padStart(2,'0')
      const title=document.createElement('span')
      title.textContent=label
      if(routing&&via&&via!==label){
        const note=document.createElement('small')
        note.textContent='导航至'+via
        title.append(note)
      }
      button.append(number,title)
      button.onclick=()=>routing?guideTo(route):jump(spot)
      return button
    })
    list.replaceChildren(...buttons)
    list.scrollTop=0
    count.textContent=matches.length?matches.length+' 个地点':area==='campus'?'没有匹配的地点，试试其他名称':'当前区域没有匹配地点，可切换到全校'
    $('#quickHome').hidden=routing||area!=='campus'||!!search.value
    $('#eastAtlas').hidden=routing||area==='library'||!!search.value
  }
  function update(){
    for(const b of modes)b.setAttribute('aria-pressed',String((b.dataset.travel==='route')===routing))
    for(const b of areas)b.setAttribute('aria-pressed',String(b.dataset.area===area))
    dialog.classList.toggle('routing',routing)
    $('.tip').textContent=routing?'选点后跟随金色箭头前进。按 R 或再次点击带路按钮结束导航。':'选择地点直接到达。想自己走过去，可切换到「沿路导航」。'
    showResults()
  }
  for(const b of modes)b.onclick=()=>{routing=b.dataset.travel==='route';update()}
  for(const b of areas)b.onclick=()=>{area=b.dataset.area;update()}
  $('#byMap').onclick=()=>{dialog.close();openMap(routing)}
  search.oninput=showResults
  search.onkeydown=e=>{
    if(e.key==='Enter'&&!e.isComposing){
      e.preventDefault()
      list.firstElementChild?.click()
    }
  }
  return function prepare(route,section='campus'){
    routing=route
    area=section
    search.value=''
    update()
  }
}
