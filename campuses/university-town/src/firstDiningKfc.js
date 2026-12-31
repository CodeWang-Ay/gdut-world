import {first,kfcSteps} from './canteenPlan.js'
import {randomSource} from './materials.js'

// The restaurant shares the first-floor slab and table footprints with the hall.
// The last bays open onto the side landing.
export function firstDiningKfc({box,tube,card,ink,text,seats,contact,people}){
  const crimson=0xbc2621,white=0xfffaf1,black=0x28272a,metal=0x928b83
  const blind=ink('肯德基 · 卷帘',128,256,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,0)
    g.addColorStop(0,'#434854');g.addColorStop(.74,'#6f7582');g.addColorStop(1,'#454652')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    c.fillStyle='#1e283740'
    for(let i=0;i<h;i+=3)c.fillRect(0,i,w,1)
  },{transparent:true,opacity:.76,depthWrite:false})
  for(let i=0;i<kfcSteps.bays;i++){
    const a=(i+.5)*Math.PI/32,s=Math.sin(a),c=Math.cos(a)
    const x=15+11.89*s,z=-12+11.89*c
    const bottom=[3.64,3.56,3.62,3.55,3.68,3.6,4.12][i%7]
    box(black,x,5.48,z,1.16,.091,.071,a)
    card(blind,x,(bottom+5.46)/2,z,1.134,5.46-bottom,a+Math.PI)
    box(0x46464b,x,bottom,z,1.14,.036,.028,a)
    for(const side of [.526,.545])tube(metal,x+side*c, bottom-.32,z-side*s,.007,.64,.007)
    box(0x766961,x,1.4,z,1.17,.4,.078,a)
    for(let j=-2;j<=2;j++)for(const y of [1.301,1.5]){
      box(0xe0c8ac,x+j*.232*c-.039*s,y,z-j*.232*s-.039*c,.225,.192,.022,a)
    }
    box(black,x,1.61,z,1.17,.045,.145,a)
  }

  for(const [x,z,size] of [[16,-7.32,.8],[19,-1.55,.88]]){
    tube(crimson,x,3.43,z,size,4.46,size)
    tube(0x572e2a,x,1.25,z,size+.02,.1,size+.02)
    contact(x,z,1.15,1.15)
  }

  // A timber soffit follows the arc. The cassette is recessed into its slats.
  for(let i=0;i<60;i++){
    const x=16.07+i*.18
    const d=Math.sqrt(11.82**2-(x-14.94)**2)-.3
    box(0x51443c,x,4.92,-11.7+d/2,.18,.085,d)
    box(i%3===0?0xc38a54:0xd4a572,x,4.805,-11.7+d/2,.096,.15,d)
  }
  const vent=ink('肯德基 · 空调格栅',256,256,(c,w,h)=>{
    c.fillStyle='#8d827c';c.fillRect(0,0,w,h)
    c.fillStyle='#463f3c'
    for(let u=1;u<w;u+=6)for(let v=1;v<h;v+=6)c.fillRect(u,v,4,4)
  })
  for(const [x,z] of [[20,-5.1],[23.4,-9.1]]){
    box(white,x,4.63,z,1.26,.24,1.26)
    box(black,x,4.51,z,1.16,.027,1.16)
    box(white,x,4.49,z,1.07,.045,1.07)
    card(vent,x,4.466,z,.79,.79,0,Math.PI/2)
    for(const s of [-1,1]){
      box(white,x+s*.53,4.468,z,.037,.067,.88,0,0,-s*.41)
      box(white,x,4.468,z+s*.53,.88,.067,.037,0,s*.41)
    }
  }
  for(const x of [16.98,18.78,21.3,24.9]){
    const length=x>24?4.58:x>21?8.36:10.06
    box(0xfff6d7,x,4.735,-11.43+length/2,.079,.061,length)
  }

  const sign=ink('肯德基 · 入口灯箱',768,160,(c,w,h)=>{
    c.fillStyle='#bf1324';c.fillRect(0,0,w,h)
    c.fillStyle='#fffcf3';c.fillRect(24,0,30,h);c.fillRect(w-54,0,30,h)
    c.font='italic 900 112px Georgia,serif'
    c.fillText('KFC',76,121)
    text(c,'肯德基',526,84,104,'white',900)
  })
  box(0x563930,16.15,4.37,-4.56,.21,.73,3.42)
  for(const s of [-1,1])card(sign,16.15+s*.107,4.37,-4.56,3.34,.695,s*Math.PI/2)

  const oak=ink('肯德基 · 白橡木桌面',256,256,(c,w,h)=>{
    const rand=randomSource(219)
    c.fillStyle='#e9d5b8';c.fillRect(0,0,w,h)
    for(let i=0;i<250;i++){
      const y=rand()*h
      c.strokeStyle=i%2?'#88624425':'#fffcec70'
      c.beginPath();c.moveTo(0,y);c.bezierCurveTo(74,y+rand()*7,224,y-6,w,y);c.stroke()
    }
  })
  const bag=ink('肯德基 · 外带纸袋',160,224,(c,w,h)=>{
    c.fillStyle='#fff8e7';c.fillRect(0,0,w,h)
    c.fillStyle='#c71222';c.fillRect(0,0,19,h);c.fillRect(w-19,0,19,h)
    c.fillStyle='#241b1c';c.font='italic 900 48px Georgia,serif';c.fillText('KFC',26,129)
  })
  function takeout(x,z,upright){
    // Leave room for either diner's tray on the two centre lines.
    const edge=z+(z< -7?.292:-.292)
    if(upright){
      box(0xd4202b,x,2.108,edge,.202,.29,.116)
      box(0xe44842,x,2.267,edge,.196,.031,.083)
      for(const s of [-1,1])card(bag,x,2.108,edge+s*.06,.2,.29,s>0?0:Math.PI)
    }else{
      box(0xce1f2c,x,2.011,z,.296,.096,.19)
      card(bag,x,2.061,z,.19,.296,Math.PI/2,-Math.PI/2)
    }
    tube(white,x+.24,2.033,edge,.093,.14,.093)
    tube(crimson,x+.24,2.065,edge,.095,.038,.095)
    tube(white,x+.24,2.11,edge,.107,.015,.107)
    tube(crimson,x+.24,2.165,edge,.008,.106,.008)
  }

  function chair(x,z,side,color){
    const stool=color===black
    if(stool){
      tube(0x9c7044,x,1.609,z,.422,.035,.422)
      tube(black,x,1.663,z,.42,.082,.42)
    }else{
      box(0xb1aba4,x,1.645,z,.44,.072,.402)
      box(color,x,1.91,z+side*.22,.431,.302,.061,0,.11*side)
      for(const dx of [-.213,.213])tube(color,x+dx,1.91,z+side*.22,.059,.297,.059,0,.11*side)
      tube(metal,x,1.952,z+side*.253,.021,.35,.021,0,0,Math.PI/2)
    }
    for(const dx of [-.173,.173])for(const s of [-1,1]){
      const back=!stool&&s===side
      const height=back?.75:.434
      tube(stool?black:metal,x+dx,first+height/2,z+(back?.199:.178)*s,.022,height+.005,.022,0,s*(back?.127:-.146))
    }
    contact(x,z,.54,.48)
  }

  // Pairs of small square tables, with a separate pedestal and two seats each.
  return (x,z)=>{
    if(x<=16||z<=-12)return false
    contact(x,z,1.69,1.24)
    for(const side of [-1,1]){
      const u=x+side*.412
      tube(black,u,1.217,z,.576,.033,.576)
      tube(black,u,1.578,z,.078,.7,.078)
      box(0x654c3a,u,1.94,z,.806,.044,.793)
      card(oak,u,1.963,z,.803,.79,0,-Math.PI/2)
      for(const t of [-1,1]){
        const v=z+t*.669
        const color=t===side?(x===21?crimson:0xa6a29f):t>0?0xd12e20:black
        chair(u,v,t,color)
        if(x===18&&z> -7&&t===1&&side===-1)people.person(u,first,v,Math.PI,white,'',true)
        else seats.push({x:u,z:v,ground:first,y:first+1.208,yaw:t>0?0:Math.PI,pitch:-.42})
      }
    }
    if(x!==24)takeout(x+(z< -7?.03:-.03),z,x===18)
    return true
  }
}
