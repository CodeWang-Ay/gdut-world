import * as T from 'three'
import {sharedPaint} from './materials.js'

const width=3.54,depth=.68
const perSide=10
// Gate-local +t runs along the fence and +d points into campus. Each run
// follows a reference line through (t,d), offset towards the street.
function lockerSite(runs,setback,apronDepth){
  const banks=[],aprons=[]
  for(const [t,d,slope,start,step,count,side,first=1] of runs){
    const angle=Math.atan(slope),c=Math.cos(angle),s=Math.sin(angle)
    const offset=x=>d+(x-t)*slope-setback/c
    for(let index=0;index<count;index++){
      const x=start+index*step
      banks.push({x,z:offset(x),c,s,yaw:-angle,id:side+(index+first)})
    }
    const length=step*(count-1),mid=start+length/2
    const span=Math.abs(length)/c+width+.4,front=apronDepth/2-.545
    aprons.push([mid+front*s,.05,offset(mid)-front*c,span,.1,apronDepth,-angle])
  }
  const range=Math.ceil(Math.max(...banks.map(({x,z})=>Math.hypot(x,z)))+Math.hypot(width,depth)/2)
  function blocked(t,d,r){
    return banks.some(({x,z,c,s})=>{
      const dx=t-x,dz=d-z
      return Math.abs(dx*c+dz*s)<width/2+r&&Math.abs(dz*c-dx*s)<depth/2+r
    })
  }
  return {banks,aprons,range,blocked}
}

export const gateLockers={
  // Follow the bend north of the west post and clear the tree at t=52.38.
  westEastGate:lockerSite([
    [9,0,.089,11.3,4.18,perSide,'A'],
    [-9.15,0,.1465,-11.9,-3.95,3,'B'],
    [-21.393,-1.793,.2843,-24.25,-4.03,perSide-3,'B',4]
  ],.91,2.55),
  // At 东区西门 the two lines of trunks sit outside the fence. Follow
  // those rows instead, keeping the narrower aprons off 广工二路.
  eastWestGate:lockerSite([
    [13.7,-.39,-.0246,10.3,3.95,perSide,'A'],
    [-20.89,-.67,-.0237,-10.3,-3.95,perSide,'B']
  ],1.15,2.18)
}

// One shared front for all banks. The lower rows take larger parcels.
function doors(ctx){
  ctx.fillStyle='#364c5c'
  ctx.fillRect(0,0,1440,720)
  ctx.textBaseline='middle'
  ctx.font='bold 17px sans-serif'
  for(let col=0;col<8;col++){
    const x=col*156+(col<4?0:192)
    let y=0
    for(const [i,h] of [78,78,78,90,90,138,168].entries()){
      ctx.fillStyle=i<3?'#e4edf1':i<5?'#d1e0e8':'#adc7d8'
      ctx.fillRect(x+2,y+2,152,h-4)
      ctx.fillStyle='#ffffff'
      ctx.fillRect(x+3,y+3,150,3)
      ctx.fillStyle='#356286'
      ctx.fillText(String(7*col+i+1).padStart(2,'0'),x+12,y+19)
      ctx.fillStyle='#748b9a'
      ctx.fillRect(x+129,y+h/2-5,16,10)
      ctx.fillStyle='#263c4a'
      ctx.fillRect(x+131,y+h/2-3,12,5)
      y+=h
    }
  }
  ctx.fillStyle='#1965a2'
  ctx.fillRect(626,0,188,720)
  ctx.textAlign='center'
  ctx.fillStyle='#ffffff'
  ctx.font='bold 23px sans-serif'
  ctx.fillText('扫码取件',720,131)
  for(let i=0;i<7;i++){
    ctx.fillStyle='#11476a'
    ctx.fillRect(668,607+i*9,104,4)
  }
}

export function buildGateLockers({group,out,box,sign,shadow},{banks,aprons}){
  const map=sharedPaint('gate-lockers',1440,720,doors)
  const fronts=new T.InstancedMesh(new T.PlaneGeometry(width-.06,1.74),
    new T.MeshLambertMaterial({map}),banks.length)
  const plane=new T.Object3D()
  fronts.name=group.name+' · 智能快递柜'
  group.add(fronts)
  const steel=0x596b79,back=0x37434f,silver=0xd3dee8
  for(const apron of aprons)out(0xc5bfb1,...apron)
  for(const [i,{x,z,c,s,yaw,id}] of banks.entries()){
    const at=(u,y,v)=>[x+c*u-s*v,y,z+s*u+c*v]
    const part=(color,u,y,v,w,h,d)=>out(color,...at(u,y,v),w,h,d,yaw)
    const face=yaw+Math.PI
    // Recessed feet and folded sheet-metal back.
    shadow(...at(0,.106,-.13),width+1.43,1.96)
    part(back,0,.18,0,width-.16,.16,depth-.09)
    part(steel,0,1.235,0,width,1.95,depth)
    for(let j=-2;j<=2;j++)part(back,j*.7,1.235,.346,.684,1.86,.018)
    for(const u of [-1.71,0,1.71])out(steel,...at(u,2.29,-.03),.065,.19,.58,yaw,.1)
    // Shallow silver canopy, projecting over the collection side only.
    for(const dir of [-1,1]){
      out(silver,...at(0,2.394,-.32+dir*.41),width+.2,.055,.828,yaw,dir*.1)
      part(0xa9b9c7,0,2.332,-.32+dir*.82,width+.2,.072,.033)
    }
    plane.position.set(...at(0,1.14,-.347))
    plane.rotation.y=face
    plane.updateMatrix()
    fronts.setMatrixAt(i,plane.matrix)
    part(0x175995,0,2.11,-.35,width,.2,.05)
    sign(...at(0,2.11,-.379),1.04,.2,face,'智能快递柜','','#185f9f','#ffffff')
    sign(...at(1.53,2.11,-.379),.37,.2,face,id,'','#ffb640','#192e43',.39)
    part(0x1d3040,0,1.461,-.369,.4,.322,.06)
    box(0xd4e5eb,...at(0,1.465,-.403),.331,.247,.012,yaw)
    sign(...at(0,1.53,-.411),.26,.063,face,'自助服务','','#d4e5eb','#174a74')
    sign(...at(.076,1.433,-.411),.14,.087,face,'取件','','#147ab7','#ffffff',.33)
    sign(...at(-.076,1.433,-.411),.14,.087,face,'寄件','','#f29932','#ffffff',.33)
    part(0x192d3b,0,1.124,-.383,.242,.134,.092)
    box(0x57f6c1,...at(0,1.124,-.432),.122,.017,.009,yaw)
  }
}
