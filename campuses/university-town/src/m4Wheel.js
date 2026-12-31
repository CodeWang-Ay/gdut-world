import * as T from 'three'
import {node,parts,patch} from './vehicleParts.js'
import {finishTrim} from './m4Trim.js'

// The section drawings and switch legends use millimetres in the wheel
// plane. Convert the finished batches to metres for the steering column.
const {sin,cos,PI}=Math
const black=0x0c0c0e,ink=0x19191b,graphite=0x373639,steel=0x858486,silver=0xc0bfc1
const loop=rows=>new T.CatmullRomCurve3(rows.map(p=>new T.Vector3(...p)),true)
const reflect=half=>half.concat(half.slice(1,-1).reverse().map(([x,...p])=>[-x,...p]))

function pad(batch,color,points,top,depth,r,curve=.5,slope=0){
  const path=new T.Shape()
  const edge=(a,b)=>[a[0]*(1-curve)+b[0]*curve,a[1]*(1-curve)+b[1]*curve]
  path.moveTo(...edge(points[0],points.at(-1)))
  points.forEach((p,i)=>{
    const next=points[(i+1)%points.length]
    path.quadraticCurveTo(...p,...edge(p,next))
    if(curve<.5)path.lineTo(...edge(next,p))
  })
  const g=new T.ExtrudeGeometry(path,{depth:depth-2*r,bevelSegments:2,
    bevelThickness:r,bevelSize:r,curveSegments:3})
  if(slope)g.applyMatrix4(new T.Matrix4().makeShear(0,0,0,-slope,0,0))
  batch.add(g,color,0,0,top-depth+r-slope*75)
}

function grip(rim,trim){
  // The last dimension controls the palm swells, without increasing
  // the thickness of the rim in front of the instrument cluster.
  const path=loop(reflect([[0,170,20],[43,164.5,20],[85,147,20],[119,120,20],
    [144,88,21],[158,55,23],[167,22,21.8],[169,-4,21],[166,-36,20.6],
    [155,-70,20],[134,-104,20],[104,-132,19.7],[73,-148,19.4],[40,-153,19.2],[0,-154,19.5]]))
  const count=path.points.length*6
  const section=u=>{
    const {x,y,z:r}=path.getPoint(u),dir=path.getTangent(u)
    const len=Math.hypot(dir.x,dir.y)
    return (angle,lift=0)=>{
      const k=cos(angle)*(r+lift)/len
      return [x-dir.y*k,y+dir.x*k,sin(angle)*(19+.26*(r-19)+lift)]
    }
  }
  const frames=Array.from({length:count+1},(_,i)=>section(i/count))
  patch(rim,0x2c2a29,count,28,(u,v)=>frames[Math.round(u*count)](-2*PI*v))
  // A narrow strip wraps fully around the rim, including the inside seam.
  patch(rim,0x9a382b,6,28,(u,v)=>{
    const t=(u-.5)*.013
    return section(t<0?t+1:t)(-2*PI*v,.42)
  })
  // Hand-stitched inner return. Use short ribbons instead of cylinders.
  for(let i=0;i<242;i++){
    const a=section(i/242),b=section((i+.61)/242)
    patch(trim,[0x96888a,0x847c7b,0x63718c][i%3],1,1,(u,v)=>
      (u?b:a)(2.50+v*.038+u*.062,.35))
  }
}

function airbag(trim,metal){
  const shape=loop(reflect([[0,61],[30,58],[52,47],[65,30],[68,8],
    [65,-17],[55,-40],[37,-54],[16,-60],[0,-61]]))
  const center=-21
  const outline=(u,s,z)=>{
    const {x,y}=shape.getPoint(u)
    return [x*s,y*s+center,z]
  }
  // Rolled edge, narrow shadow gap and the two raised seams in the leather.
  const profile=[[1.04,-13],[1.08,7,black],[1.075,15,ink],[1.07,18,steel],
    [1.055,19,black],[1.02,20,black],[1.016,22,0x252427],[.998,26,graphite],
    [.969,28,graphite],[.953,28.5,ink],[.938,29,graphite],[.923,29.3,0x222123],
    [.906,29.8,graphite],[.75,31,graphite],[.47,32,graphite],[.38,31,0x242326],[0,31,ink]]
  for(let i=1;i<profile.length;i++){
    const [s,z,col]=profile[i],[a,b]=profile[i-1]
    patch(col===steel?metal:trim,col,72,1,(u,v)=>outline(u,v?s:a,v?z:b))
  }
  for(let i=0;i<106;i++)
    patch(trim,0x666466,1,1,(u,v)=>outline((i+u*.64)/106,.934+.008*v,29.5))
  trim.line(black,[0,center,29],[0,center,32.2],22.9,21.7,56)
  metal.ring(silver,0,center,32.3,20.65,1.13,[0,0,0])
}

