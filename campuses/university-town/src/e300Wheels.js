import * as T from 'three'
import {wheelAxle,parts,shadow} from './vehicleParts.js'
import {front,rear,radius} from './e300Shape.js'
import {star} from './e300Star.js'

const {PI,sin,cos}=Math
const silver=0xd6d9dd,chrome=0xeff2f5,steel=0x787d83,graphite=0x35383e,black=0x141619

// Sections are drawn in millimetres from the inner bead to the machined face.
function lathe(batch,color,profile,n=64){
  const g=new T.LatheGeometry(profile.map(([x,r])=>new T.Vector2(r*.001,x*.001)),n)
  g.normalizeNormals()
  batch.add(g,color,0,0,0,[0,0,-PI/2])
}

function tyre(wheel){
  const rubber=parts(wheel,'E 300 · 低扁平比轮胎',.01)
  const r=radius*1000
  const wall=[[100,241],[109,253],[114,269],[116,290],[115,308],
    [110,326],[102,r-8],[93,r-2],[82,r-1]]
  const grooves=[-63,-21,21,63].flatMap(x=>[[x-5,r],[x-3,r-6],[x+3,r-6],[x+5,r]])
  lathe(rubber,0x17191d,[...wall.map(([x,r])=>[-x,r]),...grooves,...wall.reverse()])
  lathe(rubber,0x232529,[[115,280],[116,278],[114,275]])
  rubber.finish().material.roughness=.82
}

function spokes(rim){
  // Ten pairs are milled out of a dark barrel. A narrower bright face
  // follows each arm, leaving a graphite return along both bevels.
  for(const s of [-1,1]){
    const blade=(color,shape,x,d,b)=>{
      const profile=new T.Shape(shape.map(([r,t])=>new T.Vector2(.001*r,.001*s*t)))
      const g=new T.ExtrudeGeometry(profile,{depth:d,bevelThickness:b,bevelSize:b,bevelSegments:1})
      g.rotateX(PI/2).rotateZ(PI/2)
      g.applyMatrix4(new T.Matrix4().makeShear(0,0,.049,0,0,0))
      for(let i=0;i<10;i++)rim.add(g.clone(),color,x,0,0,[i*PI/5,0,0])
    }
    blade(graphite,[[72,2],[107,6],[184,21],[232,25],[230,52],[187,42],[108,22],[72,17]],
      .065,.024,.0016)
    blade(silver,[[74,3],[108,8],[188,25],[233,29],[230,45],[185,36],[108,19],[73,15]],
      .088,.004,.0012)
  }
}

function alloyWheel(){
  const wheel=new T.Group()
  wheel.name='合金轮毂'
  tyre(wheel)
  const rim=parts(wheel,'E 300 · 19 英寸双色多辐轮毂',.49)
  const disc=(c,a,b,r,n=48)=>rim.line(c,[a,0,0],[b,0,0],r,r,n)
  lathe(rim,graphite,[[92,229],[81,223],[-90,224],[-101,230],[-101,241],[-97,244]])
  lathe(rim,chrome,[[102,245],[106,246],[109,244],[110,240],[109,236],[105,234],[100,232],[92,229]])
  lathe(rim,black,[[108,236],[107,234],[105,233]])
  disc(0x35393e,.002,.029,.175,64)
  lathe(rim,steel,[[29,174],[30,171],[30,96],[29,92]])
  for(const r of [105,137,158,167])lathe(rim,0x686c71,[[30.2,r+1],[30.2,r]],48)
  disc(0x43464b,-.074,.061,.089)
  spokes(rim)
  lathe(rim,graphite,[[57,83],[76,83],[89,81],[92,78],[91,41]],48)
  lathe(rim,silver,[[89,80],[94,76],[95,70],[94,65],[94,44],[96,37]],48)
  disc(black,.079,.097,.037)
  lathe(rim,chrome,[[94,40],[97.5,39],[97.5,36],[96,35]],40)
  star(rim,.098,0,0,.032,[0,PI/2,0])
  for(let i=0;i<5;i++){
    const a=(2*i+1)*PI/5,y=.056*cos(a),z=.056*sin(a)
    rim.line(black,[.093,y,z],[.095,y,z],.0125,.0115,16)
    rim.line(steel,[.095,y,z],[.099,y,z],.008,.0075,6)
  }
  rim.line(black,[.088,-.216,.071],[.103,-.206,.068],.004)
  rim.finish().material.roughness=.26
  return wheel
}

export function e300Wheels(body,studio){
  const template=alloyWheel(),axles=[]
  for(const s of [-1,1])for(const z of [front,rear]){
    const axle=wheelAxle(body,s*(z===front?.817:.824),radius,z,.082)
    const wheel=template.clone()
    if(s<0)wheel.rotation.y=PI
    axle.add(wheel)
    const caliper=parts(axle,'制动卡钳',.34)
    const end=z===front?1:-1
    caliper.box(graphite,s*.012,0,end*.176,.065,.128,.041,.014)
    caliper.box(steel,s*.046,0,end*.154,.026,.115,.067,.012)
    caliper.box(0x43454a,s*.059,0,end*.151,.003,.078,.025,.001)
    caliper.box(chrome,s*.061,0,end*.151,.002,.057,.003)
    caliper.finish()
    const shade=shadow(axle,.78,1)
    shade.position.y=.013-radius
    if(studio)shade.material.color.setScalar(.04)
    axles.push({axle,wheel,z})
  }
  return ({steer=0,distance=0})=>{
    const tangent=Math.tan(steer),curvature=tangent/(rear-front)
    for(const {axle,wheel,z} of axles){
      wheel.rotation.x=-distance/radius
      if(z===front)axle.rotation.y=Math.atan2(tangent,1+axle.position.x*curvature)
    }
  }
}
