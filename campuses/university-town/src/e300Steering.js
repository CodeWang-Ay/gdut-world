import * as T from 'three'
import {node,parts,patch,series,badge} from './vehicleParts.js'
import {bead,spline,finishTrim} from './cabinTrim.js'
import {star} from './e300Star.js'

const {cos,sin,PI,exp}=Math
const tau=2*PI
const black=0x06070a,ink=0x16171a,leather=0x29292a,nickel=0x737375,chrome=0xe2e1de
const centre=-33

// All moving parts are drawn in millimetres in the wheel plane. A shallow
// palm swell on the inner edge leaves the outside of the grip circular.
function grip(hide){
  const point=(a,t,lift=0)=>{
    const palm=6*exp(-((sin(a)-.24)**2)/.034)
    const r=177-palm+(19.8+palm+lift)*cos(t)
    return [r*cos(a),r*sin(a),(21+.4*palm+lift)*sin(t)]
  }
  patch(hide,leather,144,28,(u,v)=>point(tau*u,tau*v))
  for(const a of [.595,PI-.595,PI+.698,-.698]){
    // The leather joints cross the grip almost horizontally at each shoulder.
    const seam=(t,d)=>point(a-.094*sin(a)*cos(t)/cos(a)+d,t,.27)
    patch(hide,black,1,24,(u,v)=>seam(tau*v,(u-.5)*.011))
    patch(hide,0x484749,1,24,(u,v)=>seam(tau*v,.006+.004*u))
  }
  for(const d of [-1,1]){
    for(let i=0;i<204;i++)patch(hide,0x656163,1,1,(u,v)=>
      point(tau*(i+.65*u)/204,2.62+d*(.1+.095*u)+.045*v,.38))
  }
  bead(hide,ink,series(73,t=>point(tau*t*73/74,2.62,.13)),.67,true)
}

function horn(hide,metal){
  // Separate rolled outer cushion, pinched seam and inset nickel medallion.
  const profile=[[39,-54],[54,-39],[64,-18],[68,4],[68,25],[66,33],[62,39],
    [57,42],[54,42.5],[53,41.6],[52,42.6],[46,44],[40,43.8],[37,42],[34,40],[0,40]]
  const skin=new T.LatheGeometry(profile.map(([r,z])=>new T.Vector2(r,z)),80)
  skin.normalizeNormals()
  hide.add(skin,leather,0,centre,0,[PI/2,0,0])
  const ring=(kit,c,z,r,t)=>kit.add(new T.TorusGeometry(r,t,6,72),c,0,centre,z)
  ring(hide,ink,42,53,.5)
  ring(hide,black,41.6,37,1.4)
  ring(metal,0x57565a,42,35.9,1.65)
  hide.line(0x141313,[0,centre,39],[0,centre,42],35.6,35.2,72)
  star(metal,0,centre,43.3,34.45)
}

// One continuous curved silhouette surrounds the two control banks and
// tapers into a single piano-black lower spoke. Each inlay has a bevel.
function plate(batch,color,outline,z,depth,r){
  const path=spline(outline.map(([x,y])=>[x,y,0]),true)
  const points=path.getPoints(outline.length*3).slice(0,-1)
  const shape=new T.Shape(points.map(p=>new T.Vector2(p.x,p.y)))
  const geo=new T.ExtrudeGeometry(shape,{depth:depth-2*r,bevelThickness:r,bevelSize:r,bevelSegments:2})
  batch.add(geo,color,0,0,z-depth+r)
}

function spokes(hide,metal,gloss){
  const half=[[0,3],[52,4.5],[99,3.3],[126,1],[141,-5],[154,-17],[165,-35],
    [166,-46],[162,-49],[135,-50],[108,-51],[89,-56],[78,-65],[68,-82],
    [51,-123],[32,-172],[25,-186],[16,-188],[0,-188]]
  const yoke=[...half,...half.slice(1,-1).reverse().map(([x,y])=>[-x,y])]
  plate(hide,ink,yoke,16,39,4.3)
  plate(metal,chrome,yoke,22,13,3.1)
  plate(gloss,black,yoke,24,8,1.15)
  // A recessed vertical blade catches highlights against the black spoke.
  const blade=[[-5,-83],[5,-83],[5,-100],[4,-149],[3.6,-159],[0,-160],[-3.6,-159],[-4,-149],[-5,-100]]
  plate(metal,0xcac5bd,blade,25.7,6,1.85)
  plate(gloss,0x14161b,blade,26,5,.25)
  for(const s of [-1,1]){
    // Black leather fillets blend the upper rim into the glass wings.
    const fillet=[[118,2],[137,6],[143,27],[156,48],[171,25],[170,-21],[151,-33]]
    plate(hide,leather,fillet.map(([x,y])=>[x*s,y]),10,29,4.5)
  }
}