function spokes(trim,metal,carbon,s){
  const panel=(batch,col,points,...z)=>pad(batch,col,points.map(([x,y])=>[x*s,y]),...z)
  // A hollow lower spoke with a separate enamel M badge at the base.
  panel(trim,black,[[13,-72],[38,-66],[19,-154],[10,-154]],9,21,3,.2,.16)
  panel(carbon,0xffffff,[[14,-73],[36,-68],[18,-154],[10,-153]],11,8,1.9,.2,.16)
  metal.line(steel,[s*15,-78,12],[s*10,-151,24],1.2,.75)
  metal.line(steel,[s*35,-75,11],[s*18,-152,23.5],1.3,.95)
  if(s>0){
    trim.box(black,0,-148,14,37,16,19,4)
    metal.box(steel,0,-147,23.5,22,9,2,1)
    trim.box(ink,0,-147,24.5,20.4,8,1.7,.8)
  }
  // Carbon paddles behind the spoke with a polished outer bevel.
  const blade=[[86,2],[111,36],[126,37],[123,-10],[115,-82],[98,-90],[94,-35]]
  panel(metal,steel,blade,-30,7,2,.25)
  panel(carbon,0xe3e3e3,blade,-29.4,5,1,.25)
  panel(trim,black,[[54,-10],[108,8],[110,-40],[54,-42]],-6,29,4)
  const memory=[[71,3],[81,19],[100,19],[106,2],[95,1]]
  panel(trim,black,memory,-2,16,3)
  panel(trim,0xb32212,memory,1,10,1.6,.31)

  const wing=[[47,16],[93,1],[144,-10],[162,-18],[155,-51],[128,-54],[77,-57],[48,-68]]
  const bevel=[[76,1],[140,-13],[148,-20],[146,-43],[137,-48],[73,-51]]
  panel(trim,black,wing,8,25,4.6)
  panel(carbon,0xffffff,wing,13,10,3.2)
  panel(metal,steel,bevel,14.5,8,2.9,.3)
  panel(trim,black,bevel,16,7,1.7,.3)
  const key=p=>panel(trim,0x282727,p,17,4,.65,.135)
  key([[85,-4],[107,-8.5],[107,-21],[82,-18]])
  key([[109,-9],[137,-15],[142,-20],[142,-25],[109,-21]])
  key([[81,-20],[96,-21.5],[96,-33],[79,-32]])
  key([[125,-24.6],[142,-26.6],[142,-34],[125,-34]])
  key([[79,-34],[98,-35],[98,-47],[76,-48]])
  key([[100,-35],[120,-36],[120,-46],[100,-47]])
  key([[122,-36],[142,-36],[139,-45],[122,-46]])
  // Knurled scroll drums with separate side rockers.
  const x=s*111
  metal.line(steel,[x-12,-28,16],[x+12,-28,16],5.8,5.8,16)
  trim.line(ink,[x-9,-28,16],[x+9,-28,16],6.1,6.1,16)
  for(let j=-5;j<=5;j++){
    const a=j*.246,y=-28+6.1*sin(a),z=16+6.1*cos(a)
    metal.line(j===0?steel:0x555456,[x-9,y,z],[x+9,y,z],.37,.37,5)
  }
}

// Keep the weave and suede grain in wheel space as the driver steers.
function material(batch,roughness,pattern=''){
  const code=!pattern?'':pattern==='carbon'?`
      vec3 wheelPoint=localTrim*1000.;
      vec2 strands = vec2(wheelPoint.x+.2*wheelPoint.y,.2*wheelPoint.x-wheelPoint.y)*.52;
      float twill = mod(floor(strands.x)+floor(strands.y),4.);
      float tow = twill<2. ? strands.x : strands.y;
      float weave = (twill<2. ? .04 : .018) - .006*cos(6.283185*tow);
      float fade = smoothstep(.55,1.25,fwidth(strands.x));
      outgoingLight *= mix(weave,.031,fade);
    `:`
      vec3 point=floor(localTrim*2000.);
      float grain=fract(52.982*fract(dot(point,vec3(.06711,.00584,.09552))));
      outgoingLight *= .71+.23*grain;
    `
  finishTrim(batch,roughness,.32,code).geometry.scale(.001,.001,.001)
}

function roundel(c){
  const metal=c.createLinearGradient(-6,-18,7,18)
  metal.addColorStop(0,'#d5d6d6');metal.addColorStop(.48,'#787572')
  metal.addColorStop(.6,'#fafafa');metal.addColorStop(1,'#686463')
  function disc(r,color){
    c.fillStyle=color;c.beginPath();c.arc(0,0,r,0,2*PI);c.fill()
  }
  disc(20.6,metal)
  disc(19.7,'#101012')
  disc(12.6,metal)
  disc(12,'#eff0ed')
  const blue=c.createLinearGradient(0,-12,0,12)
  blue.addColorStop(0,'#58c9ff');blue.addColorStop(1,'#0066a8')
  c.fillStyle=blue
  for(const a of [0,PI]){
    c.beginPath();c.moveTo(0,0);c.arc(0,0,12,a,a+PI/2);c.fill()
  }
  c.font='bold 6.8px Arial';c.fillStyle='#e5e4e1'
  for(const [i,t] of [...'BMW'].entries()){
    c.save();c.rotate((i-1)*.716);c.fillText(t,0,-15.7);c.restore()
  }
  const gloss=c.createLinearGradient(0,-20,0,0)
  gloss.addColorStop(0,'#ffffff08');gloss.addColorStop(.97,'#ffffff2b')
  gloss.addColorStop(1,'#ffffff00')
  disc(19.6,gloss)
}

