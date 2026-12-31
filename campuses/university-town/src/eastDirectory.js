import {DEPTH} from './galleries.js'

// Keep the East 8 entrance at 207 and the south facade off the road to
// the underpass. Each courtyard is as deep as the adjoining double row.
export const eastRowDepth=17.75
export const eastRowZ=[-1,1,3,5,7].map(i=>207+i*eastRowDepth)
export const eastCourts=eastRowZ.slice(1).map(z=>z-eastRowDepth)
const [eight,seven,six,five,four]=eastRowZ
export const eastEightSite=[1105,eight,82,eastRowDepth,'东八']
export const eastEightNorth=eight-eastRowDepth/2
export const eastRowScale=eastRowDepth/DEPTH
export const isBrickDorm=name=>/^东[一二三]$/.test(name)
export const isCourtyardDorm=name=>/^东[一二三四五六七]$/.test(name)
// Distance from the stair centre to each jamb in the unscaled dorm plan.
export const eastStairHalf=2.71
export const hasEastGrille=isCourtyardDorm
// Centre the west stair walls on one line. The diagonal street clips the
// north-east corner of East 3 and the loop narrows the plot of East 1.
const westFace=1167
const brickSite=(name,z,width=82)=>[westFace+width/2,z,width,eastRowDepth,'dorm',name]
export const stairViewX=(name,edge)=>edge+(isCourtyardDorm(name)?3.5:2)
export const courtyardGardenZ=eastCourts[1]

// Looking south in the rear aerial, building 3 is on the left (east).
// The two short houses are across 东苑四横路 from the long southern house.
export const facultyHomes=[
  {site:[858,96,86,20,'office','教师公寓1栋'],units:6,floors:7},
  {site:[856,45,62,20,'office','教师公寓2栋'],units:4,floors:9},
  {site:[917,45,44,20,'office','教师公寓3栋'],units:2,floors:9}
]
export const facultyStep=3.07
export const northDorms=[
  [853,145,96,18,'dorm','东十四'],[851,184,100,18,'dorm','东十三'],[851,218,100,18,'dorm','东十二']
]
// One address per row, two physical footprints. The aerial proportions
// are 15 : 3 : 6, with half a bay of open gallery at each end of a wing.
export const splitSites=[
  [980,six,96,eastRowDepth,'dorm','东十一'],[980,five,96,eastRowDepth,'dorm','东十'],[980,four,96,eastRowDepth,'dorm','东九']
]
export const isSplitDorm=name=>splitSites.some(site=>site[5]===name)
export const splitWings=[[-12,3,'西翼'],[6,12,'东翼']].map(([a,b,name])=>({
  name,left:a*4.7,right:b*4.7,first:a+1,last:b-1
}))
export const splitBays=splitWings.flatMap(({first,last})=>Array.from({length:last-first+1},(_,i)=>first+i))
export const splitNumber=(floor,bay,back)=>floor*100+2*(1+splitBays.indexOf(bay))-Number(back)
const [west,east]=splitWings
export const splitScale=splitSites[0][2]/(east.right-west.left)
export const splitAxis=splitSites[0][0]+(west.right+east.left)*splitScale/2
export function eastFootprints(block){
  if(!splitSites.includes(block))return [block]
  const [x,z,,d,kind,name]=block
  return splitWings.map(({left,right})=>[x+(left+right)*splitScale/2,z,(right-left)*splitScale,d,kind,name])
}
// Offset of the last room centre, in bays. An even row straddles the centreline.
const roomsPerSide=new Map([['东十二',18],['东十三',18],['东十四',17]])
export const northBayLimit=name=>roomsPerSide.has(name)?(roomsPerSide.get(name)-1)/2:undefined
export const isNorthDorm=name=>roomsPerSide.has(name)
export const clinic=[997,72,50,30,'office','校医院']
export const clinicApron=[clinic[0]+35,clinic[1],24,24]
// Offset wings leave a planted light well and a setback on the west.
export const clinicWings=[
  [-4,-10.5,42,9,3],[-10,1,6,14,2],[10,1,14,14,3],[5.5,11.5,39,7,3]
].map(([u,v,w,d,floors])=>[clinic[0]+u,clinic[1]+v,w,d,floors])
export const clinicCars=[[-2,-1,0xeaecea],[0,-1,0x3e505c],[1,-1,0xeee8dd],[-1,1,0x6f828e],[2,1,0xf6f6ea]]
  .map(([bay,side,color])=>[clinicApron[0]+bay*2.9,clinicApron[1]+side*7.8,1.85,4.5,color])
