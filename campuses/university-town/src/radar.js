import {upperPlan,flight,rise,stairWidth,stairEnd,levels} from './libraryLevels.js'
import {drawEast} from "./eastRadar.js"
// Schematic plan in the same local metre coordinates as the walkable scene.
export function createRadar(canvas) {
  const rooms=new Map()
  const c=canvas.getContext('2d')
  const rect=(x,z,w,h,col)=>{c.fillStyle=col;c.fillRect(x-w/2,z-h/2,w,h)}
  const disc=(x,z,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,z,r,0,Math.PI*2);c.fill()}
  function stairs(i,s,up){
    const {z,dir}=flight(i,s)
    rect(0,z,2*stairEnd,stairWidth,up?'#fbbe64':'#b2c3c4')
    const dx=up?dir:-dir
    c.beginPath()
    c.moveTo(-dx*2.5,z);c.lineTo(dx*2.5,z)
    c.moveTo(dx*1.4,z-.8);c.lineTo(dx*2.5,z);c.lineTo(dx*1.4,z+.8)
    c.lineWidth=.38;c.strokeStyle='#344e58';c.stroke()
  }
  // Floor plans use the model's own metre grid. Draw the same guidance as
  // outside, stopping at the first landing on a different storey.
  function line(p,scale,points){
    if(!points.length)return
    c.beginPath()
    c.moveTo(p.x,p.z)
    for(const q of points){
      c.lineTo(q.x,q.z)
      if(Math.abs(q.ground-p.ground)>1.4||Math.hypot(q.x-p.x,q.z-p.z)*scale>400)break
    }
    c.lineJoin=c.lineCap='round'
    for(const [color,w] of [['#fff9df',11],['#de7137',5.8]]){
      c.lineWidth=w/scale;c.strokeStyle=color;c.stroke()
    }
  }
  return (p,points=[])=>{
    const indoor=p.z<=0,scale=indoor?3.65:1.8
    c.resetTransform()
    rect(160,160,320,320,'#acd2af')
    if(p.area==="east") drawEast(c,p,points.length,scale=>line(p,scale,points))
    else {
    const ax=p.x,az=indoor?-30:Math.max(p.z-34,8)
    c.translate(160,160);c.scale(scale,scale);c.translate(-ax,-az)
    const pavement='#eeeee4'
    rect(0,12,104,206,pavement)
    rect(0,129,200,20,'#fffefa')
    rect(0,130,200,11,pavement)
    for(const s of [-1,1]){
      rect(s*77,0,10,330,'#fffefa')
      for(let i=0;i<20;i++){
        disc(s*(57+Math.sin(i)*3),-55+i*9,5,'#83b695')
        disc(s*(64+Math.cos(i*3)*2),-52+i*9,5,'#90c19e')
      }
      for(let i=0;i<=6;i++) rect(s*(i*7.8),61,.65,106,'#fff')
      for(const [x,z] of [[26,52],[12,70]]){
        rect(x*s,z,8,9,'#fff');disc(x*s,z,4,'#79b187')
      }
    }
    for(let i=0;i<6;i++) rect(0,25+i*14,104,.9,'#fff')
    for(const x of [-24,0,24]){
      rect(x,17,12,14,'#becac5')
      for(let i=0;i<7;i++)rect(x,11+i*2,12,.6,'#fefcf4')
    }
    rect(0,-28,90,72,'#8fa7a8')
    rect(0,-27,85,66,'#afc1bf')
    rect(0,-28,41,42,'#c6d4d0')
    rect(0,-28,23,30,'#eeeee4')
    const floor=Math.round((p.ground-6)/rise)
    if(indoor&&floor>0&&floor<levels.length){
      rect(0,-32,75,64,pavement)
      rect(0,-29,22,30,'#76929a')
      if(!rooms.has(floor))rooms.set(floor,upperPlan(floor,[]))
      const {landings,items}=rooms.get(floor)
      for(const {x,z,w,d} of landings)rect(x,z,w,d,pavement)
      for(const {x,z,w,d,type} of items)rect(x,z,w,d,
        type==='stack'||type==='screen'?'#748584':'#c79a63')
      for(const s of [-1,1]){
        // Only the first arrival is offset from the flight above it.
        if(floor===1||floor===levels.length-1)stairs(floor-1,s,false)
        if(floor<levels.length-1)stairs(floor,s,true)
      }
    }else if(indoor) {
      rect(0,-32,75,64,pavement)
      for(const s of [-1,1]) {
        for (let i=0;i<4;i++){
          rect(5.6*s,-22.5-4.25*i,4.6,2.6,'#c79a63')
          rect(17*s,-22.5-4.25*i,9,2.6,'#c79a63')
          rect((25.5+i*2.86)*s,-32,1.5,26,'#7a8d8f')
        }
        rect(s*14,-10,9,2,'#ad916e')
      }
      for(const s of [-1,1])stairs(0,s,true)
      rect(0,-55,32,8,'#c9caba');rect(0,4,8,8,pavement)
    } else {
      c.fillStyle='#344e58';c.font='bold 21px "PingFang SC",sans-serif'
      c.textAlign='center'
      c.save();c.translate(0,-19);c.scale(.69,.69);c.fillText('图书馆',0,2);c.restore()
    }
    line(p,scale,points)
    c.translate(p.x,p.z);c.rotate(-p.yaw);c.scale(1/scale,1/scale)
    }
    const g=c.createRadialGradient(0,0,0,0,0,85)
    g.addColorStop(0,'#138ca5c9');g.addColorStop(1,'#138ca500')
    c.beginPath();c.moveTo(0,0);c.arc(0,0,85,-2.27,-.87);c.closePath();c.fillStyle=g;c.fill()
    c.beginPath();c.moveTo(0,-20);c.lineTo(-14,13);c.lineTo(0,8);c.lineTo(14,13);c.closePath()
    c.lineJoin='round';c.strokeStyle='white';c.lineWidth=6;c.shadowColor='#1b535d99';c.shadowBlur=8;c.stroke();c.shadowBlur=0
    c.fillStyle='#097f9d';c.fill()
  }
}
