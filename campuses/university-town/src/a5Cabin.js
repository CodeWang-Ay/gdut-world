import * as T from 'three'
import {node,parts,patch,series} from './vehicleParts.js'
import {bead,spline,finishTrim,finishUpholstery} from './cabinTrim.js'
import {a5Wheel} from './a5Wheel.js'
import {a5Displays} from './a5Display.js'
import {a5Console} from './a5Console.js'
import {a5Surround} from './a5Surround.js'

const driver=-.367,black=0x0b0b0d,graphite=0x29292c,silver=0xc9c8c5

// Both sections of the panoramic display follow the same glass. The passenger
// display has its own plane, angled inwards from the right air vent.
const panorama=(x,y)=>-.76+.19*(x+.36)**2-.135*(y-.905)
const passengerFace=(x,y)=>-.718-.105*(x-.3)-.14*(y-.91)
function glassPanel({glass,metal},profile,depth,cx,cy){
  const edge=new T.Shape()
  const mid=(a,b)=>a.map((v,i)=>(v+b[i])/2)
  edge.moveTo(...mid(profile.at(-1),profile[0]))
  profile.forEach((p,i)=>edge.quadraticCurveTo(...p,...mid(p,profile[(i+1)%profile.length])))
  const rim=series(144,t=>edge.getPointAt(t))
  // A swept return with a polished front bevel and a recessed black back.
  const point=(u,scale,dz)=>{
    const v=rim[Math.round(u*144)],x=cx+(v.x-cx)*scale,y=cy+(v.y-cy)*scale
    return [x,y,depth(x,y)+dz]
  }
  patch(glass,0x040406,144,16,(u,v)=>point(u,v,0))
  patch(metal,silver,144,3,(u,v)=>point(u,1+.009*Math.sin(2.2*v),-.004*v))
  patch(glass,0x242327,144,1,(u,v)=>point(u,1.006-.028*v,-.004-.031*v))
  patch(glass,black,144,5,(u,v)=>point(u,.978*v,-.035))
}

function screen(cab,name,depth,cx,cy,w,h,skew=0){
  const g=new T.PlaneGeometry(w,h,36,2),p=g.attributes.position,z=depth(cx,cy)+.0014
  for(let k=0;k<p.count;k++){
    const y=p.getY(k),x=p.getX(k)+skew*y
    p.setXYZ(k,x,y,depth(cx+x,cy+y)+.0014-z)
  }
  g.computeVertexNormals()
  const panel=new T.Mesh(g)
  panel.position.set(cx,cy,z);panel.name=name;cab.add(panel)
  return panel
}

function displays(cab,kit){
  glassPanel(kit,[[-.62,.954],[-.618,.97],[-.586,1.002],[-.557,1.013],
    [-.33,1.018],[.08,1.016],[.18,1.008],[.213,1.001],[.253,.964],
    [.253,.943],[.182,.846],[.161,.825],[.131,.823],[-.539,.823],[-.573,.851],
    [-.619,.938]],panorama,-.182,.921)
  glassPanel(kit,[[.202,.823],[.255,.928],[.27,.941],[.615,.941],[.625,.932],
    [.598,.825],[.589,.808],[.25,.799],[.206,.803]],passengerFace,.416,.875)
  return a5Displays(
    screen(cab,'A5 · 数字仪表',panorama,-.386,.915,.309,.123),
    screen(cab,'A5 · MMI 中控屏',panorama,-.006,.917,.339,.152,.076),
    screen(cab,'A5 · 副驾娱乐屏',passengerFace,.421,.871,.268,.108,.046))
}

