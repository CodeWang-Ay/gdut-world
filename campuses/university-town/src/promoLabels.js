import {plazaAxis} from './southPlazaGrid.js'
import {terraceY} from './complexSixth.js'
import * as T from 'three'
import {promoOrbits} from './promoTour.js'
import {academicBlocks,academicLabel,academicPinHeight,scienceHall} from './academicPlan.js'
import {teachingSites} from './teachingDirectory.js'
import {westSites} from './westDirectory.js'
import {eastBuildings,eastEightSite,facultyHomes,facultyStep,clinic,marketSite} from './eastDirectory.js'
import {campusGates} from './campusGates.js'
import {parkName,parkBridge,parkStop} from './parkPlan.js'
import {stadium,nantingGate} from './westRoads.js'
import {sportBounds} from './sportsPlan.js'
import {tennisRows} from './campusPlan.js'
import {teachingNodes} from './teachingRoads.js'
import {crossingName} from './crossingPlan.js'

// Share the map's roof anchors and short names. The intervals belong to
// neighbourhoods, not individual chapters, so labels survive a title change.
const windows={
  approach:[[7,15]],south:[[9.4,24],[207,217],[238,245]],library:[[20,56],[199,227]],
  teaching:[[51,55],[58,66],[183.1,190],[198,212],[222,227]],
  sports:[[70,100]],west:[[93,118]],park:[[110,125]],east:[[118,177]],
  bridge:[[175,180]],junction:[[179,184]],research:[[184,215]],hill:[[211,226]]
}
export const landmarks=[]
function place(area,name,x,z,y,style='main'){
  const width=20+[...name].reduce((w,ch)=>w+(ch===' '?4:ch.charCodeAt(0)<128?9:15),0)
  landmarks.push({area,name,x,y,z,style,width})
}
// Keep the anchors on their roofs while separating adjacent rows in
// portrait and when looking south along the central skywalk.
const roofOffsets={
  教五:[32,-20.5],科创实训楼:[-38,0],大教室:[-12,-10],
  实验四号楼:[-34,0],理学院:[-25,0],结构实验中心:[0,-11],环境生态研究院:[-12,-4],生物医药研究院:[0,14]
}
for(const block of academicBlocks){
  const [x,z,,,kind]=block
  const family=kind==='office'?'institute':block===scienceHall?'science':
    block[5].startsWith('工学')?'engineering':'lab'
  const [dx,dz]=roofOffsets[block[5]]??[0,0]
  place('research',academicLabel(block),x+dx,z+dz,academicPinHeight(block),family)
}
place('teaching','工大创谷',1127,550,24)
for(const {label,x,z,height} of teachingSites){
  const [dx,dz]=roofOffsets[label]??[0,0]
  place('teaching',label,x+dx,z+dz,height,'teaching')
}
place('south','行政楼',1207,1070,35.31)
place('south','综合楼',1207,997,terraceY)
place('south','南门广场',plazaAxis,1117,6)
place('south','湖上栈桥',1132,1075,2)
place('library','图书馆',1115,728,34)
place('sports','文化活动中心',880,531,22)
place('sports','体育馆',562,504,21)
place('sports','游泳池',614,583,4)
place('sports','网球场',tennisRows[1][0],tennisRows[1][1],4)
place('sports','板球场',stadium.x,stadium.z,5)
for(const [key,name] of Object.entries({north:'北田径场',south:'南田径场',a:'A 区篮球场',b:'B 区篮球场',c:'C 区篮球场',mini:'小足球场'})){
  const [l,r,n,s]=sportBounds[key]
  place(['a','mini','south'].includes(key)?'hill':'sports',name,(l+r)/2,(n+s)/2,7)
}
place('park',parkName,...parkStop,5)
place('park','湖上木桥',parkBridge.x,(parkBridge.north+parkBridge.south)/2,2)
place('bridge','广工天桥',1000,386,12)
place('junction',crossingName,...teachingNodes.art,.12)
place('east','一饭',1104,130,13)
place('east','二饭',858,290,14)
place('east','东区超市',marketSite[0],marketSite[1],11)
place('east','东八',1106,eastEightSite[1],24,'residence')
for(const block of eastBuildings){
  const home=facultyHomes.find(h=>h.site===block)
  const height=home?home.floors*facultyStep+2:block===clinic?13:24
  // Stagger adjacent roof pins along the length of the dormitories.
  const shift={东十二:12,东十三:-28,东十四:22,东一:-24,东二:-18}[block[5]]??0
  place('east',block[5],block[0]+shift,block[1],height,home||block===clinic?'main':'residence')
}
for(const {label,x,z,height} of westSites)place('west',label,x,z,height,label.endsWith('饭')?'main':'residence')
place('sports','南1门（南亭门）',nantingGate.x,nantingGate.z,5,'gate')
for(const gate of campusGates){
  const area={leisure:'approach',culture:'sports',teaching:'research'}[gate.region]??gate.region
  place(area,gate.key==='academicGate'?gate.name:gate.label,...gate.center,6,'gate')
}

