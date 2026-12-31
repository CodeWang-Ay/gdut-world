import {parkCar} from './parkedCars.js'
import {buildNorthDorms} from './northDorms.js'
import {dormExterior} from './dormLighting.js'
import {paint,surfaces} from './materials.js'
import {facultyHomes,facultyStep,clinic,clinicWings,clinicCars,clinicApron} from './eastDirectory.js'

const white=0xf4f4ec,ivory=0xf2efd9,rail=0xb0bec0,glass=0x405662,roof=0xd4cdbc
const sides=[-1,1]

// Four repeating room bays, with recessed sashes, transoms and condenser grilles.
function roomWindows(c){
  c.fillStyle='#fafaf7';c.fillRect(0,0,1024,192)
  for(let i=0;i<4;i++){
    const x=256*i
    c.fillStyle='#475660';c.fillRect(x+23,27,159,118)
    for(let j=0;j<3;j++){
      const u=x+27+j*51
      const tint=c.createLinearGradient(0,30,0,144)
      tint.addColorStop(0,'#283842')
      tint.addColorStop(.38,['#6b8390','#57727b','#52626c','#83979d'][i])
      tint.addColorStop(1,'#2d3f47')
      c.fillStyle=tint;c.fillRect(u,31,48,26);c.fillRect(u,60,48,81)
      if(i===2||i===0&&j===2){
        c.fillStyle=i===2?'#c0b596':'#a8b7bd';c.fillRect(u,60,48,i===2?45:81)
      }
    }
    c.fillStyle='#a7a499';c.fillRect(x+19,145,167,5)
    if(i!==2){
      c.fillStyle='#838985';c.fillRect(x+194,93,55,41)
      c.fillStyle='#e4e6dd';c.fillRect(x+191,89,53,38)
      c.fillStyle='#66747a';c.beginPath();c.arc(x+210,108,15,0,Math.PI*2);c.fill()
      c.fillStyle='#bac3c1'
      for(let k=0;k<8;k++)c.fillRect(x+195,94+4*k,42,1.5)
    }
  }
  const shade=c.createLinearGradient(0,0,0,192)
  shade.addColorStop(0,'#1b263782');shade.addColorStop(.56,'#27344200');shade.addColorStop(1,'#564f3d22')
  c.fillStyle=shade;c.fillRect(0,0,1024,192)
}

