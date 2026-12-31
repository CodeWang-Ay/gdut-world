import {grain,randomSource,sharedPaint,surfaces} from './materials.js'

// North is -Z. Set the hall on the north-south footpath between the two
// galleries. The south stair towers project beyond the recessed doors.
export const lectureHall={x:1292,north:550,south:596,half:14,towerWidth:5.6,towerDepth:9.6,recess:3}
const {x:cx,north,south,half,towerWidth,towerDepth,recess}=lectureHall
const inner=half-towerWidth,door=south-recess,back=south-towerDepth
const sides=[-1,1]
const wings=[[north,565],[571,door]]
// Leave room behind the player for the 2.05 m follow camera at the rail.
export const lectureDoor={area:'campus',x:cx,z:south+9.4,ground:8,yaw:0,pitch:.085,
  firstPerson:true,label:'1号大教室 · 南门'}

// Trace the two short returns at the sides and the deep central porch.
// The same outline cuts the slab, the walking surface and the radar.
export const lectureFront=[
  [cx-half-4,south],[cx-half-4,door],[cx-half,door],[cx-half,south],
  [cx-inner,south],[cx-inner,door],[cx+inner,door],[cx+inner,south],
  [cx+half,south],[cx+half,door],[cx+half+4,door],[cx+half+4,south]
]
export function lectureWall(x,z,u,v){
  return Math.max(Math.abs(x-cx),Math.abs(u-cx))<=half&&Math.min(z,v)>=door&&Math.max(z,v)<=south
}

// Show both passages at ground level, the full footprint from the gallery.
export function drawLectureHall(c,scale,ground){
  c.fillStyle='#f1ebd6';c.strokeStyle='#456c6e';c.lineWidth=1.2/scale
  c.beginPath()
  if(ground){
    for(const s of sides)for(const [a,b] of wings)c.rect(cx+s*3,a,s*(half-3),b-a)
  }else c.rect(cx-half,north,half*2,door-north)
  c.fill();c.stroke()
  c.fillStyle='#b9a88d'
  for(const s of sides)c.fillRect(cx+s*inner,back,s*towerWidth,towerDepth)
}

// Broad weathered concrete bays, with a finer grid of panel joints. Darken
// the drainage strips along the parapets without adding geometry per tile.
function roofMap(c,w,h){
  const rnd=randomSource(1203)
  c.fillStyle='#a5a095';c.fillRect(0,0,w,h)
  const a=w/12,b=h/20
  for(let i=0;i<12;i++)for(let j=0;j<20;j++){
    const shade=Math.floor(192+rnd()*9)
    c.fillStyle='rgb('+(shade+5)+','+(shade+3)+','+(shade-6)+')'
    c.fillRect(i*a+.5,j*b+.5,a-.5,b-.5)
  }
  for(let i=0;i<2100;i++){
    c.fillStyle=i%2?'#f8f4e513':'#6156400b'
    c.fillRect(rnd()*w,rnd()*h,1+rnd()*21,2+rnd()*42)
  }
  for(const [count,dx,dy] of [[3,w/3,0],[5,0,h/5]]){
    for(let i=0;i<=count;i++){
      const x=dx*i,y=dy*i
      c.fillStyle='#736d6034';c.fillRect(x-3,y-3,dx?6:w+6,dy?6:h+6)
      c.fillStyle='#88857d';c.fillRect(x-1,y-1,dx?2:w+2,dy?2:h+2)
    }
  }
  for(let i=0;i<32;i++){
    c.strokeStyle='rgba(75,62,48,'+(.048*(1-i/32))+')'
    c.strokeRect(i,i,w-2*i,h-2*i)
  }
  grain(c,w,h,rnd,18)
}

