import * as T from 'three'
import {hallKit} from './campusHallKit.js'
import {paint,grain,randomSource} from './materials.js'
import {computerAxis as z,computerFloors as floors,lobbyStart,coreFront,courtStart,courtEnd,courtWall,courtEdge,
  lobbyBack,computerRoof,stairCentre,liftCentre,shaftHalf} from './computerPlan.js'
import {buildComputerStairs} from './computerStairs.js'
import {buildComputerLift} from './computerLift.js'
import {buildComputerGarden} from './computerGarden.js'

const trim=0xc2bdb1,stone=0xe0d9ca,frame=0x424243
const sides=[-1,1]

function panel(group,name,x,y,v,w,d,map,ceiling=false){
  const material=new T.MeshBasicMaterial({map,polygonOffset:!ceiling,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
  const mesh=new T.Mesh(new T.PlaneGeometry(w,d),material)
  mesh.name=name
  mesh.position.set(x,y,v)
  mesh.rotation.x=ceiling?Math.PI/2:-Math.PI/2
  group.add(mesh)
}

// Suspended square grating gives way to exposed beams beside the court.
function entryFinishes(k,west){
  const {group,box}=k,base=floors[0],ceiling=base+4.22
  const mid=(west+coreFront)/2,w=coreFront-west
  // Keep the vertical cut edge behind the glass above the entrance.
  box(trim,mid+.02,ceiling+.09,z,w-.04,.17,2*courtWall)
  box(stone,coreFront-.16,ceiling+1.03,z,.28,2.14,2*courtWall)
  box(0xcac3b6,coreFront-.2,ceiling-.12,z,.51,.27,2*courtWall)
  for(const x of [west+1.25,west+4.55,west+7.85,west+11.15]){
    for(const dz of [-3,0,3]){
      box(0x6f7071,x,ceiling-.026,z+dz,.66,.059,1.36)
      box(0x41454a,x,ceiling-.062,z+dz,.58,.022,1.27)
      for(const a of [-.19,0,.19])box(0xfffcf2,x+a,ceiling-.086,z+dz,.088,.034,1.2)
      for(let i=-4;i<=4;i++)box(0xaba89f,x,ceiling-.107,z+dz+i*.143,.55,.026,.012)
    }
  }
  for(const u of [west+4.55,west+10.65]){
    box(0xc3bdb4,u,ceiling-.04,z+1.48,.67,.06,.66)
    for(let i=-4;i<=4;i++)box(0x716e67,u+.057*i,ceiling-.079,z+1.48,.025,.02,.54)
  }
  const textured=typeof document!=='undefined'
  const holes=textured?paint(128,128,c=>{
    c.fillStyle='#c8c5bf';c.fillRect(0,0,128,128)
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      c.fillStyle='#918e87';c.fillRect(16*i+2,16*j+2,11,11)
      c.fillStyle='#423f3c';c.fillRect(16*i+3,16*j+4,9,9)
      c.fillStyle='#ebe6dc';c.fillRect(16*i+2,16*j+13,12,1)
    }
  }):null
  holes?.repeat.set(w/.74,2*courtWall/.74)
  panel(group,'工一 · 格栅吊顶',mid,ceiling,z,w,2*courtWall,holes,true)

  // Bake light from the open garden and the brass-coloured lobby reflections
  // into the polished floor. No reflective render target is needed.
  const end=courtStart+2.85,length=end-west
  const marble=textured?paint(1536,960,(c,width,height)=>{
    const rnd=randomSource(536)
    c.scale(width/length,height/(2*courtWall))
    const band=c.createLinearGradient(0,0,0,2*courtWall)
    for(const [p,color] of [[0,'#434341'],[.23,'#6c6056'],[.48,'#7f7368'],[.76,'#625a54'],[1,'#424240']])band.addColorStop(p,color)
    c.fillStyle=band;c.fillRect(0,0,length,2*courtWall)
    for(let i=0;i<length;i++)for(let j=0;j<15;j++){
      c.fillStyle='rgba(242,235,220,'+rnd()*.045+')'
      c.fillRect(i,j,.994,.994)
      c.strokeStyle='#2c262317';c.lineWidth=.009;c.strokeRect(i,j,1,1)
    }
    const glow=(u,v,a,b,tint)=>{
      c.save();c.translate(u,v);c.scale(a,b)
      const g=c.createRadialGradient(0,0,0,0,0,1)
      g.addColorStop(0,tint);g.addColorStop(1,'transparent')
      c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
    }
    glow(length,courtWall,8,9,'#fff8de92')
    glow(length-3,courtWall,14,1.55,'#fffac2be')
    glow(w-1.2,courtWall+.16,7,.58,'#fffad847')
    glow(w,courtWall+3.5,5,3.7,'#112337ab')
    glow(w-1.65,courtWall+3.43,3.4,.87,'#fffee559')
    glow(w-.5,courtWall-4.5,3.2,1.7,'#e7d2b845')
    for(const dx of [2,6,10])for(const dz of [-3,0,3])glow(dx,courtWall+dz,1.1,.65,'#fff9f328')
    grain(c,width,height,rnd,6)
  }):null
  panel(group,'工一 · 门厅地面',(west+end)/2,base,z,length,2*courtWall,marble)
}

function windows(k,x1,x2,v,dir,y,h){
  const {box}=k,n=Math.ceil((x2-x1)/1.34)
  const m=(x1+x2)/2,d=x2-x1
  const head=Math.min(3.54,h-.05)
  box(0x737575,m,y+h/2,v,d,h,.12)
  box(0x434646,m,y+.11,v+dir*.09,d,.22,.075)
  for(let i=0;i<n;i++){
    const x=x1+(i+.5)*d/n
    for(const [bottom,top] of [[.76,1.76],[1.83,2.76],[2.83,head-.05]]){
      const tint=[0x404e51,0x546164,0x435255,0x666962][(i+Math.floor(y))%4]
      box(tint,x,y+(bottom+top)/2,v+dir*.07,d/n-.046,top-bottom,.04)
    }
    box(frame,x1+i*d/n,y+(head+.71)/2,v+dir*.106,.061,head-.71,.094)
  }
  for(const at of [.708,1.796,2.795,head])box(frame,m,y+at,v+dir*.1,d,.087,.094)
  box(trim,m,y+.648,v+dir*.13,d,.056,.21)
}

// Upper slabs stop at both shaft faces. The narrow aisle along each
// outside wall reaches the gallery even when the lift doors are shut.
function upperFloor(k,i,y,h,tile){
  const {box}=k
  const slab=(l,r,a,b)=>{
    box(stone,(l+r)/2,y-.206,z+(a+b)/2,r-l,.388,b-a)
    tile(0xbbb7ac,(l+r)/2,y,z+(a+b)/2,r-l,b-a)
  }
  slab(lobbyStart,coreFront,-courtWall,courtWall)
  slab(coreFront,courtStart,-courtWall,stairCentre-shaftHalf)
  slab(coreFront,courtStart,stairCentre+shaftHalf,liftCentre-shaftHalf)
  slab(coreFront,coreFront+4,liftCentre+shaftHalf,courtWall)
  slab(coreFront+4,courtStart,liftCentre-shaftHalf,courtWall)
  for(const s of sides){
    slab(courtStart,courtEnd,s<0?-courtWall:courtEdge,s<0?-courtEdge:courtWall)
    for(let j=0;j<4;j++){
      const x=coreFront+.65+j*2
      box(0xfff7df,x,y-.438,z+s*6.14,1.13,.06,.16)
    }
  }
  slab(courtEnd,lobbyBack,-courtWall,courtWall)
  const edge=courtStart-.09
  for(const dy of [.35,.61,.86,1.09])box(0xe5e3db,edge,y+dy,z+1.8,.067,.067,6)
  for(const dz of [-1.2,.8,2.8,4.8])box(0xb2afaa,edge,y+.55,z+dz,.072,1.1,.072)
  if(i>1){
    box(0x4d6066,lobbyStart+.05,y+h/2,z,.1,h,courtWall*2)
    for(let j=-5;j<=5;j++)box(0xb0b4ac,lobbyStart+.11,y+h/2,z+j*1.29,.14,h,.085)
    for(const a of [.6,3.08])box(trim,lobbyStart+.11,y+a,z,.18,.1,2*courtWall)
    // From the lift, face west towards the closed end of the upper hall.
    box(0xe2d9c5,lobbyStart+.21,y+1.78,z+liftCentre,.06,.69,2.69)
    k.sign(lobbyStart+.245,y+1.78,z+liftCentre,2.64,.64,Math.PI/2,
      '工一　'+(i+2)+'F','←　天井回廊　　　　楼梯　→','#213f54','#fff1cd')
  }
  for(const side of sides){
    for(const x of [lobbyStart+1.2,coreFront-1.5]){
      box(0x95948d,x,y-.45,z+side*3.42,.46,.1,1.43)
      for(const dx of [-.1,.1])box(0xfffcf1,x+dx,y-.517,z+side*3.42,.106,.047,1.36)
    }
  }
}

export function buildComputerInterior(parent,portal,tile){
  const k=hallKit(parent,'工一 · 内厅与天井',0,0)
  const {box,sign}=k
  entryFinishes(k,portal.x)
  for(const [i,y] of floors.entries()){
    const h=(floors[i+1]??computerRoof)-y-.4
    if(i)upperFloor(k,i,y,h,tile)
    for(const s of sides){
      if(!i)windows(k,portal.x+.15,lobbyStart,z+s*4.46,-s,y,h)
      if(i<=1)box(stone,lobbyStart,y+h/2,z+s*5.85,.18,h,2.9)
      windows(k,lobbyStart,coreFront+7.65,z+s*courtWall,-s,y,h)
      box(0xc2baae,coreFront-.15,y+h/2,z+s*6.95,.55,h,.65)
      box(0x66615b,coreFront-.15,y+.18,z+s*6.95,.58,.36,.68)
    }
    // Continue the galleries through to the east wing.
    box(0x4c585a,lobbyBack-.1,y+3.16,z,.18,.65,2*courtWall)
    sign(lobbyBack-.31,y+3.14,z,2.5,.42,-Math.PI/2,'工学一号馆　'+(i+2)+'F','','#275761')
    if(i<floors.length-1)box(stone,courtStart-.11,y+h-.16,z,.44,.32,2*courtWall)
  }
  buildComputerStairs(k)
  buildComputerGarden(k)
  k.finish()
  return buildComputerLift(k.group)
}
