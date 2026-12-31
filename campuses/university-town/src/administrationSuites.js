import {Color} from 'three'
import {flowerGalleries,northHall,plazaWing} from './administrationPlan.js'
import {annexEnd,floorBays} from './administrationBays.js'
import {furnishOfficeBay} from './administrationFurniture.js'

// Rotate each room's furnishings into the floor batch. Rotation by a
// quarter turn also swaps the width and depth of its collision rectangles.
function localKit(k,y,{x,z,yaw,side}){
  const c=Math.round(Math.cos(yaw)),s=Math.round(Math.sin(yaw))
  const X=(u,v)=>x+u*c+v*s,Z=(u,v)=>z+v*c-u*s
  const shape=put=>(color,u,t,v,w,h,d,a=0,tilt=0)=>
    put(color,X(u,v),y+t,Z(u,v),w,h,d,a+yaw,tilt)
  return {
    box:shape(k.box),cyl:shape(k.cyl),ell:shape(k.ell),
    solid:(u,v,w,d)=>k.solid(X(u,v),Z(u,v),side?d:w,side?w:d),
    shadow:(u,t,v,w,d)=>k.shadow(X(u,v),y+t,Z(u,v),side?d:w,side?w:d),
    sign:(u,t,v,w,h,a,...args)=>k.sign(X(u,v),y+t,Z(u,v),w,h,a+yaw,...args)
  }
}

const tones={office:'#285862',meeting:'#824634',archive:'#655342',study:'#394f76',
  lounge:'#396450',exhibit:'#266369',service:'#225f56',mail:'#805532'}
const oak=0xb3875a,plaster=0xeee8db,base=0x8a7a67,jade=0x204a4e
const opening=.94
// The west return is visible from outside through the end of the passage.
const permanent=room=>room.wing==='north'&&room.bay===10

function enclosure(k,room,h){
  const {box,solid,sign}=k
  const {width:w,depth:d,code,title,kind,source}=room
  const half=w/2
  function wall(x,z,w,d){
    box(plaster,x,h/2,z,w,h,d)
    box(base,x,.094,z,w+.009,.15,d+.009)
    solid(x,z,w,d)
  }
  // Put each party wall just inside its bay. The frame is below the
  // header, with the door slid behind a timber pocket on the inside.
  for(const s of [-1,1]){
    wall(s*(half-.04),d/2,.08,d)
    wall(s*(half+opening)/2,0,half-opening,.15)
    box(jade,s*opening,1.14,0,.097,2.28,.24)
    box(oak,s*(opening-.032),1.14,0,.042,2.28,.262)
    solid(s*opening,0,.1,.26)
    const u=s*(opening+.52)
    box(oak,u,1.12,.107,.94,2.24,.06)
    box(0x496767,u,1.55,.148,.71,.85,.028)
    box(0xe4c082,s*(opening+.13),1.06,.181,.04,.6,.052)
  }
  box(plaster,0,(h+2.22)/2,0,1.88,h-2.22,.15)
  box(jade,0,2.245,0,1.98,.083,.245)
  box(0xa88d64,0,.019,0,1.81,.035,.25)
  const label=code+'　'+title
  const bg=tones[kind]
  const span=label.length<=9?2.16:2.72
  box(0x524435,0,2.5,-.099,span+.07,.366,.069)
  sign(0,2.5,-.139,span,.327,Math.PI,label,'',bg,'#fff8e3')
  sign(0,2.5,.084,1.58,.33,0,'出口　EXIT','','#235753')
  // A small plate on the corridor wall can be read while standing in
  // front of the door, including when the lintel is above eye height.
  const plate=Math.min(1.73,half-opening-.23)
  sign(-opening-.12-plate/2,1.52,-.084,plate,.43,Math.PI,code,
    source?'位置示意':'游戏示意',bg,'#faf8ea')
  const floor=code==='707'?0x8095a8:code==='702'?0xcfd3cc:
    ['meeting','study','lounge','archive'].includes(kind)?0xc89f74:0xe4dac8
  box(floor,0,.005,d/2,w-.16,.022,d-.15)
  if(w>6&&code!=='707'){
    const joint=floor===0xc89f74?0xb28863:0xd7cbb8
    const cols=Math.ceil(w/1.17),rows=Math.ceil(d/1.17)
    for(let j=1;j<cols;j++)box(joint,w*(j/cols-.5),.017,d/2,.012,.002,d-.15)
    for(let j=1;j<rows;j++)box(joint,0,.017,d*j/rows,w-.16,.002,.012)
  }
  box(0xfffbf2,0,h-.04,d/2,w-.16,.079,d-.15)
  if(code==='702'){
    for(let i=-3;i<=3;i++)box(0xfffce7,i*1.01,h-.096,d/2,.062,.054,d-.17)
    box(0x554f49,1.06,h-.22,d/2,.05,.28,.05)
    box(0xe0dfd5,1.06,h-.38,d/2,.37,.14,.44)
    box(0x283e48,1.25,h-.38,d/2,.03,.08,.11)
  }else if(code==='707'){
    for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)
      box(0xfffeef,i*1.29,h-.101,d*(.5+j*.3),.57,.048,.57)
  }else for(const s of [-1,1]){
    const u=s*w*.23
    box(0xa4aaa2,u,h-.089,d*.51,.62,.05,Math.min(1.65,d*.41))
    box(0xfff8d9,u,h-.121,d*.51,.53,.023,Math.min(1.56,d*.39))
  }
  // The exterior mullions and windows keep their original survey grid.
  // Interior reveals hide slab edges and the back of the tiled cladding.
  const clear=room.wing==='lake'||room.wing==='east'
  const back=d-(clear ? .063 : .14)
  solid(0,back,w,.14)
  box(plaster,0,.424,back,w,.85,.099)
  box(0x9b876b,0,.867,back-.04,w-.14,.061,.22)
  box(plaster,0,h-.235,back,w,.47,.099)
  const n=Math.ceil((w-.22)/1.31),win=h-1.34
  const y=.87+win/2
  if(!clear)box(0x95b9c3,0,y,back,w-.19,win,.055)
  for(let i=0;i<=n;i++)
    box(0x3a5156,(i/n-.5)*(w-.23),y,back-.054,.056,win,.078)
  for(const t of [0,.7,1])box(0x395456,0,.87+t*win,back-.06,w-.13,.055,.085)
  box(0xb2a790,0,h-.48,back-.1,w-.21,.144,.16)
}

