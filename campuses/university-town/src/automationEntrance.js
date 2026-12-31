import * as T from 'three'
import {buildCollegeDoors,buildPortalGlazing,portalFinishes} from './computerEntrance.js'
import {hallKit} from './campusHallKit.js'
import {automationDoor,eastGlassOffset,wallDepth} from './complexPlan.js'
import {paint,randomSource} from './materials.js'
import {onEmblemLoad} from './gdutEmblem.js'

const ink=0x192022,wall=0xe6e7dc
const name='自动化学院 · 东门'
const sans='"PingFang SC","Microsoft YaHei",sans-serif'

function fill(c,x,y,w,h,color){
  c.fillStyle=color;c.fillRect(x,y,w,h)
}
function gradient(c,y,h,...colors){
  const g=c.createLinearGradient(0,y,0,y+h)
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
  return g
}
function lettering(c,str,font,x,y,w,color){
  c.save();c.font=font;c.textBaseline='middle';c.fillStyle=color
  c.translate(x,y);c.scale(w/c.measureText(str).width,1)
  c.fillText(str,0,0);c.restore()
}

// Vary the size and density of the square perforations at the foot of
// each folded aluminium panel. The pale lower edge is the thickness of the sheet.
function perforations(c,w,h){
  const rnd=randomSource(w*11+h)
  fill(c,0,0,w,h,gradient(c,0,h*.06,'#919792','#c6c9c0','#e0e1d9'))
  fill(c,0,h*.06,w,h*.94,gradient(c,h*.06,h*.94,'#e0e1d9','#dadbd2','#c5cac3'))
  const panels=Math.max(1,Math.round(w/340))
  for(let i=1;i<panels;i++){
    const x=i*w/panels
    fill(c,x,0,1.5,h,'#55594e46');fill(c,x+1.5,0,1.5,h,'#ffffff69')
  }
  if(w>500){
    for(const x of [120,295]){
      const g=c.createLinearGradient(x,0,x+43,0)
      g.addColorStop(0,'#43413351');g.addColorStop(1,'#43413300')
      fill(c,x,0,43,h,g)
    }
  }
  for(let x=12;x<w-5;x+=14){
    for(let y=h-16;y>h*.585;y-=14){
      const t=(h-y)/h
      if(rnd()>.27-.44*t+.085*Math.cos(x*.054+y*.023))continue
      const s=Math.round((6+rnd()*3)*(1-.78*t))
      fill(c,x,y,s+1,s+1,'#f8f9e592')
      fill(c,x,y,s,s,'#454b47')
      fill(c,x+1.6,y+1.6,s-1.6,s-1.6,rnd()<.45?'#656f6c':'#9fa49f')
    }
  }
}

// Use the university's existing seal for both its emblem and brush-script
// signature. Keep a drawn fallback until the inline asset has decoded.
function insignia(c,w,h,logo){
  c.clearRect(0,0,w,h)
  const red=gradient(c,303,185,'#871a1c','#a75446','#6f1a16','#a93327','#611311')
  if(logo){
    c.drawImage(logo,0,0,1080,1080,534,5,292,292)
    c.drawImage(logo,229,806,634,149,10,338,625,158)
    const data=c.getImageData(0,0,w,500)
    for(let i=0;i<data.data.length;i+=4)data.data[i+3]*=1-data.data[i+1]/255
    c.putImageData(data,0,0)
    c.globalCompositeOperation='source-in'
    fill(c,0,0,w,h,red)
    c.globalCompositeOperation='source-over'
  }else{
    lettering(c,'广东工业大学','bold 136px "Kaiti SC",serif',10,419,625,red)
  }
  lettering(c,'自动化学院','500 150px '+sans,650,416,697,red)
  lettering(c,'SCHOOL OF AUTOMATION  GUANGDONG UNIVERSITY OF TECHNOLOGY','bold 34px Arial,sans-serif',12,545,1336,'#761917')
}

// Reflected balcony bands appear in the black display glass as well as
// the fixed panes. Both are off to the sides of the open central door.
function reflection(c,w,h,door,display=false){
  const rnd=randomSource(door?720:16)
  fill(c,0,0,w,h,gradient(c,0,h,'#171a1b','#484943','#1c2c2b','#3d4746','#151918'))
  for(let i=0;i<4;i++){
    c.save();c.translate(0,56+i*69);c.transform(1,(i-2)*.07,0,1,0,0)
    fill(c,0,0,w,14,'#0c0f1193');fill(c,0,14,w,4,'#dddcd526');c.restore()
  }
  if(door){
    for(let i=0;i<440;i++){
      const x=rnd()*w,y=300+rnd()*300
      c.fillStyle=['#586646','#536445','#374f3d','#9cad69','#87965b'][i%5]
      c.beginPath();c.ellipse(x,y,16,6,rnd()*3,0,Math.PI*2);c.fill()
    }
    fill(c,157,96,76,850,gradient(c,120,796,'#242623','#767560','#202524'))
    fill(c,0,0,w,h,'#07272866')
  }
  for(const y of (door?[440,645]:[290,620,991])){
    c.save();c.translate(0,y);c.transform(1,(y-600)/4900,0,1,0,0)
    c.globalAlpha=door?.49:.85
    fill(c,0,0,w,54,gradient(c,0,54,'#eeebdb','#c6c1ae','#888781'))
    for(let i=0;i<4;i++)fill(c,0,-13-13*i,w,6,'#f5fbff')
    for(let i=0;i<3;i++)fill(c,37+i*172,-57,7,57,'#f9ffff')
    fill(c,188,54,26,231,'#908f81')
    c.restore()
  }
  if(door){
    if(display)for(const [j,str] of ['化','动','自','I','♥'].entries()){
      const x=15+j%3*160,y=842-Math.floor(j/3)*160
      fill(c,x,y,159,159,str==='♥'?'#d5ddd5':'#8b251f')
      fill(c,x,y,8,159,'#0f111557')
      if(str==='I'){
        fill(c,x+65,y+18,28,123,'#e5efe9')
        for(const t of [18,122])fill(c,x+40,y+t,78,19,'#e5efe9')
      }else lettering(c,str,'bold 132px '+sans,x+20,y+88,119,str==='♥'?'#7b0a06':'#e5efe9')
    }
    fill(c,0,0,w,h,'#0d202645')
  }
  const light=c.createLinearGradient(0,0,w,h*.17)
  light.addColorStop(0,'#080e10a1');light.addColorStop(.42,'#ffffff1f')
  light.addColorStop(.45,'#ffffff04');light.addColorStop(1,'#0a0a0a44')
  fill(c,0,0,w,h,light)
}

