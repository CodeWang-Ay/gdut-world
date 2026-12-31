import {twinAt,twinRoomAt,twinRooms,twinWest} from './twinPlan.js'
import {nearCrossingBridge} from './crossingBridge.js'
import {nearValleyBridge} from './valleyBridge.js'
import {nearBlossomDeck} from './blossomDeck.js'

// X runs along each classroom row. Floors are 4 m apart. Two rows belong
// to each building, with galleries around the open courtyard between them.
export const bars=[475,521,581,622]
// All four teaching buildings share one roof datum.
export const valleyFloors=4
export const valleyRoofHeight=valleyFloors*4
export const wings=[[1025,1112],[1142,1231]]
export const lanes=[1027.5,1109.5,1144.5,1186,1228.5]
// Physical levels are shared across the valley. 教三 counts the plaza as B1.
export const floorName=(id,level)=>id===3?(level===0?'负一':String(level)):String(level+1)
export const schoolName=id=>'教'+'零一二三四五六'[id]
export const rows=bars.flatMap((z,i)=>wings.map(([a,b],j)=>{
  const id=(i<2?6:5)-2*j
  return {z,n:valleyFloors,a,b,id,second:i%2,width:(b-a-4)/5}
}))

// On the avenue the two short returns end flush with the building fronts.
// Their guarded ends leave the garden entrance open at every level.
export const westGap=[539,563]
export const galleries=bars.slice(1).flatMap((z,i)=>lanes.flatMap(x=>{
  const link={x,lo:bars[i]+8,hi:z-8,n:valleyFloors}
  if(z!==581)return [link]
  // All four central crossings carry two elevated decks under a flat roof.
  if(x!==lanes[0])return [{...link,n:3}]
  const [left,right]=westGap
  return [{...link,hi:left,stop:left},{...link,lo:right,stop:right}]
}))
export const valleyBlocks=rows.map(({z,a,b})=>[(a+b)/2,z,b-a-4,11,'valley','工大创谷'])

// The public study and smart classroom lists establish a subset of numbers.
// Other bays are schematic. Skip known staff lounges when numbering them.
const selfStudy=new Set(['3-111','4-308','4-311','5-101','4-101','4-102','4-103','4-104','4-105','4-106'])
const smart=new Set([201,202,203,205,207,209,211])
const lounges=new Set(['3-211','3-311','4-208','4-211','5-201'])
export const rooms=[]
for(const row of rows){
  const {id,a,z,n,second,width}=row
  for(let level=0;level<n;level++)for(let i=0;i<5;i++){
    const floor=id===3?level:level+1,index=second*5+i
    let number=floor*100+[1,2,3,4,5,6,7,8,9,11][index]
    if(lounges.has(id+'-'+number))number=floor*100+(index===9?12:10)
    if(!floor)number='B'+String(number).padStart(2,'0')
    const code=id+'-'+number
    const kind=!floor?'创客空间':selfStudy.has(code)?'公共自习室':id===6&&smart.has(number)?'智慧教室':''
    const flat=kind==='公共自习室'?id!==4:(index+level+id)%3===0
    const variant=kind==='智慧教室'?2:flat?1:0
    const x=a+2+width*(i+.5)
    rooms.push({id,code,number,label:schoolName(id)+' '+number,kind:kind||(variant?'普通教室':'阶梯教室'),
      x,z,y:4*level,level,width,variant,last:i===4,doors:[x-width/2+1.65,x+width/2-1.65]})
  }
}
export function schoolZone(x,z){
  return x>=1023&&x<=1233&&z>=462&&z<=635||nearCrossingBridge(x,z,1)||nearValleyBridge(x,z,1)||nearBlossomDeck(x,z,1)||!!twinAt(x,z)
}
export function rowAt(x,z,r=0){
  return rows.find(b=>x>=b.a-r&&x<=b.b+r&&Math.abs(z-b.z)<=8+r)
}
export function roomAt(x,z,y){
  if(x>=twinWest)return twinRoomAt(x,z,y)
  if(!schoolZone(x,z))return
  const level=Math.round(y/4)
  return rooms.find(o=>level===o.level&&Math.abs(z-o.z)<5.5&&Math.abs(x-o.x)<o.width/2)
}
export function linkDepth(z,level){
  if(level<2||level>=valleyFloors)return 0
  if(z===475)return 5.5
  if(z===521)return level===2?5.5:2.8
  return 0
}
export function classStart(code){
  const room=rooms.find(o=>o.code===code)??twinRooms.find(o=>o.code===code)
  if(!room)return
  return {area:'campus',label:room.label,x:room.x+room.width/2-1.65,z:room.z,
    ground:room.y,yaw:Math.PI/2,pitch:-.08}
}
