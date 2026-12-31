import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {node,parts,patch} from './vehicleParts.js'
import {orange,finishTrim} from './m4Trim.js'

const {PI,sin,cos}=Math
const black=0x0a0a0c,graphite=0x242427,silver=0xc3c3c5,steel=0x747478
const slope=.119

// The lacquer and the switch panel share a broad reflection from the
// windscreen. Keep the weave aligned across the sliding lid and surround.
function finishes(base,metal,gloss,carbon){
  finishTrim(carbon,.25,.35,`
    vec2 p=localTrim.xz;
    vec2 uv=vec2(p.x+p.y,p.x-p.y)*286.;
    bool over=mod(dot(floor(uv),vec2(1.)),4.)<2.;
    float across=over?uv.x:uv.y;
    float tone=(over?.062:.024)-.014*cos(6.283*across);
    float fade=smoothstep(.6,1.4,length(fwidth(uv)));
    float pane=smoothstep(-.045,-.035,p.x-.19*p.y)*(1.-smoothstep(-.035,-.022,p.y+.18*p.x));
    float edge=1.-smoothstep(.083,.115,abs(p.x));
    outgoingLight = outgoingLight*mix(tone,.043,fade)*(.44+.25*edge)+vec3(.086)*pane*edge;
  `)
  finishTrim(gloss,.19,.32,`
    float angle=abs(dot(normal,normalize(vViewPosition)));
    float pane=smoothstep(.626,.631,angle)*(1.-smoothstep(.704,.715,angle));
    float shade=1.-smoothstep(.024,.031,localTrim.y);
    outgoingLight=outgoingLight*.58+vec3(.075)*pane*shade;
  `)
  finishTrim(base,.74,.25,`
    vec3 cell=floor(localTrim*1350.);
    float grain=fract(52.982*fract(dot(cell,vec3(.06711,.00584,.09552))));
    float edge=smoothstep(-.22,-.012,localTrim.y);
    outgoingLight*=(.17+.42*edge)*(.93+.14*grain);
  `)
  finishTrim(metal,.31,.51,'outgoingLight*=.73;')
}

function tunnel(base,metal,carbon){
  // Local coordinates follow the inclined top. Counter-rotate the plinth
  // and the hinged lid of the armrest to keep them level with the seats.
  const flat=[-slope,0,0]
  base.box(black,0,-.206,.365,.241,.387,1.248,.039,flat)
  base.box(graphite,0,-.061,.044,.246,.112,.586,.027)
  carbon.box(0xffffff,0,-.015,.036,.229,.027,.57,.011)
  for(const s of [-1,1]){
    // The trim sinks into the sides of the tunnel at the armrest.
    patch(metal,silver,24,14,(u,v)=>{
      const end=T.MathUtils.smoothstep(u,.75,1)
      const r=1-end*.95
      return [s*(.114+.006*r*cos(2*PI*v)),.001-.011*(1-r*sin(2*PI*v))-.012*end,-.25+u*.488]
    })
    base.box(black,s*.104,-.001,-.117,.004,.004,.235,.001)
  }
  carbon.box(0xffffff,0,-.003,-.121,.203,.009,.237,.004)
  base.box(black,0,.001,-.003,.205,.004,.005,.002)
  metal.box(silver,0,.003,-.009,.135,.006,.008,.003)
  metal.box(steel,0,.005,-.009,.084,.005,.009,.002)
  // The saddle and two rows of stitching along both shoulders.
  base.box(black,0,-.028,.648,.225,.13,.742,.042,flat)
  base.add(new RoundedBoxGeometry(.218,.097,.742,3,.041),orange,.012,.046,.648,flat)
  for(const s of [-1,1]){
    const point=(x,d)=>[.012+s*x,.046+.0487*cos(slope)+d*sin(slope),
      .648+d*cos(slope)-.0487*sin(slope)]
    base.line(0x883c1b,point(.068,-.332),point(.068,.332),.0012)
    for(let k=0;k<62;k++){
      const d=-.329+k*.0105
      base.line(0xea925c,point(.063,d),point(.063,d+.0064),.00067,.00067,5)
    }
  }
}

