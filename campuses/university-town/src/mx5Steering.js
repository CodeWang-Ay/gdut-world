import * as T from 'three'
import {node,parts,patch} from './vehicleParts.js'
import {finishTrim} from './cabinTrim.js'

const {PI,cos,sin}=Math
const black=0x0d0e11,ink=0x1a1b20,leather=0x282a30,steel=0x787f87,silver=0xd3d7da

// The grain follows both angles of the torus so that it wraps continuously
// around the rim and stays fixed to the lacquer while the driver steers.
function wood(wheel){
  const rim=parts(wheel,'MX-5 · 红棕色实木轮圈',.045)
  rim.add(new T.TorusGeometry(.166,.015,28,128).scale(1,1,1.1),0x9d461b,0,0,0)
  finishTrim(rim,.19,.65,`
    vec3 p=localTrim;
    float a=atan(p.y,p.x);
    float t=atan(p.z/1.1,length(p.xy)-.166);
    float u=t+.031*sin(3.*a+2.*t)+.015*sin(7.*a-3.*t);
    float rings=11.*u+1.15*sin(3.*u+2.*a);
    float fine=47.*u+2.*sin(7.*u+4.*a)+.43*sin(19.*a);
    float stripes=.84+.18*sin(rings)+.1*sin(4.*u-2.*a);
    stripes+=(.11*sin(fine)+.055*sin(2.*fine+5.*a))*(1.-smoothstep(.7,2.7,fwidth(fine)));
    outgoingLight*=vec3(stripes,.92*stripes+.04,.8*stripes+.11);
    vec3 eye=normalize(vViewPosition);
    vec3 r=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
    float sky=smoothstep(.42,.72,r.y);
    float strip=1.-smoothstep(.018,.105,abs(r.y-.57));
    float gloss=.04+.2*pow(1.-clamp(dot(normal,eye),0.,1.),3.);
    outgoingLight+=vec3(.91,.94,1.)*gloss*(sky+5.*strip);
  `)
}

// The remaining profiles and switch legends are in the wheel plane, in mm.
function panel(batch,color,points,top,depth,r){
  const shape=new T.Shape()
  const near=(a,b)=>[.81*a[0]+.19*b[0],.81*a[1]+.19*b[1]]
  shape.moveTo(...near(points[0],points.at(-1)))
  for(const [i,p] of points.entries()){
    const q=points[(i+1)%points.length]
    shape.quadraticCurveTo(...p,...near(p,q))
    shape.lineTo(...near(q,p))
  }
  const g=new T.ExtrudeGeometry(shape,{depth:depth-2*r,bevelThickness:r,bevelSize:r,
    bevelSegments:2,curveSegments:3})
  batch.add(g,color,0,0,top-depth+r)
}

function airbag(trim,metal){
  const profile=[[42,-43],[52,-30],[61,-16],[65,-2],[65,12],[64,19],[62,24],
    [59,28],[56,29],[52,30],[43,30.3],[39,29.7],[35,28.5],[29,28],[0,28]]
  const g=new T.LatheGeometry(profile.map(([r,z])=>new T.Vector2(r,z)),80)
  g.normalizeNormals()
  trim.add(g,leather,0,-11,0,[PI/2,0,0])
  const ring=(batch,c,z,r,t)=>batch.add(new T.TorusGeometry(r,t,6,80),c,0,-11,z)
  ring(trim,black,12,65,1.15)
  ring(metal,silver,14,64.9,.88)
  ring(trim,ink,28.6,57.8,.65)
  for(let i=0;i<96;i++)patch(trim,0x69696a,1,1,(u,v)=>{
    const a=2*PI*(i+.67*u)/96,r=56.4+.62*v
    return [r*cos(a),r*sin(a)-11,29.35]
  })

  // Raised chrome oval and the two tapered wings meet over the recessed pad.
  const oval=new T.Shape(),hole=new T.Path()
  oval.absellipse(0,0,24.3,21.3,0,2*PI,false)
  hole.absellipse(0,0,21.8,18.8,0,2*PI,true)
  oval.holes.push(hole)
  const wing=new T.Shape()
  wing.moveTo(-22,10)
  wing.bezierCurveTo(-15,5.6,-3,5.7,0,-2.2)
  wing.bezierCurveTo(3,5.7,15,5.6,22,10)
  wing.lineTo(22,5.8)
  wing.bezierCurveTo(14,.7,3,2.3,0,-9)
  wing.bezierCurveTo(-3,2.3,-14,.7,-22,5.8)
  wing.closePath()
  for(const shape of [oval,wing]){
    metal.add(new T.ExtrudeGeometry(shape,{depth:1.7,bevelThickness:.87,bevelSize:.82,
      bevelSegments:2,curveSegments:20}),0xf1f3f4,0,-10,28.45)
  }
}

