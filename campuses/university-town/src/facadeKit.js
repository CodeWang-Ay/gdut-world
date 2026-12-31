import * as T from 'three'
import {grain,paint,randomSource} from './materials.js'

const PI=Math.PI
const cap=0xe8e3da,stone=0xd9cec0,soffit=0xaba196
const frame=0x334049,white=0xfffef4
// One strip of six window bays. The colour of each pane varies slightly
// with the blinds and with the reflected trees below the sky line.
function windows(c,w,h){
  const rand=randomSource(649)
  for(let i=0;i<24;i++){
    const x=i*w/24,sw=w/24
    const g=c.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#25313d')
    g.addColorStop(.44,['#79929b','#647c89','#647981','#496676'][i%4])
    g.addColorStop(.69,'#556b70');g.addColorStop(1,'#23383f')
    c.fillStyle=g;c.fillRect(x,0,sw,h)
    if(rand()<.28){
      c.fillStyle='#d6cdb881';c.fillRect(x,0,sw,h)
      c.fillStyle='#58565330'
      for(let y=2;y<h;y+=5)c.fillRect(x,y,sw,1)
    }else{
      for(let j=0;j<40;j++){
        c.fillStyle=j%2?'#122d3028':'#22393a32'
        c.beginPath();c.arc(x+sw*rand(),h*(.67+.38*rand()),sw*(.08+.18*rand()),0,2*PI);c.fill()
      }
      c.fillStyle='#d6dfea14';c.fillRect(x+sw*.11,0,sw*.13,h)
    }
    c.fillStyle='#131d2a66';c.fillRect(x,0,sw,9)
    c.fillStyle='#1b252d';c.fillRect(x,0,2.7,h)
    c.fillStyle='#a6afaf';c.fillRect(x+3,0,1,h)
  }
  c.fillStyle='#1f2e33'
  c.fillRect(0,h*.285,w,5);c.fillRect(0,h*.96,w,5)
  grain(c,w,h,rand,9)
}

// Alpha-tested sprays hang down in front of the stone balcony edge.
function creepers(c,w,h){
  const rand=randomSource(198)
  for(let k=0;k<171;k++){
    const x=(k+.5)*w/171,length=h*(.23+.075*Math.sin(.033*x)+.61*rand()**2)
    const bend=(rand()-.5)*82
    for(let j=0;j<length;j+=4){
      const u=x+Math.sin(j*.08+k)*8+j/length*bend
      c.fillStyle=['#344d31','#4d692f','#307141','#789440','#487542'][Math.floor(rand()*5)]
      if(k%5===1&&rand()<.35)c.fillStyle=rand()<.4?'#ee98a3':'#b93452'
      c.beginPath()
      c.ellipse(u+rand()*19-9,j,5+rand()*5,5+rand()*5,rand()*PI,0,2*PI);c.fill()
    }
  }
}

function stonework(c,w,h,soft=false){
  const rand=randomSource(102)
  c.fillStyle=soft?'#ffffff':'#f3f0eb';c.fillRect(0,0,w,h)
  for(let x=0;x<w;x+=128)for(let y=0;y<h;y+=64){
    c.fillStyle='rgba(114,101,85,'+rand()*(soft ? .022 : .09)+')';c.fillRect(x,y,128,64)
    c.fillStyle=soft?'#66584612':'#66584639';c.fillRect(x,y,128,1);c.fillRect(x,y,1,64)
    c.fillStyle=soft?'#ffffff30':'#ffffff85';c.fillRect(x,y+1,128,1)
  }
  grain(c,w,h,rand,soft?7:15)
}