// Build the selector from transverse rounded sections. Its silver stalk
// narrows at the neck and the leather grip curls back towards the driver.
function selector(base,metal,gloss,label){
  function profile(part,color,sections){
    const soft=t=>Math.sign(t)*Math.abs(t)**.62
    patch(part,color,36,sections.length-1,(u,v)=>{
      const [y,z,w,d,x=-.036]=sections[Math.round(v*(sections.length-1))]
      return [x+w*soft(sin(2*PI*u)),y,z+d*soft(cos(2*PI*u))]
    })
  }
  profile(gloss,0x101013,[[.004,.11,.02,.018],[.009,.11,.019,.016],
    [.014,.11,.016,.015],[.014,.11,0,0]])
  profile(metal,silver,[[.012,.11,.014,.012],[.016,.11,.013,.011],
    [.023,.11,.011,.01],[.044,.102,.013,.016],[.061,.094,.019,.021]])
  profile(gloss,black,[[.018,.105,.012,.01],[.032,.101,.012,.012],
    [.056,.097,.019,.015],[.076,.094,.02,.022]])
  profile(base,0x313033,[[.046,.092,.019,.017],[.056,.093,.021,.021],
    [.068,.093,.021,.025],[.078,.094,.022,.027],[.092,.093,.021,.025],
    [.099,.093,.019,.023],[.105,.092,.015,.017],[.107,.091,.009,.011],
    [.1075,.091,0,0]])
  for(const s of [-1,1]){
    const x=-.036+s*.021
    // A folded, polished facet below each side of the illuminated switch.
    patch(metal,s<0?steel:silver,1,1,(u,v)=>[
      -.036+s*(.001+.012*v)*u,.017+.036*v,.123-.004*v+.005*(1-u)*v])
    metal.line(steel,[-.036+s*.011,.023,.109],[x,.058,.1],.0012,.0015)
    base.line(0x59595c,[x,.081,.107],[x,.094,.097],.00064)
  }
  const tilt=[-.18,-.23,0,'YXZ']
  gloss.box(black,-.037,.061,.117,.033,.021,.008,.003,tilt)
  metal.box(0x591c1d,-.038,.061,.12,.029,.018,.003,.001,tilt)
  // The gear legend faces the driver's eyes, not the roof.
  label('gear',-.039,.062,.122,.027,.016,tilt)
  label('M',-.036,.108,.091,.013,.007,undefined,'#49494c')
}

function dial(base,metal,gloss,label){
  const x=.021,z=.123
  const layer=(part,color,lo,hi,r,t=r)=>part.line(color,[x,lo,z],[x,hi,z],r,t,56)
  layer(gloss,black,.004,.011,.037,.035)
  layer(metal,steel,.01,.016,.034,.033)
  layer(gloss,graphite,.016,.019,.033)
  layer(metal,silver,.019,.023,.033,.031)
  layer(base,0x36363a,.023,.024,.0305,.0295)
  patch(metal,0x9e9ea0,192,1,(u,v)=>{
    const t=u*2*PI,r=.0328+.00075*cos(96*t)
    return [x+r*sin(t),.012+.007*v,z+r*cos(t)]
  })
  metal.ring(silver,x,.024,z,.0287,.00067,[PI/2,0,0])
  for(let k=0;k<4;k++){
    const t=k*PI/2
    label('‹',x-.024*cos(t),.0245,z-.024*sin(t),.012,.009,[-PI/2,0,-t])
  }
}

function panel(base,metal,gloss,label){
  // The satin surround stands proud of the carbon, with black reveals
  // left between the individual keys and the piano-black centre strip.
  function bezel(batch,color,w,d,r,y){
    const shape=new T.Shape()
    shape.moveTo(-w+r,-d)
    shape.lineTo(w-r,-d);shape.quadraticCurveTo(w,-d,w,-d+r)
    shape.lineTo(w,d-r);shape.quadraticCurveTo(w,d,w-r,d)
    shape.lineTo(-w+r,d);shape.quadraticCurveTo(-w,d,-w,d-r)
    shape.lineTo(-w,-d+r);shape.quadraticCurveTo(-w,-d,-w+r,-d)
    const frame=new T.ExtrudeGeometry(shape,{depth:.004,bevelSize:.001,bevelThickness:.001,bevelSegments:2,curveSegments:5})
    batch.add(frame,color,-.007,y-.005,.131,[-PI/2,0,0])
  }
  bezel(metal,silver,.082,.104,.021,.003)
  bezel(gloss,black,.077,.1,.018,.005)
  const key=(x,z,w,d,text,color=graphite)=>{
    gloss.box(color,x,.005,z,w,.004,d,.0016)
    if(text)label(text,x,.00735,z,Math.min(.019,w*.78),.0056)
  }
  const left=-.069
  metal.box(steel,left,.005,.13,.023,.003,.174,.001)
  for(const [i,text] of ['DSC','P )))','CAM','M'].entries())
    key(left,.049+i*.016,.022,.015,text,0x151518)
  metal.line(silver,[left,.006,.124],[left,.009,.124],.013,.013,36)
  base.line(0xc32713,[left,.009,.124],[left,.011,.124],.012,.0116,36)
  for(const [i,text] of ['START','ENGINE','STOP'].entries())
    label(text,left,.0114,.119+i*.005,.016,.005)
  for(const [i,text] of ['M MODE','SETUP','AUTO H','SPORT'].entries())
    key(left,.152+i*.018,.022,.017,text,0x323236)
  base.box(0xcef21b,left-.01,.00725,.188,.0015,.0005,.01)
  gloss.box(0x1f1e21,-.035,.005,.118,.043,.004,.153,.001)
  label('R  N  D/S',-.035,.0074,.146,.032,.007)
  label('M  +  −',-.035,.0074,.156,.022,.0055)
  for(const [i,text] of ['MEDIA','COM','NAV','MAP'].entries())key(-.002+i*.019,.051,.018,.022,text)
  for(const [i,text] of ['BACK','OPTION'].entries())key(.006+i*.038,.165,.037,.019,text)
  key(.025,.185,.075,.019,'',0x101013)
  key(-.035,.211,.043,.03,'',0x2e2d30)
  label('( P )',-.035,.0074,.211,.016,.012)
  key(.025,.211,.075,.03,'',0x151517)
}