function spokes(trim,metal,s){
  const mirror=p=>p.map(([x,y])=>[x*s,y])
  // Paired aluminium rails leave the opening in the lower spoke clear.
  panel(trim,ink,mirror([[25,-61],[47,-55],[19,-149],[14,-148]]),6,20,3.4)
  panel(metal,silver,mirror([[28,-62],[44,-57],[18,-142],[13,-142]]),10,9,2.2)
  metal.line(steel,[s*44,-60,9],[s*18,-142,9],1.35,.95)
  if(s>0){
    panel(trim,ink,[[-42,-142],[0,-138],[42,-142],[29,-153],[0,-157],[-29,-153]],10.5,24,3.3)
    panel(metal,silver,[[-18,-125],[18,-125],[16,-144],[-16,-144]],11,12,1.6)
    metal.box(0xe4e5e6,0,-135,11.5,25,13,2,.7)
  }
  // Thumb grips return around the wood. The scalloped tops clear the dials.
  const arm=[[39,15],[65,7],[97,-3],[131,-4],[143,2],[150,28],
    [157,26],[157,-37],[146,-50],[121,-43],[82,-45],[41,-57]]
  panel(trim,leather,mirror(arm),10,29,5.2)
  panel(metal,silver,mirror([[48,13],[76,4],[120,-3],[132,-7],[136,-37],[53,-46]]),14,12,2.3)
  panel(trim,black,mirror([[56,0],[117,-6],[126,-9],[128,-33],[56,-40]]),15.2,6,1.5)
  // Individual rockers and their cast shadows under the silver surround.
  for(const x of [79,109]){
    const h=x===79?10:8
    for(let j=-1;j<=1;j++)trim.box(0x303137,s*x,-21+j*(h+1),15.4,28.8,h,4,.84)
  }
  metal.box(steel,s*94,-31,17,1.1,8,1,.4)
  if(s<0)for(const x of [79,105]){
    trim.box(black,-x,-51,2,26,13,10,1.2)
    trim.box(leather,-x,-51,7,24,11,3,1)
  }
}

// One alpha atlas for the switch symbols and the two stamped inscriptions.
function labels(wheel){
  if(typeof document==='undefined')return
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=640
  const c=canvas.getContext('2d'),xyz=[],uv=[],faces=[]
  c.textAlign='center';c.textBaseline='middle'
  c.lineWidth=.72;c.lineCap='round'
  c.fillStyle=c.strokeStyle='#edeef2'
  function mark(x,y,z,w,h,draw){
    const cx=512+x*3.6,cy=64-y*3.6,i=xyz.length/3
    c.save();c.translate(cx,cy);c.scale(3.6,3.6);draw();c.restore()
    for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      const a=u*w/2,b=v*h/2
      xyz.push((x+a)*.001,(y+b)*.001,z*.001)
      uv.push((cx+a*3.6)/canvas.width,1-(cy-b*3.6)/canvas.height)
    }
    faces.push(i,i+1,i+2,i,i+2,i+3)
  }
  for(const [x,y,text] of [[-79,-10,'▶▶│'],[-79,-21,'INFO'],[-79,-32,'│◀◀'],[79,-10,'ON'],
    [79,-32,'OFF/CAN'],[109,-12,'RES/+'],[109,-30,'SET/−']]){
    mark(x,y,17.65,27,8,()=>{
      c.font='600 5px Arial';c.fillText(text,0,.4,24)
    })
  }
  for(const [i,text] of ['+','×','−'].entries())mark(-109,-12-9*i,17.65,18,8,()=>{
    c.beginPath();c.moveTo(-6,-1);c.lineTo(-4,-1);c.lineTo(-2,-2.6)
    c.lineTo(-2,2.6);c.lineTo(-4,1);c.lineTo(-6,1);c.closePath();c.fill()
    c.font='600 6px Arial';c.fillText(text,2.7,.4)
  })
  mark(79,-21,17.65,18,9,()=>{
    c.beginPath();c.arc(0,.6,3,.85*PI,2.15*PI)
    c.moveTo(0,.8);c.lineTo(1.2,-1);c.stroke()
  })
  for(const x of [-105,-79])mark(x,-51,8.8,19,10,()=>{
    c.rotate(x===-105?-.75:0)
    c.beginPath();c.arc(0,4.2,6,1.24*PI,1.76*PI);c.lineWidth=1.5;c.stroke()
    for(const side of [-1,1])c.fillRect(side*4-1.1,-.5,2.2,1.8)
  })
  for(const [y,z,color] of [[-59,30.9,'#111115'],[-135,12.8,'#70747c']]){
    mark(0,y,z,24,11,()=>{
      c.fillStyle=color;c.font='bold 4.5px Arial'
      c.fillText('SRS',0,-2.3);c.fillText('AIRBAG',0,2.3)
    })
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(faces)
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false}))
  mesh.name='MX-5 · 方向盘按键标识'
  wheel.add(mesh)
}

export function mx5Steering(cab,soft){
  const x=-.342,pivot=node(cab,'转向柱',x,.724,-.024)
  pivot.rotation.x=-.35
  soft.line(ink,[x,.602,-.27],[x,.708,-.052],.071,.044,32)
  const wheel=node(pivot,'方向盘')
  const trim=parts(wheel,'MX-5 · 真皮气囊与多功能按键',.03)
  const metal=parts(wheel,'MX-5 · 镀铬三辐方向盘与马自达标志',.55)
  wood(wheel)
  airbag(trim,metal)
  for(const s of [-1,1])spokes(trim,metal,s)
  finishTrim(trim,.68,.3,`
    vec3 cell=floor(localTrim*1750.);
    float grain=fract(52.982*fract(dot(cell,vec3(.06711,.00584,.09552))));
    outgoingLight*=.72+.25*grain;
  `).geometry.scale(.001,.001,.001)
  finishTrim(metal,.235,.78,`
    vec3 r=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
    outgoingLight+=vec3(.11,.12,.13)*smoothstep(-.12,.24,r.y);
  `).geometry.scale(.001,.001,.001)
  labels(wheel)
  return wheel
}
