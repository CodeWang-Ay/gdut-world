import * as T from 'three'
import {liftShell} from './administrationLift.js'
import {computerFloors as floors,computerAxis,coreFront,computerRoof,liftCentre,shaftHalf} from './computerPlan.js'
import {paint,randomSource} from './materials.js'

// West-facing lift on the right of the entrance, above the open arcade.
const directory={
  name:'工一 · 计算机学院',firstFloor:2,
  titles:floors.map((_,i)=>i===0?'计算机学院门厅':i===1?'三楼西厅':'二三四五六七八'[i]+'楼回廊'),
  notes:floors.map((_,i)=>i===0?'西门 · 中庭':i===1?'西侧连廊':'天井北廊与南廊')
}
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const mix=(a,b,t)=>a+(b-a)*t

// The foyer is shaded. Bake the reflected window and the fine horizontal
// grain of brushed stainless steel into one swatch shared by all doors.
function stainless(){
  if(typeof document==='undefined')return
  const map=paint(128,256,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    for(const [t,col] of [[0,'#888b8b'],[.09,'#dedfd5'],[.25,'#fffef2'],[.49,'#babdbd'],
      [.55,'#848786'],[.61,'#a9adac'],[.82,'#dcddd6'],[1,'#868787']])g.addColorStop(t,col)
    c.fillStyle=g;c.fillRect(0,0,w,h)
    const rnd=randomSource(241)
    for(let i=0;i<h;i++){
      c.fillStyle=rnd()>.5?'#ffffff11':'#0000000b'
      c.fillRect(0,i,w,1)
    }
    c.fillStyle='#464b52';c.fillRect(0,0,1,h);c.fillRect(w-1,0,1,h)
  })
  return new T.MeshBasicMaterial({map})
}

// Local +X faces the lobby. Rotating the shell makes -Z the call-button side.
function finishLanding({box,sign,line,cyl},y,h,number){
  const blue=0x243d52,silver=0xd6d7d3,yaw=Math.PI/2
  box(blue,16.16,y+(h+2.43)/2,0,.06,h-2.43,4.3)
  for(const s of [-1,1]){
    box(blue,16.16,y+1.215,s*1.54,.06,2.43,1.22)
    box(0x787f81,16.2,y+.071,s*1.575,.028,.142,1.15)
    box(0x657076,16.15,y+1.23,s*.958,.18,2.46,.068)
    box(silver,16.24,y+1.22,s*.983,.018,2.44,.02)
  }
  box(0x646b70,16.16,y+2.437,0,.18,.068,1.984)
  box(0xbab9b3,16.1,y+.01,0,.31,.02,1.91)
  line(0xf8f2df,[16.19,y+2.7,0],[16.216,y+2.7,0],.142)
  sign(16.22,y+2.7,0,.174,.18,yaw,String(number),'','#f8f2df','#253a46',.2)
  if(number===directory.firstFloor){
    sign(16.195,y+3.4,0,3.13,.46,yaw,'计算机学院欢迎您！','','#22394b','#f3c870')
    // The extinguisher is tucked around the jamb, off the main passage.
    box(0x354b5c,15.62,y+1.88,2.16,1.03,3.76,.035)
    cyl(0xb33632,15.66,y+.92,2.26,.182,.52,.182)
    cyl(0xb0a29a,15.66,y+1.19,2.26,.086,.074,.086)
    box(0x282425,15.65,y+1.25,2.26,.22,.052,.073)
    box(0xf6e5be,15.66,y+.98,2.356,.104,.13,.012)
    line(0x2e2827,[15.56,y+1.23,2.28],[15.48,y+.83,2.28],.017)
  }
  // Metal call plate, pinboard and the printed notice to the left.
  box(silver,16.212,y+1.28,-1.167,.058,.58,.188)
  box(0x172332,16.248,y+1.35,-1.167,.019,.34,.147)
  for(const dy of [-.073,.073])box(0xffcc72,16.264,y+1.35+dy,-1.167,.019,.044,.052)
  box(0x919ba1,16.218,y+1.86,-1.742,.06,1.4,.758)
  box(0xf1eee2,16.253,y+1.86,-1.742,.02,1.33,.69)
  sign(16.268,y+2.39,-1.742,.595,.103,yaw,'通知公告','','#285069','#faf3d2')
  for(let j=0;j<8;j++)box(0xabb1b2,16.266,y+2.22-j*.109,-1.742,.01,.016,j%3===1?.37:.56)
  box(0xd5dbe4,16.2,y+1.9,1.58,.014,.42,.68)
  for(let j=0;j<4;j++)box(0x858fa1,16.21,y+2.03-j*.076,1.58,.009,.012,.55)
}