const ivory=0xeee8db,wall=0xd3ccbd,cap=0xf4efe2,stone=0xaba496
const frame=0x36484c,aluminium=0x9faeaa,glass=0x3f5b65
function buildRoof(k,y){
  const {box,out,shadow}=k
  const z=(north+door)/2,d=door-north
  out(wall,cx,y-.17,z,half*2,.34,d)
  const skin=surfaces(k.group,'1号大教室 · 分格平屋面',sharedPaint('lecture-roof',576,960,roofMap))
  skin.face(0xffffff,cx-half,y+.018,door,1,1,2*half,0,0,0,0,-d)
  skin.finish()
  for(const s of sides){
    const x=cx+s*(half-.13)
    out(ivory,x,y+.24,z,.26,.54,d)
    out(cap,x,y+.54,z,.37,.095,d+.1)
    out(ivory,cx,y+.24,z+s*(d/2-.13),2*half-.52,.54,.26)
    out(cap,cx,y+.54,z+s*(d/2-.13),2*half-.27,.095,.37)
    // Flashing and scuppers on the courtyard faces.
    box(0x938e81,x-s*.21,y+.04,z,.16,.064,d-.5)
    for(const v of [north+2,north+12,north+24,north+34]){
      box(0x716d63,x-s*.38,y+.055,v,.33,.052,.46)
      shadow(x-s*.4,y+.085,v,1.65,2)
    }
  }
  box(0x8b8379,cx,y+.04,north+.35,2*half-.6,.056,.16)
  shadow(cx,y+.036,door-.4,2*half,3)
}

function stairTower(k,s,y){
  const {out,box,windowBox,solid}=k
  const x=cx+s*(half-towerWidth/2),z=(back+south)/2
  const top=y+6.26
  out(ivory,x,top/2,z,towerWidth,top,towerDepth)
  solid(x,z,towerWidth,towerDepth)
  out(stone,x,.32,z,towerWidth+.08,.64,towerDepth+.08)
  // The high ribbon windows wrap around to the tree-facing side.
  for(const [i,h] of [2.25,6.18,y+1.32,y+4.35].entries()){
    const row=90+i*2+s
    box(frame,x,h,south+.02,4.67,1.65,.085)
    for(let j=0;j<4;j++){
      windowBox(row,j/4,.25,j%3?glass:0x486572,x+(j-1.5)*1.13,h,south+.073,1.064,1.48,.038)
    }
    out(cap,x,h-.88,south+.078,4.91,.13,.36)
    box(aluminium,x,h+.39,south+.1,4.62,.048,.06)
    for(const t of sides){
      const u=x+s*t*(towerWidth/2+.02)
      const depth=t===1?7.6:1.95,v=t===1?z:south-1.53
      box(frame,u,h,v,.1,1.35,depth)
      box(0x455f68,u+s*t*.054,h,v,.055,1.22,depth-.16)
      for(let j=1;j<(t===1?6:2);j++)
        box(aluminium,u+s*t*.095,h,v+depth*(j/(t===1?6:2)-.5),.044,1.26,.052)
      out(cap,u,h-.74,v,.34,.15,depth+.28)
    }
  }
  out(wall,x,top-.19,z,towerWidth+.22,.31,towerDepth+.22)
  out(0x807970,x,top+.02,z,towerWidth-.33,.13,towerDepth-.33)
  for(const t of sides){
    out(cap,x+t*(towerWidth/2-.12),top+.18,z,.27,.4,towerDepth)
    out(cap,x,top+.18,z+t*(towerDepth/2-.12),towerWidth-.51,.4,.27)
  }
  for(let j=-2;j<=2;j++)box(0x605c54,x,top+.096,z+j*1.55,towerWidth-.5,.018,.049)
  box(0x605c54,x,top+.096,z,.05,.018,towerDepth-.5)
}

function entrance(k,y){
  const {box,out,sign,windowBox}=k
  // Recess the bronze-grey entrance screen behind a deep concrete reveal.
  box(frame,cx,y+1.68,door-.12,2*inner,3.36,.24)
  for(let i=0;i<14;i++){
    const x=cx+(i-6.5)*1.16,leaf=i>=4&&i<=9
    windowBox(112,i/7,1/7,leaf?0x2b444b:glass,x,y+1.32,door+.03,1.098,2.51,.07)
    box(0x597077,x,y+2.95,door+.03,1.1,.59,.07)
    box(aluminium,x-.58,y+1.66,door+.077,.045,3.32,.072)
    box(0xb1c1b8,x,y+1.05,door+.07,1.1,.055,.03)
    if(leaf){
      const u=x+(i%2?-.44:.44)
      box(0xd7dbcd,u,y+1.22,door+.178,.046,.84,.048)
      for(const h of [.84,1.6])box(aluminium,u,y+h,door+.12,.052,.045,.12)
    }else box(0x9b998d,x,y+.31,door+.1,1.15,.62,.16)
  }
  for(const s of sides)out(ivory,cx+s*3.63,y+1.7,door+.1,.4,3.4,.4)
  out(ivory,cx,y+3.51,door+1.03,inner*2,.32,2.56)
  box(0x80796a,cx,y+3.38,door+2.32,inner*2,.067,.036)
  for(const dx of [-6,-3,0,3,6])box(0xffedc5,cx+dx,y+3.33,door+1.48,1.34,.059,.18)
  box(0x465958,cx,y+3.54,door+2.352,4.92,.94,.115)
  sign(cx,y+3.54,door+2.414,4.83,.86,0,'1号大教室','','#294745','#fff4d5')
}