export function buildEastNorth(scene,rooms){
  const {group,out,box,column,ell,shadow,sign,finish}=dormExterior(scene,'东区北部 · 教师公寓与校医院',0,0)
  const windows=surfaces(group,'东区北部 · 窗墙',typeof document==='undefined'?null:paint(1024,192,roomWindows))
  function wing(x,z,w,d,h,floors,tint){
    out(tint,x,h/2,z,w-.08,h,d-.08)
    for(const s of sides){
      windows.face(tint,x-s*w/2,0,z+s*d/2,Math.round(w/3.7)/4,floors,s*w,0,0,0,h,0)
      windows.face(tint,x+s*w/2,0,z+s*d/2,Math.round(d/3.7)/4,floors,0,0,-s*d,0,h,0)
    }
  }
  function cap(x,z,w,d,y,color=roof){
    out(white,x,y,z,w+.18,.29,d+.18)
    box(color,x,y+.16,z,w-.26,.08,d-.26)
    for(const s of sides){
      out(white,x,y+.29,z+s*(d/2-.05),w,.34,.17)
      out(white,x+s*(w/2-.05),y+.29,z,.17,.34,d-.12)
    }
  }
  function entry([x,z,,d,,name],hospital=false){
    const front=z+d/2,color=hospital?0x286d76:0x31545b
    out(white,x,1.53,front-1.45,6.1,3.06,3.05)
    out(0x425760,x,1.5,front,4.9,3,.32)
    for(const dx of [-1.8,-.6,.6,1.8]){
      box(0x708d93,x+dx,1.53,front+.18,1.13,2.75,.07)
      box(rail,x+dx,1.1,front+.23,1.15,.08,.06)
    }
    out(white,x,3.13,front+.52,7.2,.27,1.92)
    out(color,x,3.55,front+1.4,6.9,.98,.2)
    sign(x,3.55,front+1.51,6.8,.95,0,name,'',hospital?'#286d76':'#31545b','#fffef8')
    for(const s of sides){
      out(0xd3d4ce,x+s*2.72,1.52,front,.42,3.04,.56)
      box(white,x+s*2.72,2.13,front+.31,.18,.58,.08)
      box(rail,x+s*.13,1.39,front+.32,.055,.62,.06)
    }
    shadow(x,.032,front+1.1,9,4)
  }

  // Repeated residential units have projecting balconies and taller white
  // stair towers. The eastern house has two broader units, with a recessed bay.
  for(const {site,units,floors} of facultyHomes){
    const [x,z,w,d]=site,step=facultyStep,h=floors*step,bay=w/units
    wing(x,z,w-.4,d-5.6,h,floors,0xf5f6f5)
    cap(x,z,w,d-5.2,h,0xbcb9ac)
    for(let j=0;j<units;j++){
      const u=x+(j+.5-units/2)*bay
      const towerZ=z-d/2+3.26
      out(white,u,(h+3.45)/2,towerZ,4.4,h+3.45,6.36)
      cap(u,towerZ,4.7,6.54,h+3.46,0x7c8183)
      out(white,u,h+.47,z+2.2,3.9,.66,5.1)
      box(0x9ca39e,u,h+.84,z+2.2,3.48,.14,4.66)
      for(const dx of [-1.04,1.04]){
        box(0x67747a,u+dx,h+1.06,z+3.36,.87,.62,.83)
        box(0xd3d7d4,u+dx,h+1.39,z+3.36,1.03,.09,1.03)
      }
      for(let i=0;i<floors;i++){
        const y=i*step
        box(glass,u,y+1.64,z-d/2,1.86,1.31,.15)
        box(white,u,y+1.64,z-d/2-.08,.081,1.34,.09)
      }
      // Split the north balconies on either side of the stair tower.
      const span=(bay-6.8)/2,north=z-d/2+1
      for(const t of sides){
        const v=u+t*(span/2+2.2)
        for(let i=1;i<=floors;i++){
          const y=i*step
          out(white,v,y,north+.92,span,.29,1.94)
          box(rail,v,y+.91,north,span,.1,.09)
          box(white,v,y+.41,north,span,.53,.12)
          box(white,v+t*(span/2-.085),y+.46,north+.9,.17,.8,1.86)
        }
      }
      const width=bay*(units===2?.69:.81),front=z+d/2-.36
      for(let i=1;i<=floors;i++){
        const y=i*step
        out(white,u,y,front-1.18,width,.25,2.58)
        box(i===floors?roof:0xc3c4bc,u,y+.14,front-1.08,width-.25,.07,2.15)
        box(0xe7e8e2,u,y+.39,front,width,.58,.18)
        for(const dy of [.82,1.03])box(rail,u,y+dy,front,width,.065,.08)
        for(const end of sides)box(white,u+end*(width/2-.1),y+.53,front-1.08,.18,.94,2.22)
      }
      for(const t of [-.25,0,.25])box(rail,u+t*width,(h+step+1)/2,front,.065,h-step+1,.085)
      for(const t of sides)out(white,u+t*(width/2-.13),h/2,front-1.09,.28,h,2.24)
    }
    entry(site)
  }

  // The clinic wraps a small planted courtyard. Its north wing reaches
  // farther west, with the parking entrance on the opposite side.
  const [cx,cz]=clinic
  for(const [x,z,w,d,floors] of clinicWings){
    const h=3.8*floors
    wing(x,z,w,d,h,floors,0xfff4d8)
    for(let i=1;i<floors;i++)out(white,x,i*3.8,z,w+.36,.33,d+.36)
    cap(x,z,w+.36,d+.36,h,0xd5c8aa)
  }
  out(0xe7dabb,cx+9,12.55,cz-3,7.2,2.3,5.1)
  cap(cx+9,cz-3,7.5,5.4,13.7,0x737579)
  for(let i=0;i<10;i++)out(ivory,cx+19,9,cz-9+i*1.36,4.35,.21,.35)
  for(const s of sides)column(ivory,cx+21,4.48,cz-2.88+s*6,.38,8.96,.38)
  for(const [dx,dz] of [[-4,0],[.3,4],[-3,5]]){
    column(0x69533d,cx+dx,2.9,cz+dz,.27,5.8,.27)
    ell(0x557b40,cx+dx,6,cz+dz,5,6,5.2)
    ell(0x74984b,cx+dx+.6,7.32,cz+dz,4.36,4.9,4.4)
  }
  entry(clinic,true)
  for(const [w,h] of [[2.3,.68],[.68,2.3]])box(0xcd4439,cx,9.3,cz+15.32,w,h,.21)
  out(white,cx,9.3,cz+15.13,3.12,2.92,.18)
  const [px,pz]=clinicApron
  for(const side of sides){
    for(let i=-3.5;i<=3.5;i++)box(white,px+i*2.9,.028,pz+side*7.8,.105,.045,5.3)
    box(white,px,.028,pz+side*10.45,20.4,.045,.105)
  }
  for(const [x,z,,,color] of clinicCars)
    parkCar(group,{x,y:.025,z,yaw:z<pz?Math.PI:0,color})
  windows.finish().material.userData.campusWindows='faculty'
  finish()
  return buildNorthDorms(scene,rooms)
}