function controls(gloss,metal,s){
  const bank=p=>p.map(([x,y])=>[s*x,y])
  const shape=bank([[79,-4],[89,-2],[118,-3],[133,-8],[148,-21],[156,-36],
    [156,-42],[145,-45],[111,-45],[91,-48],[86,-46],[80,-37],[77,-21],[77,-10]])
  plate(metal,0x777775,shape,24.9,4,.85)
  plate(gloss,0x090a0c,shape,25.8,4,.31)
  const rib=path=>bead(metal,0x696969,path.map(([x,y])=>[s*x,y,26.1]),.43)
  rib([[78,-21],[102,-20],[122,-20],[146,-22]])
  rib([[98,-3],[99,-17],[101,-20]])
  rib([[125,-5],[124,-14],[123,-20]])
  rib([[104,-21],[105,-34],[108,-46]])
  rib([[126,-21],[128,-33],[131,-45]])
  // Central touch surface and a knurled thumb roller on each spoke.
  gloss.box(0x1c1d21,s*111,-11.8,26,15.6,10,1.3,.52)
  const x=117*s
  metal.line(nickel,[x-9,-32.5,25.7],[x+9,-32.5,25.7],3.85,3.85,20)
  for(let j=-3;j<=3;j++){
    const a=j*.4
    const y=-32.5+3.7*sin(a),z=25.7+3.7*cos(a)
    metal.line(j?0xaaaaa9:chrome,[x-8,y,z],[x+8,y,z],.46,.46,6)
  }
}

// A single atlas places the monochrome icons on their own surfaces. The
// roller remains in front of its labels when seen from the passenger seat.
function legends(wheel){
  if(typeof document==='undefined')return
  const canvas=document.createElement('canvas')
  canvas.width=1536;canvas.height=512
  const c=canvas.getContext('2d'),positions=[],uv=[],index=[]
  c.lineJoin='round';c.lineCap='round';c.lineWidth=.79
  c.textBaseline='middle';c.textAlign='center'
  c.fillStyle=c.strokeStyle='#fbf8f1'
  function mark(x,y,w,h,draw,z=26.34){
    const dx=768+4.5*x,dy=64-y*4.5,k=positions.length/3
    c.save();c.translate(dx,dy);c.scale(4.5,4.5);draw();c.restore()
    for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      const a=u*w/2,b=v*h/2
      positions.push((x+a)*.001,(y+b)*.001,z*.001)
      uv.push((dx+a*4.5)/canvas.width,1-(dy-b*4.5)/canvas.height)
    }
    index.push(k,k+1,k+2,k,k+2,k+3)
  }
  function line(...pts){
    c.beginPath()
    for(const p of pts)c.lineTo(...p)
    c.stroke()
  }
  function type(t,size,w=22){
    c.font='600 '+size+'px Arial'
    c.fillText(t,0,.2,w)
  }
  for(const s of [-1,1]){
    const x=s<0?-88:134
    mark(x,s<0?-11:-14,13,10,()=>{
      line([-4,0],[0,-3.3],[4,0])
      line([-2.8,-.9],[-2.8,2.8],[-.7,2.8],[-.7,.6],[.7,.6],[.7,2.8],[2.8,2.8],[2.8,-.9])
    })
    mark(s<0?-134:88,s<0?-14:-11,12,10,()=>{
      line([-3,-1],[2,-1],[3.4,.3],[3.4,1.4],[2,2.4],[-1,2.4])
      line([-1,-3],[-3,-1],[-1,1])
    })
    mark(s*111,-11.8,22,16,()=>{
      type('OK',4.2)
      for(const d of [-1,1]){
        line([6*d,-1.4],[7.4*d,0],[6*d,1.4])
        line([-1.4,3.2*d],[0,4.4*d],[1.4,3.2*d])
      }
    },26.92)
  }
  mark(-142,-36,21,9,()=>type('CANCEL',4.4,19))
  mark(-117,-25,17,6,()=>type('SET+',4.6))
  mark(-117,-40,17,6,()=>type('SET−',4.6))
  mark(-93,-29,15,10,()=>{
    c.beginPath();c.arc(0,1,3.2,.8*PI,2.2*PI);c.stroke()
    line([0,.9],[1.4,-1.2])
  })
  mark(-95,-40,14,7,()=>type('LIM',4.5))
  mark(93,-29,11,9,()=>{
    c.beginPath();c.arc(0,-.4,2.9,0,PI);c.stroke()
    c.lineWidth=1.9;line([0,-2.8],[0,-.5])
    c.lineWidth=.8;line([0,2],[0,3.6])
  })
  mark(96,-40,10,9,()=>{
    c.beginPath()
    for(let i=0;i<10;i++){
      const a=i*PI/5,r=i%2?1.7:3.8
      c.lineTo(r*sin(a),-r*cos(a))
    }
    c.fill()
  })
  mark(117,-25,12,6,()=>type('+',6.8))
  mark(117,-40,15,7,()=>type('VOL',4.4))
  for(let i=0;i<2;i++)mark(140+2*i,-28-11*i,14,10,()=>{
    c.rotate(i?0:-.8);c.lineWidth=1.6
    c.beginPath();c.arc(0,4,6.5,1.25*PI,1.75*PI);c.stroke()
    for(const d of [-1,1])c.fillRect(d*4.3-1.2,-1,2.4,2)
  })
  mark(0,centre-46,32,7,()=>{
    c.fillStyle='#636467';type('AIRBAG',5.3,26)
    c.translate(0,-.47);c.fillStyle='#141519';type('AIRBAG',5.3,26)
  },44.3)
  mark(0,centre+46,11,7,()=>{
    c.strokeStyle='#121317';line([-3,-1],[-1,-1],[0,.5],[1,-1],[3,-1])
  },44.3)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index)
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false}))
  mesh.name='方向盘 · 触控区指示'
  wheel.add(mesh)
}