function vent({soft,metal,glass},x,y,z,w,h,angle,center=false){
  const c=Math.cos(angle),s=Math.sin(angle)
  const pt=(u,v,d=0)=>[x+u*c+d*s,y+v,z-u*s+d*c]
  const box=(kit,col,u,v,d,width,height,depth,r)=>kit.box(col,...pt(u,v,d),width,height,depth,r,[0,angle,0])
  box(soft,graphite,0,0,-.014,2*w+.02,2*h+.018,.046,h*.59)
  box(glass,black,0,0,.004,2*w,2*h,.02,h*.49)
  const rim=[[-1,.22],[-.91,.92],[-.79,1],[.79,1],[.94,.9],[1,.29],[.97,-.59],[.88,-.97],
    [.77,-1],[-.86,-1],[-.98,-.8]]
  bead(metal,center?0x545254:0x888787,rim.map(([u,v])=>pt(w*u,h*v,.014)),.0027,true)
  for(let i=-8;i<=8;i++)box(soft,0x131315,i*w*.108,0,.014,.002,h*1.42,.004)
  box(metal,center?0x818082:silver,0,.085*h,.018,1.94*w,.004,.008,.0015)
  if(!center){
    box(metal,silver,0,.75*h,.017,1.82*w,.004,.009,.0015)
    box(soft,black,0,-.44*h,.017,1.68*w,.003,.005)
  }
  for(const u of center?[-.36,.36]:[0]){
    box(glass,0x1b1b1b,u*w,0,.022,.051,.011,.011,.004)
    box(metal,silver,u*w,0,.028,.039,.004,.005,.002)
  }
  const side=x<-.4?-1:1
  box(soft,0x242323,side*(w-.027),-h*.42,.019,.031,.009,.008,.003)
  for(let i=-2;i<=2;i++)box(metal,0xaaaaaa,side*(w-.027)+i*.005,-h*.42,.023,.0015,.002,.001)
}

function dashboard({soft,metal,glass}){
  const bend=x=>.193*(x/.8)**2
  function band(batch,col,rows,offset=bend){
    const section=spline(rows.map(([y,z])=>[0,y,z]))
    patch(batch,col,68,rows.length*3,(u,v)=>{
      const x=1.66*u-.83,{y,z}=section.getPoint(v)
      return [x,y,z-offset(x,v)]
    })
  }
  band(soft,0x666569,[[.904,-1.36],[.95,-1.256],[.952,-1.12],[.94,-.952],
    [.922,-.871],[.905,-.84],[.836,-.832],[.785,-.779]],(x,v)=>bend(x)*(.72*v-.46))
  for(const d of [0,.006])bead(soft,0x3e3e41,series(40,u=>[1.58*u-.79,.953,-1.129+d]),.0012)
  soft.box(0x323235,0,.956,-1.142,.336,.009,.099,.004)
  for(let j=-31;j<=31;j++)soft.box(0x616165,j*.005,.961,-1.142,.0014,.001,.09-.025*(j/31)**8)
  // Continuous shelf between the silver screen edging and the central vent.
  band(soft,0x39383b,[[.793,-.857],[.81,-.745],[.814,-.649],[.808,-.618],[.789,-.614],[.777,-.636],[.756,-.65],[.731,-.655]])
  band(glass,0x151417,[[.822,-.801],[.819,-.71],[.817,-.671],[.81,-.65]],x=>.148*(x/.8)**2)
  band(soft,0x1c1c1f,[[.749,-.643],[.714,-.642],[.694,-.711],[.66,-.779],[.549,-.841],[.487,-1.09],[.21,-1.148]])
  band(soft,black,[[.699,-.683],[.698,-.676],[.694,-.682]])
  for(const side of [-1,1]){
    soft.box(0x29282b,side*.704,.847,-.883,.238,.12,.152,.033)
    vent({soft,metal,glass},side*.703,.844,-.78,.102,.029,side*.213)
    bead(metal,0x979699,[[.588,.895,-.793],[.685,.895,-.813],[.81,.893,-.833]].map(([x,y,z])=>[side*x,y,z]),.0032)
  }
  vent({soft,metal,glass},-.012,.77,-.622,.18,.012,0,true)
  soft.line(black,[driver,.765,-.706],[driver,.856,-.454],.047,.039,24)
  for(const side of [-1,1]){
    const x=driver+side*.128
    soft.line(black,[driver,.855,-.503],[x,.865,-.481],.015,.011)
    soft.box(0x222224,x,.864,-.48,.057,.023,.029,.009,[0,0,-side*.11])
    for(let i=-1;i<=1;i++)soft.box(0xb3b1b4,x+i*.009,.865,-.465,.005,.001,.001)
  }
  soft.line(black,[driver,.834,-.531],[driver-.101,.812,-.489],.013,.008)
  soft.box(0x1b1b1d,driver-.111,.808,-.489,.063,.021,.027,.008,[0,.04,.24])
  for(let i=-2;i<=2;i++)for(let j=0;j<2;j++)
    soft.box(0xcccaca,driver-.111+i*.009,.804+i*.0022+j*.006,-.475,.005,.0009,.001,0,[0,0,.24])
}

