import * as T from 'three'
import {node,parts,patch,series} from './vehicleParts.js'
import {spline,bead,finishTrim} from './cabinTrim.js'

// The wheel drawings are in millimetres with +Z towards the driver.
const {sin,cos,PI}=Math
const ink=0x101012,hide=0x393739,steel=0x77767a,silver=0xbdbabc
const reflect=half=>half.concat(half.slice(1,-1).reverse().map(([x,...p])=>[-x,...p]))

function rim(batch){
  // Each station carries a radial section width. The grips thicken at
  // ten and two, then taper back into the straight leather sections.
  const half=[[0,156,15],[44,154.5,15],[73,151,15],[92,145,15.3],
    [114,130,16],[137,104,17],[154,74,18],[166,43,19.5],[172,15,17.8],
    [173.5,-12,16.5],[168,-41,15.8],[154,-76,15],[140,-103,14.3],
    [120,-128,14.3],[104,-143,14],[86,-151.5,14],[49,-155,14],[0,-156,14]]
  const path=spline(reflect(half),true)
  const section=u=>{
    const {x,y,z:r}=path.getPoint(u),dir=path.getTangent(u)
    const len=Math.hypot(dir.x,dir.y)
    return (angle,lift=0)=>{
      const lateral=cos(angle)*(r+lift)/len
      return [x-dir.y*lateral,y+dir.x*lateral,sin(angle)*(15.8+.24*(r-15)+lift)]
    }
  }
  const steps=path.points.length*5,frames=series(steps,section)
  patch(batch,hide,steps,24,(u,v)=>frames[Math.round(u*steps)](-v*2*PI))
  // Four transverse panel seams and a crossed stitch on the inner return.
  for(const u of [5,13.6])for(const t of [u/path.points.length,1-u/path.points.length])
    patch(batch,ink,1,24,(a,b)=>section(t+(a-.5)*.0015)(2*PI*b,.3))
  for(let i=0;i<202;i++){
    const a=section(i/202),b=section((i+.82)/202)
    for(const s of [-1,1])
      patch(batch,s<0?0x8e8985:0xc7c5bf,1,1,(u,v)=>(u?b:a)(2.52+s*(u-.5)*.159+v*.04,.48))
  }
}

// Matching vertices on the three contours form the broad face, steep
// shoulders and the darker bevel below the horn pad.
function hub(soft,metal,glass){
  const outside=reflect([[0,41],[38,41],[50,40],[83,28],[89,25],[90,22],
    [84,-20],[82,-26],[60,-62],[49,-73],[43,-75],[0,-75]])
  const face=reflect([[0,28],[36,28],[46,28],[64,27],[69,26],[71,22],
    [65,-26],[64,-32],[61,-41],[55,-44],[47,-45],[0,-45]])
  const contour=(points,scale,z)=>points.map(([x,y])=>[x*scale,y*scale,z])
  const bands=[
    [contour(outside,.93,-28)],
    [contour(outside,1.02,8),ink],
    [contour(outside,1.02,12),0x181719],
    [contour(outside,1,15),ink],
    [contour(outside,1,17),hide],
    [contour(outside,.982,19),0x464446],
    [contour(face,1.03,30),hide],
    [contour(face,1,31.3),0x3d3b3c],
    [contour(face,.96,31.8),0x403e40]
  ]
  for(let j=1;j<bands.length;j++){
    const [edge,col]=bands[j]
    for(let i=0;i<edge.length;i++){
      const shade=j===6&&edge[i][1]<-31?0x262527:col
      patch(soft,shade,1,1,(u,v)=>bands[j-1+v][0][(i+u)%edge.length])
    }
  }
  const front=new T.Shape(face.map(([x,y])=>new T.Vector2(x*.96,y*.96)))
  soft.add(new T.ShapeGeometry(front),0x403e40,0,0,31.8)

  // Recess the four overlapping rings in a single continuous black bezel.
  const centers=[-19.5,-6.5,6.5,19.5]
  const upper=centers.flatMap((x,i)=>series(10,t=>{
    const a=i?2.089:PI,b=i===3?0:1.053,angle=a+(b-a)*t
    return [x+13.1*cos(angle),-2+13.1*sin(angle)]
  }).slice(i?1:0))
  const border=upper.concat(upper.slice(1,-1).reverse().map(([x,y])=>[x,-4-y]))
  const shape=new T.Shape(border.map(p=>new T.Vector2(...p)))
  glass.add(new T.ExtrudeGeometry(shape,{depth:.8,bevelSize:.25,bevelThickness:.25,bevelSegments:1}),
    0x0a0a0c,0,0,32.1)
  bead(metal,steel,border.map(([x,y])=>[x,y,32.7]),.48,true)
  for(const x of centers)metal.ring(0xf4f1ec,x,-2,33.4,9.65,.78,[0,0,0])
}

