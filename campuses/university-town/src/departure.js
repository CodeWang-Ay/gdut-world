import {preferenceMenu} from './preferenceMenu.js'
import {roamStore} from './raidInstance.js'
import {buildingRoomAt,FLOORS,STOREY} from './eastPaths.js'
import {DEPTH} from './galleries.js'
import {splitBays} from './eastDirectory.js'
import {splitRows} from './splitDormPlan.js'
import {northRows} from './northDormPlan.js'
import {allWestRows} from './westDormPlan.js'
import {westSites} from './westDirectory.js'
import {brickDorms} from './brickDorms.js'
import {residences} from './eastBridges.js'
import {campusDormZ,dormX} from './campusDorm.js'

const eight={name:'东八',X:x=>dormX+x,Z:campusDormZ}
const rows=[...brickDorms.slice().reverse(),...residences.slice().reverse(),eight,
  ...splitRows.slice().reverse(),...northRows.slice().reverse(),...allWestRows]
const entrances=westSites.filter(s=>s.block[4]==='dorm'&&!rows.some(b=>b.name===s.label))
export const buildings=[...rows.map(b=>b.name),...entrances.map(s=>s.label)]

// Use the same bays as the door and lighting models, including half-bay offsets
// and the missing rooms where an elevated walkway meets a gallery.
export function roomOptions(building,floor){
  const row=rows.find(b=>b.name===building)
  if(!row||!Number.isInteger(floor)||floor<2||floor>FLOORS)return []
  const ground=(floor-1)*STOREY,limit=row.limit??7,rooms=[]
  const bays=splitRows.includes(row)?splitBays.at(-1):limit
  for(let i=-bays;i<=bays;i++)for(const z of [7.74,DEPTH-7.74]){
    const bay=buildingRoomAt({building,x:i*4.7,z,ground})
    if(!bay)continue
    rooms.push({number:bay.number,label:building+' · '+bay.number,area:'campus',
      x:row.X(bay.cx),z:row.Z(z),ground,yaw:bay.sign===1?0:Math.PI,pitch:-.042})
  }
  return rooms.sort((a,b)=>a.number-b.number)
}

export function positionOf(p){
  if(!p)return
  const {x,z,ground,yaw,pitch}=p
  if(![x,z,ground,yaw,pitch].every(Number.isFinite)||Math.abs(x)>2500||
    Math.abs(z)>2500||Math.abs(ground)>200||Math.abs(pitch)>Math.PI)return
  return {area:'campus',x,z,ground,yaw,pitch}
}

const key='gdut.departure.v1',lastKey=key+'.last'
function read(id){
  try{return JSON.parse(roamStore.getItem(id))}catch{return null}
}
function write(id,value){
  try{roamStore.setItem(id,JSON.stringify(value));return true}catch{return false}
}
export function departureSettings({current,arrive,firstRoom}){
  const $=id=>document.getElementById(id)
  const building=$('homeBuilding'),floor=$('homeFloor'),room=$('homeRoom')
  const mode=$('startMode'),preset=$('startPreset'),spawn=$('spawn'),status=$('startStatus')
  const saved=read(key)??{},previous=positionOf(read(lastKey))
  let pin=positionOf(saved.pin),home,options
  for(const name of buildings)building.add(new Option(name,name))
  for(let i=2;i<=FLOORS;i++)floor.add(new Option(i+' 楼',i))
  for(const opt of spawn.options)preset.add(new Option(opt.text,opt.value))
  const syncMenu=preferenceMenu($('departure'))
  function refreshRooms(number){
    options=roomOptions(building.value,Number(floor.value))
    room.replaceChildren(...options.map(s=>new Option(s.number,s.number)))
    floor.disabled=room.disabled=!options.length
    if(!options.length)room.add(new Option('楼下',''))
    else if(options.some(s=>s.number===number))room.value=number
  }
  function refresh(){
    const site=entrances.find(s=>s.label===building.value)
    home=site?{...site.spot,label:site.label+' · 楼下'}:options[room.selectedIndex]
    if(building.value==='东八'&&home.number===532)home=firstRoom
    $('quickHome').textContent='回'+home.label
    $('homeHint').textContent=site?'这栋楼暂未开放室内，回宿舍时会到楼下。':'只列出可进入的房间。快捷菜单也会带你回到这里。'
    $('presetField').hidden=mode.value!=='preset'
    mode.querySelector('[value=pin]').disabled=!pin
    syncMenu()
    $('startHint').textContent={
      home:'下次从'+home.label+'出发。',
      resume:'离开时记录最近的步行位置和朝向。没有记录时从宿舍出发。',
      preset:'开场将预选这个地点。',
      pin:'已记录步行位置和朝向。再次设置会替换原位置。'
    }[mode.value]
  }
  function save(){
    refresh()
    const ok=write(key,{building:building.value,floor:+floor.value,room:+room.value,
      mode:mode.value,preset:preset.value,pin})
    status.textContent=ok?'已保存到本机，开场时仍可临时选择其他地点。':'浏览器未允许保存，仅本次有效。'
  }
  function load(data){
    building.value=buildings.includes(data.building)?data.building:'东八'
    floor.value=data.floor>=2&&data.floor<=FLOORS&&Number.isInteger(data.floor)?data.floor:5
    refreshRooms(data.room??532)
    preset.value=data.preset
    if(!preset.value)preset.selectedIndex=0
    mode.value=data.mode
    if(!mode.value||mode.value==='pin'&&!pin)mode.value='home'
    refresh()
  }
  load(saved)
  building.onchange=floor.onchange=()=>{
    refreshRooms(+floor.value*100+(+room.value%100||32))
    save()
  }
  room.onchange=mode.onchange=preset.onchange=save
  $('pinStart').onclick=()=>{
    const point=positionOf(current())
    if(!point){status.textContent='请回到步行状态，再设置当前位置。';return}
    pin=point
    mode.value='pin'
    save()
  }
  $('resetStart').onclick=()=>{pin=undefined;load({});save()}
  $('quickHome').onclick=()=>arrive(home)
  $('goHome').onclick=()=>{$('settings').close();arrive(home)}

  const personal=new Option('','personal')
  spawn.add(personal,0)
  const initial=mode.value==='resume'?previous:mode.value==='pin'?pin:null
  personal.text=initial?(mode.value==='resume'?'继续上次的位置':'我的收藏位置'):'我的宿舍 · '+home.label
  return {
    get home(){return home},
    selectDefault(){spawn.value=mode.value==='preset'?preset.value:'personal'},
    start(){arrive(initial??home,initial?home:null)},
    remember(point){if(point)write(lastKey,point)}
  }
}
