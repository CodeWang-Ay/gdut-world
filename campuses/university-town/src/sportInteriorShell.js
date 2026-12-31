import * as T from 'three'
import {node,parts,patch,series,finish} from './vehicleParts.js'
import {bead,pad,finishTrim} from './cabinTrim.js'
import {mirrorGlass} from './a5Mirrors.js'
import {black,coal,orange,steel,silver} from './m4Trim.js'

const {sin,PI}=Math,{lerp}=T.MathUtils
const fabric=0x38383d,rubber=0x17171b,carpet=0x212126

// The inner roof follows the crown of the front pillars. Its trailing
// section slopes down to the top edge of the rear screen.
const crown=(x,z)=>1.421-.092*x*x-.098*(z-.204)**2
const end=x=>1.208-.11*x*x
const rail=(s,z)=>[s*.684,crown(.684,z)-.039,z]
const roof=(x,z)=>[x,crown(x,z)-.039*(x/.684)**12,z]
const quarterZ=(back,v)=>lerp(end(.684),back,v)+.07*sin(PI*v)

export function sportInteriorShell(cab,id){
  const group=node(cab,id.toUpperCase()+' · 环视座舱')
  const m4=id==='m4',su7=id==='su7'
  const profile={m4,su7,back:m4?1.351:su7?1.464:1.436,lightZ:su7?1.017:.864,
    sill:z=>su7?.906+.039*(z+.862)/1.612:(m4?.911:.967)+.035*Math.max(z-.47,0)}
  const lining=parts(group,'顶衬、车柱与后排侧饰板',.03)
  const metal=parts(group,'座舱拉丝饰条与后视镜',.49)
  const panes=parts(group,'车窗与后风挡')
  const lamps=parts(group,'分区阅读灯')
  headliner(lining,metal,lamps,profile)
  for(const s of [-1,1]){
    sideFrame(s,lining,metal,panes,profile)
    quarterPanel(s,lining,metal,profile)
  }
  rearScreen(lining,panes,profile)
  lining.box(carpet,0,su7?.163:.15,1.196,1.736,.089,.927,.021)
  lining.box(black,0,.556,1.478,1.548,.858,.142,.052)
  for(const s of [-1,1]){
    lining.box(rubber,.41*s,su7?.214:.201,.556,.579,.021,.456,.01)
    lining.box(carpet,.41*s,su7?.226:.213,.556,.538,.009,.415,.004)
  }
  finishTrim(lining,.82,.41,`
    float fleck=fract(52.982*fract(dot(floor(localTrim*1170.),vec3(.06711,.00584,.09552))));
    float grain=mix(fleck,.5,smoothstep(.0008,.002,length(fwidth(localTrim))));
    float foot=smoothstep(.18,.82,localTrim.y);
    outgoingLight*=(.46+.33*foot)*(.87+.26*grain);
    float strip=length(vec2(abs(localTrim.x)-.07,min(abs(localTrim.z+.163),abs(localTrim.z-${profile.lightZ}))));
    outgoingLight+=vec3(.018,.016,.014)*smoothstep(1.24,1.38,localTrim.y)*exp(-strip*22.);
  `)
  finishTrim(metal,.32,.55,`
    outgoingLight*=.78;
    if(${su7?'localTrim.y>1.31 && localTrim.z>-.08 && localTrim.z<.92':'localTrim.y>1.36 && localTrim.z>0. && localTrim.z<.68'}){
      // Ceramic border and the studio strip light reflected in the tinted sunroof.
      vec2 p=${su7?'(localTrim.xz-vec2(0.,.421))*vec2(.88,.66)':'localTrim.xz-vec2(0.,.33)'};
      vec2 edge=abs(p)-vec2(.404,.251);
      float d=.045-length(max(edge,0.))-min(0.,max(edge.x,edge.y));
      float clear=smoothstep(0.,.022,d);
      float frit=1.-smoothstep(.15,.36,length(fract(p*275.)-.5));
      clear*=1.-.5*frit*(1.-smoothstep(.018,.036,d));
      float stripe=p.x+.45*p.y-.276;
      float shine=1.-smoothstep(.013,.034,abs(stripe));
      shine+=.48*(1.-smoothstep(.002,.009,abs(stripe+.051)));
      float rim=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.);
      vec3 sky=mix(vec3(.085,.158,.23),vec3(.46,.61,.74),.64+.25*cos(p.y*6.)-2.4*p.x*p.x);
      outgoingLight=mix(vec3(.013,.017,.023),sky+.12*shine+.083*rim,clear);
    }
  `)
  const lights=finish(lamps)
  lights.material.dispose()
  lights.material=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
  const windows=finish(panes)
  windows.material.transparent=true
  windows.material.opacity=.14
  windows.material.depthWrite=false
  windows.material.roughness=.21
  windows.material.envMapIntensity=.46
}