// Each satin aluminium loop is a swept channel. Keep both openings clear
// so that the column and stalks are visible past the polished inner wall.
function opening(soft,metal,s){
  const path=points=>spline(points.map(([x,y])=>[s*x,y,0]))
  const outer=path([[0,-83],[44,-83],[55,-85],[117,-102],[128,-103],
    [137,-99],[153,-70],[166,-38],[166,-31],[159,-18],[144,-17],[86,-17],[64,-17]])
  const inner=path([[0,-64],[54,-64],[67,-72],[112,-86],[118,-87],
    [123,-84],[136,-57],[144,-40],[144,-36],[140,-29],[130,-28],[84,-28],[64,-28]])
  const rows=[[0,0],[0,19,soft,ink],[.04,21,metal,steel],[.11,22,metal,silver],
    [.23,22.5,metal,0xdedcdc],[.31,22,metal,0xaba9a9],[.76,16,metal,0x8e8b8d],
    [.98,11,metal,steel],[1,8,metal,0x585556],[1,-10,soft,ink],[0,-8,soft,ink],[0,0,soft,ink]]
  const n=(outer.points.length-1)*4
  const a=outer.getPoints(n),b=inner.getPoints(n)
  for(let i=1;i<rows.length;i++){
    const [,,part,col]=rows[i]
    patch(part,col,n,1,(u,v)=>{
      const [k,z]=rows[i-1+v],j=Math.round(n*u)
      const x=a[j].x*(1-k)+b[j].x*k
      return [x,a[j].y*(1-k)+b[j].y*k,z-9*(1-T.MathUtils.smoothstep(Math.abs(x),52,86))]
    })
  }
}

function controls(soft,glass,metal,s){
  const at=(x,y,z)=>[s*x,y,z]
  const points=[[66,28],[128,13],[136,10],[144,1],[157,-17],[71,-17]]
  const outline=points.map(([x,y])=>new T.Vector2(x*s,y))
  function panel(batch,col,z,depth,r){
    const shape=new T.Shape(outline)
    const g=new T.ExtrudeGeometry(shape,{depth,bevelSize:r,bevelThickness:r,bevelSegments:2})
    batch.add(g,col,0,0,z)
  }
  panel(soft,ink,-10,23,5)
  panel(metal,steel,13,4,2)
  panel(glass,0x09090a,17,2,1)
  // The switches are flush with the glass. Two slim ribs guide the thumb.
  for(const points of [[[83,24],[125,14],[136,10]],[[79,22],[125,12],[137,8]]])
    bead(metal,steel,points.map(([x,y])=>at(x,y,20.1)),.46)
  metal.box(silver,...at(117,-18,21),77,1.35,1.4,.5)
  metal.box(steel,...at(112,14,1),29,12,9,4,[0,0,-s*.25])
}

