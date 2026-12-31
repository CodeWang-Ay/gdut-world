import {lectureDoor} from './lectureHall.js'
import {academicGaps,academicRows} from './academicPlan.js'
import {computerViews} from './computerPlan.js'
import {directoryTerms as atlasTerms,setupLabAtlas} from './labAtlas.js'

export const directoryTerms=text=>atlasTerms(text).replace(/·/g,'')

// Map keys match the short roof labels. Keep the guide's names searchable too.
export const labDirectory=[
  ['工一','工一','计算机学院、信息工程学院'],
  ['工二','工二','机电工程学院'],
  ['实一','实验一','机电工程学院'],
  ['工三','工三','材料与能源学院、环境科学与工程学院'],
  ['工四','工四','轻工化工学院'],
  ['实二','实验二','土木与交通工程学院'],
  ['实三','实验三','工程技术与公共实验'],
  ['实四','实验四','物理与光电工程学院'],
  ['理学院','理学馆','集成电路学院'],
  ['结构实验中心','结构实验中心','结构工程'],
  ['环境生态研究院','环境生态研究院','环境与生态'],
  ['生物医药研究院','生物医药研究院','医学影像与工程'],
  ['综合楼','综合楼','自动化学院'],
  ['教一','教学一','外国语学院']
]

// The map shows locations, not additional graduate-lab assignments.
// Use an existing walkable entrance for each approximate map point.
const [,,labTwoZ,labOneZ]=academicRows.map(([,lab])=>lab[1])
const [engineeringTwoX]=academicRows[3][0]
export const mapPlaces=[
  ['实四','实四附近','118虚拟现实与机器人实训室',1512,academicGaps[0].mid],
  ['工二','工二附近','广东省物联网信息技术重点实验室',engineeringTwoX,labOneZ],
  ['环境生态研究院','研究院附近','环境生态工程研究院'],
  ['环境生态研究院','研究院附近','分析测试中心',1710,labTwoZ],
  ['生物医药研究院','实一东侧','科技南楼',1685,labOneZ],
  ['生物医药研究院','实一东侧','东1号楼',1630,labOneZ],
  ['生物医药研究院','实一东南','城市建设学院',1653,970],
  ['东门','东门附近','中国工商银行',1654,704],
  ['大教室','大教室附近','二号大教室',1275,588],
  ['行政楼','行政楼附近','教工餐厅',1277,1077]
]

// Keep these entries searchable without adding a second label above the roof.
const hiddenRoofLabels=new Set(['工一','工二','工三','工四','实一','实二','实三','实四','综合楼','教一'])
export const directoryMapTags=[
  ...labDirectory.filter(([key])=>!hiddenRoofLabels.has(key)),
  ...mapPlaces.filter(([, ,label,x])=>x!==undefined&&label!=='东1号楼')
]

// Keep one roof pin per building, but resolve each school to its own door.
export function collegeRows(key,colleges,entrances){
  // 工三 has one shared door. A search for 材料学院 still opens its own display.
  if(key==='工三'&&entrances.工三门)return [
    ['材料与能源学院 · 荣誉墙',entrances.工三],
    ['工学三号馆西门 · '+colleges,entrances.工三门],
    ['工学三号馆东门 · '+colleges,entrances.工三东],
    ['内厅',entrances.工三厅]
  ]
  if(key!=='工一'&&entrances[key+'东']){
    const title=key==='理学院'?'集成电路学院 · 集成电路创新研究院':colleges
    return [[title+' · 西门',entrances[key+'西']??entrances[key]],[title+' · 东门',entrances[key+'东']]]
  }
  return colleges.split('、').flatMap(college=>{
    const entrance=Object.values(entrances).find(spot=>spot.label===key+' · '+college)
    if(!entrance)return [[college]]
    const rows=[[college+' · 大门',entrance]]
    if(entrance===entrances.工一){
      const [lobby,garden]=computerViews
      rows.push([college+' · 内厅',lobby],[college+' · 内天井',garden])
    }
    return rows
  })
}

export function setupLabs(buildings,jump,entrances={}){
  const dialog=document.querySelector('#labs'),list=document.querySelector('#labList')
  const search=document.querySelector('#labSearch'),hint=document.querySelector('#labHint')
  const atlas=setupLabAtlas(dialog,jump)
  const rows=[]
  function heading(text){
    const h=document.createElement('h3')
    h.textContent=text
    list.append(h)
    return h
  }
  const labs=heading('研究生实验室')
  function add(key,name,colleges,section,entrance){
    const {spot:building,title}=buildings.get(key)
    const spot=entrance??building
    const label=name+' · '+colleges
    const row=document.createElement('button'),tag=document.createElement('b')
    tag.textContent=name
    row.append(tag,colleges)
    row.ariaLabel='前往'+label
    row.onclick=()=>{dialog.close();jump(spot)}
    list.append(row)
    rows.push({row,section,terms:directoryTerms([key,name,spot.label,label,...(spot.aliases??[title])].join('|'))})
  }
  for(const [key,name,colleges] of labDirectory){
    for(const [label,spot] of collegeRows(key,colleges,entrances))add(key,name,label,labs,spot)
    const {pin}=buildings.get(key)
    const label=name+' · '+colleges
    pin.setAttribute('aria-label',key+'，研究生实验室，'+colleges+'，'+(pin.title||'前往综合楼'))
    pin.removeAttribute('title')
    const show=()=>{
      const box=pin.getBoundingClientRect()
      hint.textContent=label
      hint.hidden=false
      const x=box.left+(box.width-hint.offsetWidth)/2
      hint.style.left=Math.max(8,Math.min(x,innerWidth-hint.offsetWidth-8))+'px'
      hint.style.top=(box.top>150?box.top-hint.offsetHeight-6:box.bottom+6)+'px'
    }
    const hide=()=>{hint.hidden=true}
    pin.onmouseenter=pin.onfocus=show
    pin.onmouseleave=pin.onblur=hide
    pin.addEventListener('click',hide)
  }
  const places=heading('地图地点 · 前往附近入口')
  add('大教室','1号大教室','三楼连廊南门',places,lectureDoor)
  for(const [key,name,label] of mapPlaces)add(key,name,label,places)
  function filter(){
    const query=directoryTerms(search.value)
    for(const {row,terms} of rows)row.hidden=!terms.includes(query)
    for(const h of [labs,places])h.hidden=!rows.some(r=>r.section===h&&!r.row.hidden)
    const hasRooms=atlas.filter(search.value)
    document.querySelector('#labEmpty').hidden=hasRooms||rows.some(({row})=>!row.hidden)
    list.scrollTop=0
  }
  search.oninput=filter
  search.onkeydown=e=>{
    if(e.key!=='Enter'||e.isComposing)return
    e.preventDefault()
    e.stopPropagation()
    const first=list.querySelector('button:not([hidden])')
    if(first)first.click()
    else if(!atlas.entry.hidden)atlas.entry.click()
  }
  document.querySelector('#atlasLabs').onclick=()=>{
    hint.hidden=true
    search.value=''
    filter()
    dialog.showModal()
    if(matchMedia('(hover:hover)').matches)search.focus()
  }
}