// Four solid corners around a six-metre crossing. Carry the paving past
// the side piers and out to the covered walk beneath the transverse deck.
function undercroft(k,clear){
  const {box,out,solid,shadow,sign}=k
  const west=cx-3,east=cx+3
  k.floor([[west,north-1],[east,north-1],[east,565],[cx+half+1,565],
    [cx+half+1,571],[east,571],[east,door],[cx+inner,door],[cx+inner,598],
    [cx-inner,598],[cx-inner,door],[west,door],[west,571],[cx-half-1,571],
    [cx-half-1,565],[west,565]],.036,'#d2ccbc').name='1号大教室 · 架空层铺地'
  for(const s of sides){
    const width=half-3
    for(const [a,b] of wings){
      const x=cx+s*(3+width/2),v=(a+b)/2
      out(wall,x,clear/2,v,width,clear,b-a)
      solid(x,v,width,b-a)
      box(stone,x,.36,v,width+.08,.72,b-a+.11)
      shadow(x,.052,v,15,b-a+5)
      for(let i=0;i<3;i++){
        const u=a+(i+.5)*(b-a)/3
        box(0x988f80,cx+s*2.98,1.96,u,.095,3.9,.28)
        box(0xfff1d3,cx+s*1.55,clear-.032,u,.16,.067,1.8)
      }
    }
    for(const dx of [5.1,11.2])box(0xfff3d5,cx+s*dx,clear-.035,568,1.76,.066,.24)
    for(const v of [north+.5,564.72,571.28,back-.55])
      out(ivory,cx+s*(half-.07),clear/2,v,.45,clear,.52)
    for(const dx of [3.25,8.6,13.55])
      out(ivory,cx+s*dx,clear/2,north+.11,.46,clear,.52)
    // Paired glazed bays flank the passage below the main entrance.
    const x=cx+s*5.7
    box(frame,x,1.99,door+.05,4.08,2.35,.16)
    for(let j=-1;j<=1;j++)box(glass,x+j*1.31,1.99,door+.15,1.24,2.21,.072)
    box(aluminium,x,2.65,door+.2,4.07,.06,.06)
    out(ivory,x,.8,door+.16,4.4,.17,.48)
    shadow(x,.052,door+.1,8,2.6)
    box(stone,cx+s*2.62,.041,(door+north)/2,.18,.009,door-north+2)
  }
  out(ivory,cx,5.68,door-.08,inner*2,3.47,.41)
  sign(cx,4.99,door+.136,4.8,.88,0,'1号大教室','','#294745','#fff4d5')
}

export function buildLectureHall(k,y){
  const {box,out,windowBox}=k
  const z=(north+door)/2,d=door-north,roof=y+4.58,clear=3.92
  undercroft(k,clear)
  out(wall,cx,(clear+roof)/2,z,2*half-.32,roof-clear,d-.58)
  out(ivory,cx,clear+.16,z,half*2,.34,d)
  for(const s of sides){
    // Pale solid rear wall, deeply shaded horizontal side windows.
    const x=cx+s*(half-.12)
    for(let i=0;i<6;i++){
      const v=north+3.3+i*6
      for(const h of [y-1.9,y+2.16]){
        windowBox(123+s+(h>y?4:0),i,1,i%3?glass:0x4b6268,x,h,v,.16,1.85,5.04)
        for(let j=-2;j<=2;j++)box(frame,x+s*.095,h,v+1.24*j,.081,1.89,.064)
        box(aluminium,x+s*.104,h+.39,v,.072,.057,5)
        out(ivory,x+s*.11,h-.99,v,.52,.14,5.36)
        out(ivory,x+s*.21,h+1.05,v,.79,.22,5.5)
      }
    }
    for(const dx of [4.6,9.2])box(0xaca69c,cx+s*dx,8.1,north+.276,.056,8.3,.067)
    stairTower(k,s,y)
  }
  entrance(k,y)
  buildRoof(k,roof)
}
