import * as T from 'three'
import {e300Header} from './e300Header.js'
import {e300Upholstery} from './e300Upholstery.js'
import {parts,node,patch,series,finish} from './vehicleParts.js'
import {bead,spline,finishTrim} from './cabinTrim.js'
import {mx5Driver} from './mx5Driver.js'
import {e300Steering} from './e300Steering.js'
import {e300Displays} from './e300Displays.js'

const {cos,sin,PI}=Math
const ink=0x09090e,coal=0x343337,leather=0x454344,brushed=0xa6a2a3
const violet=0xe79dff
const grain=`
  float grain=fract(sin(dot(floor(localTrim*920.),vec3(3.53,32.89,13.12)))*4619.);
  float x=abs(localTrim.x),y=localTrim.y,z=localTrim.z;
  outgoingLight*=(.67+.11*grain)*(.18+.82*smoothstep(.23,.92,y));
  float tunnel=(1.-smoothstep(.143,.176,x))*smoothstep(.056,.12,x);
  float lip=exp(-abs(y-.584+.053*z)*85.)*tunnel*(1.-smoothstep(-.07,-.025,z));
  outgoingLight+=vec3(.10,.003,.24)*lip;
  float stepLight=exp(-abs(y-.635)*34.)*smoothstep(.52,.67,x)*smoothstep(-.5,-.27,z);
  float sideLight=exp(-abs(y-.911-.014*z)*100.)*smoothstep(.69,.733,x);
  float ambient=exp(-abs(y-.91)*17.)*(1.-smoothstep(-.52,-.4,z));
  float daylight=smoothstep(.91,.968,y);
  outgoingLight+=daylight*vec3(.118,.112,.098)*smoothstep(.46,.84,x);
  float vent=exp(-abs(y-.746)*42.)*smoothstep(.48,.69,x)*(1.-smoothstep(-.49,-.32,z));
  outgoingLight+=vec3(.042,.005,.091)*vent;
  outgoingLight+=vec3(.097,.009,.19)*(.037*ambient+sideLight+.42*stepLight);`

function panel(cab,name,x,y,z,w,h,tilt){
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:ink}))
  mesh.position.set(x,y,z);mesh.rotation.x=tilt;mesh.name=name
  cab.add(mesh)
  return mesh
}

// Dimensions are in metres. Keep the display glass, edging and all three
// screen planes parallel so the surrounds stay flush in the driving view.
const tilt=-.204,z=y=>-.513+Math.tan(tilt)*(y-.783)
function dashGlass(glass,metal,light,soft){
  const contour=[[-.196,.85],[-.155,.882],[.16,.88],[.491,.87],[.611,.842],[.653,.794],
    [.682,.76],[.63,.747],[.432,.717],[.29,.688],[.194,.662],[.124,.658],[-.104,.661],[-.188,.679]]
  const edge=spline(contour.map(([x,y])=>[x,(y-.783)/cos(tilt),0]),true)
  const shape=new T.Shape(edge.getPoints(112).map(v=>new T.Vector2(v.x,v.y)))
  const face=new T.ExtrudeGeometry(shape,{depth:.068,bevelThickness:.003,bevelSize:.003,bevelSegments:3})
  face.translate(0,0,-.068)
  glass.add(face,0x08090f,0,.783,z(.783),[tilt,0,0])
  const rail=contour.map(([x,y])=>[x,y,z(y)])
  bead(metal,0x787174,rail,.003,true)
  const lower=rail.slice(6)
  bead(metal,0x9f9998,lower.map(([x,y,w])=>[x,y-.007,w-.003]),.006)
  bead(soft,0x24202a,lower.map(([x,y,w])=>[x,y-.015,w-.019]),.017)
  bead(light,violet,lower.map(([x,y,w])=>[x,y-.002,w+.004]),.0028)
  bead(light,0xb065ef,rail.slice(0,7).map(([x,y,w])=>[x,y+.003,w+.003]),.0014)
}

