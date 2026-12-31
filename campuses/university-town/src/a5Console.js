import * as T from 'three'
import {node,parts,patch} from './vehicleParts.js'
import {finishTrim,spline,pad,bead} from './cabinTrim.js'

const {sin,cos,PI}=Math
const black=0x0a0a0c,ink=0x19191b,graphite=0x252528,soft=0x39393b,steel=0x68686b,silver=0xcacacc
const pitch=.15,angle=.126
const toggle=(x,y,z)=>[-.046+x*cos(angle)+z*sin(angle),y,.18+z*cos(angle)-x*sin(angle)]

// Chamfered outlines in the plane of the console. The same cut line is
// used for the lacquer, the turned-down lip and the walls of each recess.
function shape(points){
  return new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))
}
function plate(batch,color,outline,y,holes=[]){
  const profile=shape(outline)
  for(const hole of holes)profile.holes.push(shape(hole))
  batch.add(new T.ShapeGeometry(profile),color,0,y,0,[-PI/2,0,0])
}
function rect(x,z,w,d,r){
  const pts=[]
  for(let i=0;i<4;i++)for(let j=0;j<=5;j++){
    const a=(i+j/5)*PI/2
    pts.push([x+(i===0||i===3?1:-1)*(w/2-r)+r*cos(a),z+(i<2?1:-1)*(d/2-r)+r*sin(a)])
  }
  return pts
}

// Narrow waist between the two sockets, with a continuous liner all the
// way down to the rubber floor. Spring tabs attach to the curved walls.
function sockets(base,metal,gloss){
  const rim=spline([[.052,.059],[.078,.064],[.092,.084],[.096,.121],
    [.089,.16],[.069,.185],[.067,.205],[.089,.231],[.096,.27],
    [.09,.303],[.078,.319],[.054,.325],[.029,.318],[.013,.298],
    [.009,.264],[.013,.23],[.028,.206],[.028,.181],[.013,.154],
    [.007,.113],[.013,.082],[.029,.064]].map(([x,z])=>[x,0,z]),true)
  const outline=n=>rim.getPoints(88).slice(0,-1).map(({x,z},i)=>{
    const d=rim.getTangent(i/88)
    return [x-d.z*n,z+d.x*n]
  })
  const outer=outline(0)
  let prev=outer,y=0
  for(const [kit,c,inset,h] of [[metal,silver,.001,.0013],[gloss,black,.003,.0024],
    [gloss,ink,.005,-.009],[base,ink,.0055,-.018],[metal,steel,.0064,-.019],
    [base,0x111114,.007,-.022],[base,ink,.009,-.072]]){
    const next=outline(inset)
    patch(kit,c,88,1,(u,v)=>{
      const [x,z]=(v?next:prev)[Math.round(u*88)%88]
      return [x,v?h:y,z]
    })
    prev=next;y=h
  }
  plate(base,black,prev,y)
  for(const i of [0,3,5,7,9,13,15,18]){
    const t=i/22,d=rim.getTangent(t),p=rim.getPoint(t)
    const x=p.x-.01*d.z,z=p.z+.01*d.x
    base.box(0x575759,x,-.036,z,.015,.022,.013,.003,[.23,-Math.atan2(d.z,d.x),0,'YXZ'])
  }
  return outer
}

function bridge(base,metal,gloss){
  const outer=[[-.117,-.198],[.118,-.198],[.12,.38],[.116,.411],[.1,.421],
    [-.042,.421],[-.055,.415],[-.062,.397],[-.114,.042],[-.118,-.02]]
  // Keep the front end of the tray behind the lip under the dashboard.
  const frame=rect(-.007,-.103,.187,.183,.012)
  plate(gloss,black,outer,0,[sockets(base,metal,gloss),frame])
  patch(base,ink,outer.length,1,(u,v)=>{
    const [x,z]=outer[Math.round(u*outer.length)%outer.length]
    return [x,-.101*v,z]
  })
  patch(gloss,ink,frame.length,1,(u,v)=>{
    const [x,z]=frame[Math.round(u*frame.length)%frame.length]
    return [x,-.009*v,z]
  })
  plate(base,0x353537,frame,-.009)
  base.box(ink,-.023,-.008,-.116,.008,.003,.122,.0015)
  base.box(black,-.057,-.007,-.04,.048,.005,.01,.002)
  metal.box(steel,-.057,-.004,-.04,.039,.002,.004,.001)
  // Brushed alloy on the passenger side. The other edge curls down into
  // a narrow textured strip with a fine light seam along the upholstery.
  plate(metal,0x98989b,[[.103,.053],[.116,.053],[.119,.383],[.112,.405],[.066,.41],[.066,.336],[.1,.319]],.00055)
  bead(metal,steel,[[.119,0,-.18],[.12,0,.074],[.12,0,.361],[.118,0,.4]],.0012)
  const side=t=>-.114+.052*t
  patch(metal,0x757579,42,12,(u,v)=>[side(u)-.009*sin(PI*v/2),-.004-.029*v+.004*cos(PI*v/2),.042+.355*u])
  bead(base,0x9d9da0,[[side(0)-.01,-.033,.042],[side(.5)-.01,-.033,.22],[side(1)-.01,-.033,.397]],.00075)
  // Undertray sits below both cup floors.
  base.box(black,0,-.19,.086,.234,.202,.596,.032)
  base.box(ink,.005,-.27,.405,.245,.254,1.2,.037,[-pitch,0,0])
  pad(base,ink,[[-.18,0,-.11,.115,.04],[.04,0,-.126,.116,.038],
    [.26,.015,-.118,.092,.018],[.391,.02,-.108,.086,.018]])
}