// One atlas, with each legend projected at its own physical depth.
function legends(wheel){
  if(typeof document==='undefined')return
  const canvas=document.createElement('canvas')
  canvas.width=1536;canvas.height=288
  const c=canvas.getContext('2d'),positions=[],uv=[],indices=[]
  c.textAlign='center';c.textBaseline='middle';c.lineCap='round';c.lineJoin='round'
  function decal(x,y,z,w,h,draw){
    const i=positions.length/3,k=4.5,cx=768+x*k,cy=95-y*k
    c.save();c.translate(cx,cy);c.scale(k,k);draw();c.restore()
    for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      const a=u*w/2,b=v*h/2
      positions.push((x+a)/1000,(y+b)/1000,z/1000)
      uv.push((cx+k*a)/canvas.width,1-(cy-k*b)/canvas.height)
    }
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  function stroke(...points){
    c.beginPath()
    for(const p of points)c.lineTo(...p)
    c.stroke()
  }
  decal(0,-32,32.15,122,9,()=>{
    c.font='bold 4.2px Arial'
    c.fillStyle='#666265';c.fillText('A I R B A G',0,.6)
    c.fillStyle=c.strokeStyle='#191719';c.fillText('A I R B A G',0,0)
    c.lineWidth=.6
    for(const x of [-49,49]){
      stroke([x-3,-1],[x+3,-1])
      c.beginPath();c.arc(x,-1,1.9,0,PI);c.stroke()
    }
  })
  c.fillStyle=c.strokeStyle='#f6f6f6';c.font='bold 4.2px Arial'
  for(const s of [-1,1])decal(s*116,-1,20.4,66,28,()=>{
    c.lineWidth=.48
    for(const j of [-1,1])for(const dir of [-1,1])
      stroke([j*9,dir*3.7],[j*11,dir*5],[j*23,dir*5])
    c.lineWidth=.89
    if(s<0){
      c.fillText('VIEW',-12,-8.5);c.fillText('OK',0,0)
      for(const j of [-1,1]){
        c.strokeRect(j*17-2.8,-1.6,5.6,3.2)
        stroke([j*17-1.5,2.9],[j*17+1.5,2.9])
        stroke([-1.25,j*8.6],[0,j*10],[1.25,j*8.6])
        stroke([-1.25,j*6.8],[1.25,j*6.8])
      }
    }else{
      for(const j of [-1,1]){
        for(const x of [13,16]){
          c.beginPath();c.moveTo(j*x,-2.1);c.lineTo(j*(x+2.8),0);c.lineTo(j*x,2.1);c.fill()
        }
        stroke([j*19.5,-1.7],[j*19.5,1.7])
      }
      stroke([-1.5,-9],[1.5,-9]);stroke([0,-10.5],[0,-7.5]);stroke([-1.5,9],[1.5,9])
      c.beginPath();c.arc(14,-9,1.65,0,PI);c.stroke()
      stroke([14,-10.5],[14,-9]);stroke([14,-7],[14,-6])
      c.font='bold 5.8px Arial';c.fillText('★',-16,10)
      stroke([-2,1],[-2,-1],[-1,-1],[1,-2],[1,2],[-1,1],[-2,1])
      stroke([2,-1],[2.6,0],[2,1])
      c.lineWidth=1.45;stroke([17,8],[17.6,10],[20,12],[21,12])
      c.fillRect(16.7,7.2,1.7,1.7);c.fillRect(20,11,1.7,1.7)
    }
  })
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const label=new T.Mesh(g,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false}))
  label.name='A5 · 方向盘按键背光';wheel.add(label)
}

export function a5Wheel(mount){
  const wheel=node(mount,'方向盘')
  wheel.scale.set(.956,.984,1)
  const leather=parts(wheel,'打孔真皮方向盘',.025)
  const soft=parts(wheel,'A5 · 多边形气囊',.02)
  const metal=parts(wheel,'A5 · 四环与铝合金辐条',.43)
  const glass=parts(wheel,'A5 · 触控按键',.13)
  rim(leather)
  hub(soft,metal,glass)
  for(const s of [-1,1]){
    opening(soft,metal,s)
    controls(soft,glass,metal,s)
  }
  function complete(part,roughness,env,code){
    finishTrim(part,roughness,env,code).geometry.scale(.001,.001,.001)
  }
  const grain=`
    vec3 cell=floor(localTrim*1750.);
    float grain=fract(52.982*fract(dot(cell,vec3(.06711,.00584,.09552))));
    outgoingLight *= .65+.165*grain;
  `
  complete(soft,.77,.27,grain)
  complete(leather,.62,.32,grain+`
    float grip=smoothstep(.12,.16,abs(localTrim.x));
    vec2 uv=localTrim.xy*365.;
    uv.x+=floor(uv.y)*.5;
    float hole=1.-smoothstep(.06,.24,length(fract(uv)-.5));
    outgoingLight *= 1.-grip*hole*.24;
  `)
  complete(metal,.31,.57,`
    outgoingLight *= .52 + .19*smoothstep(.015,.023,localTrim.z)+.2*step(.03,localTrim.z);
  `)
  complete(glass,.23,.09,'outgoingLight *= .19;')
  legends(wheel)
  return wheel
}
