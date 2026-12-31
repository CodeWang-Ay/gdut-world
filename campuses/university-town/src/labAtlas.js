import {preferenceMenu} from './preferenceMenu.js'
import {labBuildings,labSpot} from './labPlan.js'

export function directoryTerms(text){
  return text.replace(/\s/g,'').replace(/材料学院/g,'材料与能源学院').replace(/机电学院/g,'机电工程学院')
    .replace(/轻化学院|轻工学院/g,'轻工化工学院').replace(/信息学院/g,'信息工程学院')
    .replace(/土木学院|土交学院|SCTE/gi,'土木与交通工程学院')
    .replace(/[一二三四五六七八]/g,c=>'一二三四五六七八'.indexOf(c)+1)
    .replace(/实验(?=\d)/g,'实').replace(/教学(?=\d)/g,'教').replace(/工学(?=\d)/g,'工')
}

const simplify=text=>directoryTerms(text).toLowerCase().replace(/理学馆/g,'理学院')
  .replace(/([2-8])(?:楼|层)/g,'$1f')
const index=labBuildings.map(b=>{
  const prefix=simplify(b.key+'|'+b.title+'|'+b.subject)
  const labels=b.rooms.map(r=>prefix+'|'+simplify([r.code,r.name,r.alias,r.floor+'F',r.side<0?'北翼':'南翼'].join('|')))
  return {b,labels}
})

// Filter across the whole district, then render just one matching floor.
// Splitting after a building alias also supports codes typed as 工一301.
export function matchLabRooms(text){
  const tokens=text.trim().split(/[\s·，,、]+/).flatMap(t=>simplify(t).replace(/^([工实][1-4](?:号[馆楼])?)/,'$1 ').split(' ')).filter(Boolean)
  // A school name is more specific than a word in the name of a lab.
  const faculty=t=>t.endsWith('学院')&&t!=='理学院'
  const subjects=tokens.filter(faculty).map(t=>t.slice(0,-2))
  const terms=tokens.filter(t=>!faculty(t))
  const matches=[]
  for(const {b,labels} of index){
    if(!subjects.every(t=>b.subject.includes(t)))continue
    const rooms=terms.length?b.rooms.filter((_,i)=>terms.every(t=>labels[i].includes(t))):b.rooms
    if(rooms.length)matches.push({building:b,rooms})
  }
  return matches
}

const count=matches=>matches.reduce((sum,m)=>sum+m.rooms.length,0)
function el(tag,text){
  const node=document.createElement(tag)
  if(text!==undefined)node.textContent=text
  return node
}

let open
export function openLabAtlas(){
  open?.('')
}

