import * as T from 'three'
import {paint,randomSource} from './materials.js'
import {buildDoor} from './staircase.js'
import {DEPTH} from './galleries.js'
import {buildingRoomAt,roomHeight} from './eastPaths.js'
import {isNorthDorm,isSplitDorm} from './eastDirectory.js'
import {isWestDorm} from './westDirectory.js'
import {buildEnsuite} from './eastEnsuite.js'
import {setRoomLight} from './roomLighting.js'
import {dormLighting} from './dormLighting.js'

// Reuse 532's geometry and texture maps. Only the three printed numbers need
// writable canvases. Their textures are uploaded again only on a room change.
function numberedPanel(mesh,x,y,w,h,bg,fg,font,center){
  const src=mesh.material.map.image
  const map=paint(src.width,src.height,c=>c.drawImage(src,0,0))
  mesh.material.map=map
  const c=map.image.getContext('2d')
  return number=>{
    c.fillStyle=bg
    c.fillRect(x,y,w,h)
    c.fillStyle=fg
    c.font='bold '+font+'px sans-serif'
    c.textBaseline='middle'
    c.textAlign=center?'center':'left'
    c.fillText(String(number),center?x+w/2:x,y+h/2,w)
    map.needsUpdate=true
  }
}
function furnishedRoom(quarters){
  const group=new T.Group()
  group.name='东八 · 四人宿舍'
  for(const source of quarters.children){
    if(!source.isMesh||source.isInstancedMesh)continue // Skip the sleeper and running shower.
    const mesh=source.clone()
    mesh.material=source.material.clone()
    mesh.material.color.set(0xffffff)
    group.add(mesh)
  }
  const find=name=>group.getObjectByName(name)
  const prints=[
    numberedPanel(find('东八门牌'),70,10,372,149,'#17616a','#fffde9',128,true),
    numberedPanel(find('课表'),24,17,72,47,'#faf1d3','#20383e',33,false),
    numberedPanel(find('阳台脚垫'),180,88,152,64,'#316469','#c0d5b5',45,true)
  ]
  const desks=Array.from({length:4},(_,i)=>({
    duvet:find('棉质床品 '+i).material,items:find('桌面用品 '+i),
    personal:find('随身物品 '+i),screen:find('显示器 '+(i+1)).material
  }))
  const screens=desks.map(d=>d.screen.map)
  const door=buildDoor(group,0)
  const plaque=find('东八门牌').material.map
  function place({number,cx,ground,sign,building}){
    group.name=number+' 四人宿舍'
    group.position.set(cx,ground,sign===1?0:DEPTH)
    group.rotation.y=sign===1?0:Math.PI
    door.pivot.name=number+' 宿舍门'
    const seed=building==='东八'?number:number+1000*building.charCodeAt(1)+(building.charCodeAt(2)||0)
    const rand=randomSource(Math.imul(seed,0x9e3779b1))
    const shift=Math.floor(rand()*4)
    // Move bags and towels between the two bunks on each side, independently
    // of the placement of plants, books and bottles on the desks.
    const swapDesk=[rand()<.5,rand()<.5],swapBed=[rand()<.5,rand()<.5]
    for(const [i,{duvet,items,screen,personal}] of desks.entries()){
      const offset=i%2?-2.27:2.27
      personal.position.z=swapBed[i>>1]?offset:0
      personal.material.color.setHSL(rand(),.57,.72)
      duvet.color.setHSL(rand(),.46,.69)
      items.position.z=(swapDesk[i>>1]?offset:0)+(rand()-.5)*.09
      items.position.x=(i<2?1:-1)*rand()*.085
      items.material.color.setHSL(rand(),.4,.8)
      screen.map=screens[(i+shift)%4]
    }
    for(const print of prints)print(number)
    const c=plaque.image.getContext('2d')
    c.fillStyle='#17616a'
    c.fillRect(0,161,512,65)
    c.fillStyle='#fffde9'
    c.font='600 36px sans-serif'
    c.textAlign='center'
    c.textBaseline='middle'
    c.fillText(building.split('').join(' ')+' 宿 舍',256,183)
    group.visible=true
    door.set(true)
  }
  return {group,place,door}
}

