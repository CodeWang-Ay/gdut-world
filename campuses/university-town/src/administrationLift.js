import * as T from 'three'
import {hallKit} from './campusHallKit.js'
import {officeTitles} from './administrationOffices.js'
import {paint} from './materials.js'

const trim=0xe6c180,ink=0x18363c,oak=0x956747,bronze=0x98754c
const east=Math.PI/2
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const mix=(a,b,t)=>a+(b-a)*t

// The landings share one travelling cabin and a common door animation.
// Buildings may choose their own lobby finish and lowest floor number.
export function liftShell(parent,heights,name,x,z,top,{firstFloor=1,finishLanding,doorMaterial}={}){
  const landing=hallKit(parent,name+' · 客梯',x,z)
  const {box,sign,group}=landing
  const doors=[],slab=new T.BoxGeometry(.086,1,.94)
  const steel=doorMaterial??new T.MeshStandardMaterial({color:0xc3c7bd,metalness:.18,roughness:.43})
  for(const [i,y] of heights.entries()){
    const h=(heights[i+1]??top)-y
    box(ink,12.14,y+h/2,0,.13,h,4.3)
    for(const s of [-1,1]){
      box(0x466261,14.1,y+h/2,s*2.085,4,h,.13)
      box(ink,16.05,y+h/2,s*1.53,.16,h,1.22)
      if(!finishLanding){
        for(let j=0;j<10;j++)box(j%2?oak:0xad7e55,16.15,y+(h-.69)/2,s*(1.07+.11*j),.084,h-.69,.087)
        box(trim,16.2,y+1.21,s*.975,.103,2.42,.062)
        box(0xfff1ba,16.257,y+1.21,s*1.023,.023,2.42,.03)
      }
      const door=new T.Mesh(slab,steel)
      door.position.set(16.03,y+1.207,s*.472)
      door.scale.y=2.414
      door.name=name+' · '+(i+firstFloor)+'F 客梯门'
      doors.push({door,i,s})
      group.add(door)
    }
    box(ink,16.03,y+2.42+(h-2.42)/2,0,.2,h-2.42,2)
    if(finishLanding){
      finishLanding(landing,y,h,i+firstFloor)
      continue
    }
    box(trim,16.2,y+2.435,0,.116,.053,2.08)
    sign(16.181,y+2.66,0,1.86,.361,east,'▲　'+(i+firstFloor)+' F　▼','','#142e34','#ffdc90')
    sign(16.235,y+1.81,1.6,.89,.62,east,'客梯','LIFT','#184749')
    sign(16.24,y+1.52,-1.58,.99,.8,east,(i+firstFloor)+'F','','#74472f','#fff3d4')
    box(0x27373d,16.23,y+1.19,1.58,.077,.46,.226)
    for(const s of [-1,1])box(0xffca68,16.279,y+1.19+s*.099,1.58,.027,.065,.091)
    box(bronze,16.17,y+.009,0,.34,.018,2.07)
  }
  landing.finish()
  const cab=hallKit(parent,name+' · 轿厢',x,z)
  const b=cab.box
  const inner=[]
  b(0xc1b09a,14.08,-.076,0,3.74,.172,4.02)
  b(0xffedc3,14.09,2.61,0,3.64,.11,3.92)
  b(0x886145,12.29,1.31,0,.12,2.66,3.96)
  for(const s of [-1,1]){
    const door=new T.Mesh(slab,steel)
    door.name=name+' · 轿厢内门'
    door.position.set(15.89,1.2,s*.472)
    door.scale.y=2.42
    cab.group.add(door)
    inner.push({s,door})
    b(0xb99c79,14.09,1.31,s*1.947,3.69,2.65,.12)
    b(ink,15.78,1.29,s*1.433,.09,2.57,1.009)
    for(let j=0;j<6;j++)b(oak,12.53+j*.61,1.29,s*1.872,.019,2.55,.027)
    b(trim,14.01,.95,s*1.807,3.32,.048,.087)
    b(0xfff3bb,15.724,1.25,s*.985,.023,2.5,.03)
    b(trim,15.72,1.25,s*1.81,.036,2.5,.024)
  }
  b(ink,15.87,2.492,0,.15,.15,2)
  cab.sign(15.715,1.7,-1.38,.69,.16,-east,name,'', '#16383c','#ffe3aa')
  for(let i=0;i<8;i++){
    const floor=7-(i>>1)*2+i%2
    if(floor<firstFloor||floor>=firstFloor+heights.length)continue
    const h=1.47-.157*(i>>1),z=1.3+i%2*.155
    b(trim,15.715,h,z,.029,.121,.121)
    cab.sign(15.696,h,z,.099,.098,-east,String(floor),'','#18363c','#ffe8b5',.2)
  }
  // One texture strip for all the numerals, with no per-frame uploads.
  const indicator=typeof document==='undefined'?null:paint(512,128*heights.length,c=>{
    c.fillStyle='#102b30'
    c.fillRect(0,0,512,128*heights.length)
    c.fillStyle='#ffdb88'
    c.font='bold 93px Arial'
    c.textAlign='center'
    heights.forEach((_,i)=>c.fillText((i+firstFloor)+' F',256,i*128+96))
  })
  if(indicator){
    indicator.repeat.set(1,1/heights.length)
    const screen=new T.Mesh(new T.PlaneGeometry(.67,.195),new T.MeshBasicMaterial({map:indicator}))
    screen.position.set(15.713,1.728,1.38)
    screen.rotation.y=-east
    cab.group.add(screen)
  }
  cab.finish()
  cab.group.userData.skipFlightCollision=true
  function setCabin(y,openAt=-1,amount=0){
    cab.group.position.y=y
    for(const {door,i,s} of doors)door.position.z=s*(.472+(i===openAt ? .951*amount : 0))
    for(const {door,s} of inner)door.position.z=s*(.472+.951*amount)
    if(indicator){
      const i=heights.reduce((best,v,j)=>Math.abs(v-y)<Math.abs(heights[best]-y)?j:best,0)
      indicator.offset.y=1-(i+1)/heights.length
    }
  }
  return setCabin
}