export function setupLabAtlas(dialog,jump){
  const title=dialog.querySelector('h2'),original=title.textContent
  const entry=el('button'),back=el('button'),atlas=el('section')
  entry.id='labAtlasEntry'
  entry.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/></svg><strong>实验室导览</strong><span></span><i aria-hidden="true">→</i>'
  dialog.querySelector('#labList').before(entry)
  back.id='labAtlasBack'
  back.ariaLabel='返回学院与地点'
  back.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg>'
  title.before(back)
  atlas.id='labAtlas'
  atlas.innerHTML=`
    <input id="labRoomQuery" type="search" aria-label="搜索楼栋、专业、实验室或房号" placeholder="搜索楼栋、专业、实验室或房号" autocomplete="off">
    <div id="labResults">
      <div id="labBuildings" role="group" aria-label="楼栋"></div>
      <div id="labDetail">
        <div id="labSummary">
          <div><strong></strong><select aria-label="选择楼栋"></select><span></span></div>
          <button id="labHallway">前往走廊 ↗</button>
        </div>
        <div id="labLevels" role="group" aria-label="楼层"></div>
        <div id="labRooms"></div>
      </div>
    </div>
    <p id="labNoResults" hidden>没有匹配的实验室，请试试其他专业或房号。</p>
    <footer><span role="status"></span><span>布局及房号按专业模拟，非实测。</span></footer>`
  dialog.append(atlas)
  const find=s=>atlas.querySelector(s)
  const search=find('input'),select=find('select'),buildings=find('#labBuildings')
  const levels=find('#labLevels'),rooms=find('#labRooms'),summary=find('#labSummary')
  const syncBuilding=preferenceMenu(atlas)
  let matches,current,floor=2
  function visit(room,outside=false){
    dialog.close()
    jump(labSpot(room,outside))
  }
  function drawRooms(){
    const {building,rooms:all}=current
    const list=all.filter(r=>r.floor===floor)
    for(const button of levels.children)button.ariaPressed=String(+button.value===floor)
    find('#labHallway').onclick=()=>visit(list[0],true)
    rooms.replaceChildren(...list.map(room=>{
      const button=el('button')
      const wing=room.side<0?'北翼':'南翼'
      button.ariaLabel='进入'+building.key+' '+wing+' '+room.code+' '+room.name
      button.append(el('b',room.code),el('span',room.name),el('small',wing))
      button.onclick=()=>visit(room)
      return button
    }))
    rooms.scrollTop=0
    find('footer span').textContent=matches.length+' 栋 · '+count(matches)+' 间，本层 '+list.length+' 间'
  }
  function showBuilding(match){
    current=match
    const {building:b,rooms:all}=match
    for(const button of buildings.children)button.ariaPressed=String(button.value===b.key)
    select.value=b.key
    syncBuilding()
    summary.querySelector('strong').textContent=b.title
    summary.querySelector('div>span').textContent=b.subject
    dialog.style.setProperty('--faculty',b.accent)
    const available=new Set(all.map(r=>r.floor))
    if(!available.has(floor))floor=all[0].floor
    levels.replaceChildren(...b.levels.map(level=>{
      const button=el('button',level.floor+'F')
      button.value=level.floor
      button.disabled=!available.has(level.floor)
      button.onclick=()=>{floor=level.floor;drawRooms()}
      return button
    }))
    drawRooms()
  }
  function filterRooms(){
    matches=matchLabRooms(search.value)
    find('#labResults').hidden=!matches.length
    find('#labNoResults').hidden=!!matches.length
    if(!matches.length){
      find('footer span').textContent='0 间'
      return
    }
    select.replaceChildren(...matches.map(({building:b})=>new Option(b.key,b.key)))
    buildings.replaceChildren(...matches.map(match=>{
      const {building:b,rooms}=match
      const button=el('button',b.key)
      button.append(el('small',rooms.length))
      button.value=b.key
      button.onclick=()=>showBuilding(match)
      return button
    }))
    showBuilding(matches.find(m=>m.building===current?.building)??matches[0])
    buildings.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'})
  }
  select.onchange=()=>showBuilding(matches[select.selectedIndex])
  search.oninput=filterRooms
  search.onkeydown=e=>{
    if(e.key==='Enter'&&!e.isComposing&&matches.length){
      e.preventDefault()
      rooms.firstElementChild.click()
    }
  }
  function leave(){
    title.textContent=original
    dialog.classList.remove('viewLabs')
  }
  open=text=>{
    title.textContent='实验室导览'
    dialog.classList.add('viewLabs')
    search.value=text
    if(!dialog.open)dialog.showModal()
    filterRooms()
    if(matchMedia('(hover:hover)').matches)search.focus()
    else back.focus({preventScroll:true})
  }
  entry.onclick=()=>open(dialog.querySelector('#labSearch').value)
  back.onclick=()=>{leave();entry.focus({preventScroll:true})}
  // A short link can reopen the dialog before its queued close event runs.
  dialog.addEventListener('close',()=>{if(!dialog.open)leave()})
  function filter(text){
    const matches=matchLabRooms(text)
    entry.hidden=!matches.length
    entry.querySelector('span').textContent=matches.length+' 栋 · '+count(matches)+' 间'
    return !entry.hidden
  }
  filter('')
  return {entry,filter}
}
