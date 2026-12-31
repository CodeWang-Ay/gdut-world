import * as T from 'three'
import {node,parts,patch,finish,series} from './vehicleParts.js'
import {su7Displays} from './su7Display.js'
import {su7Doors} from './su7Doors.js'
import {su7Wheel} from './su7Wheel.js'

const driver=-.367,black=0x0a0b0e,ink=0x141519,leather=0x252629,pad=0x333437
const blue=0x1052a5,metal=0xbfc2c4,gunmetal=0x686a70,thread=0x636267
const {sin,cos,PI}=Math,{lerp}=T.MathUtils
function pipe(batch,color,points,r){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  batch.add(new T.TubeGeometry(curve,points.length,r,6),color,0,0,0)
}

// Build the console as a series of rounded recesses. The pockets are open
// above their floors so the inner walls remain visible from a shallow angle.
function tray(batch,x,z,sections){
  const point=([w,d,r,h],q,t)=>{
    const a=(q+t)*PI/2
    return [x+(q===0||q===3?1:-1)*(w/2-r)+r*cos(a),h,
      z+(q<2?1:-1)*(d/2-r)+r*sin(a)]
  }
  for(let j=1;j<sections.length;j++){
    const a=sections[j-1],b=sections[j]
    for(let k=0;k<4;k++){
      patch(batch,b[4],10,1,(u,v)=>point(v?b:a,k,u))
      patch(batch,b[4],1,1,(u,v)=>point(v?b:a,(k+u)%4,1-u))
    }
  }
}
function centreTunnel(cab,base,chrome){
  base.box(ink,0,.378,-.205,.282,.34,1.03,.067)
  // Blue suede pockets on the two sides of the floating bridge.
  for(const s of [-1,1]){
    base.box(ink,s*.153,.452,-.382,.064,.142,.293,.03,[.22,0,0])
    base.box(blue,s*.161,.49,-.384,.066,.087,.25,.032,[.26,0,0])
    base.box(black,s*.167,.386,-.28,.047,.034,.5,.016)
    base.box(leather,s*.126,.553,-.214,.04,.103,.659,.023)
  }
  // The charging surface falls gently towards the seats.
  const bridge=node(cab,'手机充电板与实体按键',0,.657,-.374)
  bridge.scale.set(.89,1,.795)
  bridge.rotation.x=.205
  const top=parts(bridge,'拉丝面板',.4)
  top.box(ink,0,-.064,0,.318,.125,.455,.038)
  top.box(pad,0,-.012,-.006,.281,.029,.399,.014)
  tray(top,0,-.054,[
    [.235,.241,.027,.003],[.231,.237,.025,.006,gunmetal],[.227,.233,.023,.005,metal],
    [.22,.226,.021,.003,ink]
  ])
  for(const s of [-1,1]){
    top.box(ink,s*.055,.003,-.054,.107,.004,.222,.002)
    top.box(0x1c1e21,s*.055,.005,-.054,.097,.002,.205,.001)
    for(let i=-2;i<=2;i++)top.box(0x202226,s*.055+i*.013,.006,-.054,.00065,.0004,.178)
    const x=s*.055
    for(const [x0,z0,x1,z1] of [[.004,-.011,-.004,0],[-.004,0,.004,0],[.004,0,-.004,.011]])
      top.line(gunmetal,[x+x0,.0063,z0-.054],[x+x1,.0063,z1-.054],.00085)
  }
  top.box(black,0,.009,-.052,.007,.011,.179,.003)
  top.box(gunmetal,0,.014,-.052,.005,.003,.162,.001)
  top.box(gunmetal,0,.005,.092,.235,.008,.036,.004)
  top.box(black,0,.009,.092,.224,.004,.029,.002)
  for(let j=-2;j<=2;j++){
    const x=.044*j
    top.box(0x404043,x,.013,.092,.042,.014,.026,.004)
    top.box(0x78797c,x,.019,.095,.04,.004,.016,.001)
    top.box(0x141517,x,.021,.094,.017,.001,.003)
    for(const s of [-1,1])top.box(0xe7e6e5,x+s*.019,.018,.094,.0015,.004,.019)
  }
  const insert=finish(top).material
  insert.roughness=.44
  insert.envMapIntensity=.26
  insert.onBeforeCompile=shader=>{
    shader.vertexShader='varying float trimX;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n trimX = position.x;')
    shader.fragmentShader='varying float trimX;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      float striation = fract(52.982 * fract(floor(trimX * 1250.) * .06711));
      outgoingLight *= .68 + .19 * striation;
      #include <opaque_fragment>`)
  }
  // Silver surround, sprung cup retainers, and padded split armrest.
  base.box(leather,0,.542,-.101,.299,.097,.44,.042)
  tray(base,0,-.131,[
    [.302,.249,.03,.548],[.299,.247,.033,.598,leather],[.274,.24,.035,.615,leather],
    [.207,.135,.042,.621,leather],[.2,.128,.041,.624,metal],[.194,.121,.039,.621,gunmetal],
    [.187,.117,.037,.591,black]
  ])
  base.box(black,0,.589,-.131,.199,.005,.125,.002)
  for(const s of [-1,1]){
    const x=s*.049
    for(let i=0;i<3;i++){
      const a=i*2*PI/3
      chrome.box(gunmetal,x+s*.041*cos(a),.605,-.131+.047*sin(a),.01,.017,.024,.004,[0,-a*s,.14*s])
    }
    base.line(ink,[0,.591,-.131+s*.061],[0,.613,-.131+s*.04],.018,.009,16)
  }
  base.box(ink,0,.538,.212,.306,.144,.455,.042)
  base.box(leather,0,.577,.21,.307,.079,.447,.035)
  chrome.box(metal,0,.613,-.04,.078,.015,.04,.007)
  chrome.box(gunmetal,0,.62,-.04,.07,.006,.03,.003)
  for(const s of [-1,1])base.line(thread,[s*.125,.613,.02],[s*.125,.613,.412],.0009)
}
function surround(base,studio,cushions){
  base.box(black,0,.163,-.07,1.77,.09,1.65)
  base.box(ink,0,.421,-.81,1.75,.459,.15,.048)
  if(!studio){
    base.box(ink,0,1.44,.12,1.5,.068,.964,.032)
    base.box(ink,0,1.403,-.287,1.429,.077,.212,.037)
  }
  for(const s of [-1,1]){
    // Wide tapering A-pillars and the exterior mirror shells.
    base.line(ink,[s*.805,.884,-.981],[s*.666,1.407,-.263],.065,.045,14)
    base.line(leather,[s*.792,.89,-.949],[s*.651,1.389,-.238],.046,.045,14)
    base.line(black,[s*.85,.859,-.771],[s*.967,.904,-.664],.03,.023)
    base.box(black,s*.958,.935,-.668,.193,.111,.098,.034)
    if(studio){
      base.box(0x596774,s*.949,.935,-.618,.148,.075,.009,.004)
      base.box(0x327aa5,s*.95,.911,-.613,.133,.015,.004,.002)
    }
    base.box(0x17191c,s*.96,.954,-.681,.196,.081,.099,.034)
    base.box(blue,s*.959,.896,-.669,.178,.023,.076,.011)
    base.box(ink,s*.482,.212,-.31,.532,.017,.771,.008)
    base.box(black,s*.475,.223,-.329,.47,.01,.642,.002)
    for(const dx of [-.192,.192])base.line(0x303033,[s*.475+dx,.229,-.623],[s*.475+dx,.229,.014],.0012)
    const x=s*.423
    cushions.box(ink,x,.33,-.014,.495,.19,.506,.061)
    cushions.box(leather,x,.413,-.009,.368,.069,.468,.033)
    for(const side of [-1,1]){
      cushions.box(0x212226,x+side*.194,.412,-.01,.114,.13,.489,.052)
      pipe(cushions,thread,series(20,t=>[x+side*.159,.458-.031*(2*t-1)**8,-.228+.414*t]),.00085)
    }
  }
  for(const [x,w,y] of [[-.405,.094,.365],[-.266,.059,.337]]){
    base.line(ink,[x,.556,-.654],[x,y,-.578],.012)
    base.box(0x515155,x,y,-.571,w,.116,.021,.009,[-.28,0,0])
    for(let i=-3;i<=3;i++)base.box(black,x,y+.014*i,-.557-.004*i,w*.88,.006,.004,.002)
  }
  if(!studio){
    base.box(ink,.002,1.365,-.563,.277,.083,.039,.017)
    base.line(ink,[.008,1.381,-.577],[.008,1.431,-.582],.014)
    base.line(ink,[.008,1.431,-.582],[.008,1.431,-.388],.014)
  }
}