// Print all the wordmarks and the three illuminated gear states on a
// single sheet. Changing gear only changes four texture coordinates.
function legends(deck){
  if(typeof document==='undefined')return {label(){},build:()=>()=>{}}
  const sheet=document.createElement('canvas')
  sheet.width=1024;sheet.height=512
  const c=sheet.getContext('2d')
  c.textAlign='center';c.textBaseline='middle'
  const xyz=[],uv=[],indices=[],gears={}
  let cell=0,gearIndex
  function glyph(text,color){
    const x=cell%8*128,y=Math.floor(cell/8)*80
    cell++
    c.fillStyle=color
    if(['P','D','R'].includes(text)){
      c.fillStyle='#100f12';c.fillRect(x,y,128,80)
      c.save()
      c.shadowBlur=14;c.shadowColor='#ff250b'
      c.fillStyle='#ff6342';c.font='bold 54px Arial';c.fillText(text,x+85,y+45)
      c.restore()
      c.fillStyle='#dad6cf'
      for(let j=0;j<3;j++)c.fillRect(x+20,y+20+j*14,14+j*6,6)
    }else{
      c.font='bold 50px Arial'
      c.fillText(text,x+64,y+43,116)
    }
    return [x/1024,1-y/512,(x+128)/1024,1-y/512,(x+128)/1024,1-(y+80)/512,x/1024,1-(y+80)/512]
  }
  function label(text,x,y,z,w,h,rot=[-PI/2,0,0],color='#ffe0d5'){
    const i=xyz.length/3,q=new T.Euler(...rot)
    for(const [a,b] of [[-1,1],[1,1],[1,-1],[-1,-1]]){
      const v=new T.Vector3(a*w/2,b*h/2,0).applyEuler(q)
      xyz.push(x+v.x,y+v.y,z+v.z)
    }
    indices.push(i,i+2,i+1,i,i+3,i+2)
    if(text==='gear'){
      gearIndex=uv.length
      for(const gear of ['P','D','R'])gears[gear]=glyph(gear,color)
      uv.push(...gears.P)
    }else uv.push(...glyph(text,color))
  }
  function build(){
    const map=new T.CanvasTexture(sheet)
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setIndex(indices)
    const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false}))
    mesh.name='M4 · 挡位指示与按键背光'
    deck.add(mesh)
    let last='P'
    return state=>{
      const gear=state.speed<.01?'P':state.reversing?'R':'D'
      if(gear===last)return
      geo.attributes.uv.array.set(gears[gear],gearIndex)
      geo.attributes.uv.needsUpdate=true
      last=gear
    }
  }
  return {label,build}
}

export function m4Console(cab){
  const deck=node(cab,'M4 · 中央控制台',-.026,.635,-.49)
  deck.rotation.x=slope
  const base=parts(deck,'M4 · 真皮换挡杆与中央扶手',.035)
  const metal=parts(deck,'M4 · 铝合金包边与 iDrive 旋钮',.48)
  const carbon=parts(deck,'M4 · 碳纤维滑盖',.16)
  const gloss=parts(deck,'M4 · 钢琴烤漆按键面板',.16)
  const print=legends(deck)
  tunnel(base,metal,carbon)
  panel(base,metal,gloss,print.label)
  selector(base,metal,gloss,print.label)
  dial(base,metal,gloss,print.label)
  finishes(base,metal,gloss,carbon)
  return print.build()
}
