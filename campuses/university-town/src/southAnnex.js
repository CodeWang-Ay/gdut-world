import * as T from 'three'
import {inside} from './campusPlan.js'
import {annexWest as X,eastLanding} from './academicPlan.js'
import {paint,randomSource,grain} from './materials.js'

const Z=1051,pi=Math.PI
const white=0xf8f6e9,stone=0xd9cdbf,edge=0xeae4d8,steel=0x8e9a9b,slate=0x34464c

// The western edge is flush with the raised square. The eastern corner
// rounds into two lobes on the south side in the aerial photograph.
function outline(){
  const path=new T.Path()
  path.moveTo(0,.1)
  path.lineTo(31,.1)
  path.bezierCurveTo(38.4,.1,37.7,6.4,36.9,12.5)
  path.bezierCurveTo(36.1,21.7,40.5,21.2,40.5,27.54)
  path.bezierCurveTo(40.5,34.2,34.4,36.6,26.45,35.5)
  path.bezierCurveTo(20.75,34.48,19.8,34.95,15,36.11)
  path.bezierCurveTo(10.9,38.01,5.1,38.04,0,37.69)
  const p=path.getSpacedPoints(77).map(v=>v.toArray())
  for(let i=1;i<27;i++)p.push([0,37.69-37.59*i/27])
  return p
}

const perimeter=outline()
const inset=d=>perimeter.map(([x,z])=>[20+(x-20)*(1-d/20),19+(z-19)*(1-d/19)])
const guard=inset(.22)
const core=inset(6.55)
const levels=[.09,4.6,9.2,13.8]
const stair={top:2.8,foot:14.8,z:33.22,half:1.33}
const stairY=x=>levels[2]-(x-stair.top)*(levels[2]-levels[1])/(stair.foot-stair.top)
const gardenTrees=[
  // Keep the trees on soil just east of the hall, clear of the raised plaza.
  {x:X+44,z:1082,h:13.1},{x:X+51,z:1084,h:11.2},{x:X+59,z:1082,h:13.4},
  // Grove behind the new walk. Leave the path south of 工一 clear.
  {x:X+8,z:1042,h:15.4},{x:X+15,z:1033,h:13.8},{x:X+22,z:1041,h:16.3},
  {x:X+28,z:1032,h:14.7},{x:X+35,z:1043,h:15.1},{x:X+42,z:1034,h:13.7}
]
export const annexLink=[1075,1082]
const entry=(z,r)=>z>annexLink[0]+r&&z<annexLink[1]-r
// Move the porch post out of the shared opening to the north jamb.
const pillars=inset(1.1).filter((_,i)=>i%5===0).map(([x,z])=>
  [x,x<2&&entry(Z+z,0)?annexLink[0]-.9-Z:z])
function touches(x,z,loop,r){
  return loop.some(([a,b],j)=>{
    const [u,v]=loop[(j+1)%loop.length]
    const dx=u-a,dz=v-b
    const t=T.MathUtils.clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1)
    return (x-a-dx*t)**2+(z-b-dz*t)**2<=r*r
  })
}

// The two stacked arcades share a plan but connect to different landings.
// Undefined leaves movements outside the annex to the plaza height solver.
export function annexGalleryHeight(x,z,prev,r=.235){
  if(prev<4||x<X||x>X+41||z<Z||z>Z+38)return
  const u=x-X,v=z-Z
  if(!inside(u,v,perimeter))return
  if(!entry(z,r)||u>1){
    if(!inside(u,v,guard)||touches(u,v,guard,r))return null
  }
  if(inside(u,v,core)||touches(u,v,core,r)||
    pillars.some(([a,b])=>Math.hypot(u-a,v-b)<.4+r))return null
  if(u>=stair.top&&u<=stair.foot){
    const d=Math.abs(v-stair.z)
    if(Math.abs(d-stair.half)<r+.07)return null
    if(d<stair.half)return stairY(u)
  }
  return prev>8?levels[2]:levels[1]
}