// One small atlas for the roundel, M badge and all backlit controls.
// Each decal sits on its own face, preserving parallax in both views.
function lettering(wheel){
  if(typeof document==='undefined')return
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=768
  const c=canvas.getContext('2d'),k=3.25
  const positions=[],uv=[],indices=[]
  c.textAlign='center';c.textBaseline='middle'
  c.fillStyle=c.strokeStyle='#ffe2dd'
  c.lineWidth=.65;c.lineCap='round'
  function decal(x,y,z,w,h,draw){
    const i=positions.length/3
    const cx=512+x*k,cy=180-y*k
    c.save();c.translate(cx,cy);c.scale(k,k);draw(c);c.restore()
    for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      const a=u*w/2,b=v*h/2
      positions.push((x+a)/1000,(y+b)/1000,z/1000)
      uv.push((cx+k*a)/canvas.width,1-(cy-k*b)/canvas.height)
    }
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  decal(0,-21,32.7,43,43,roundel)
  decal(0,-67,31.7,34,7,()=>{
    c.font='bold 5.4px Arial'
    c.fillStyle='#535153';c.fillText('AIRBAG',0,.6)
    c.fillStyle='#242225';c.fillText('AIRBAG',0,0)
  })
  decal(0,-147,25.6,19,8,()=>{
    c.transform(1,0,-.38,1,0,0)
    for(const [i,color] of ['#5db8fd','#1948a4','#eb253c'].entries()){
      c.fillStyle=color;c.fillRect(-7.7+i*2.4,-2.55,2,5.1)
    }
    c.font='900 7px Arial';c.fillStyle='#eee';c.fillText('M',3.2,.45)
  })
  for(const s of [-1,1]){
    decal(48*s,-17,31.7,13,8,()=>{
      c.strokeStyle='#201f21';c.lineWidth=.8
      c.beginPath();c.moveTo(-4,-1);c.lineTo(4,-1);c.stroke()
      c.beginPath();c.arc(0,-1,2.15,0,PI);c.stroke()
    })
    decal(s*116,17,-28.8,14,14,()=>{
      c.fillStyle='#c94232';c.font='bold 14px Arial';c.fillText(s<0?'−':'+',0,0)
    })
    decal(s*90,11,1.4,17,12,()=>{
      c.beginPath();c.arc(0,0,5,-PI*.16,PI*1.84);c.stroke()
      c.font='italic bold 5px Arial';c.fillText(s<0?'M¹':'M²',.2,.4)
    })
    const text=(x,y,t,size,w,angle=0)=>decal(s*x,y,17.3,w,10,()=>{
      c.rotate(s*angle);c.font='500 '+size+'px Arial';c.fillText(t,0,.4,w-2)
    })
    text(95,-13,s<0?'CANCEL':'−',s<0?4.1:8,21,.18)
    text(124,-18,s<0?'RESUME':'+',s<0?4.1:8,25,.18)
    text(88,-27,s<0?'◁':'‹',6,11)
    text(133,-30,s<0?'▷':'›',6,11)
    text(87,-41,s<0?'LIM':'☎',s<0?4.4:6,15)
    text(110,-41,s<0?'◴':'≡',7,13)
    if(s<0)text(131,-41,'SET',4.5,16)
    else decal(131,-41,17.3,9,10,()=>{
      c.beginPath();c.arc(0,-.7,2.2,0,PI);c.stroke()
      c.beginPath();c.moveTo(0,1.5);c.lineTo(0,3);c.stroke()
      c.beginPath();c.lineWidth=1.8;c.moveTo(0,-2.9);c.lineTo(0,-.4);c.stroke()
    })
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setIndex(indices)
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false}))
  mesh.name='宝马圆标'
  wheel.add(mesh)
}

export function m4Wheel(mount){
  const wheel=node(mount,'方向盘')
  const rim=parts(wheel,'M4 · 翻毛皮平底轮圈',.01)
  const trim=parts(wheel,'M4 · 真皮气囊与多功能按键',.04)
  const metal=parts(wheel,'M4 · 铝合金滚轮与饰边',.45)
  const carbon=parts(wheel,'M4 · 碳纤维辐条与换挡拨片',.07)
  grip(rim,trim)
  airbag(trim,metal)
  for(const s of [-1,1])spokes(trim,metal,carbon,s)
  material(rim,.95,'suede')
  material(trim,.69,'leather')
  material(metal,.32)
  material(carbon,.29,'carbon')
  lettering(wheel)
  return wheel
}