function dashboard(cab,base,chrome){
  base.box(ink,0,.581,-.809,1.51,.233,.302,.065)
  base.box(black,0,.723,-.63,1.68,.147,.186,.037)
  base.box(ink,0,.831,-.881,1.702,.187,.426,.052)
  // Wrap the strip and the base of the windscreen into both door caps.
  const wrap=x=>.026*(x/.845)**4
  // Round off the ends of the padded ledge as it meets the door seam.
  const shoulder=x=>T.MathUtils.smoothstep(Math.abs(x),.737,.831)
  const band=(batch,color,rows)=>{
    for(let k=1;k<rows.length;k++){
      const [y,z]=rows[k-1],[h,d]=rows[k]
      patch(batch,color,96,1,(u,v)=>{
        const x=(2*u-1)*.829,depth=lerp(z,d,v)
        const end=shoulder(x)*T.MathUtils.smoothstep(depth,-.72,-.49)
        return [x,lerp(y,h,v)-.012*end,depth+wrap(x)-.044*end]
      })
    }
  }
  band(base,pad,[[.925,-1.158],[.941,-.917],[.937,-.759],[.93,-.687],[.922,-.659],[.909,-.652],[.895,-.656]])
  for(const [y,z] of [[.929,-.683],[.931,-.694]])
    pipe(base,thread,series(74,t=>{const x=(2*t-1)*.812;return [x,y+.003,z+wrap(x)]}),.00068)
  band(base,leather,[[.898,-.67],[.871,-.625],[.815,-.535],[.804,-.523],[.792,-.527],[.776,-.56]])
  band(base,black,[[.795,-.528],[.754,-.54],[.746,-.53]])
  for(const y of [.764,.778])band(base,0x222326,[[y,-.538],[y+.002,-.525]])
  band(base,blue,[[.758,-.54],[.749,-.495],[.743,-.492],[.733,-.503]])
  band(chrome,metal,[[.74,-.492],[.736,-.491],[.733,-.503]])
  band(base,ink,[[.733,-.503],[.726,-.501],[.716,-.506],[.686,-.554],[.535,-.775]])
  for(const s of [-1,1]){
    base.box(ink,s*.693,.954,-.858,.148,.007,.075,.003,[-.04,0,0])
    for(let i=-4;i<=4;i++)base.box(0x393a3b,s*.693,.958,-.858+i*.006,.126,.001,.002)
    chrome.oval(gunmetal,s*.717,.844,-.548,.024,.008,.031,[.48,0,0])
  }
  // Recessed, landscape strip behind the steering wheel.
  const cluster=node(cab,'SU7 · 窄幅仪表',driver,.879,-.561)
  cluster.rotation.x=-.123
  const binnacle=parts(cluster,'仪表罩')
  binnacle.box(black,0,0,-.022,.263,.094,.042,.018)
  binnacle.box(gunmetal,0,.002,-.009,.214,.059,.013,.006)
  binnacle.box(black,0,0,-.006,.212,.057,.01,.005)
  binnacle.box(ink,0,-.039,-.007,.267,.014,.075,.007)
  binnacle.finish()
  for(const s of [-1,1]){
    const x=driver+s*.13
    base.box(ink,x,.879,-.577,.031,.078,.061,.018,[-.18,0,s*-.31])
    base.line(black,[driver,.79,-.486],[driver+.155*s,.801,-.458],.011,.014)
    base.box(ink,driver+s*.136,.8,-.451,.054,.023,.032,.011)
    for(let i=-1;i<=1;i++)base.box(gunmetal,driver+s*.136+i*.011,.801,-.434,.005,.002,.002)
  }
  base.line(ink,[driver,.761,-.576],[driver,.789,-.41],.076,.065,30)
  base.box(black,0,.832,-.553,.177,.135,.079,.025)
  const screen=node(cab,'SU7 · 悬浮中控屏',.009,.862,-.476)
  screen.rotation.set(-.166,-.055,0,'YXZ')
  const bezel=parts(screen,'中控屏金属边框',.49)
  bezel.box(gunmetal,0,0,-.016,.367,.235,.026,.009)
  bezel.box(metal,0,0,-.007,.367,.235,.009,.004)
  bezel.box(black,0,0,-.004,.364,.232,.007,.003)
  bezel.finish()
  return su7Displays(cluster,screen)
}

