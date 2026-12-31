import * as T from 'three'
import {parts} from './vehicleParts.js'

const {PI,cos,sin}=Math
const alloy=0xc3c6c9,polish=0xe9edee,steel=0x72767a,graphite=0x333639

// Wheel sections run from the inner bead across the tread towards the face.
// Dimensions are [axial offset, radius] in millimetres about the X axis.
function turn(batch,color,section,count=64){
  const path=section.map(([x,r])=>new T.Vector2(r/1000,x/1000))
  const g=new T.LatheGeometry(path,count)
  g.normalizeNormals()
  batch.add(g,color,0,0,0,[0,0,-PI/2])
}

function tyre(wheel){
  const rubber=parts(wheel,'195/50 R15 · 子午线轮胎',0)
  const side=[[85,191],[91,200],[96,216],[97.5,234],[96,251],
    [91,268],[85,277],[78,282],[68,283.5]]
  const tread=[[-45,284],[-43,279],[-40,279],[-38,284],
    [-4,284],[-2,279],[2,279],[4,284],
    [38,284],[40,279],[43,279],[45,284]]
  turn(rubber,0x17191c,[...side.map(([x,r])=>[-x,r]),...tread,...side.slice().reverse()])
  turn(rubber,0x222427,[[96.7,227],[97.5,225],[96.4,223]])
  rubber.finish().material.roughness=.81
}

function spokes(rim){
  // Each pair fans out from a common root, with a machined chamfer catching
  // the light along the two slim arms and a deeper seat at the outer lip.
  for(const s of [-1,1]){
    const shape=new T.Shape([[63,1],[75,3],[102,11],[166,30],[180,31],
      [180,48],[166,42],[102,24],[75,18],[63,17]].map(([r,t])=>new T.Vector2(r*.001,s*t*.001)))
    const g=new T.ExtrudeGeometry(shape,{depth:.017,bevelThickness:.0025,bevelSize:.002,bevelSegments:1})
    g.rotateX(PI/2).rotateZ(PI/2)
    g.applyMatrix4(new T.Matrix4().makeShear(0,0,-.047,0,0,0))
    for(let j=0;j<5;j++)rim.add(g.clone(),alloy,.0584,0,0,[2*PI*j/5,0,0])
  }
}

function buildWheel(){
  const wheel=new T.Group()
  wheel.name='合金轮毂'
  tyre(wheel)
  const rim=parts(wheel,'15 英寸 · 双五辐抛光铝轮毂',.52)
  // Open barrel with an inner return and a rolled, bright outer flange.
  turn(rim,graphite,[[66,176],[62,174],[39,172],[-84,181],[-89,185],[-89,193],[-84,194]])
  turn(rim,polish,[[86,193],[89,195],[92,194],[93,191],[93,188],[90,186],[83,185],[74,181],[66,176]])
  spokes(rim)
  const disc=(color,a,b,r,n=40)=>rim.line(color,[a,0,0],[b,0,0],r,r,n)
  disc(graphite,.012,.027,.126,56)
  turn(rim,steel,[[27,125],[28,124],[28,82],[27,81]],56)
  for(const r of [87,93,113,120])
    turn(rim,0x67696d,[[28.2,r+1],[28.2,r]],56)
  disc(0x4a4f54,-.064,.055,.072)
  turn(rim,alloy,[[51,70],[70,70],[74,68],[76,63],[75,58],[70,53],[69,30]],40)
  disc(0x24272b,.055,.072,.031)
  disc(polish,.072,.075,.028)
  disc(steel,.075,.076,.025)
  // Four recessed lug nuts on the NA's 100 mm bolt circle.
  for(let i=0;i<4;i++){
    const a=(i+.5)*PI/2,y=.05*cos(a),z=.05*sin(a)
    rim.line(0x222528,[.068,y,z],[.075,y,z],.014,.013,16)
    rim.line(polish,[.075,y,z],[.081,y,z],.0085,.008,6)
  }
  rim.line(0x16181a,[.07,-.18,0],[.086,-.164,0],.005,.004)
  rim.finish().material.roughness=.28
  return wheel
}

// Share immutable buffers across all four corners. The caliper steers with
// the axle but remains stationary as the disc and rim rotate past it.
let pattern
export function mx5Wheel(parent,side){
  pattern??=buildWheel()
  const wheel=pattern.clone()
  if(side<0)wheel.rotation.y=PI
  parent.add(wheel)
  const caliper=parts(parent,'制动卡钳',.3)
  caliper.box(0x50565b,.014*side,0,.135,.052,.092,.026,.009)
  caliper.box(0x777d82,.037*side,0,.116,.016,.081,.045,.007)
  caliper.box(graphite,.045*side,0,.116,.002,.048,.009)
  caliper.finish()
  return wheel
}
