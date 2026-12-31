import {annexWest,flowerRoom,frontRooms,lakeAxis,lakeEndWall,lakeTerrace,northHall,plazaWing,rearBay,upperLoggia,westStair,westExit} from './administrationPlan.js'
import {bayDetails} from './administrationDirectory.js'

// The eighth-floor annex and its outer guard stop at the same rear reveal.
export const annexEnd=plazaWing.rearWall-.11

// All distances are in the administration wing's local coordinates.
// The door is the origin of the room. Positive local depth points inside.
// Names come from the directory. Positions are inferred from the elevations.
function plan(level){
  const rooms=[]
  function add(wing,a,b,door,end,bay){
    const side=wing==='east'||wing==='west'
    const width=b-a,depth=Math.abs(end-door),dir=Math.sign(end-door)
    const x=side?door:(a+b)/2,z=side?(a+b)/2:door
    const x1=side?Math.min(door,end):a,x2=side?Math.max(door,end):b
    const z1=side?a:Math.min(door,end),z2=side?b:Math.max(door,end)
    const yaw=side?dir*Math.PI/2:dir>0?0:Math.PI
    const details=bayDetails(level,rooms.length)
    // 702's conference table fills the centre. Meet at the near edge.
    const stop=details.code==='702'?1.04:depth*.48
    rooms.push({level,wing,bay,x,z,x1,x2,z1,z2,dir,width,depth,side,yaw,stop,...details})
  }
  // 图 04. Only glazed bays get rooms. Keep the fifth ground-floor
  // passage, street entrance, through-road and double-height loggias open.
  const door=[11.53,9.94,9.94,lakeEndWall.north,lakeTerrace.back,2.9,2.9][level-1]
  const window=[15.9,16.86,17.39,lakeEndWall.south,lakeEndWall.south,6.99,6.99][level-1]
  for(const [first,last] of frontRooms[level-1]){
    for(let bay=first;bay<=last;bay++){
      const a=level>=6&&bay===7?18.55:lakeAxis(level,bay-1)
      const b=bay===10?plazaWing.wall:lakeAxis(level,bay)
      add('lake',a,b,door,window,bay)
    }
  }
  if(level===8){
    add('monitor',18.55,25.5,2.9,6.95)
    add('monitor',25.5,32.5,2.9,6.95)
  }
  // All upper floors share the full end bay. The ground-floor lounge faces west.
  const frontZ=level===1?-9.94:northHall.north
  const rearZ=level===1?-13.88:flowerRoom.back+.4
  if(level===1)add('west',-5.31,-1.11,-23.45,-28.45)
  for(const number of [10,9,8,5]){
    if(number===10&&level===1)continue
    if(number===8&&(level===2||level===3))continue
    if((number===9||number===8)&&upperLoggia(level))continue
    const {left,right}=rearBay(number)
    add('north',left,right,frontZ,level===1&&number===5?-14.43:rearZ,number)
  }
  // Reuse the vacated lower stair bay for the two west-facing office suites.
  if(level===3||level===4)add('west',-3.1,1.1,-23.45,-28.45)
  if(level===3||level===4)add('westEnd',level===3?-33.08:-34.86,-28.52,6.91,-3.39)
  // Lower suites face the sheltered gallery. The middle bay stays open
  // for the east entrance and the third-floor bridge. Upstairs the doors
  // stay on the inner corridor, with the rooms extending out to the glass.
  const {wall,rearWall,back,front,lowerFront,portal:[north,south]}=plazaWing
  if(level===2||level===3){
    add('east',back,north,plazaWing.door,wall-.03)
    add('east',south,lowerFront,plazaWing.door,wall-.03)
  }
  if(level>=4&&level<=7){
    add('east',level<=5?-14.76:-14.75,back,36.16,rearWall-.03)
    add('east',back,north,36.16,wall-.03)
    add('east',north,level<=5?south:.42,36.16,wall-.03)
    if(level<=5)add('east',south,front,36.16,wall-.03)
  }
  if(level===8)add('northEnd',annexWest,annexEnd,-10.49,-14.72)
  return rooms
}

const byLevel=frontRooms.map((_,i)=>plan(i+1))
export const floorBays=level=>byLevel[level-1]??[]
// World-to-local subtraction loses a few ulps on shared thresholds.
const eps=1e-6
export const roomAt=(level,x,z)=>floorBays(level).find(b=>
  x>=b.x1-eps&&x<=b.x2+eps&&z>=b.z1-eps&&z<=b.z2+eps)

// Extensions of the core corridors. These surfaces have the same level
// as the lift lobby. Outer guards, furniture and jambs are checked separately.
export function bayPassage(level,x,z,r=0){
  if(level>1){
    // Reach the flower gallery along the hall, behind the end room.
    const start=level<=4?flowerRoom.west+r:westStair.east
    if(x>=start&&x<=(level<=3?32.52-r:level===8?annexWest:36.16)&&
      z>=northHall.north&&z<=northHall.south)return true
    if(level===3&&x>=westExit.left+r&&x<=westExit.right-r&&z>=northHall.south&&z<=westExit.front+r)return true
    if(x>=westStair.east&&x< -20.95&&z>=northHall.south&&z<=westStair.south)return true
    if(level<=4&&x>westExit.left+r&&x<westStair.east&&z>=westExit.front&&z<=westStair.north)return true
  }else{
    if(z>=-9.96&&z<=-9.35&&(x>=rearBay(9).left&&x<=rearBay(8).right||x>=rearBay(5).left&&x<=rearBay(5).right))return true
    if(x>=westStair.east&&x< -20.95&&z>=-9.65&&z<=westStair.south)return true
    if(x< -20.95&&x>rearBay(9).left&&z>=-9.96&&z<=westStair.north)return true
  }
  if((level===3||level===4)&&x>=-23.45&&x< -20.95&&z>=-3.1&&z<=1.1)return true
  if((level===3||level===4)&&x>=-34.87&&x<=-28.5&&z>=6.88&&z<=7.55)return true
  // The old shaft is paved up to the garden. Allow passage south of
  // the relocated 3F/4F rooms and across the open 5F terrace.
  if(level<=5){
    const start=level===3||level===4?1.3:westStair.south+.22
    const westEdge=level===5?-34.5:-28.25
    if(x>=westEdge+r&&x<=-22&&z>=start+r&&z<=(level===5?9.1:5.7)-r)return true
  }
  if(level===1)return z>=9&&z<=11.54&&x>=-17.44&&x<=26.16
  if(level<=3){
    // The shared 2F/3F slab is built by southCourt. Leave collision on the
    // outer deck to the plaza and hand off at the east lobby threshold.
    if(x>=34.4&&x<=plazaWing.door&&Math.abs(z)<1.35)return true
    if(x>=38.2&&x<=plazaWing.door&&z>=plazaWing.back&&z<plazaWing.lowerFront)return true
  }
  if(level<=4&&x>=-34.89&&x<=(level===4?lakeEndWall.x:26.16)&&z>=7.54&&z<=9.95)return true
  if(level>=4&&x>=32.2&&x<=36.17&&z>=(level===8&&x>=annexWest?-10.49:-14.73)&&z<=(level<=5?9.8:.42))return true
  if(level>=6&&x>=18.45&&x<=(level===8?32.5:plazaWing.wall)&&z>=.42&&z<=2.91)return true
  // The top floor turns towards the rear control annex, behind the stair pier.
  return level===8&&x>=34&&x<=annexEnd&&z>=-10.51&&z<=-8.3
}