export function buildComputerLift(parent){
  return buildHallLift(parent,{name:'工一',location:'西厅',coreFront,axis:computerAxis,
    floors,roof:computerRoof,directory,finishLanding})
}

// The different academic buildings share a west-facing shaft. Keep
// the cabin position, opening and floor prompts local to this lift.
export function buildHallLift(parent,{name,location,coreFront,axis,floors,roof,directory,finishLanding}){
  const centre=axis+liftCentre
  const floorAt=p=>floors.findIndex(y=>Math.abs(p?.ground-y)<.02)
  const shaft=new T.Group()
  shaft.name=name+' · '+location+'电梯'
  shaft.position.set(coreFront,0,centre)
  shaft.rotation.y=Math.PI
  parent.add(shaft)
  const setCabin=liftShell(shaft,floors,name,-16.05,0,roof,{
    firstFloor:directory.firstFloor,finishLanding,doorMaterial:stainless()
  })
  let trip,level,open
  const inside=p=>p.x>coreFront+.65&&p.x<coreFront+3.8&&Math.abs(p.z-centre)<1.9
  const atDoor=p=>p.x>=coreFront-2.45&&p.x<=coreFront+.65&&Math.abs(p.z-centre)<1.65
  function reset(p){
    trip=null
    level=Math.max(0,floorAt(p))
    open=p&&floorAt(p)>=0&&(inside(p)||atDoor(p)&&p.x>coreFront-.44)?1:0
    setCabin(floors[level],level,open)
  }
  reset()
  function blocked(x,z,r,i){
    const u=x-coreFront,v=Math.abs(z-centre)
    if(u<-.22-r||u>4+r||v>shaftHalf+r)return false
    if(i!==level||u>3.66-r||v>1.76-r)return true
    return u<.33+r&&v+r>=.91*open
  }
  function action(p,show,choose){
    if(trip)return true
    const from=floorAt(p)
    if(from<0)return false
    if(inside(p)&&from===level){
      show('电梯内 · 选择楼层',()=>choose(from,to=>{
        if(trip||!inside(p)||from!==level||to===from||floors[to]===undefined)return false
        trip={from,to,time:0,travel:1.1+.38*Math.abs(to-from),start:{...p}}
        return true
      },directory))
      return true
    }
    if(!atDoor(p))return false
    show('进入电梯',()=>{
      if(trip||!atDoor(p))return
      if(level!==from)open=0
      level=from
      trip={from,time:0,start:{...p},opening:open}
    })
    return true
  }
  function update(p,dt,message){
    if(!trip){
      // Leave both pairs of doors open until the passenger is clear.
      if(open&&(floorAt(p)!==level||p.x<coreFront-.95||p.x>coreFront+4||Math.abs(p.z-centre)>shaftHalf)){
        open=Math.max(0,open-dt*1.8)
        setCabin(floors[level],level,open)
      }
      return
    }
    trip.time+=dt
    const {from,to,time:t,start,travel}=trip
    const entering=to===undefined
    const move=ease(entering?(t-.44)/.89:t/.54)
    p.x=mix(start.x,coreFront+2.24,move)
    p.z=mix(start.z,centre,entering?ease(t/.43):move)
    const yaw=start.yaw??0,turn=Math.PI/2-yaw
    p.yaw=yaw+Math.atan2(Math.sin(turn),Math.cos(turn))*ease(entering?(t-.85)/.68:t/.6)
    p.pitch=mix(start.pitch??0,0,move)
    if(entering){
      open=mix(trip.opening,1,ease(t/.45))
      setCabin(floors[level],level,open)
      if(t>=1.53){trip=null;message('按 E 打开选层面板')}
      return
    }
    const elapsed=t-.65,arrival=elapsed-travel
    open=1-ease(t/.56)+ease(arrival/.56)
    p.ground=arrival>=0?floors[to]:mix(floors[from],floors[to],ease(elapsed/travel))
    level=arrival>=0?to:from
    setCabin(p.ground,level,open)
    if(arrival>=.58){
      trip=null
      message((to+directory.firstFloor)+' 楼到了　·　直走出梯')
    }
  }
  return {reset,blocked,inside,action,update,get moving(){return !!trip},get level(){return level}}
}