// Keep the flower-bridge end room visible even in aerial mode.
export function furnishEndRoom(k,level,y,height){
  for(const room of floorBays(level).filter(permanent)){
    // These bays sit behind both the outer colonnade and the inner walk.
    const local=localKit({...k,
      box:(tint,...args)=>k.box(new Color(tint).multiplyScalar(.46),...args),
      solid:(x,z,w,d)=>k.solid(x,z,w,d,level)
    },y,room)
    enclosure(local,room,height)
    furnishOfficeBay(local,room)
  }
}

// One shared batch per floor, created only on the first visit. The plan,
// interactive labels, collision checks and radar all use the same bounds.
export function furnishBays(k,level,y,height){
  for(const room of floorBays(level)){
    if(permanent(room))continue
    const local=localKit(k,y,room)
    enclosure(local,room,height)
    furnishOfficeBay(local,room)
  }
  function barrier(x1,x2,z1,z2){
    const x=(x1+x2)/2,z=(z1+z2)/2,w=x2-x1,d=z2-z1
    k.solid(x,z,w+.08,d+.08)
    for(const dy of [.3,.6,.89,1.14])k.box(0xe0dacd,x,y+dy,z,w+.068,.06,d+.068)
    const steps=Math.ceil((w+d)/1.58)
    for(let i=0;i<=steps;i++)k.box(jade,x1+w*i/steps,y+.58,z1+d*i/steps,.066,1.16,.066)
  }
  if(level===2||level===3){
    // On 3F the folded outer guard encloses the balcony instead.
    if(level===2)barrier(8.72,17.44,9.89,9.89)
    const {lowerFront,wall}=plazaWing
    k.solid((32.7+wall)/2,lowerFront,wall-32.7,.22)
  }
  if(level>=2&&level<=4){
    // The third-floor opening joins the west gallery. The other two
    // floors have a window wall at the end of the south corridor.
    if(level===3){
      const start=flowerGalleries[level].walls[3][0]
      k.solid(-34.34,start+.66,.44,1.17)
      k.solid(-33.24,6.91,.29,.14)
      for(const z of [start+.25,9.70])k.solid(-34.69,z,.09,.36)
    }else k.solid(-34.86,8.58,.16,2.72)
    if(level===2){
      barrier(-34.82,-23.53,7.51,7.51)
      k.solid(-35.515,14.46,1.13,4.72)
    }
    if(level<4)barrier(26.07,26.07,7.45,9.94)
  }
  if(level>=4){
    // Walk through the existing lobby opening, not its sidelights.
    for(const [a,b] of [[-14.65,northHall.north],[northHall.south,-2.05]])k.solid(32.636,(a+b)/2,.16,b-a)
    if(level<=5)k.solid(32.636,4.435,.16,4.77)
    if(level===8)k.solid(32.636,4.08,.16,5.48)
    const start=level===8?-10.5:-14.69
    for(const z of [-10.9,-5.51,5.51,10.9]){
      if(z>=start-.6&&z<=(level<6?10.9:.46))k.solid(35.52,z,1.09,1.09)
    }
    if(level===8){
      barrier(36.17,annexEnd,-8.3,-8.3)
      barrier(annexEnd,annexEnd,-10.46,-8.3)
      barrier(36.17,36.17,-8.3,.45)
    }
    if(level===6||level===7)k.solid(plazaWing.wall,1.67,.21,2.5)
  }
}