export function buildAdministrationLift(parent,heights){
  const setCabin=liftShell(parent,heights,'行政楼',1207,1070,34.44)
  let trip=null
  function reset(){
    trip=null
    setCabin(heights[1])
  }
  function ride(p,from,to){
    if(trip||to===from||heights[to]===undefined||Math.abs(heights[from]-p.ground)>.015)return false
    trip={from,to,x:p.x,z:p.z,yaw:p.yaw,pitch:p.pitch,t:0,travel:1.15+Math.abs(to-from)*.35}
    setCabin(heights[from])
    return true
  }
  function update(p,dt,message){
    if(!trip)return
    trip.t+=dt
    const {from,to,x,z,yaw,pitch,t,travel}=trip
    const leave=t-1.93-travel
    const enter=ease((t-.33)/.94),exit=ease((leave-.47)/.92)
    const dx=1207+13.76
    p.x=mix(mix(x,dx,enter),1207+19.35,exit)
    p.z=mix(z,1070,ease(t/.42))
    p.ground=leave>=0?heights[to]:mix(heights[from],heights[to],ease((t-1.93)/travel))
    const turn=ease((t-1.17)/.64)
    const approach=yaw+Math.atan2(Math.sin(east-yaw),Math.cos(east-yaw))*ease(t/.38)
    p.yaw=mix(approach,-east,turn)+.31*exit
    p.pitch=mix(pitch,-.025,enter)
    const open=ease(t/.48)-ease((t-1.36)/.48)+ease(leave/.48)-ease((leave-1.45)/.48)
    setCabin(p.ground,leave<0?from:to,open)
    if(leave>=1.94){
      trip=null
      message((to+1)+' 楼到了　'+officeTitles[to]+'在前方左侧')
    }
  }
  reset()
  return {ride,update,reset,get moving(){return !!trip},get target(){return trip?.to}}
}
