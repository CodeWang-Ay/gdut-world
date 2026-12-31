import {liftShell} from './administrationLift.js'
import {storey,terraceLevel} from './complexSixth.js'
import {liftFace} from './sixthRooms.js'

export const heights=Array.from({length:terraceLevel},(_,i)=>Number((i*storey).toFixed(2)))
export const floorIndex=y=>heights.findIndex(h=>Math.abs(y-h)<.02)
const directory={
  name:'综合楼',
  titles:['架空大厅','学生工作办公室','教学与研讨','乒乓球休息区','实验与办公','自动化学院','自习与交流'],
  notes:['东门出口','214 · 跨湖天桥','东廊天桥 · 跨湖天桥','跨湖天桥','临湖实验室','620 · 大教室','临湖阅览区']
}
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const mix=(a,b,t)=>a+(b-a)*t


export function complexLift(parent,X,Z){
  const face=X+liftFace
  const setCabin=liftShell(parent,heights,directory.name,face-16.05,Z,storey*terraceLevel-.41)
  let trip,level,open
  function reset(p){
    trip=null
    level=Math.max(0,floorIndex(p?.ground))
    open=1
    setCabin(heights[level],level,open)
  }
  reset()
  const inside=p=>p.x<face-.65&&p.x>face-3.8&&Math.abs(p.z-Z)<1.9
  function blocked(x,z,r,i){
    const u=x-face,v=Math.abs(z-Z)
    if(u>r+.22||u< -4-r||v>2.16+r)return false
    if(u< -3.66+r||v>1.76-r)return true
    return u>-.33-r&&(i!==level||v+r>=.91*open)
  }
  function action(p,show,choose){
    if(trip)return true
    const from=floorIndex(p.ground??0)
    if(from<0||from!==level)return false
    if(inside(p)){
      show('电梯内 · 选择楼层',()=>choose(from,to=>{
        if(trip||!inside(p)||to===from||heights[to]===undefined||level!==from)return false
        trip={from,to,time:0,travel:1.1+.38*Math.abs(to-from),start:{...p}}
        return true
      },directory))
      return true
    }
    if(p.x>=face-.65&&p.x<face+(from===5?2.35:2.42)&&Math.abs(p.z-Z)<1.55&&
      (from!==5||Math.sin(p.yaw??0)>-.65)){
      show('进入电梯',()=>{trip={from,time:0,start:{...p}}})
      return true
    }
    return false
  }
  function update(p,dt,message){
    if(!trip){
      const i=floorIndex(p.ground??0)
      if(i<0||i===level)return
      level=i
      setCabin(heights[level],level,1)
      return
    }
    trip.time+=dt
    const {from,to,time:t,start,travel}=trip
    const entering=to===undefined
    const move=ease(entering?(t-.22)/.78:t/.55)
    p.x=mix(start.x,face-2.24,move)
    p.z=mix(start.z,Z,entering?ease(t/.22):move)
    const yaw=start.yaw??0,angle=-Math.PI/2-yaw
    p.yaw=yaw+Math.atan2(Math.sin(angle),Math.cos(angle))*ease(entering?(t-.5)/.66:t/.65)
    p.pitch=mix(start.pitch??0,0,move)
    if(entering){
      if(t>=1.16){trip=null;message('按 E 打开选层面板')}
      return
    }
    const elapsed=t-.65,arrival=elapsed-travel
    open=1-ease(t/.56)+ease(arrival/.56)
    p.ground=arrival>=0?heights[to]:mix(heights[from],heights[to],ease(elapsed/travel))
    level=arrival>=0?to:from
    setCabin(p.ground,level,open)
    if(arrival>=.58){
      trip=null
      message((to+1)+' 楼到了　·　'+directory.notes[to]+'，直走出梯')
    }
  }
  return {reset,blocked,action,inside,update,get moving(){return !!trip},get level(){return level}}
}