function stalks(cab,soft,metal,x){
  soft.line(ink,[x,.76,-.615],[x,.855,-.228],.067,.047,30)
  for(const s of [-1,1]){
    const end=x+s*.145
    soft.line(ink,[x,.838,-.346],[end,.875,-.327],.015,.009,20)
    soft.box(black,end,.875,-.326,.083,.021,.024,.009)
    metal.box(nickel,end,.884,-.325,.075,.003,.018,.001)
    metal.box(chrome,end+s*.039,.875,-.326,.006,.019,.023,.002)
    for(let i=-1;i<=1;i++)soft.box(0x444548,end+s*(.026+i*.003),.875,-.314,.001,.015,.001)
    badge(cab,s<0?'◀   ▷   AUTO':'R   N   D     P','#fff','#0a0b0d',end,.875,-.313,.047,.008)
  }
}

export function e300Steering(cab,soft,metal){
  const x=-.375
  stalks(cab,soft,metal,x)
  const rake=node(cab,'电动调节转向柱',x,.87,-.236)
  rake.rotation.x=-.38
  const wheel=node(rake,'方向盘')
  const hide=parts(wheel,'真皮握把与安全气囊',.015)
  const alloy=parts(wheel,'镀铬三辐与三叉星',.69)
  const gloss=parts(wheel,'双侧触控按键',.21)
  grip(hide)
  horn(hide,alloy)
  spokes(hide,alloy,gloss)
  for(const s of [-1,1])controls(gloss,alloy,s)
  finishTrim(hide,.69,.31,`
    vec3 p=floor(localTrim*1810.);
    float grain=fract(52.982*fract(dot(p,vec3(.06711,.00584,.09552))));
    float radius=length(localTrim.xy+vec2(0.,.033));
    float insert=1.-smoothstep(.031,.036,radius);
    float falloff=.56+.44*smoothstep(.12,.18,length(localTrim.xy));
    float cushion=mix(.89,falloff,smoothstep(.068,.085,radius));
    outgoingLight*=cushion*(.81+.14*grain)*(1.-.57*insert);
    float rim=smoothstep(.13,.17,length(localTrim.xy));
    float sky=smoothstep(.138,.198,localTrim.y);
    float edge=pow(1.-max(0.,dot(normalize(vViewPosition),normal)),2.);
    outgoingLight+=rim*vec3(.24,.209,.163)*sky*(.19+.81*edge);
  `).geometry.scale(.001,.001,.001)
  finishTrim(alloy,.225,.84,`
    vec3 r=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
    outgoingLight+=vec3(.15,.14,.13)*smoothstep(-.08,.11,r.y);
  `).geometry.scale(.001,.001,.001)
  finishTrim(gloss,.175,.32,`
    outgoingLight*=.36;
    outgoingLight/=1.+24.*outgoingLight;
    // The lacquered concave lower spoke reflects the light at its edges.
    float y=-localTrim.y;
    float rail=abs(localTrim.x)+.34*y;
    float glint=1.-smoothstep(.0008,.009,abs(rail-.079));
    float edge=smoothstep(.11,.14,y)*(1.-smoothstep(.156,.178,y));
    float reflection=mix(.42,1.,step(0.,localTrim.x));
    outgoingLight+=vec3(.153,.135,.122)*glint*edge*reflection;
  `).geometry.scale(.001,.001,.001)
  legends(wheel)
  return wheel
}