// Stitch the upper pad along the sweep of the outlets, returning the
// ambient strip right into the corresponding light guide on each door.
function cowl(soft,metal,black,light){
  soft.box(0x101016,0,.746,-.791,1.54,.365,.320,.069)
  soft.box(0x101016,0,.762,-.641,1.485,.27,.154,.067)
  patch(soft,0x15141e,48,16,(u,v)=>{
    const x=u*1.488-.744
    const h=.659+.108*T.MathUtils.smoothstep(Math.abs(x),.13,.62)
    return [x,h-.198*v,-.537-.22*v*v+.042*Math.sin(v*Math.PI)]
  })
  // A single continuous roll runs from the windshield to the vent bezel.
  // The outer sections twist into the end caps above the door pulls.
  for(const s of [-1,1]){
    const line=[[0,.956,-.824],[.266,.957,-.813],[.493,.957,-.761],[.605,.953,-.679],
      [.655,.95,-.589],[.688,.94,-.521],[.708,.928,-.476],[.721,.916,-.452]]
    const front=[[0,.925,-.543],[.266,.924,-.543],[.493,.918,-.543],[.603,.908,-.54],
      [.652,.882,-.535],[.687,.838,-.53],[.707,.79,-.517],[.715,.749,-.507]]
    const path=points=>spline(points.map(([x,y,w])=>[s*x,y,w]))
    const lip=path(line),rim=path(front)
    const top=(u,v)=>{
      const p=lip.getPoint(u).lerp(rim.getPoint(u),v)
      const r=sin(v*PI)
      return [p.x+s*.009*r*u**3,p.y+.01*r,p.z+.012*r]
    }
    patch(soft,leather,56,16,top)
    patch(soft,coal,56,8,(u,v)=>{
      const p=lip.getPoint(u)
      return [p.x+s*.061*v*u,p.y+.006*sin(v*PI)-.03*v*v,p.z-.185*v]
    })
    bead(soft,0x14141a,series(30,u=>top(u,.997)),.006)
    for(let i=0;i<96;i++){
      soft.line(0x92887e,top(i/96,.877),top((i+.53)/96,.877),.00065,.00065,4)
    }
    const rail=series(32,u=>top(u,0))
    bead(soft,0x101015,rail,.006)
    bead(metal,0xa29b9a,rail.map(([x,y,w])=>[x,y+.005,w+.002]),.0018)
    bead(light,0xe991ff,rail.map(([x,y,w])=>[x,y+.003,w+.005]),.0025)
  }
  soft.oval(0x494446,.036,.954,-.709,.106,.011,.106)
  soft.oval(0x18171b,.036,.954,-.708,.062,.032,.065)
  black.oval(ink,.036,.961,-.679,.019,.014,.01)
}

function vents(metal,black,light){
  const side=[[.53,.892],[.623,.879],[.676,.846],[.706,.791],[.705,.752],
    [.688,.742],[.527,.727]]
  for(const s of [-1,1]){
    const points=side.slice(0,s===1?-1:side.length).map(([x,y])=>[s*x,y,z(y)-.016])
    bead(black,0x131218,points,.026)
    bead(metal,0x999493,points.map(([x,y,w])=>[x,y,w+.025]),.004)
    bead(light,0xa563bc,points.map(([x,y,w])=>[x,y+.003,w+.026]),.0013)
  }
  for(const s of [-1,1]){
    const guide=[[.674,.783],[.665,.803],[.655,.825],[.638,.847]]
    for(const [x,y] of guide){
      metal.line(0xbdb8bd,[s*(x-.023),y-.007,z(y)+.016],[s*(x+.007),y+.006,z(y)+.019],.0021)
    }
  }
  const path=[[-.659,.765],[-.681,.783],[-.671,.838],[-.63,.887],[-.526,.902],[-.294,.908],
    [0,.909],[.306,.907],[.508,.897],[.615,.876],[.682,.815],[.696,.77],[.68,.755]]
  const run=(batch,c,h,d,r)=>bead(batch,c,path.map(([x,y])=>[x,y+h,z(y)+d]),r)
  run(black,0x0c0a10,0,-.006,.023)
  run(metal,0x81797e,.018,.005,.0032)
  run(metal,0x878282,-.016,.004,.0024)
  run(metal,0x434043,0,.017,.002)
  run(light,0xd98eff,-.002,.018,.0011)
  for(const [x,y,a] of [[-.041,.909,0],[.083,.909,0],[-.662,.84,1.024],[.664,.826,-.89]]){
    metal.box(brushed,x,y,z(y)+.016,.058,.009,.014,.004,[tilt,0,a])
    black.box(ink,x,y,z(y)+.023,.045,.005,.003,.001,[tilt,0,a])
  }
}