// Only the driving view has hands. Each sleeve follows the grip as the
// wheel turns, without rotating the instrument strip or the stalks.
function driverHands(cab,mount,wheel){
  const skin=0xcd9879,gloves=parts(wheel,'驾驶员双手')
  const arms=[]
  for(const s of [-1,1]){
    gloves.oval(skin,s*.18,-.012,.015,.059,.091,.058)
    gloves.oval(skin,s*.159,.021,.029,.028,.065,.034,[.12,0,-s*.34])
    for(let i=0;i<4;i++)gloves.oval(skin,s*.171,.031-i*.02,-.009,.057,.021,.035)
    const sleeve=new T.Mesh(new T.CylinderGeometry(.032,.05,1,18),
      new T.MeshStandardMaterial({color:0x202731,roughness:.9}))
    cab.add(sleeve)
    const elbow=new T.Vector3(driver+s*.269,.526,.021),end=new T.Vector3(),axis=new T.Vector3(),up=new T.Vector3(0,1,0)
    arms.push(()=>{
      end.set(s*.181,-.035,.021).applyQuaternion(wheel.quaternion).applyQuaternion(mount.quaternion).add(mount.position)
      sleeve.position.lerpVectors(elbow,end,.5)
      sleeve.scale.y=axis.subVectors(end,elbow).length()
      sleeve.quaternion.setFromUnitVectors(up,axis.normalize())
    })
  }
  gloves.finish()
  return ()=>arms.forEach(update=>update())
}