function fade(t){
  const k=Math.min(1,Math.max(0,t))
  return k*k*(3-2*k)
}

// Nearby roofs sweep past each other on an orbit. Give the subject first
// choice of screen space, and fade the more distant pins into the skyline.
const circuits=promoOrbits.map(({name,start,end})=>({
  name,start,end,sites:[...landmarks].sort((a,b)=>Number(b.name===name)-Number(a.name===name))
}))

// Use screen space for type size, the camera for every anchor. A continuous
// opacity envelope avoids jumping between rows when labels come close.
export function projectNames(camera,time,width,height){
  const scale=Math.max(.71,Math.min(1.24,width/1180,height/700))
  const titleScale=Math.min(width/700,height/880)
  const visible=[],point=new T.Vector3()
  // On a low pass, keep the next opening readable. Distant pins fade
  // out before their buildings disappear behind the near facade.
  const low=1-fade((camera.position.y-11)/16)
  // Suppress roof labels while inside the two buildings.
  // The other tours have no scripted title or indoor intervals.
  const outside=time===null?1:fade(Math.max(14.4-time,time-20)/.85)
    *fade(Math.max(148-time,time-155.5)/1.2)
    *fade(Math.max(227-time,time-235.8)/1.15)
  if(!outside)return []
  const orbit=circuits.find(o=>time>o.start-2&&time<o.end+2)
  const focus=orbit?fade(Math.min(time-orbit.start+2,orbit.end+2-time)/2):0
  for(const site of orbit?.sites??landmarks){
    const window=time===null?null:windows[site.area].find(([a,b])=>time>a&&time<b)
    if(time!==null&&!window)continue
    point.set(site.x,site.y,site.z).applyMatrix4(camera.matrixWorldInverse)
    if(point.z>=-4)continue
    const rangeScale=site.style==='institute'?.94:site.area==='research'?.59:.36
    const range=fade((455-340*low+camera.position.y*rangeScale+point.z)/(106-62*low))
    if(!range)continue
    point.applyMatrix4(camera.projectionMatrix)
    const x=(point.x+1)*width/2,y=(1-point.y)*height/2
    const w=site.width*scale,h=29*scale
    const cy=y-32*scale
    const margin=Math.min(x-w/2,width-x-w/2,cy-h/2,height-y-5)
    let alpha=outside*range*fade(margin/(22*scale))
    if(window)alpha*=fade(Math.min(time-window[0],window[1]-time)/1.1)
    if(orbit&&site.name!==orbit.name)alpha*=1-focus*fade((camera.position.distanceTo(site)-115)/110)
    const titleSpace=Math.max(x-w/2-width*.061-585*titleScale,height*.84-142*titleScale-y)
    if(time>=10)alpha*=fade(titleSpace/(24*scale))
    if(!alpha)continue
    for(const other of visible){
      const gap=Math.max(Math.abs(x-other.x)-(w+other.w)/2,Math.abs(y-other.y)-h)
      alpha*=1-other.alpha*(1-fade((gap-2*scale)/(9*scale)))
    }
    if(alpha>.01)visible.push({site,x,y,w,alpha,scale})
  }
  return visible
}

