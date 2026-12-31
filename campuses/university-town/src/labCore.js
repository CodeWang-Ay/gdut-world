import {hallKit} from './campusHallKit.js'
import {buildHallLift} from './computerLift.js'
import {hallStairs} from './computerStairs.js'

// The lift shell is modelled facing its local +X direction. The floor
// number, reveal and call panel are all outside the sliding door pockets.
function labLanding(accent,{box,sign},y,h,number){
  const steel=0xb2b9b8,stone=0xd6d2c8
  for(const side of [-1,1]){
    const v=side*1.54
    box(stone,16.155,y+h/2,v,.05,h,1.22)
    box(steel,16.14,y+1.233,side*.98,.22,2.466,.09)
    box(0x616c70,16.19,y+.075,v,.03,.15,1.21)
    for(let i=0;i<4;i++)box(0x889696,16.19,y+h/2,side*(1.88+i*.08),.023,h,.027)
  }
  box(stone,16.155,y+(h+2.44)/2,0,.05,h-2.44,1.9)
  box(steel,16.14,y+2.435,0,.22,.075,2.04)
  box(steel,16.115,y+.008,0,.3,.016,1.9)
  box(accent,16.2,y+2.89,0,.06,.53,2.08)
  box(0xffeac5,16.23,y+2.58,0,.04,.035,1.85)
  sign(16.24,y+2.89,0,1.96,.49,Math.PI/2,number+'F　客梯','',accent,'#fff3cc')
  box(steel,16.215,y+1.29,-1.3,.055,.65,.233)
  box(0x23363d,16.254,y+1.29,-1.3,.027,.54,.176)
  for(const dy of [-.095,.095])box(0xffdc94,16.28,y+1.29+dy,-1.3,.028,.063,.078)
}

// The shared lobby and floor cutouts belong to the building. Keep only
// the two shafts in this group so they can load with the nearest building.
export function buildLabCore(parent,{key,x,z,core=x,floors,roof,levels,accent='#204853'}){
  const coreFront=core-4
  const k=hallKit(parent,key+' · 中厅楼梯',0,0)
  const {build,stairHeight,descend}=hallStairs(coreFront,z,floors)
  build(k)
  k.finish()
  const directory={
    name:key,firstFloor:2,
    titles:floors.map((_,i)=>i?'实验室回廊':'中厅与天桥'),
    notes:floors.map((_,i)=>{
      const rooms=levels?.[i].rooms
      return rooms?.length?rooms[0].code+'–'+rooms.at(-1).code:'南北两翼'
    })
  }
  const lift=buildHallLift(parent,{name:key,location:'中厅',coreFront,axis:z,
    floors,roof,directory,finishLanding:labLanding.bind(null,accent)})
  return {lift,stairHeight,descend}
}