// One additional furnished room at most, including when changing floors.
export function createEastRooms(dorm,quarters,hideShell,colliders,night={value:0}){
  const buildings=new Map()
  function register(name,group,mask,far){
    const lights=dormLighting(name,night)
    lights.bind(group)
    if(far)lights.bind(far)
    buildings.set(name,{group,mask,lights})
  }
  register('东八',dorm,hideShell)
  const bindDistant=(name,group)=>buildings.get(name).lights.bind(group)
  let active,interior,ensuite
  const lightOn=(building,number)=>buildings.get(building)?.lights.lightOn(number)??true
  function furnished(building,number){
    if(building==='东八'&&number===532)return quarters
    if(active?.building===building&&active.number===number)return interior.group
  }
  function setLight(building,number,on){
    buildings.get(building)?.lights.setLight(number,on)
    const group=furnished(building,number)
    if(group)setRoomLight(group,on,!!night.value)
  }
  function setNight(dark){
    night.value=dark?1:0
    setRoomLight(quarters,lightOn('东八',532),dark)
    if(active)setRoomLight(interior.group,lightOn(active.building,active.number),dark)
  }
  function close(){
    buildings.get(active.building).mask(null)
    interior.group.visible=false
    active=null
  }
  function open(bay){
    if(active)close()
    interior??=furnishedRoom(quarters)
    const privateBath=isWestDorm(bay.building)||isNorthDorm(bay.building)||isSplitDorm(bay.building)
    if(privateBath)ensuite??=buildEnsuite(interior.group)
    if(ensuite)ensuite.group.visible=privateBath
    const {group,mask}=buildings.get(bay.building)
    group.add(interior.group)
    mask(bay.number)
    interior.place(bay)
    setRoomLight(interior.group,lightOn(bay.building,bay.number),!!night.value)
    active=bay
  }
  // Direct arrivals bypass the corridor door interaction.
  function enter(p){
    const bay=buildingRoomAt(p),building=p.building??'东八'
    if(!bay||bay.z>8.36||!buildings.has(building))return
    if(building==='东八'&&bay.number===532)return
    open({...bay,building})
  }
  function update(p){
    if(!active)return
    const z=active.sign===1?p.z:DEPTH-p.z
    if((p.building??'东八')!==active.building||p.ground!==active.ground||Math.abs(p.x-active.cx)>5.5||z>11.4||z<0)close()
  }
  function action(p,show){
    const building=p.building??'东八'
    const bay=buildingRoomAt(p)
    if(!bay||(building==='东八'&&bay.number===532)||Math.abs(bay.x)>1.3)return false
    bay.building=building
    const inside=bay.z<8.36,leaf=doorFor(bay.number,building)
    if(inside&&(bay.z<6.58||bay.z>7.83))return false
    if(leaf?.open&&(inside?Math.cos(p.yaw)*bay.sign>-.33:Math.cos(p.yaw)*bay.sign<.3))return false
    show((leaf?.open?'关上':'打开')+bay.number+' 寝室门',()=>{
      if(!leaf)open(bay)
      else if(!inside)close()
      else leaf.set(!leaf.open)
    })
    return true
  }
  function doorFor(number,building='东八'){
    return active?.building===building&&active.number===number?interior.door:null
  }
  function height(bay,building){
    if(ensuite?.group.visible&&ensuite.blocked(bay.x,bay.z,.18))return null
    return roomHeight(bay,doorFor(bay.number,building),colliders)
  }
  return {register,enter,bindDistant,height,doorFor,action,update,furnished,lightOn,setLight,setNight,get active(){return !!active}}
}