export const northSites=[...facultyHomes.map(h=>h.site),...northDorms,clinic]
export const eastBuildings=[
  ...northSites,
  ...splitSites,
  [1103,seven,87,eastRowDepth,'dorm','东七'],[1103,six,87,eastRowDepth,'dorm','东六'],
  [1103,five,87,eastRowDepth,'dorm','东五'],[1103,four,87,eastRowDepth,'dorm','东四'],
  brickSite('东三',seven,64),brickSite('东二',six),brickSite('东一',five)
]
export const marketSite=[1025,132,32,28,'shop','东区商业中心']
// Leave space to see the canopy, keeping clear of the carriageway on
// the narrower pavements at house 2 and between East 12 and 13.
function setback(block){
  if(block===facultyHomes[1].site||block===northDorms[1]||block===northDorms[2])return 4.1
  return northSites.includes(block)?5.45:3.65
}
export function eastName(x,z){
  if(x<797||x>1268||z>350)return
  return eastBuildings.find(block=>{
    const [u,v,w,d]=block
    return Math.abs(x-u)<w/2+4&&Math.abs(z-v)<d/2+setback(block)+.35
  })?.[5]
}

// The labels point at roofs, the player arrives on an open pavement. Check
// the same trees, props and bollards that are used by the walking controller.
const sharedGates=new Map([
  ['东一',[eastCourts[2],'东二',stairViewX('东一',westFace+82)]],
  ['东二',[eastCourts[2],'东一',stairViewX('东二',westFace+82)]],
  ['东四',[eastCourts[3],'东五']],
  ['东五',[eastCourts[3],'东四']],
  ['东六',[courtyardGardenZ,'东七']],
  ['东七',[eastCourts[0],'东八']]
])
export function sharedEastStop(name){
  const gate=sharedGates.get(name)
  if(!gate)return
  const [z,neighbor,x=1149]=gate
  const label=name+' · 与'+neighbor+'共用东门'
  return {area:'campus',x,z,ground:0,yaw:Math.PI/2,pitch:.025,label}
}
export function eastStop(block,walk){
  const shared=sharedEastStop(block[5])
  if(shared)return shared
  const [x,z,w,d,,label]=block,offset=d/2+setback(block)
  if(block===northDorms[2])return {area:'campus',x,z:z-d/2-.75,ground:0,yaw:Math.PI,pitch:.15,label}
  if(block===splitSites[2])return {area:'campus',x:splitAxis,z:z-d/2-3,ground:0,yaw:Math.PI,pitch:.19,label:label+' · 内院'}
  if(isSplitDorm(label)&&walk(splitAxis,z+offset,.45))
    return {x:splitAxis,z:z+offset,ground:0,yaw:0,pitch:.19,area:'campus',label:label+' · 天桥南侧'}
  const entry=stairViewX(label,x+w/2)
  if(isCourtyardDorm(label)&&walk(entry,z,.45))
    return {x:entry,z,ground:0,yaw:Math.PI/2,pitch:.025,area:'campus',label:label+' · 东楼梯'}
  for(const k of [0,.16,-.16,.3,-.3,.41,-.41]){
    for(const side of [1,-1]){
      const u=x+w*k,v=z+side*offset
      if(walk(u,v,.45))return {x:u,z:v,ground:0,yaw:side>0?0:Math.PI,pitch:northSites.includes(block)?.36:.26,area:'campus',label}
    }
  }
}
