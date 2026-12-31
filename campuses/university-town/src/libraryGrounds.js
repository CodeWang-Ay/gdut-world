import {arcadeTrees,roundBeds,teachingPalms} from './teachingArcade.js'
import {lecturePlaza,onLecturePlaza,paintLecturePlaza} from './lecturePlaza.js'
import {hallWest} from './teachingShift.js'
import {lakeRailBlocked} from './libraryLakeSteps.js'
import {buildGardenWalks,gardenHeight} from './libraryGarden.js'
import {buildLibraryTerrace,terraceHeight} from './libraryTerrace.js'
import {plantLibraryGarden} from './libraryPlanting.js'
import * as T from 'three'
import {hallKit} from './campusHallKit.js'
import {paint,grain,randomSource} from './materials.js'
import {palms} from './palms.js'
import {valleyPaving,westCornerPalms} from './valleyPaving.js'
import {libraryPlaza,lakeSteps} from './libraryGardenPlan.js'
import {inside} from './campusPlan.js'

const plazaLevel=.039
export function plazaHeight(x,z){
  return onLecturePlaza(x,z)||inside(x,z,libraryPlaza)?plazaLevel:0
}

// Keep the paving pattern in campus metres, including where the west
// apron is cut back diagonally to meet the narrow arm of the lake.
function pave(group,name,polygon,width,draw){
  const x0=Math.min(...polygon.map(p=>p[0])),z0=Math.min(...polygon.map(p=>p[1]))
  const w=Math.max(...polygon.map(p=>p[0]))-x0,d=Math.max(...polygon.map(p=>p[1]))-z0
  const h=Math.round(width*d/w)
  const map=typeof document==='undefined'?null:paint(width,h,(c,W,H)=>{
    c.scale(W/w,H/d);c.translate(-x0,-z0)
    draw(c)
    const rnd=randomSource(6822)
    c.lineWidth=.044;c.strokeStyle='#2f343d49'
    c.beginPath()
    for(let i=x0;i<x0+w;i+=1.15){c.moveTo(i,z0);c.lineTo(i,z0+d)}
    for(let i=z0;i<z0+d;i+=.92){c.moveTo(x0,i);c.lineTo(x0+w,i)}
    c.stroke()
    grain(c,W,H,rnd,16)
  })
  const g=new T.ShapeGeometry(new T.Shape(polygon.map(([x,z])=>new T.Vector2(x,-z)))).rotateX(-Math.PI/2)
  const uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)-x0)/w,1+(uv.getY(i)+z0)/d)
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({map}))
  mesh.position.y=plazaLevel;mesh.name=name;mesh.receiveShadow=true;group.add(mesh)
  return {map,x0,z0,w,d}
}
function plaza(c){
  c.fillStyle='#cdc9c0';c.fillRect(990,660,265,127)
  for(let z=675;z<786;z+=2.76){
    c.fillStyle='#b7b7af';c.fillRect(990,z,265,.91)
  }
  for(const x of [1042,1059,1171,1214])for(const s of [0,1]){
    c.fillStyle='#908d88';c.fillRect(x+s*.42,675,.14,100)
  }
  for(const z of [707,726,745]){
    c.fillStyle='#afada9';c.fillRect(1000,z-4.15,255,8.3)
    c.fillStyle='#dbd7cd'
    for(const s of [-1,1])c.fillRect(1000,z+s*4.15,255,.31)
    for(let x=1012;x<1240;x+=8)c.fillRect(x,z-4,.16,8)
  }
  for(const x of [1092,1115,1138]){
    c.fillStyle='#aca8a1';c.fillRect(x-4,675,8,111)
    c.fillStyle='#e6e2d5'
    for(const s of [-1,1])c.fillRect(x+s*4,675,.32,111)
  }
  // Two strips of pale granite carry the southern stair axes to the lawns.
  for(const {x,z,width} of lakeSteps){
    c.fillStyle='#b8b5ac';c.fillRect(x-width/2,767,width,z-767)
    for(const side of [-1,1]){
      c.fillStyle='#dedbd0';c.fillRect(x+side*width/2-.13,767,.26,z-767)
    }
  }
  c.fillStyle='#aa9080';c.fillRect(1226,675,12,100)
  c.fillStyle='#d4cfc0'
  for(let z=677;z<770;z+=5.52)c.fillRect(1226,z,12,.28)
}

