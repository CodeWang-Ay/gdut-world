import {academicDeck,academicLabel} from './academicPlan.js'
import {hallKit} from './campusHallKit.js'
import {buildCollegePortal} from './computerEntrance.js'
import {buildChemicalEntrance} from './chemicalEntrance.js'
import {buildMechanicalEntrance} from './mechanicalEntrance.js'
import {buildMaterialsEntrance} from './materialsEntrance.js'
import {buildCivilEntrance,atCivilDisplay} from './civilEntrance.js'

// dir is the direction of travel into the doorway. A half turn preserves
// the lettering, the handedness of the leaves and the right-hand wall.
export function bridgePortal(block,dir,extent=13){
  const [cx,z,width,,,title]=block,face=cx-dir*width/2,short=academicLabel(block)
  const start=z+dir*4,end=z+dir*(extent-.24)
  const number={实一:1,实二:2,实三:3,实四:4}[short]
  const english=number?['Laboratory','Building No. '+number]:
    short==='理学院'?['School of','Science']:undefined
  return {block,x:face,z,dir,number,extent,half:2.55,north:z-9.9,key:dir<0?short+'东':short,
    hall:{title,short,english,side:dir<0?'东厅':'西厅',south:z+extent},
    // Clear the sill of the existing end frame, which projects 8 cm.
    wall:{x:face-dir*.12,north:Math.min(start,end),south:Math.max(start,end),
      z:(start+end)/2,width:Math.abs(end-start),height:4.76}}
}

export function atBridgeFront(p,x,z,r){
  const dx=(x-p.x)*p.dir,dz=Math.abs(z-p.z)
  if(dz>p.extent+r)return false
  if(p.hall.short==='实二'&&atCivilDisplay(p.wall,x,z,r,p.dir))return true
  // 工三's raised lettering stands out from the wall at ankle height.
  if(p.hall.short==='工三'&&Math.abs(z-p.wall.z)<3.1+r&&dx>-.74-r&&dx<0)return true
  return dx>=-.3-r&&dx<=p.half+.05+r&&dz>=p.half-.14-r
}

// Two lab wings have no photographed wall. Use their existing programme
// labels and a circuit or spectrum motif instead of inventing an emblem.
export function buildLabDisplay(parent,{width:w,height:h},short){
  const physics=short==='实四'
  const k=hallKit(parent,short+' · '+(physics?'物理与光电工程学院':'工程技术与公共实验')+'形象墙',0,0,2)
  const {box,line,sign}=k,ink=physics?'#253455':'#155053',gold=0xe4c38c
  box(ink,0,h/2,-.036,w,h,.095)
  for(const y of [.16,h-.14])box(gold,0,y,.036,w,.028,.045)
  for(let i=0;i<13;i++){
    const v=i*.076-w/2+.06
    box(i%3===0?gold:0x72999a,v,h/2,.042,.031,h-.54,.052)
  }
  sign(.47,h*.59,.06,w-1.42,1.34,0,physics?'物理与光电工程学院':'工程技术与公共实验',
    physics?'School of Physics and Optoelectronic Engineering':'Engineering and Shared Laboratories',ink,'#fff5da')
  const colors=[0x73d7d5,0x75a9ed,0xcaabd9,0xf4ca85,0xe6947b]
  for(let i=0;i<5;i++){
    const a=-w/2+1.23,b=w/2-.36,y=.58+i*.115
    const points=physics?Array.from({length:41},(_,j)=>[a+(b-a)*j/40,y+.22*Math.sin(j*.28+i*.56)]):
      [[a,y],[a+.56+i*.5,y],[a+1.04+i*.5,y+.48],[b-i*.19,y+.48]]
    for(let j=1;j<points.length;j++)line(colors[i],[...points[j-1],.052],[...points[j],.052],.018)
    if(!physics)k.ell(gold,...points.at(-1),.063,.105,.105,.051)
  }
  k.finish()
  return k.group
}

export function buildEastHallPortal(parent,{x,z,half,north,hall,wall,extent},overhang){
  const k=hallKit(parent,hall.short+' · 东厅',x,z)
  k.group.rotation.y=Math.PI
  const localWall={...wall,x:x-wall.x,north:z-wall.south,south:z-wall.north,z:z-wall.z}
  buildCollegePortal(k,{x:0,z:0,half,north:north-z,wall:localWall,
    hall:{...hall,west:-overhang,south:extent}},academicDeck,academicDeck+wall.height)
  let display
  switch(hall.short){
    case '工三':
      display=buildMaterialsEntrance(k.group)
      display.scale.set(wall.width/6.5,wall.height/3.8,1)
      k.sign(-.355,academicDeck+2.02,-6.15,5.94,.82,-Math.PI/2,
        '环境科学与工程学院','School of Environmental Science and Engineering','#194c4f')
      break
    case '工四':display=buildChemicalEntrance(k.group,wall);break
    case '工二':case '实一':display=buildMechanicalEntrance(k.group,wall,hall.short==='实一');break
    case '实二':display=buildCivilEntrance(k.group,localWall,academicDeck);break
    default:display=buildLabDisplay(k.group,wall,hall.short)
  }
  display.name=display.name.replace(hall.short,hall.short+'东厅')
  display.position.set(localWall.x,academicDeck,localWall.z)
  display.rotation.y=-Math.PI/2
  k.finish()
}