function curtain(c,w,h){
  const rand=randomSource(354)
  const sky=c.createLinearGradient(0,0,0,h)
  for(const [t,col] of [[0,'#1e353a'],[.22,'#789298'],[.54,'#557989'],[1,'#203f4d']])
    sky.addColorStop(t,col)
  c.fillStyle=sky;c.fillRect(0,0,w,h)
  // Foliage reflections span multiple panes.
  for(let i=0;i<920;i++){
    const x=rand()*w,y=h*(.69+.33*rand()+.088*Math.sin(x/97))
    c.fillStyle=i%3?'#1633302b':'#74928a33'
    c.beginPath();c.arc(x,y,7+rand()*24,0,2*pi);c.fill()
  }
  for(let i=0;i<12;i++){
    const x=i*w/12
    c.fillStyle=rand()>.7?'#dfd3b833':'#142a3230';c.fillRect(x,0,w/12,h)
    c.fillStyle='#c9d9d91a';c.fillRect(x+8,0,9,h)
    if(i===2||i===7||i===8){
      c.fillStyle='#d9c9b962'
      for(let j=0;j<25;j++)c.fillRect(x,j*8,w/12,6)
    }
  }
  grain(c,w,h,rand,9)
}

export function buildSouthAnnex(scene){
  const local=new T.Group()
  local.position.set(X,0,Z)
  local.name='南门 · 大讲堂弧形配楼'
  scene.add(local)
  const transform=new T.Object3D(),tint=new T.Color(),batches=[]
  function batch(name,geometry,material){
    const parts=[]
    batches.push({name,geometry,material,parts})
    return (color,x,y,z,w,h,d,rotation=0)=>{
      transform.position.set(x,y,z)
      transform.scale.set(w,h,d)
      if(rotation.isQuaternion)transform.quaternion.copy(rotation)
      else transform.rotation.set(0,rotation,0)
      transform.updateMatrix()
      parts.push([color,transform.matrix.clone()])
    }
  }
  const solid=new T.MeshLambertMaterial()
  const box=batch('配楼 · 金属及石材',new T.BoxGeometry(),solid)
  const round=batch('配楼 · 圆柱',new T.CylinderGeometry(1,1,1,16),solid)
  // Each slab shares the same XZ silhouette and changes only in height.
  const footprint=new T.Shape(perimeter.map(([x,z])=>new T.Vector2(x,-z)))
  const slab=batch('配楼 · 弧形挑檐',new T.ExtrudeGeometry(footprint,{depth:1,bevelEnabled:false}).rotateX(-pi/2),solid)
  // A transverse stair descends behind the curved south fascia.
  const landing=footprint.clone()
  const {top,foot,z:mid,half}=stair
  landing.holes.push(new T.Path([[top,mid-half],[foot,mid-half],[foot,mid+half],[top,mid+half]]
    .map(([x,z])=>new T.Vector2(x,-z))))
  const balcony=batch('配楼 · 三楼回廊',new T.ExtrudeGeometry(landing,{depth:1,bevelEnabled:false}).rotateX(-pi/2),solid)
  const axis=new T.Vector3(1,0,0)
  function bar(color,x,y,z,u,v,w,h,d){
    const dir=new T.Vector3(u-x,v-y,w-z),length=dir.length()
    const q=new T.Quaternion().setFromUnitVectors(axis,dir.normalize())
    box(color,(x+u)/2,(y+v)/2,(z+w)/2,length+.018,h,d,q)
  }
  function band(points,y,h,d,col){
    points.forEach(([x,z],j)=>{
      const [u,v]=points[(j+1)%points.length]
      bar(col,x,y,z,u,y,v,h,d)
    })
  }
  for(let j=0;j<30;j++){
    const x=top+j*.4,y=stairY(x)
    box(0xc6c0b7,x+.2,y-.18,mid,.4,.36,2*half)
    box(white,x+.38,y-.03,mid,.04,.06,2*half)
  }
  for(const z of [mid-half,mid+half]){
    bar(stone,top,9.02,z,foot,4.42,z,.47,.16)
    for(const dy of [.38,.71,1.02]){
      bar(white,top,9.2+dy,z,foot,4.6+dy,z,.054,.054)
      bar(white,top,9.2+dy,z,foot,9.2+dy,z,.054,.054)
    }
    for(let i=0;i<=10;i++){
      const x=top+i*1.2
      box(white,x,stairY(x)+.5,z,.065,1,.065)
      box(white,x,9.7,z,.065,1,.065)
    }
  }
  for(const dy of [.38,.71,1.02])box(white,foot,9.2+dy,mid,.06,.06,2*half)
  const panes=inset(2.69)
  slab(0xbcb6a8,0,-.06,0,1,.15,1)
  box(stone,.03,4.46,18.895,.06,.28,37.59)
  const coords=[],uv=[],colors=[],indices=[]
  const roomBay=[],roomRow=[]
  for(let k=0;k<3;k++){
    const y=levels[k]
    const face=levels[k+1]-.54
    // The dark curtain wall steps back behind both open upper arcades.
    const loop=k===0?panes:core
    loop.forEach(([x,z],j)=>{
      const [u,v]=loop[(j+1)%loop.length]
      const idx=coords.length/3
      const exposure=(.78+.22*Math.cos(j*.24))*.65
      for(const [a,b,h,t] of [[x,z,y,0],[x,z,face,1],[u,v,face,1],[u,v,y,0]]){
        coords.push(a,h,b)
        const pane=j+(a===u&&b===v?1:0)
        uv.push(pane/12,t)
        roomBay.push(pane/4)
        roomRow.push(64+k)
        const strength=exposure*(t ? .66 : 1)
        colors.push(strength,strength,strength)
      }
      indices.push(idx,idx+1,idx+2,idx,idx+2,idx+3)
      box(slate,x,(y+face)/2,z,.074,face-y,.074)
      if(j%4===0)box(steel,x,(y+face)/2,z,.114,face-y,.112)
    })
    for(const y0 of [y+.17,face-.87])band(loop,y0,.082,.095,slate)
    if(k>0){
      band(core,y+1.36,.074,.105,slate)
      for(let x=4;x<32;x+=6)box(0xbfb7aa,x,face-.14,19,.31,.28,31)
    }
    // A narrow line of shade separates each floor from its fascia.
    if(k<2){
      const floor=k===1?balcony:slab
      floor(0x817970,0,face,0,1,.116,1)
      floor(stone,0,face+.116,0,1,.39,1)
      floor(edge,0,face+.506,0,1,.034,1)
      const top=levels[k+1]
      guard.forEach(([x,z],j)=>{
        const [u,v]=guard[(j+1)%guard.length]
        // The adjoining plaza and stair landing already supply this rail.
        if(x<1&&u<1&&(k===0||Z+Math.min(z,v)>=eastLanding.north&&Z+Math.max(z,v)<=eastLanding.south))return
        for(const h of [.31,.535,.762,.99])bar(white,x,top+h,z,u,top+h,v,.043,.048)
        box(white,x,top+.5,z,.055,1.01,.055)
      })
    }
    band(perimeter,face+.471,.105,.082,edge)
    for(const [x,z] of pillars){
      round(edge,x,(y+face)/2,z,.346,face-y,.346)
      round(0x988d7f,x,y+.103,z,.367,.206,.367)
      round(stone,x,face-.132,z,.39,.263,.39)
    }
  }
  const glass=new T.BufferGeometry()
  for(const [name,data,n] of [['position',coords,3],['uv',uv,2],['color',colors,3],['roomBay',roomBay,1],['roomRow',roomRow,1]])
    glass.setAttribute(name,new T.Float32BufferAttribute(data,n))
  glass.setIndex(indices)
  const map=typeof document==='undefined'?null:paint(1152,384,curtain)
  const facade=new T.Mesh(glass,new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide,color:map?0xffffff:0x516975}))
  facade.material.userData.campusWindows='annex'
  facade.name='配楼 · 弧形幕墙';local.add(facade)
  const y=levels[3]
  // The parapet follows the lobes. Square roof wells wrap the flat central
  // area, with glazing recessed beneath their concrete upstands.
  band(inset(.165),y+.17,.34,.196,stone)
  band(inset(.165),y+.36,.076,.241,white)
  for(const h of [.55,.74,.93,1.12])band(guard,y+h,.044,.046,white)
  for(const [x,z] of guard)box(white,x,y+.74,z,.06,.79,.06)
  const roof=footprint.clone()
  const wells=[[8,6],[14,6],[20,6],[26,6],[26,11.5],[26,17],[26,22.5],[26,28],[20,28]]
  for(const [x,z] of wells){
    const w=4.83,d=4.31
    const rim=[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
    roof.holes.push(new T.Path(rim.map(([a,b])=>new T.Vector2(a,-b))))
    band(rim,y+.21,.42,.29,0xc6c0b6)
    band(rim,y+.43,.055,.34,edge)
    box(0x39434a,x,y-.34,z,w,.08,d)
    for(let i=-1;i<=1;i++)box(steel,x+i*1.24,y-.27,z,.069,.1,d)
    box(steel,x,y-.27,z,w,.1,.081)
  }
  const roofSlab=new T.Mesh(new T.ExtrudeGeometry(roof,{depth:.54,bevelEnabled:false}).rotateX(-pi/2),
    new T.MeshLambertMaterial({color:0xd6cfc2}))
  roofSlab.position.y=y-.54
  roofSlab.name='大讲堂 · 天窗屋面'
  roofSlab.castShadow=roofSlab.receiveShadow=true;local.add(roofSlab)
  // Align expansion joints with the strips between wells.
  for(const z of [3.25,8.75,14.25,19.75,25.25,30.75])
    box(0xbab4a9,18,y+.009,z,35,.015,.044)
  for(const x of [5,11,17,23,29,35])
    box(0xbab4a9,x,y+.009,17,.044,.015,31)

  // Low green glass screen above the south stair head.
  const screen=batch('大讲堂 · 玻璃围合',new T.BoxGeometry(),
    new T.MeshLambertMaterial({transparent:true,opacity:.44,depthWrite:false}))
  const frame=0xa0bfba
  box(0x8f948e,10.3,y+.05,27,9.5,.1,4.96)
  for(const side of [-1,1]){
    const z=27+side*2.4,x=10.3+side*4.66
    screen(0x82bcb4,10.3,y+1.12,z,9.32,2.22,.06)
    screen(0x82bcb4,x,y+1.12,27,.06,2.22,4.8)
    for(const h of [.18,2.21]){
      box(frame,10.3,y+h,z,9.42,.095,.09)
      box(frame,x,y+h,27,.09,.095,4.8)
    }
    for(let i=-3;i<=3;i++)box(frame,10.3+i*4.66/3,y+1.1,z,.076,2.24,.076)
    for(const v of [26.2,27.8])box(frame,x,y+1.1,v,.076,2.24,.076)
  }
  for(let i=0;i<6;i++)box(edge,8.4+i*.57,y+.11+i*.105,27,.57,.22+i*.21,2.2)
  for(const {name,geometry,material,parts} of batches){
    const mesh=new T.InstancedMesh(geometry,material,parts.length)
    parts.forEach(([color,m],j)=>{
      mesh.setMatrixAt(j,m);mesh.setColorAt(j,tint.setHex(color))
    })
    mesh.name=name;mesh.castShadow=mesh.receiveShadow=true
    local.add(mesh)
  }
  return {
    gardenTrees,
    blocked(x,z,r=.23,prev=0){
      if(z<1030-r||z>Z+44+r)return false
      if(gardenTrees.some(t=>Math.hypot(x-t.x,z-t.z)<.49+r))return true
      if(x<X-r||x>X+41+r)return false
      if(prev>4){
        if(x<X&&entry(z,r))return false
        const h=annexGalleryHeight(x,z,prev,r)
        if(h!==undefined)return h===null
      }
      x-=X;z-=Z
      if(x< -r||z< -r||x>41+r||z>38+r)return false
      return inside(x,z,perimeter)||touches(x,z,perimeter,r)
    }
  }
}