const palette={
  main:['#153e49','#fffdf2'],residence:['#fffaf0','#143547'],
  teaching:['#e3f2f2','#143d48'],engineering:['#ccf2ff','#154358'],
  lab:['#eee6ff','#41356c'],science:['#d8f6df','#194933'],
  institute:['#fff1d6','#583b20'],gate:['#155e56','#fffcef']
}

// Bake the chips and leaders once. Only the vertex positions and opacity
// change during the flight, including while scrubbing or taking a photo.
function atlas(){
  const canvas=document.createElement('canvas')
  canvas.width=2048
  canvas.height=1024
  const ctx=canvas.getContext('2d'),cells=new Map()
  ctx.scale(2,2)
  ctx.font='600 15px "PingFang SC","Microsoft YaHei",sans-serif'
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  let u=0,v=0
  for(const site of landmarks){
    const [bg,fg]=palette[site.style],w=site.width
    if(u+w+12>1024){u=0;v+=60}
    cells.set(site,{u:u/1024,v:v/512,w:(w+12)/1024,h:60/512})
    ctx.save()
    ctx.translate(u+6,v+6)
    ctx.shadowColor='#001a3480'
    ctx.shadowBlur=6
    ctx.shadowOffsetY=2
    ctx.strokeStyle='#fffcef'
    ctx.lineWidth=1.4
    ctx.beginPath()
    ctx.moveTo(w/2,28)
    ctx.lineTo(w/2,46)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(w/2,46,3.7,0,Math.PI*2)
    ctx.fillStyle='#ffb34a'
    ctx.fill()
    ctx.stroke()
    ctx.beginPath()
    ctx.roundRect(.5,.5,w-1,28,8)
    ctx.fillStyle=bg
    ctx.fill()
    ctx.shadowColor='transparent'
    ctx.strokeStyle='#ffffffac'
    ctx.lineWidth=1
    ctx.stroke()
    ctx.fillStyle=fg
    ctx.fillText(site.name,w/2,15,w-14)
    ctx.restore()
    u+=w+12
  }
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  texture.flipY=false
  return {texture,cells}
}

export function promoLabels(scene){
  const {texture,cells}=atlas()
  const geometry=new T.BufferGeometry(),index=[]
  const attribute=(name,n)=>{
    const a=new T.BufferAttribute(new Float32Array(landmarks.length*4*n),n)
    a.setUsage(T.DynamicDrawUsage)
    geometry.setAttribute(name,a)
    return a
  }
  const pos=attribute('position',3),uv=attribute('uv',2),color=attribute('color',4)
  for(let i=0;i<landmarks.length*4;i+=4)index.push(i,i+2,i+1,i+1,i+2,i+3)
  geometry.setIndex(index)
  const mat=new T.MeshBasicMaterial({map:texture,transparent:true,vertexColors:true,depthTest:false,depthWrite:false})
  const mesh=new T.Mesh(geometry,mat)
  mesh.renderOrder=1
  mesh.frustumCulled=false
  scene.add(mesh)
  function update(camera,time,width,height,visible=true){
    mesh.visible=visible
    if(!visible)return
    let i=0
    for(const {site,x,y,w,alpha,scale} of projectNames(camera,time,width,height)){
      const cell=cells.get(site)
      for(let j=0;j<4;j++){
        const a=j%2,b=j>>1
        pos.setXYZ(i,2*(x+(a-.5)*(w+12*scale))/width-1,1-2*(y+(b*60-52)*scale)/height,0)
        uv.setXY(i,cell.u+a*cell.w,cell.v+b*cell.h)
        color.setXYZW(i++,1,1,1,alpha)
      }
    }
    // A zero-length draw still prepares the shader and atlas on the
    // opening frame, before the first pins fade in over the gate.
    geometry.setDrawRange(0,i/4*6)
    if(i)pos.needsUpdate=uv.needsUpdate=color.needsUpdate=true
  }
  function dispose(){
    geometry.dispose()
    mat.dispose()
    texture.dispose()
  }
  return {update,dispose}
}
