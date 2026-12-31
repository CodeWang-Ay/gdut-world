import {academicBlocks,academicLabel,academicSection,academicDeck,spineLobbyDepth,spineDoorHalf,spineLobbyClear,westLobbyHalf,westLobbyClear,researchLevels,firstHall,scienceHall,structureHall} from './academicPlan.js'
import {computerFloors,courtStart,courtWall,lobbyBack} from './computerPlan.js'

// Concept plan. Names and room numbers describe the walkthrough, not a
// campus directory. Each pair of wings has its own mix of teaching spaces.
const programmes=[
  ['工一','计算机与信息工程','#176580',[
    ['computing','软件工程','图形计算','数据可视化','智能计算'],
    ['electronics','嵌入式系统','数字电路','通信原理','信号处理']]],
  ['工二','机电工程','#99612b',[
    ['robotics','机电一体化','机器人技术','运动控制','精密制造'],
    ['design','机械设计','工程制图','工业设计','数字样机']]],
  ['工三','材料与能源、环境科学与工程','#246c61',[
    ['materials','材料力学','复合材料','能源材料','材料表征'],
    ['environment','环境监测','水环境','环境工程','资源循环']]],
  ['工四','轻工化工','#924e38',[
    ['chemistry','基础化学','分析化学','精细化工','应用化学'],
    ['materials','高分子材料','轻工材料','功能材料','材料分析']]],
  ['实一','机电工程','#476996',[
    ['robotics','工业机器人','智能装备','机电控制','智能制造'],
    ['electronics','传感技术','电子测量','自动控制','测试技术']]],
  ['实二','土木与交通工程','#866039',[
    ['civil','桥梁工程','结构力学','道路工程','交通工程'],
    ['materials','建筑材料','岩土工程','工程检测','结构材料']]],
  ['实三','工程技术与公共实验','#3a737b',[
    ['electronics','电工电子','电路原理','仪器仪表','传感与测量'],
    ['design','工程设计','数字建模','创新设计','产品原型']]],
  ['实四','物理与光电工程','#5d5896',[
    ['optics','物理光学','光电检测','大学物理','光学成像'],
    ['electronics','光电信息','物理电子','光电器件','光电测量']]],
  ['理学院','集成电路','#247181',[
    ['electronics','集成电路','模拟电子','半导体器件','微电子技术'],
    ['computing','芯片设计','数字系统','计算机辅助设计','系统仿真']]],
  ['结构实验中心','结构工程','#96522d',[
    ['civil','大跨度结构','桥梁结构','钢结构','结构模型'],
    ['materials','工程材料','构件检测','力学测试','材料性能']]],
  ['环境生态研究院','环境与生态','#2e7154',[
    ['environment','城市生态','生态监测','环境观测','土壤生态'],
    ['computing','地理信息','遥感数据','生态建模','环境数据']]],
  ['生物医药研究院','医学影像与工程','#4b658b',[
    ['medical','医学影像','智能医疗','医学成像','数字医学'],
    ['electronics','医学仪器','健康监测','医学传感','医疗电子']]]
]