function headliner(lining,metal,lamps,{m4,su7,lightZ}){
  // The SU7's panoramic glass extends behind both front headrests.
  const strip=(lo,hi,a,b)=>patch(lining,fabric,24,10,(u,v)=>{
    const x=lerp(lo,hi,u)
    return roof(x,lerp(a,b??end(x),v))
  })
  if(m4)strip(-.684,.684,-.34)
  else{
    const a=su7?-.065:.012,b=su7?.907:.647,w=su7?.54:.475
    strip(-.684,.684,-.34,a)
    strip(-.684,.684,b)
    for(const s of [-1,1])strip(s*w,s*.684,a-.006,b+.006)
    lining.box(black,0,1.442,su7?.421:.329,2*w+.068,.021,b-a+.064,.01)
    for(const s of [-1,1]){
      bead(lining,rubber,series(12,t=>roof(w*s,lerp(a-.001,b+.001,t))),.015)
      bead(lining,black,series(12,t=>roof((w-.016)*s,lerp(a,b,t))),.009)
    }
    for(const z of [a-.002,b+.001]){
      bead(lining,rubber,series(18,t=>roof((w+.001)*(2*t-1),z)),.016)
      bead(lining,black,series(18,t=>roof((2*w-.025)*t-w+.013,z+(z>.3?-.014:.014))),.008)
    }
    patch(metal,0x567083,24,14,(u,v)=>{
      const [x,y,z]=roof((w+.005)*(2*u-1),lerp(a-.005,b+.006,v))
      return [x,y+.005,z]
    })
  }
  bead(lining,rubber,series(28,u=>roof(1.368*u-.684,-.337)),.026)
  for(const s of [-1,1]){
    const tilt=[-.076,0,-s*.068]
    lining.box(coal,s*.382,1.365,-.191,.43,.036,.193,.017,tilt)
    lining.box(fabric,s*.382,1.351,-.191,.421,.024,.184,.011,tilt)
    lining.box(coal,s*.38,1.336,-.191,.197,.013,.108,.006,tilt)
    lining.box(rubber,s*.38,1.33,-.151,.069,.005,.011,.002,tilt)
    for(const x of [.201,.555]){
      lining.box(rubber,s*x,1.36,-.278,.047,.042,.04,.01)
      metal.line(steel,[s*(x-.021),1.343,-.279],[s*(x+.021),1.343,-.279],.005)
    }
    for(const z of m4?[.12]:[.08,.88]){
      const at=(t,d)=>[s*.594,crown(.594,z+t)-d,z+t]
      for(const a of [-.091,.091])lining.box(coal,...at(a,.011),.061,.044,.057,.019)
      bead(lining,0x4a4a50,[[-.09,.019],[-.086,.044],[-.067,.053],[0,.055],[.067,.053],[.086,.044],[.09,.019]]
        .map(([t,d])=>at(t,d)),.013)
    }
  }
  for(const z of [-.163,lightZ]){
    const y=crown(0,z)-.035
    lining.box(coal,0,y+.022,z,.249,.048,z<0?.236:.113,.022)
    lining.box(black,0,y-.003,z,.222,.015,.092,.007)
    for(const s of [-1,1]){
      const x=.072*s
      metal.ring(silver,x,y-.011,z,.023,.0026,[PI/2,0,0])
      lamps.line(0xffefd9,[x,y-.011,z],[x,y-.014,z],.019,.019,24)
      lining.box(fabric,s*.019,y-.01,z,.034,.008,.039,.004)
      lamps.oval(0xc2d3de,s*.019,y-.015,z,.005,.002,.005)
    }
    if(z<0)for(let i=-4;i<=4;i++)lining.box(black,i*.009,y-.003,z+.078,.004,.004,.035,.002)
  }
  // The road mirrors use live render targets. This one is showroom only.
  const y=m4?1.31:1.306,z=-.542
  lining.box(black,0,1.389,-.367,.124,.062,.134,.025)
  lining.line(black,[0,1.39,-.401],[0,y+.013,z-.036],.023,.013,16)
  lining.box(black,0,y,z-.018,.278,.086,.034,.016)
  metal.add(mirrorGlass(.261,.069,.011),0xa6b9cc,0,y,z)
  lining.box(coal,0,y-.046,z-.015,.038,.009,.018,.004)
}