function armrest(base){
  // Counter-rotate the armrest to stay horizontal as the bridge falls.
  const at=(x,h,z)=>[.037+x,.049+h*cos(pitch)+z*sin(pitch),.706+z*cos(pitch)-h*sin(pitch)]
  base.box(ink,...at(0,-.053,0),.181,.117,.616,.037,[-pitch,0,0])
  base.box(0x424245,...at(0,0,0),.175,.089,.608,.024,[-pitch,0,0])
  for(const s of [-1,1]){
    for(const x of [.058,.063]){
      base.line(ink,at(s*x,.0444,-.28),at(s*x,.0444,.28),.00068)
      for(let i=0;i<64;i++){
        const z=-.28+i*.0088
        base.line(0xd3d2ce,at(s*x,.0449,z),at(s*x,.0449,z+.0055),.00053,.00053,5)
      }
    }
  }
}

// The drive switch is canted slightly away from the driver. Use the
// same frame for the shape, lettering and moving gear indicator.
function selector(base,metal,gloss,label){
  const key=(kit,c,y,z,w,h,d,r)=>kit.box(c,...toggle(0,y,z),w,h,d,r,[0,angle,0])
  key(gloss,black,.002,0,.049,.006,.235,.003)
  key(metal,silver,.005,-.002,.044,.004,.227,.002)
  key(base,ink,.007,-.002,.04,.004,.223,.002)
  key(base,0x333336,.009,-.085,.036,.003,.029,.001)
  for(const s of [-1,1]){
    base.box(soft,...toggle(s*.009,.011,-.085),.016,.003,.023,.001,[0,angle,0])
    label(s<0?'(A)':'Ⓟ',...toggle(s*.009,.013,-.085),.013,.008,angle)
  }
  key(metal,steel,.011,-.061,.037,.005,.002,.001)
  key(base,graphite,.01,-.036,.035,.004,.044,.002)
  key(gloss,0x212124,.012,-.041,.021,.005,.024,.002)
  label('P',...toggle(0,.015,-.039),.011,.011,angle)
  key(metal,silver,.01,.047,.035,.006,.114,.003)
  key(base,ink,.012,.047,.029,.006,.11,.003)
  key(base,soft,.014,.041,.024,.005,.084,.002)
  key(gloss,black,.022,.028,.023,.014,.068,.005)
  for(const [text,z] of [['R',.004],['N',.017],['D/S',.038],['⌄',.048]])
    label(text,...toggle(0,.0295,z),.017,.01,angle)
}

function switchboard(base,metal,gloss,label){
  const disc=(kit,c,x,z,r,y,top)=>kit.line(c,[x,y,z],[x,top,z],r,r,40)
  const x=-.087,z=.026
  disc(base,black,x,z,.018,0,.003)
  disc(metal,silver,x,z,.015,.003,.006)
  disc(base,0xb8b7b6,x,z,.0135,.006,.007)
  label('START',x,.0074,z-.002,.018,.006,0,'#242428')
  label('STOP',x,.0074,z+.004,.016,.006,0,'#242428')
  metal.box(steel,-.003,.001,.022,.111,.004,.031,.002)
  for(const [i,text] of ['drive','Ⓐ','△','P )))','ESC'].entries()){
    const x=-.045+i*.021
    gloss.box(graphite,x,.004,.022,.0205,.004,.027,.001)
    label(text,x,.0064,.022,.017,i===2?.017:.01,0,i===2?'#ff5845':'#efefed')
  }
  const knob=.087
  metal.box(steel,knob,.001,.021,.038,.004,.037,.002)
  gloss.box(black,knob,.003,.021,.036,.004,.035,.002)
  disc(metal,steel,knob,.021,.013,.004,.015)
  disc(metal,silver,knob,.021,.012,.015,.016)
  disc(base,0x858588,knob,.021,.01,.016,.0166)
  for(const s of [-1,1])label(s<0?'‹':'›',knob+s*.015,.0054,.021,.006,.009)
}

