import {loveGarden} from './valleyLoveGarden.js'
import {hexGarden} from './hexGarden.js'
import {paintWestCourts,westCourts} from './westValleyCourts.js'
import * as T from 'three'
import {paint,grain,randomSource} from './materials.js'
import {palmWalk} from './palmWalk.js'
import {courtY} from './thirdCourt.js'
import {palms} from './palms.js'

// World coordinates keep the paving, tree pits and furniture aligned. Pack
// only visible courts into one mesh, leaving the tiled corridors uncovered.
const courts=[
  [1032,486,1105,510],[1115,487,1139,510],[1190,486,1225,510],
  [1032,534,1105,564],[1190,534,1225,564],
  [1032,594,1105,611],[1190,594,1225,611]
]
function paving(c,w,h){
  c.save()
  c.scale(10,10);c.translate(-1030,-484)
  c.fillStyle='#568545';c.fillRect(1030,484,200,130)
  const sand='#d6cbb5'
  function path(points){
    c.beginPath()
    for(const [x,z] of points)c.lineTo(x,z)
  }
  // Interlocking hexagons across the northern lawn and café terrace.
  for(const [a,b] of [[1032,1105],[1115,1139]]){
    for(let i=0;i<=(b-a)/2.1;i++)for(let j=0;j<10;j++){
      const x=a+i*2.1,z=486+(j+i%2*.5)*2.425
      if(!(j===5||i%9===3||i%9===4&&j%4===1||j===2&&i%9<4))continue
      path(Array.from({length:6},(_,n)=>[x+1.38*Math.cos(n*Math.PI/3),z+1.38*Math.sin(n*Math.PI/3)]))
      c.fillStyle=(i+j)%3?sand:'#eee2cb';c.fill()
    }
  }
  paintWestCourts(c)
  for(const [a,b,d,e] of courts){
    c.strokeStyle='#c6bca5';c.lineWidth=.54;c.strokeRect(a,b,d-a,e-b)
    for(let i=1;i<8;i++){c.strokeStyle='#173f2511';c.lineWidth=i*.42;c.strokeRect(a,b,d-a,e-b)}
  }
  c.restore();grain(c,w,h,randomSource(339),24)
}

export function valleyGardens(k,tree){
  const pos=[],uv=[],indices=[]
  for(const [a,b,d,e] of courts){
    const n=pos.length/3
    for(const [x,z] of [[a,b],[a,e],[d,e],[d,b]]){
      pos.push(x,a===1190&&b===594?courtY+.08:.08,z);uv.push((x-1030)/200,1-(z-484)/130)
    }
    indices.push(n,n+1,n+2,n,n+2,n+3)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices)
  const map=typeof document==='undefined'?null:paint(2000,1300,paving)
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({map,color:map?0xffffff:0x568545}))
  mesh.name='工大创谷 · 内庭园路';k.group.add(mesh)
  for(const [x,z,h] of [
    [1042,494,10],[1053,502,8],[1062,491,9],[1073,504,12],[1084,495,8],[1094,503,9],
    [1193,490,11],[1220,504,10],
    [1043,560,13],[1052,559,15],[1061,556,15],[1080,551,8],[1089,557,17],
    [1196,559,13],[1205,561,10],[1219,540,9],[1219,550,12],
    [1049,601,26],[1084,605,25],[1073,597,11],[1098,605,8]
  ]){
    tree(x,z,h);k.solid(x,z,1.1,1.1)
  }
  const grove=[[1119,493],[1133,496],[1122,504]]
  loveGarden(k)
  hexGarden(k,tree)
  westCourts(k,grove)
  palmWalk(k,grove)
  palms(k.group,'创谷内庭棕榈',grove)
  for(const [x,z,scale=1] of grove){
    k.solid(x,z,1.4*scale,1.4*scale)
    k.shadow(x,.1,z,9*scale,8*scale)
  }
  for(const [x,z] of [[1048,492],[1068,498],[1086,491],[1118,489],[1136,489],[1118,508],[1136,508]]){
    k.cyl(0x705540,x,1.48,z,.13,2.9,.13)
    k.cyl(0x976847,x,.84,z,1.7,.13,1.7)
    k.cyl(0xeee0bd,x,2.76,z,3.9,.16,3.9)
    k.cyl(0xd2b894,x,2.9,z,2.4,.17,2.4)
    k.shadow(x,.1,z,6,6);k.solid(x,z,1.7,1.7)
  }
  {
    const x=1101,z=498,d=16
    for(let i=0;i<7;i++){
      k.box(0x998a78,x+i*.65,.16+i*.1,z,.65,.16+i*.2,d)
      k.box(0xffe4ae,x+i*.65-.26,.25+i*.2,z,.11,.03,d)
    }
    k.solid(x+2,z,4.55,d)
  }
}