function sideFrame(s,lining,metal,panes,{m4,su7,sill,back}){
  const pillar=m4?.559:su7?.35:.391
  const at=(x,y,z)=>[x*s,y,z]
  const last=end(.684)
  bead(lining,coal,series(22,u=>rail(s,lerp(-.336,last,u))),.021)
  bead(lining,black,series(16,t=>{
    const z=lerp(-.71,back,t)
    return at(.809,sill(z),z)
  }),.009)
  patch(panes,0x91a8b5,28,20,(u,v)=>{
    const z=lerp(-1.106+.813*v,quarterZ(back,1-v),u)
    return at(.813-.125*v,lerp(sill(z),rail(s,Math.min(last,z))[1],v),z)
  })
  const post=(u,v)=>{
    const z=pillar+.047*v+u*(.059+.039*v**8+.024*(1-v)**6)
    return at(.75-.086*v+.03*u**4,lerp(.855,rail(s,z)[1]+.021,v),z)
  }
  patch(lining,fabric,12,16,(u,v)=>post(2*u-1,v))
  for(const k of [-1,1]){
    bead(lining,black,series(12,v=>post(k,v)),.013)
    patch(lining,rubber,3,14,(u,v)=>{
      const [x,y,z]=post(k,v)
      return [x+s*.082*u,y,z+k*.005*u]
    })
  }
  lining.box(coal,...at(.757,.57,pillar),.091,.689,.125,.027)
  lining.box(coal,...at(.682,1.132,pillar+.027),.031,.127,.069,.015,[-.07,0,-s*.16])
  lining.box(black,...at(.666,1.117,pillar+.027),.015,.017,.059,.007)
  patch(lining,rubber,2,16,(u,v)=>at(.69-.027*v,.256+.86*v,pillar+.027*v+.047*(u-.5)))
  metal.box(steel,...at(.678,.723,pillar+.008),.009,.043,.046,.004)
  lining.box(black,...at(.671,.74,pillar+.008),.021,.029,.06,.008)
}

