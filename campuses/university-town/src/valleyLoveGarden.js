import * as T from 'three'
import {paint} from './materials.js'
import {landmarkLights} from './landmarkLights.js'

const nightName='创谷 · 草坪夜灯'

// Local outlines for the freestanding, burgundy channel letters. The same
// contours drive both the thick shell and the illuminated front edge.
function gardenSign(k,lights){
  const x=1208.37,z=555.23,y=.19
  function polygon(points){
    return new T.Shape(points.map(([a,b])=>new T.Vector2(a,b)))
  }
  const i=polygon([[0,0],[.21,0],[.21,1.1],[0,1.1]])
  const heart=new T.Shape()
  heart.moveTo(1.05,0)
  heart.bezierCurveTo(.72,.36,.4,.56,.45,.84)
  heart.bezierCurveTo(.52,1.21,.92,1.18,1.05,.92)
  heart.bezierCurveTo(1.24,1.18,1.62,1.21,1.65,.84)
  heart.bezierCurveTo(1.7,.54,1.34,.29,1.05,0)
  const g=new T.Shape()
  g.moveTo(2.87,.81);g.bezierCurveTo(2.68,1.33,1.84,1.18,1.89,.54)
  g.bezierCurveTo(1.89,-.13,2.55,-.08,2.87,.1)
  g.lineTo(2.87,.62);g.lineTo(2.38,.62);g.lineTo(2.38,.43)
  g.lineTo(2.66,.43);g.lineTo(2.66,.25)
  g.bezierCurveTo(2.32,.08,2.09,.28,2.11,.56)
  g.bezierCurveTo(2.11,.92,2.49,1.02,2.67,.74);g.closePath()
  const d=new T.Shape()
  d.moveTo(3.08,0);d.lineTo(3.08,1.1);d.lineTo(3.48,1.1)
  d.bezierCurveTo(4.19,1.1,4.19,0,3.48,0);d.closePath()
  const hole=new T.Path()
  hole.moveTo(3.3,.21);hole.lineTo(3.48,.21)
  hole.bezierCurveTo(3.87,.21,3.87,.89,3.48,.89);hole.lineTo(3.3,.89);hole.closePath()
  d.holes.push(hole)
  const u=new T.Shape()
  u.moveTo(4.2,1.1);u.lineTo(4.2,.4)
  u.bezierCurveTo(4.2,-.17,5.14,-.17,5.14,.4)
  u.lineTo(5.14,1.1);u.lineTo(4.92,1.1);u.lineTo(4.92,.4)
  u.bezierCurveTo(4.92,.1,4.42,.1,4.42,.4);u.lineTo(4.42,1.1);u.closePath()
  const t=polygon([[5.32,1.1],[6.2,1.1],[6.2,.9],[5.87,.9],[5.87,0],[5.65,0],[5.65,.9],[5.32,.9]])
  const letters=[i,heart,g,d,u,t]
  const geometry=new T.ExtrudeGeometry(letters,{depth:.214,bevelSegments:2,bevelThickness:.022,bevelSize:.023})
  const shell=new T.Mesh(geometry,new T.MeshLambertMaterial({color:0xb6253c}))
  shell.position.set(x,y,z);shell.name='创谷 · I ♥ GDUT'
  k.group.add(shell)
  if(typeof document!=='undefined'){
    const map=paint(990,240,c=>{
      c.translate(30,202);c.scale(150,-150)
      c.strokeStyle=c.fillStyle='#fff8fa';c.lineWidth=.034;c.lineJoin='round'
      c.shadowColor='#ff638a';c.shadowBlur=15
      for(const shape of [...letters,hole]){
        c.beginPath()
        for(const point of shape.getPoints(20))c.lineTo(point.x,point.y)
        c.closePath();c.stroke()
        if(shape===heart)c.fill()
      }
    })
    const face=new T.Mesh(new T.PlaneGeometry(6.6,1.6),new T.MeshBasicMaterial({
      map,transparent:true,depthWrite:false,blending:T.AdditiveBlending
    }))
    face.position.set(x+3.1,y+82/150,z+.246)
    k.group.getObjectByName(nightName).add(face)
  }
  k.box(0x543d3b,x+3.1,.13,z+.11,6.38,.098,.37)
  k.solid(x+3.1,z+.11,6.38,.39)
  lights.pool(x+3.1,.124,z+.46,4.87,1.78,0xff829a,.13)
  k.shadow(x+3.1,.108,z+.11,8.3,1.4)
}

export function loveGarden(k){
  const lights=landmarkLights(k.group,nightName)
  gardenSign(k,lights)
  // Flush, forked paths. The deck stays level with the existing lawn.
  const vertices=[],index=[]
  function path(points,half,y){
    const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,y,z)))
    for(let i=0;i<=48;i++){
      const at=curve.getPointAt(i/48),dir=curve.getTangentAt(i/48),n=vertices.length/3
      for(const s of [-1,1])vertices.push(at.x+s*dir.z*half,y,at.z-s*dir.x*half)
      if(i)index.push(n-2,n-1,n,n,n-1,n+1)
    }
  }
  path([[1222.8,557.3],[1208,557.3],[1205.7,555.8],[1204,551.5],[1202.3,546.6],[1199,542],[1198,536.35]],.86,.095)
  path([[1192.45,551.9],[1197,552.1],[1204,551.5],[1210,549.2],[1215,545.6],[1222.54,545.1]],.68,.097)
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geometry.setIndex(index);geometry.computeVertexNormals()
  const pathMesh=new T.Mesh(geometry,new T.MeshLambertMaterial({color:0xca7141,side:T.DoubleSide}))
  pathMesh.name='创谷 · 橙色园路';k.group.add(pathMesh)
  for(let j=0;j<8;j++)k.box(0xbab3a0,1193.33+j*1.55,.094,557.34,1.37,.044,.87)
  for(const [x,z,w] of [[1199.56,549.5,4.1],[1211.49,553.52,6.37],[1205.05,542.61,5.32],[1195.51,540.54,3.09]]){
    k.box(0xb16843,x,.478,z,w,.123,.55)
    k.box(0x75412d,x,.249,z,w-.19,.324,.39)
    k.solid(x,z,w,.56)
    lights.bar(0xffb65e,x,.391,z+.249,w-.08,.055,.034)
    lights.pool(x,.124,z+.27,w*.86,1,0xffaf4f,.32)
  }
  for(const [x,z] of [[1204.33,557.33],[1196.86,550.97],[1203.32,546.3],[1213.22,548.3],[1219.95,556.02]]){
    k.box(0x252d2b,x,1.063,z,.142,1.97,.145)
    k.box(0xffefc1,x,1.79,z,.147,.38,.15)
    k.solid(x,z,.15,.15)
    lights.head(x,1.79,z,1.52,0xffedc2)
    lights.pool(x,.12,z,3.3,3.1,0xffedb1,.25)
  }
  for(const [x,z] of [[1195,546],[1199,547],[1197,538],[1201,541],[1203.21,552.59],[1207.5,551.96],
    [1213,546],[1211,543.7],[1218.46,552.54],[1217,558.45],[1209,558.42],[1201,555],[1218,543.6]]){
    k.cyl(0x373d32,x,.179,z,.146,.19,.146)
    k.cyl(0xffe6ad,x,.284,z,.135,.02,.135)
    lights.head(x,.322,z,.86,0xffce83)
    lights.pool(x,.116,z,1.96,1.97,0xffdd8e,.26)
  }
  lights.finish()
}