// Pack all static symbols in one transparent atlas, separate from the
// small red indicator so changing gear never uploads a new texture.
function markings(deck,items){
  if(typeof document==='undefined')return
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=256
  const c=canvas.getContext('2d')
  c.textAlign='center';c.textBaseline='middle';c.font='bold 48px sans-serif'
  const positions=[],uv=[],indices=[]
  for(const [i,[text,x,y,z,w,h,a=0,color='#f5f5f5']] of items.entries()){
    const left=i%8*128,top=Math.floor(i/8)*80
    c.fillStyle=color;c.fillText(text,left+64,top+42,112)
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      const dx=(u-.5)*w,dz=(v-.5)*h
      positions.push(x+dx*cos(a)+dz*sin(a),y,z+dz*cos(a)-dx*sin(a))
      uv.push((left+128*u)/canvas.width,1-(top+80*v)/canvas.height)
    }
    const j=i*4
    indices.push(j,j+2,j+1,j,j+3,j+2)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false}))
  mesh.name='A5 · 中央控制台背光'
  deck.add(mesh)
}

function finish(base,metal,gloss){
  finishTrim(base,.74,.28,`
    vec3 cell=floor(localTrim*1380.);
    float grain=fract(52.982*fract(dot(cell,vec3(.06711,.00584,.09552))));
    float edge=smoothstep(-.11,-.008,localTrim.y);
    float recess=.19+.81*smoothstep(-.19,-.026,localTrim.z);
    outgoingLight*=(.14+.62*edge)*(.92+.16*grain)*recess;
  `)
  finishTrim(metal,.33,.53,`
    float x=localTrim.x,z=localTrim.z;
    float brushed=fract(52.98*fract(floor((x-.023*z)*1250.)*.06711));
    float side=1.-smoothstep(-.037,.0,localTrim.y);
    outgoingLight*=.6+.28*brushed-.24*side;
  `)
  finishTrim(gloss,.17,.26,`
    float x=localTrim.x,z=localTrim.z;
    float facing=abs(dot(normal,normalize(vViewPosition)));
    float window=smoothstep(.044,.049,z-.075*x)*(1.-smoothstep(.688,.702,facing));
    float surround=1.-smoothstep(.0005,.002,abs(localTrim.y));
    float band=smoothstep(-.018,-.012,x-.13*z)*(1.-smoothstep(.034,.038,x+.045*z));
    float gap=smoothstep(.018,.022,length(vec2(x+.017,z-.038)));
    float shade=1.-smoothstep(.248,.254,z+.11*x);
    float side=smoothstep(.083,.096,x-.022*z);
    float edge=smoothstep(-.11,-.097,x-.065*z);
    float rail=smoothstep(.078,.083,x+.03*z);
    float strip=1.-smoothstep(.003,.008,abs(x-.14*z+.11));
    float sheen=window*surround*gap*(.14+.08*band+.17*rail+.23*strip)*edge*max(shade,side);
    sheen+=.17*surround*strip*smoothstep(-.04,.014,z);
    #ifndef USE_ENVMAP
      sheen*=min(.52,160.*reflectedLight.indirectDiffuse.r);
    #endif
    outgoingLight=outgoingLight*.45+vec3(sheen);
  `)
}

export function a5Console(cab){
  const deck=node(cab,'A5 · 中央控制台',-.015,.649,-.515)
  deck.rotation.x=pitch
  const base=parts(deck,'A5 · 杯托与双缝线中央扶手',.035)
  const metal=parts(deck,'A5 · 拉丝铝饰条与音量滚轮',.51)
  const gloss=parts(deck,'A5 · 钢琴黑面板与电子拨杆',.22)
  const items=[],label=(...args)=>items.push(args)
  bridge(base,metal,gloss)
  armrest(base)
  switchboard(base,metal,gloss,label)
  selector(base,metal,gloss,label)
  finish(base,metal,gloss)
  markings(deck,items)
  const light=new T.Mesh(new T.PlaneGeometry(.007,.0025),new T.MeshBasicMaterial({color:0xff1932,toneMapped:false}))
  light.name='A5 · 挡位指示灯'
  light.rotation.set(-PI/2,angle,0,'YXZ')
  deck.add(light)
  const led={P:toggle(0,.015,-.047),R:toggle(0,.0296,-.002),D:toggle(0,.0296,.03)}
  const update=({speed=0,reversing})=>light.position.set(...led[reversing?'R':speed<.01?'P':'D'])
  update({})
  return update
}