export function buildAutomationEntrance(hall,level){
  const {x:entryX,half:door,north,south}=automationDoor
  const pier=.61,jamb=door+.39
  hall.solid(entryX,(north-door)/2,.28,-door-north,1)
  hall.solid(entryX,(door+south)/2,.28,south-door,1)
  hall.solid(entryX+.25,south-pier/2,.57,pier,1)
  for(const s of [-1,1])hall.solid(entryX-door/2,s*door,door,.26,1)
  // Local +X is north, +Z faces the forecourt.
  const k=hallKit(hall.group,name,entryX,0)
  const {group,box}=k
  group.position.y=level;group.rotation.y=Math.PI/2
  const surface=(label,x,y,z,w,h,map,cutout=false)=>{
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,alphaTest:cutout?.26:0,alphaToCoverage:cutout}))
    mesh.name=label;mesh.position.set(x,y,z);group.add(mesh)
    return mesh
  }
  // The new glass runs from the door to the far end of the office.
  // Carry the frame and safety stripe through the office partition.
  const left=-south,inner=left+pier,glassEnd=jamb+1.45
  const face=(inner-glassEnd)/2,panelWidth=-glassEnd-inner
  const screen=-glassEnd-.69,sealWidth=Math.min(5.35,panelWidth-2.3)
  const top=3.76,folds=[inner+.19,inner+.75]
  box(wall,face,top/2,-.037,panelWidth,top,.166)
  box(ink,face,.04,.017,panelWidth,.06,.09)
  for(const x of folds)box(wall,x,top/2,.119,.397,top,.156)
  box(ink,left+pier/2,top/2,.13,pier,top,.24)
  for(let i=0;i<8;i++)box(0xabb5b4,left+(i+.5)*pier/8,top/2,.29,.038,top,.13)

  // +X points indoors in the shared portal kit. Local +Z faces north.
  const doors=hallKit(group,'自动化学院 · 双开门',0,0)
  doors.group.rotation.y=Math.PI/2
  const hallInfo={short:'自动化学院',side:'东厅',title:'自动化学院',glassStart:left,south:wallDepth,west:-6,
    english:['School of Automation','Guangdong University of Technology']}
  const portal={x:0,z:0,half:door,north:left,hall:hallInfo}
  portalFinishes(doors,portal,hallInfo,.035,top,left+1.6)
  box(0xb9bcb8,(left+wallDepth)/2,top-.077,-hallInfo.west,wallDepth-left,.154,.05)
  const edge=wallDepth-.24
  buildPortalGlazing(doors,{...portal,x:-eastGlassOffset},0,top,[
    [-glassEnd,-jamb,0,1],[jamb,edge,0,Math.round((edge-jamb)/1.5)]
  ])
  buildCollegeDoors(doors,portal,0,[glassEnd-jamb,edge-jamb],eastGlassOffset+.012)
  doors.finish()
  box(0x1a1c1e,screen,1,.07,.863,1.654,.068)
  box(0x333534,screen,1,.103,.826,1.609,.013)
  if(typeof document!=='undefined'){
    const panel=paint(Math.round(panelWidth*1024/3.319),1024,perforations)
    surface('穿孔铝板',face,top/2,.048,panelWidth-.002,top-.05,panel)
    const pilaster=paint(124,1024,perforations)
    for(const x of folds)surface('折边铝板',x,top/2,.199,.397,top-.05,pilaster)
    const seal=paint(1360,580,insignia)
    const front=surface('广东工业大学自动化学院',face-.23,1.91,.209,sealWidth,sealWidth*580/1360,seal,true)
    const edge=front.clone()
    edge.material=front.material.clone();edge.material.color.set(0x795254)
    edge.position.set(face-.228,1.907,.204);group.add(edge)
    onEmblemLoad(logo=>{
      const canvas=seal.image
      insignia(canvas.getContext('2d'),canvas.width,canvas.height,logo)
      seal.needsUpdate=true
    })
    surface('嵌入式屏幕',screen,1,.112,.815,1.601,paint(512,1024,(c,w,h)=>reflection(c,w,h,false)))
    surface('自动化学院 · 门侧展示',-(glassEnd+jamb)/2,1.59,.181,glassEnd-jamb-.08,3.05,
      paint(512,1024,(c,w,h)=>reflection(c,w,h,true,true)))
  }
  k.finish()
  return group
}