function quarterPanel(s,lining,metal,{m4,su7,sill}){
  const at=(x,y,z)=>[s*x,y,z],base=sill(.47)
  const start=m4?.622:su7?.411:.457,accent=m4?orange:su7?0x212326:0x464649
  lining.box(coal,...at(.815,.538,su7?.959:1.06),.124,.708,su7?1.163:.961,.045)
  const pos=(t,x,y)=>at(x-.036*t*t,y+.033*t,lerp(start,1.45,t))
  const line=(x,y)=>series(16,t=>pos(t,x,y))
  patch(lining,fabric,20,8,(u,v)=>pos(u,.753+.037*v**3,base-.124+.129*v))
  // Close the return from the padded top roll to the outer window seal,
  // which stays farther outboard as the rear shoulder curves inwards.
  patch(lining,rubber,20,4,(u,v)=>{
    const [x,y,z]=pos(u,.79,base+.005)
    return [lerp(x,.822*s,v),lerp(y,sill(z)-.003,v),z]
  })
  bead(lining,black,line(.783,base),.008)
  bead(lining,0x818184,line(.75,base-.04),.0012)
  bead(metal,m4?steel:silver,line(.744,base-.093),.004)
  pad(lining,accent,[[start,.76,.761,.012,.015],[.704,.752,.762,.026,.049],[.923,.735,.753,.033,.064],
    [1.165,.727,.796,.029,.06],[1.339,.735,.826,.03,.035]].map(([z,x,...d])=>[z,s*x,...d]))
  if(su7){
    const insert=(u,v)=>at(.754-.021*sin(PI*v),.341+.04*u+.379*v-.119*(1-u)**4*v,
      .495+.784*u+.107*(1-v)*(1-u))
    patch(lining,0x1162bd,24,16,insert)
    bead(metal,steel,series(16,t=>insert(t,1)),.0019)
  }else lining.box(rubber,...at(.747,.598,.971),.043,.215,.541,.02)
  lining.box(accent,...at(.709,.619,.926),.131,.081,.483,.038)
  lining.box(black,...at(.737,.39,.86),.058,.131,.371,.026)
  lining.box(coal,...at(.712,.355,.86),.047,.087,.392,.023)
  bead(lining,m4?0x9b441e:0x8a898a,[[.645,.625,.726],[.642,.626,.93],[.645,.625,1.121]].map(p=>at(...p)),.0013)
  // A flush speaker with a narrow annular grille on the rear side panel.
  const z=m4?.821:1.013,y=m4?.858:su7?.886:.919,x=m4?.747:.735
  lining.line(black,at(x,y,z),at(.761,y,z),.024,.024,32)
  metal.ring(steel,...at(x-.001,y,z),.023,.0013)
  for(let i=1;i<9;i++)
    lining.add(new T.TorusGeometry(.0025*i,.0007,4,24),0x3c3c40,...at(x-.001,y,z),[0,PI/2,0])
  if(su7){
    lining.box(rubber,...at(.702,.646,.813),.064,.099,.158,.018)
    for(const z of [.78,.843])lining.box(0x393b40,...at(.702,.697,z),.046,.013,.051,.006)
    metal.box(silver,...at(.702,.704,.79),.026,.002,.005)
    lining.box(0xb01c24,...at(.684,.656,.728),.014,.048,.008,.004)
  }else if(!m4){
    lining.box(black,...at(.731,.847,.751),.047,.071,.204,.021)
    bead(metal,silver,[[.701,.866,.827],[.7,.865,.72],[.712,.839,.688]].map(p=>at(...p)),.008)
    lining.box(black,...at(.702,.663,.807),.058,.008,.071,.004)
    metal.box(steel,...at(.702,.67,.788),.028,.006,.006,.003)
  }
}

function rearScreen(lining,panes,{m4,sill,back}){
  const pane=(u,v)=>{
    const x=.57*u
    return [x*(1+.14*v),lerp(roof(x,end(x))[1],.973-.014*u*u,v)+.022*sin(PI*v),
      lerp(end(x),(m4?1.77:1.968)-.056*u*u,v)]
  }
  patch(panes,0x758f9d,36,18,(u,v)=>pane(2*u-1,v))
  for(const v of [0,1])bead(lining,rubber,series(24,u=>pane(2*u-1,v)),.017)
  for(let i=1;i<9;i++)bead(lining,0x77665d,series(12,u=>pane(1.94*u-.97,i/9)),.00058)
  for(const s of [-1,1]){
    const a=rail(s,end(.684)),base=sill(back)
    const pillar=(u,v)=>{
      const b=pane(s,v),x=lerp(a[0],s*.57,u)
      const y=lerp(roof(x,end(x))[1],lerp(base,pane(s,1)[1],u),v)+.022*u*sin(PI*v)
      return [lerp(s*(.684+.12*v),b[0],u),y,lerp(quarterZ(back,v),b[2],u)]
    }
    patch(lining,fabric,14,20,pillar)
    patch(lining,coal,14,3,(u,v)=>{
      const [x,y,z]=pillar(u,1)
      return [x,y-.104*v,z]
    })
    for(const u of [0,1])bead(lining,rubber,series(18,v=>pillar(u,v)),.014)
  }
  const shelfEnd=m4?1.781:1.979
  lining.box(carpet,0,.935,(shelfEnd+1.347)/2,1.535,.056,shelfEnd-1.347,.022)
  lining.box(black,0,.982,1.594,.353,.039,.121,.016)
  lining.box(fabric,0,.984,1.563,.366,.041,.096,.018)
}