function finishCabin({soft,cushions,metal,glass}){
  finishUpholstery(soft,cushions,.67,.65,`
    vec3 p=localTrim;
    vec3 cell=floor(p*1600.);
    float grain=fract(52.982*fract(dot(cell,vec3(.06711,.005838,.09552))));
    float lightwell=smoothstep(.24,.946,p.y+.095*smoothstep(-.54,.07,p.z));
    float footwell=smoothstep(-.93,-.28,p.z);
    float shade=mix(.19+.41*footwell,1.,lightwell);
    shade*=.68+.32*smoothstep(-.71,-.49,p.z)+.19*smoothstep(.86,.98,p.y);
    float ax=abs(p.x);
    if(p.y<.626 && ax<.645) {
      float seat=smoothstep(-.38,-.225,p.z)*smoothstep(.354,.505,p.y);
      float opening=smoothstep(.23,.56,ax);
      float cushion=abs(ax-.376);
      float shadow=1.-.37*(1.-smoothstep(.136,.174,cushion))*smoothstep(.095,.144,cushion);
      shade*=mix(.27+.84*footwell,shadow*(.74+.36*opening),seat);
      if(cushion<.146 && p.z>-.112 && p.y>.49) {
        vec2 uv=vec2(p.x*214.+floor(p.z*240.)*.5,p.z*240.);
        shade*=.42+.58*smoothstep(.09,.31,length(fract(uv)-.5));
      }
      if(p.y<.244) {
        shade*=.55+.48*smoothstep(.24,.54,ax);
        shade*=.38+.62*footwell;
      }
    }
    shade*=1.-.41*(1.-smoothstep(.64,.81,p.y))*smoothstep(.61,.76,ax);
    float stitch=step(.43,diffuseColor.r);
    if(ax>.65 && p.y<.942){
      float seam=p.y+.31*(p.z+.46);
      float inset=1.-smoothstep(.025,.071,abs(seam-.652));
      shade*=1.-.32*inset;
      float roll=1.-smoothstep(.004,.038,abs(p.y-.82+.25*(p.z+.5)));
      shade*=1.-.47*roll;
    }
    shade*=1.-.41*(1.-smoothstep(.73,.8,p.y))*smoothstep(.495,.59,p.y);
    shade*=.59+.41*smoothstep(.018,.116,abs(p.y-.754)+.1*ax);
    outgoingLight*=mix(shade,.85,stitch)*(.705+.18*grain);
  `)
  finishTrim(metal,.29,1.09,`
    vec3 p=localTrim;
    float border=smoothstep(.72,.78,abs(p.x));
    outgoingLight*=.78+.12*border;
    if(abs(p.x)>.712 && p.z>-.765 && p.y<.94){
      float sweep=p.y-.31*p.z;
      float glint=1.-smoothstep(.0,.071,abs(sweep-1.025));
      float returnEdge=1.-smoothstep(.0,.022,abs(p.y+.25*p.z-.716));
      outgoingLight*=.47+1.61*glint+.69*returnEdge;
    }
  `)
  finishTrim(glass,.22,.39,`
    float rim=1.-abs(dot(normal,normalize(vViewPosition)));
    outgoingLight*=.16+.33*rim*rim;
  `)
}

export function a5Cabin(cab,studio){
  const kit={soft:parts(cab,'A5 · 黑色真皮与缝线',.018),
    cushions:studio?parts(cab,'A5 · 前排坐垫',.018):null,
    metal:parts(cab,'A5 · 铝饰条与风口拨片',.54),
    glass:parts(cab,'A5 · 曲面双联屏与副驾屏面板',.18)}
  dashboard(kit)
  const updateScreens=displays(cab,kit)
  a5Surround(cab,kit,studio)
  finishCabin(kit)
  const updateConsole=a5Console(cab)
  const mount=node(cab,'转向柱',driver,.887,-.412)
  mount.rotation.x=-.30
  const wheel=a5Wheel(mount)
  return (state,pose)=>{
    wheel.rotation.z=(state.steer??0)*1.52
    if(!cab.visible)return
    updateScreens(state,pose)
    updateConsole(state)
  }
}