// The studio and campus have different lighting but neither casts shadows
// inside a moving car. Fade the footwells behind the dash and give the
// upholstery a fine grain in local coordinates, fixed to the vehicle.
function upholstery(mesh){
  const mat=mesh.material
  mat.envMapIntensity=.39
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 cabinPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n cabinPoint = position;')
    shader.fragmentShader='varying vec3 cabinPoint;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      float light = smoothstep(.16, .98, cabinPoint.y);
      float tunnel = 1. - smoothstep(.105, .20, abs(cabinPoint.x));
      float consoleTop = tunnel * smoothstep(.57,.63,cabinPoint.y);
      float footwell = (1. - tunnel) * (1. - smoothstep(-.67,-.02,cabinPoint.z));
      float underDash = footwell * (1.-smoothstep(.42,.75,cabinPoint.y));
      float mat = 1. - smoothstep(.23,.24,cabinPoint.y);
      float door = smoothstep(.67,.79,abs(cabinPoint.x));
      float well = (1.-smoothstep(.055,.064,abs(cabinPoint.z+.131)))
                  * (1.-smoothstep(.084,.103,abs(cabinPoint.x)))
                  * (1.-smoothstep(.596,.625,cabinPoint.y));
      vec3 cell = floor(cabinPoint*1450.);
      float grain = fract(52.982 * fract(dot(cell,vec3(.06711,.00584,.09552))));
      float shade = mix(.25,.74,light) * (1. - underDash*.75);
      shade *= 1. - .84*well;
      shade += .13*door;
      shade += mat*.08*smoothstep(-.65,-.38,cabinPoint.z);
      if (cabinPoint.y>.429 && cabinPoint.y<.46 && abs(cabinPoint.x)>.28 && abs(cabinPoint.x)<.61 && cabinPoint.z>-.25) {
        float perforation=length(fract(cabinPoint.xz*245.)-.5);
        shade *= .48+.52*smoothstep(.10,.28,perforation);
      }
      outgoingLight *= (shade+consoleTop*.22) * (.88 + .24*grain);
      #include <opaque_fragment>`)
  }
}

export function su7Cabin(cab,studio){
  const base=parts(cab,'仪表台',.045),chrome=parts(cab,'铝合金饰条',.55)
  const cushions=studio?parts(cab,'SU7 · 前排坐垫',.045):base
  surround(base,studio,cushions)
  if(studio){
    const mesh=finish(cushions)
    mesh.userData.seat='cushion'
    mesh.material.roughness=.76
    upholstery(mesh)
  }
  upholstery(su7Doors(cab,studio))
  centreTunnel(cab,base,chrome)
  const update=dashboard(cab,base,chrome)
  const lining=finish(base)
  lining.material.roughness=.76
  upholstery(lining)
  const metalwork=finish(chrome).material
  metalwork.roughness=.36
  metalwork.envMapIntensity=.39
  const mount=node(cab,'转向柱',driver,.826,-.389)
  mount.rotation.x=-.33
  const wheel=su7Wheel(mount)
  const hands=studio?null:driverHands(cab,mount,wheel)
  return (state,pose)=>{
    wheel.rotation.z=state.steer*1.52
    if(!cab.visible)return
    hands?.()
    update(state,pose)
  }
}