function dashboard(cab,soft,metal,black,light){
  cowl(soft,metal,black,light)
  vents(metal,black,light)
  const glass=parts(cab,'MBUX · 一体式玻璃面板',.21)
  dashGlass(glass,metal,light,soft)
  finishTrim(glass,.185,.34,`
    float x=localTrim.x, y=localTrim.y;
    float lower=.655+.082*smoothstep(.12,.6,x);
    float top=.881-.023*pow(abs(x/.55),4.);
    float streak=exp(-abs(x-1.52*y+.62)*33.)+exp(-abs(x-1.52*y+.692)*52.);
    float shine=exp(-abs(y-top+.006)*125.)+.42*streak;
    float edge=exp(-abs(y-lower)*62.);
    outgoingLight=outgoingLight*.21+vec3(.041,.032,.051)*shine+vec3(.067,.01,.12)*edge;`)
  const center=panel(cab,'MBUX · 导航与空调',.054,.78,z(.78)+.005,.314,.161,tilt)
  const passenger=panel(cab,'MBUX · 副驾驶屏',.376,.801,z(.801)+.005,.285,.122,tilt)
  soft.box(ink,-.36,.883,-.526,.149,.103,.185,.018)
  // Stand the instrument binnacle clear of the dash so the speed remains
  // visible under the steering rim, even with a palm rest at twelve o'clock.
  const x=-.364,y=.899,depth=-.409
  metal.box(0x736d72,x,y,depth-.019,.328,.145,.026,.012,[tilt,0,0])
  black.box(ink,x,y,depth-.013,.325,.142,.022,.01,[tilt,0,0])
  const driver=panel(cab,'12.3 英寸数字仪表',x,y,depth,.3,.126,tilt)
  return e300Displays(driver,center,passenger)
}

function mirror(soft){
  soft.line(ink,[0,1.349,-.39],[0,1.359,-.35],.007,.009)
  soft.line(ink,[0,1.359,-.35],[0,1.388,-.205],.009,.022)
  soft.box(coal,0,1.393,-.189,.146,.061,.152,.03,[-.22,0,0])
  soft.box(ink,0,1.318,-.388,.267,.081,.034,.016)
}

// Widen just the luminous guides in a second additive pass. The surface
// normal fades each tube to a transparent edge, without a full-screen bloom.
function ambientLight(light){
  const strip=finish(light)
  strip.material.dispose()
  strip.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})
  const halo=new T.Mesh(strip.geometry,new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,
    vertexShader:`
      varying vec3 n,eye;
      varying float strength;
      void main(){
        strength=step(.62,color.b)*(.36+.64*color.r);
        n=normalMatrix*normal;
        vec4 point=modelViewMatrix*vec4(position+.021*normal*strength,1.);
        eye=-point.xyz;
        gl_Position=projectionMatrix*point;
      }`,
    fragmentShader:`
      varying vec3 n,eye;
      varying float strength;
      void main(){
        float d=max(0.,dot(normalize(n),normalize(eye)));
        gl_FragColor=vec4(.31,.042,.485,1.)*strength*pow(d,7.);
      }`
  }))
  halo.name='氛围灯 · 漫射光晕'
  // The translucent halo is not a physical obstruction to the displays.
  halo.raycast=()=>{}
  strip.add(halo)
}

export function e300Cabin(root,studio){
  const cab=node(root,'驾驶舱')
  const soft=parts(cab,'马鞍棕真皮与搪塑')
  const metal=parts(cab,'拉丝铝与镀铬饰条',.54)
  const black=parts(cab,'钢琴黑饰板',.16)
  const light=parts(cab,'环绕式主动氛围灯')
  const wheel=e300Steering(cab,soft,metal)
  const student=studio?null:mx5Driver(cab,wheel,.136,-.145)
  const displays=dashboard(cab,soft,metal,black,light)
  const header=studio?e300Header(cab):null
  if(header)header.visible=false
  if(!studio)mirror(soft)
  const {driverBack,passengerBack}=e300Upholstery(cab,soft,metal,black,light,grain)
  finishTrim(soft,.77,.245,grain)
  finishTrim(metal,.29,.8,`
    outgoingLight*=mix(.19,.89,smoothstep(.41,.67,localTrim.y));
    float edge=smoothstep(.705,.711,abs(localTrim.x));
    float band=.5+.5*sin(53.*localTrim.z-80.*localTrim.y);
    outgoingLight*=mix(1.,.38+.56*band,edge);
    outgoingLight+=edge*vec3(.056,.013,.08)*band;
`)
  finishTrim(black,.19,.25,`
    float x=abs(localTrim.x),y=localTrim.y;
    float edge=exp(-abs(y-.91)*91.)*smoothstep(.52,.66,x);
    float tint=smoothstep(.624,.73,x)*smoothstep(.56,.72,y);
    outgoingLight=outgoingLight*.34+vec3(.12,.009,.22)*edge+vec3(.013,.002,.031)*tint;`)
  ambientLight(light)
  displays({})
  return {
    cockpit(inside,seat='driver'){
      driverBack.visible=!inside||studio&&seat!=='driver'
      passengerBack.visible=!inside||studio&&seat!=='passenger'
      student?.cockpit(inside)
      if(header)header.visible=inside
    },
    animate(state,p){
      wheel.rotation.z=(state.steer??0)*1.52
      student?.animate()
      displays(state,p)
    }
  }
}