export function buildLibraryGrounds(scene){
  const k=hallKit(scene,'图书馆 · 东西广场与湖岸',0,0)
  const {out,box,cyl,shadow,solid,sign,line}=k
  const atlas=pave(k.group,'图书馆 · 条石铺地',libraryPlaza,2048,plaza)
  pave(k.group,'大教室 · 圆环广场',lecturePlaza,1152,paintLecturePlaza)
  for(const [x,z] of roundBeds){
    k.column(0xb4a796,x,.27,z,3.14,.48,3.14)
    cyl(0xe3dac8,x,.51,z,3.22,.16,3.22)
    cyl(0x546437,x,.6,z,2.71,.05,2.71)
    shadow(x,.059,z,4.6,4.6)
    solid(x,z,2.67,2.67)
  }
  // Flush tree grates leave the aisles clear between the raised planters.
  for(const [x,z] of [...arcadeTrees,...teachingPalms]){
    if(!onLecturePlaza(x,z)||roundBeds.some(([u,v])=>x===u&&z===v))continue
    box(0xb3a893,x,.041,z,1.86,.048,1.86)
    box(0x554936,x,.065,z,1.56,.012,1.56)
    for(const side of [-1,1])for(let i=-3;i<=3;i++){
      box(0x616355,x+side*.6,.078,z+i*.22,.4,.026,.16)
      box(0x616355,x+i*.11,.078,z+side*.6,.08,.026,.4)
    }
  }
  k.floor([[1105,654],[1137,654],[1137,673],[1105,673]],.033,'#d3cbbd')
  k.floor([[1109,751],[1109,771],[1121,771],[1121,751]],.032,'#c0b9ae')
  const positions=valleyPaving(k)
  for(const x of [1174,1187,1200,1213,1226])positions.push([x,683])
  positions.push(...teachingPalms,...westCornerPalms)
  const avenue=palms(scene,'图书馆 · 棕榈步道',positions)
  // Benches and small shaded seats, kept off the central stair axes.
  function bench(x,z,s){
    for(let j=-2;j<=2;j++)box(0x955f40,x,.49,z+j*.117,2.78,.081,.098)
    for(const a of [-1,1]){
      out(0x807b6f,x+a*1.07,.24,z,.22,.46,.64)
      box(0x555a53,x+a*1.07,.69,z+s*.28,.075,.59,.078)
    }
    for(const y of [.72,.9])box(0xa16f49,x,y,z+s*.28,2.78,.14,.06)
    shadow(x,.061,z,4.58,1.7);solid(x,z,2.79,.65)
  }
  for(const x of [1180,1203,1226]){
    bench(x,688,-1)
    bench(x,751,1)
    for(const z of [691,750]){
      cyl(0x75776e,x+3,.41,z,.49,.78,.49)
      cyl(0x45565b,x+3,3.29,z,.14,6.33,.14)
      for(const side of [-1,1]){
        line(0x43595b,[x+3,5.76,z],[x+3+side*1.32,6.56,z],.074)
        box(0xfff1cb,x+3+side*1.31,6.58,z,.92,.17,.43)
      }
      solid(x+3,z,.41,.41)
    }
  }
  // Keep the north sign beside the through aisle to the Innovation Valley.
  for(const [x,z,a] of [[1101.5,671,Math.PI],[1121,768,0],[1181,732,Math.PI/2],[1046,719,-Math.PI/2]]){
    const base=terraceHeight(x,z)
    out(0x345559,x,base+1.05,z,3.24,2.04,.27,a)
    const mainEntrance=x===1181
    sign(x+.15*Math.sin(a),base+1.26,z+.15*Math.cos(a),3.16,.89,a,
      mainEntrance?'图书馆正门':'图书馆',mainEntrance?'MAIN ENTRANCE':'LIBRARY','#284d53')
    if(a===Math.PI)sign(x,1.26,z+.15,3.16,.89,0,'↑  工大创谷','INNOVATION VALLEY','#284d53')
    solid(x,z,Math.abs(Math.cos(a))>0.5?3.24:.27,Math.abs(Math.sin(a))>.5?3.24:.27)
  }
  buildGardenWalks(k)
  const {trees}=plantLibraryGarden(k)
  trees.push(...buildLibraryTerrace(k,atlas))
  // Keep the shade tree on the paved island between 教五 and the cycle turn.
  const x=1021.55,z=633.24
  box(0xd7d3bb,x,.15,z,2.42,.145,2.42)
  box(0x71803d,x,.234,z,2.1,.038,2.1)
  trees.push({x,z,y:.16,h:7.7})
  solid(x,z,.56,.56)
  k.finish()
  return {trees,height:(x,z)=>gardenHeight(x,z)||terraceHeight(x,z),
    blocked:(x,z,r)=>x>988&&x<hallWest&&z>460&&z<885&&(lakeRailBlocked(x,z,r)||k.blocked(x,z,r)||avenue.blocked(x,z,r))}
}