// Facade slots are shared by the two wings. Do not assign a room across a
// terrace or a double-height opening. Numbers increase from west to east.
export const wingOpenings={
  工一:[[3,4,3,5],[12,14,1,4],[17,18,0,2]],
  工二:[[2,3,2,5],[9,11,0,3],[15,16,2,4]],
  工三:[[3,5,0,3],[9,10,2,5],[14,16,1,4]],
  工四:[[4,5,1,4],[10,11,2,5],[14,16,0,3]],
  理学院:[[3,5,0,3],[10,11,3,5],[15,16,1,4]],
  实一:[[3,4,2,5],[8,10,0,3],[15,16,1,4]],
  实二:[[4,6,0,3],[10,11,3,5],[15,16,1,4]],
  实三:[[2,3,2,5],[7,9,0,3],[14,16,1,4]]
}
export const wingRecess=i=>i===0?2:i===3?1.73:1.25
export const labDeckY=academicDeck
// Side walls of a through lobby meet the corridor without an inner door.
// Rendering, signs and foot traffic must use the same opening at that seam.
const westHall={half:westLobbyHalf,clear:westLobbyClear}
const spineHall={half:spineDoorHalf,clear:spineLobbyClear}
const physicsHall={half:3.95,clear:1.55}
export function labLobby(b,side,floor){
  if(b.science||b.office)return
  if(b.eng&&side<0){
    if(!b.first&&(floor===3||floor===2&&b.key!=='工三'))return westHall
  }else if(floor===2&&(b.eng||side<0)){
    return b.key==='实四'?physicsHall:spineHall
  }
}
const coreOffsets={工一:0,工二:13,工三:6,工四:-5,实一:6,实二:-5,实三:4,实四:0,理学院:-5}
// These landmarks already have outdoor map pins. Their indoor bays are
// illustrative, so keep the map aliases separate from the room numbers.
const landmarks={
  工二:{208:{name:'广东省物联网信息技术重点实验室',kind:'electronics',feature:'iot'}},
  实四:{204:{name:'虚拟现实与机器人实训室',kind:'robotics',feature:'vr',alias:'118虚拟现实与机器人实训室'}},
  环境生态研究院:{207:{name:'分析测试中心',kind:'materials',feature:'testing'}}
}
function plan([key,subject,accent,tracks],index){
  const block=academicBlocks.find(b=>academicLabel(b)===key)
  const [x,z,w,d,type,title]=block,highBay=block===structureHall,office=type==='office'
  const first=block===firstHall,eng=x<1458,science=block===scienceHall
  const {floorY,floors:count,length,top}=academicSection(block)
  const roof=highBay?24.5:top
  const floors=eng?computerFloors:highBay?[labDeckY]:office?researchLevels(roof):
    Array.from({length:count},(_,i)=>i?floorY(i)+.06:labDeckY)
  const west=eng?first?lobbyBack-.5:x-w/2+19.8:x-w/2+(office?0:spineLobbyDepth)
  const east=x+w/2-(eng?spineLobbyDepth:office?3.5:science?7:.52)
  const wall=highBay?4.2:office?8.25:courtWall
  const start=first?courtStart:west+(eng?6:office?4:1.6)
  const end=eng?east-5.3:office?east-1:east-(science?1.5:8)
  // Keep the institutes’ roof openings clear above their central courts.
  const core=x+(office?-13:coreOffsets[key]??0)
  const b={key,title,subject,accent,index,x,z,w,d,eng,office,highBay,first,science,roof,floors,west,east,wall,start,end,core,rooms:[],levels:[]}
  for(const [i,y] of floors.entries()){
    const floor=i+2,ceil=(floors[i+1]??roof)-y-.48
    const rooms=[],gaps=[]
    const rear=office?d/2-1.05:d/2-wingRecess(i)-.23
    let a=start
    const X=j=>x+(j-10)*length/20
    function span(stop){
      const width=stop-a
      if(width<7.45)return
      const count=Math.max(1,Math.round(width/12.2))
      for(let j=0;j<count;j++){
        const u=a+(j+.5)*width/count
        for(const side of [-1,1]){
          const lane=rooms.length>>1
          const [kind,...topics]=tracks[Number(side>0)]
          const topic=topics[(lane+i)%topics.length]
          const name=topic+'实验室'
          const code=String(floor*100+rooms.length+1)
          const room={building:key,accent,name,kind,code,floor,side,x:u,z:z+side*wall,y,
            width:width/count,depth:rear-wall,ceil,viewId:'lab-'+(index+1)+'-'+code}
          Object.assign(room,landmarks[key]?.[code])
          rooms.push(room)
        }
      }
    }
    for(const [l,r,lo,hi] of wingOpenings[key]??[]){
      if(i<lo||i>=hi||X(r)<=start||X(l)>=end)continue
      const left=Math.max(start,X(l)),right=Math.min(end,X(r))
      span(left)
      // A terrace may start before the first room (工二, floors 4–6).
      // Keep the guard along the full opening, up to the lobby glazing.
      gaps.push([Math.max(first?start:west,X(l)),Math.min(east,X(r))])
      a=right
    }
    span(end)
    const names=new Map()
    for(const r of rooms){
      if(!names.has(r.name))names.set(r.name,[])
      names.get(r.name).push(r)
    }
    for(const list of names.values())if(list.length>1){
      list.forEach((room,i)=>{room.name+=' '+String.fromCharCode(65+i)})
    }
    b.levels.push({floor,y,ceil,rooms,gaps,rear})
    b.rooms.push(...rooms)
  }
  return b
}
export const labBuildings=programmes.map(plan)
const byId=new Map(labBuildings.flatMap(b=>b.rooms.map(room=>[room.viewId,room])))
export function labSpot(room,outside=false){
  const b=labBuildings.find(b=>b.key===room.building)
  const aboveCourt=room.floor!==2||b.first&&room.x<b.west
  const nearShaft=!b.first&&!b.highBay&&Math.abs(room.x-b.core)<5
  const offset=nearShaft?1.26:aboveCourt?1.85:2.9
  return {area:'campus',lab:true,viewId:room.viewId,label:room.building+' · '+room.code+' '+room.name,
    x:room.x,z:room.z+room.side*(outside?-offset:.78),ground:room.y,yaw:room.side<0?0:Math.PI,pitch:outside?(offset<1.5?.29:.133):-.085}
}
export function labStartAt(id){
  const room=byId.get(id)
  if(room)return labSpot(room)
}