export function facadeKit(group,title,railScale=1,{floors=[0],rowOffset=0,limestoneColor}={}){
  const rng=randomSource(9283)
  const texture=(w,h,fn)=>typeof document==='undefined'?null:paint(w,h,fn)
  const batches=[],transform=new T.Object3D()
  const axis=new T.Vector3(0,1,0)
  // Narrow bands below each floor give the deep eaves a darker soffit.
  function batch(name,g,material){
    const items=[]
    batches.push({name,g,material,items})
    return (col,x,y,z,w,h,d,rotation=0)=>{
      transform.position.set(x,y,z);transform.scale.set(w,h,d)
      if(rotation?.isQuaternion)transform.quaternion.copy(rotation)
      else transform.rotation.set(0,rotation,0)
      transform.updateMatrix()
      items.push([transform.matrix.clone(),col])
    }
  }
  const box=batch('墙带与挑檐',new T.BoxGeometry(),new T.MeshLambertMaterial())
  const metal=batch('钢管栏杆',new T.CylinderGeometry(.5,.5,1,6,1,true),new T.MeshLambertMaterial())
  const rod=(x,y,z,dx,dy,dz,r)=>{
    const v=new T.Vector3(dx,dy,dz),length=v.length()
    metal(white,x,y,z,r,length,r,new T.Quaternion().setFromUnitVectors(axis,v.normalize()))
  }
  const drums=texture(512,1024,(c,w,h)=>{
    const rnd=randomSource(691)
    c.fillStyle='#fffbf7';c.fillRect(0,0,w,h)
    for(let j=0;j<21;j++){
      const y=j*h/21
      c.fillStyle='#695950a8';c.fillRect(0,y,w,1.45)
      c.fillStyle='#f9f4ea';c.fillRect(0,y+1.5,w,1.32)
      c.fillStyle='#624e434d';c.fillRect((j%2===0 ? .24 : .72)*w,y,1.3,h/21)
    }
    grain(c,w,h,rnd,13)
  })
  const column=batch('分段石柱',new T.CylinderGeometry(.5,.5,1,20),new T.MeshLambertMaterial({map:drums}))
  const collar=batch('柱脚与柱帽',new T.CylinderGeometry(.5,.5,1,14),new T.MeshLambertMaterial())
  const bush=batch('花槽',new T.IcosahedronGeometry(.5,0),new T.MeshLambertMaterial({flatShading:true}))
  const ivy=batch('垂枝与花丛',new T.PlaneGeometry(),new T.MeshLambertMaterial({
    map:texture(1024,256,creepers),alphaTest:.44,side:T.DoubleSide
  }))
  const glassMap=texture(1536,256,windows)
  const wallMap=texture(512,512,stonework)
  function facade(map,name,glazed=false,color=0xffffff){
    const xyz=[],uv=[],rgb=[],index=[]
    // Texture offsets and mullion counts vary by panel. Number rooms
    // independently so a single office lights up across all of its panes.
    const roomBay=[],roomRow=[],nextBay=new Map()
    function panel(x,y,z,width,height,angle,repeat,tint,rooms=1,shift=Math.floor(rng()*6)/6){
      const first=xyz.length/3,sin=Math.sin(angle),cos=Math.cos(angle)
      if(glazed){
        const storey=floors.findLastIndex(base=>base<=y)
        const side=(Math.round(angle*2/PI)+4)%4
        const row=rooms===0?-1:rowOffset+storey*4+side
        const start=nextBay.get(row)??0,end=start+rooms
        roomRow.push(row,row,row,row)
        roomBay.push(start,end,end,start)
        nextBay.set(row,Math.ceil(end))
      }
      for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
        xyz.push(x+width*(u-.5)*cos,y+height*(v-.5),z-width*(u-.5)*sin)
        uv.push(shift+repeat*u,glazed?v:v*height/5.12)
        const shade=tint*(v ? .77 : 1)
        rgb.push(shade,shade,shade)
      }
      index.push(first,first+1,first+2,first,first+2,first+3)
      return shift
    }
    // Horizontal returns share the stone atlas and the wall draw call.
    // A shade at each edge gives a gradual transition under deep eaves.
    function paving(x1,x2,z1,z2,y,near,far){
      const first=xyz.length/3
      for(const [x,z,light] of [[x1,z1,near],[x1,z2,far],[x2,z2,far],[x2,z1,near]]){
        xyz.push(x,y,z)
        uv.push(x/5.12,z/10.24)
        rgb.push(light,light,light)
      }
      index.push(first,first+1,first+2,first,first+2,first+3)
    }
    function finish(){
      if(!index.length)return
      const g=new T.BufferGeometry()
      for(const [key,data,n] of [['position',xyz,3],['uv',uv,2],['color',rgb,3]])
        g.setAttribute(key,new T.Float32BufferAttribute(data,n))
      g.setIndex(index);g.computeVertexNormals()
      const mesh=new T.Mesh(g,new T.MeshLambertMaterial({color,map,vertexColors:true}))
      if(glazed){
        g.setAttribute('roomBay',new T.Float32BufferAttribute(roomBay,1))
        g.setAttribute('roomRow',new T.Float32BufferAttribute(roomRow,1))
        mesh.material.userData.campusWindows='facade'
      }
      mesh.receiveShadow=true
      mesh.name=title+' · '+name;group.add(mesh)
    }
    return {panel,paving,finish,color}
  }
  const panes=facade(glassMap,'湖景窗格',true),clad=facade(wallMap,'花岗岩面砖')

  // Optional low-contrast finish for sheltered walls. Keep the paving
  // and fascia on their original granite map.
  const limestone=limestoneColor==null?null:facade(
    texture(512,512,(c,w,h)=>stonework(c,w,h,true)),'暖白石材',false,limestoneColor)

  // Local t is distance along a facade, d the horizontal outward normal.
  function side(a){
    const sn=Math.round(Math.sin(a)),cs=Math.round(Math.cos(a))
    const pos=(t,d)=>[cs*t+sn*d,cs*d-sn*t]
    const piece=(col,t,y,d,w,h,depth)=>{
      const [x,z]=pos(t,d)
      box(col,x,y,z,w,h,depth,a)
    }
    function panel(surface,t,y,d,w,h,n,tint,rooms,shift){
      const [x,z]=pos(t,d)
      return surface.panel(x,y,z,w,h,a,n,tint,rooms,shift)
    }
    function guard(from,to,d,y){
      const [x,z]=pos((from+to)/2,d),count=Math.ceil((to-from)/2.7)
      for(let i=0;i<4;i++)rod(x,y+.379+.258*i,z,cs*(to-from),0,-sn*(to-from),railScale*(i===3 ? .088 : .061))
      for(let j=0;j<=count;j++){
        const [u,v]=pos(from+(to-from)*j/count,d)
        rod(u,y+.584,v,0,1.171,0,.075*railScale)
      }
    }
    function glazing(from,to,d,y,h,n,tint=.94,rooms=1,stoneMullions=true){
      const w=to-from,t=(to+from)/2
      panel(panes,t,y,d,w,h,n/6,tint,rooms)
      for(let j=0;j<=n;j++){
        const p=from+j*w/n
        piece(frame,p,y,d+.035,.11,h+.044,.124)
        if(stoneMullions&&j%2===0)piece(stone,p,y,d+.125,.294,h+.081,.273)
      }
      for(const off of [-.5,.202,.5])piece(frame,t,y+off*h,d+.05,w,.094,.137)
      piece(soffit,t,y+h*.5+.126,d+.106,w,.19,.42)
      piece(cap,t,y-h*.5-.091,d+.17,w,.144,.51)
    }
    function planter(t,d,y,len,trail=false){
      piece(soffit,t,y+.302,d-.36,len,.61,.84)
      piece(stone,t,y+.59,d-.36,len+.11,.095,.966)
      for(let j=0;j<len;j+=.63){
        const [x,z]=pos(t-len/2+j+.22,d-.35)
        bush([0x557342,0x365b39,0x768b4d][j*10%3|0],x,y+.73,z,.997,.645+rng()*.39,.91,rng()*PI)
      }
      const n=Math.max(1,Math.round(len/6))
      for(let j=0;j<n;j++){
        const h=trail?2.96:1.32,[x,z]=pos(t-len/2+len*(j+.5)/n,d+.316)
        ivy(0xffffff,x,y+.89-h/2,z,len/n,h,1,a)
      }
    }
    return {piece,panel,guard,glazing,planter}
  }
  function finish(){
    panes.finish();clad.finish();limestone?.finish()
    const tint=new T.Color()
    for(const {name,g,material,items} of batches){
      if(!items.length)continue
      const mesh=new T.InstancedMesh(g,material,items.length)
      mesh.name=title+' · '+name
      items.forEach(([m,col],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,tint.setHex(col))})
      mesh.castShadow=g.type!=='PlaneGeometry'
      mesh.receiveShadow=true
      group.add(mesh)
    }
  }
  return {rng,texture,box,column,collar,bush,side,panes,clad,limestone,finish}
}
