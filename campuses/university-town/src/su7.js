import * as T from 'three'
import {node,wheelAxle,parts,shadow,badge,patch,series,finish,clearCoat} from './vehicleParts.js'
import {paintPanels,stock,formatPlate} from './vehicleFinish.js'
import {su7Cabin} from './su7Cabin.js'
import {su7Seats} from './su7Seats.js'
import {sportInteriorShell} from './sportInteriorShell.js'
import {saloonDriver} from './mx5Driver.js'
import {carMirrors} from './a5Mirrors.js'

// 2024 SU7 Max, vehicle manual pp. 243–244. Metres, nose toward -Z.
// The axle centres are offset from the centre of the bumper envelope.
export const carLength=4.997,wheelbase=3
const half=carLength/2,front=.975-half,rear=front+wheelbase
const frontTrack=1.693,rearTrack=1.699
const {sin,cos,PI,abs,sqrt}=Math,{lerp,smoothstep}=T.MathUtils
const white=0xf3f3f2,pearl=0xffffff,shade=0xc6c9ce,handle=0xe8e8e7
const black=0x101217,rubber=0x090b0d,slate=0x31363c,alloy=0xaab1b7,seal=0x575b61

// Cubic longitudinal sections keep the shoulder and roof highlights continuous.
function curve(rows){
  const sections=new Map()
  return z=>{
    if(sections.has(z))return sections.get(z)
    let i=1
    while(i<rows.length-1&&rows[i][0]<z)i++
    const a=rows[i-1],b=rows[i],left=rows[Math.max(0,i-2)],right=rows[Math.min(i+1,rows.length-1)]
    const length=b[0]-a[0],t=T.MathUtils.clamp((z-a[0])/length,0,1)
    const point=a.slice(1).map((value,j)=>{
      const k=j+1,m=(b[k]-left[k])/(b[0]-left[0]),n=(right[k]-value)/(right[0]-a[0])
      return lerp(value,b[k],t*t*(3-2*t))+t*(1-t)*length*((1-t)*m-t*n)
    })
    sections.set(z,point)
    return point
  }
}
function stroke(batch,color,points,r){
  const line=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  batch.add(new T.TubeGeometry(line,Math.max(24,points.length),r,6,false),color,0,0,0)
}
function text(parent,word,color,x,y,z,w,h,rot=[0,0,0]){
  if(typeof document==='undefined')return
  badge(parent,word,color,'transparent',x,y,z,w,h,rot)
  const m=parent.children.at(-1).material
  m.transparent=true;m.depthWrite=false;m.alphaTest=.08
}

// z at the outer shoulder, half width, shoulder height, centre height.
// The bonnet and boot extend beyond these stations around the bumper corners.
const nose=-2.012,tail=2.153,cowl=-1.075,shelf=1.94,sill=.888
const bodyLine=curve([
  // Low leading edge at the light blades, rising to a crest over the axle.
  [nose,.928,.822,.591],[-1.993,.936,.833,.629],[-1.954,.948,.85,.685],
  [-1.87,.962,.874,.761],[-1.73,.975,.898,.832],[front,.98,.914,.884],
  [-1.24,.963,.919,.921],[-1.05,.95,.921,.947],
  [-.8,.937,.925,.965],[-.15,.932,.947,.986],[.42,.94,.961,1.002],
  [.9,.96,.978,1.022],[1.28,.978,1.002,1.035],[rear,.9815,1.008,1.043],
  [1.75,.975,.994,1.083],[shelf,.961,.971,1.115],[tail,.921,.916,.99]
])
const opening=.407,rocker=.185
function roll(t,z){
  const u=abs(t)
  if(z<front)return -(half-.015+nose)*(1-.31*u**2-.69*u**6)*((front-z)/(front-nose))**2
  if(z>shelf)return (half-.028-tail)*(1-.15*u**2-.85*u**6)*((z-shelf)/(tail-shelf))**1.55
  return 0
}
function deck(t,z){
  const [w,y,h]=bodyLine(z)
  const hood=1-smoothstep(z,-1.4,-.99)
  const ridge=.01*hood*Math.exp(-((abs(t)-.72)**2)/.018)*smoothstep(z,nose,-1.66)
  // The boot wraps around the lamps. Sample its profile at the actual
  // longitudinal position, not the much shorter shoulder station.
  const station=z+roll(t,z)
  const centre=z>shelf?roof(station-tuck(z,h))[0]:h
  const profile=lerp(2.28,4,smoothstep(z,nose,front))
  const height=lerp(centre,y,abs(t)**profile)+ridge
  return [t*w,height,station-tuck(z,height)]
}
const wheelGap=z=>Math.min(abs(z-front),abs(z-rear))
function flankWidth(z,y){
  const [w,top]=bodyLine(z),t=T.MathUtils.clamp((y-rocker)/(top-rocker),0,1)
  const door=smoothstep(wheelGap(z),.43,.8)*(1-smoothstep(abs(z),1.21,1.8))
  const fold=.014*Math.exp(-((t-.78)**2)/.003)+.012*Math.exp(-((t-.12)**2)/.008)
  return w-.055*(1-t)**3-.02*smoothstep(t,.78,1)*(1-smoothstep(wheelGap(z),0,.55))*(1-t)
    +door*(fold-.027*sin(t*PI)**2-.018*(1-t))
}
// Tilt the bumper into the bonnet and sculpt the waist below the rear lamps.
function tuck(z,y){
  if(z<0){
    const chin=.064*(1-smoothstep(y,.274,.535))*smoothstep(-z,1.85,-nose)
    const rake=.093*smoothstep(y,.552,.789)
    return -chin-rake*smoothstep(-z,1.72,-nose)
  }
  const low=.064*(1-smoothstep(y,.177,.397))
  const lip=.083*smoothstep(y,.83,.947)-.029*smoothstep(y,.934,.987)
  return (low+lip+.027*(1-smoothstep(y,.51,.788)))*smoothstep(z,shelf,tail)
}
const sideAt=(s,z,y,d=0)=>[s*(flankWidth(z,y)+d),y,z-tuck(z,y)]
function face(z,x,y,d=0){
  const width=flankWidth(z,y)
  const lift=z<0?.028*(1-smoothstep(y,.205,.358))*(1-smoothstep(abs(x),.56,.87)):0
  return [x,y+lift,z+roll(x/width,z)-tuck(z,y)+Math.sign(z)*d]
}

function shell(paint,trim){
  // Keep more samples near the curved leading edge.
  patch(paint,white,84,48,(u,v)=>deck(2*u-1,lerp(nose,cowl,v*(.47+.53*v))))
  patch(paint,white,84,29,(u,v)=>deck(2*u-1,lerp(shelf,tail,v)))
  for(const z of [nose,tail]){
    patch(paint,white,144,48,(u,v)=>{
      const t=2*u-1,y=lerp(rocker,deck(t,z)[1],v)
      return face(z,t*flankWidth(z,y),y)
    })
    patch(trim,black,72,2,(u,v)=>{
      const x=(2*u-1)*flankWidth(z,rocker)
      const p=face(z,x,rocker)
      return [x,lerp(p[1],rocker-.03,v),lerp(p[2],z-Math.sign(z)*.09,v)]
    })
  }
  trim.box(rubber,0,.173,0,1.45,.078,4.24)
  for(const s of [-1,1]){
    patch(paint,white,14,72,(u,v)=>deck(s*lerp(sill,1,u),lerp(cowl,shelf,v)))
    const spans=[nose,front-opening,front+opening,rear-opening,rear+opening,tail]
    for(let i=1;i<spans.length;i++){
      const a=spans[i-1],b=spans[i],cut=i%2===0
      const station=u=>cut?(a+b)/2-opening*cos(PI*u):lerp(a,b,u)
      const bottom=u=>cut ? .357+opening*sin(PI*u) : rocker
      patch(paint,white,cut?48:Math.ceil((b-a)*32),24,(u,v)=>{
        const z=station(u),y=lerp(bottom(u),bodyLine(z)[1],v)
        return sideAt(s,z,y)
      })
      if(!cut)continue
      patch(trim,rubber,48,1,(u,v)=>sideAt(s,station(u),bottom(u),-.35*v))
      patch(paint,white,48,3,(u,v)=>sideAt(s,station(u),bottom(u)+v*.018,-.005*(1-v)))
      for(const z of [a,b])patch(trim,black,2,4,(u,v)=>sideAt(s,z,lerp(rocker,.357,v),-u*.35))
      patch(trim,rubber,48,1,(u,v)=>sideAt(s,station(u),lerp(.155,bottom(u),v),-.32))
    }
    // Four doors, recessed handles, feature line, shark-gill camera and sills.
    const seam=path=>stroke(trim,seal,path.map(([z,y])=>sideAt(s,z,y,.001)),.0026)
    for(const [a,b] of [[-.83,-.803],[.318,.35],[.947,1.311]]){
      seam(series(32,t=>{
        // Keep the rear door cut ahead of the wheel opening.
        const z=lerp(a,b,t)+(b>1 ? -.024*sin(2*PI*t)+.018*t**3*sin(PI*t) : -.019*sin(t*PI))
        return [z,lerp(.253,bodyLine(z)[1],t)]
      }))
      stroke(trim,seal,series(8,u=>deck(s*lerp(1,sill,u),b)),.0023)
    }
    if(s===-1)seam([[1.78,.956],[1.75,.947],[1.749,.914],[1.762,.851],[1.787,.833],[1.946,.829],[1.982,.841],[1.981,.878],[1.958,.931],[1.933,.946],[1.78,.956]])
    for(const z of [.125,1.096]){
      const y=bodyLine(z)[1]-.145
      // Follow the curvature of each door so the flush handle never disappears
      // into the shoulder at grazing angles.
      for(const inset of [true,false]){
        patch(inset?trim:paint,inset?0x454648:handle,22,4,(u,v)=>{
          const t=u*2-1,h=(inset ? .022 : .016)*Math.sqrt(1-t**8)
          return sideAt(s,z+t*(inset ? .116 : .11),y+.008*t+(inset ? 0 : .005)+h*(2*v-1),inset ? .002 : .004)
        })
      }
    }
    patch(trim,black,16,4,(u,v)=>sideAt(s,-1.116+.293*u,.74-.056*u+.079*v*sqrt(u),.004))
    stroke(trim,slate,series(10,u=>sideAt(s,-1.09+.247*u,.746-.008*u,.008)),.006)
    trim.oval(0x303b44,...sideAt(s,-.859,.73,.009),.018,.047,.047)
    trim.oval(rubber,...sideAt(s,-.859,.73,.018),.008,.021,.021)
    patch(trim,black,50,5,(u,v)=>{
      const z=lerp(front+opening,rear-opening,u)
      return sideAt(s,z,lerp(.142,.237+.053*sin(u*PI),v),.023+.027*sin(PI*v))
    })
    stroke(trim,slate,series(25,u=>sideAt(s,lerp(-1.047,1.015,u),.178+.034*sin(u*PI),.051)),.009)
    stroke(trim,seal,series(30,u=>deck(s*(.56+.25*u),nose+.024+u*.878)),.0027)
    stroke(trim,seal,series(12,u=>deck(s*.56*u,nose+.024*u**6)),.0021)
  }
}

// One fastback arc from the roof apex through the rear glass and on to
// the stowed wing. The glass seam is a material break, not a level shelf.
const roof=curve([
  [cowl,bodyLine(cowl)[2],.842],[-.84,1.06,.794],[-.49,1.252,.732],
  [-.255,1.363,.693],[-.1,1.409,.674],[.18,1.436,.659],[.36,1.439,.658],
  [.63,1.43,.664],[.883,1.405,.679],[1.147,1.361,.702],
  [1.425,1.293,.738],[1.708,1.201,.786],[shelf,bodyLine(shelf)[2],.84],
  [2.09,1.062,.855],[2.24,1.021,.866],[2.43,.986,.879]
])
function crown(t,z){
  const [y,w]=roof(z),base=deck(sill,z)
  const blend=smoothstep(z,cowl,-.73)*(1-smoothstep(z,1.34,shelf))
  const drop=lerp(y-base[1],.052,blend)
  return [t*lerp(base[0],w,blend),y-drop*abs(t)**(4-1.55*blend),z]
}
function cabin(body,paint,trim,studio){
  const glass=parts(body,'全景天幕与无框侧窗',.18)
  const rail=(s,z,t,d=0)=>{
    const base=deck(s*sill,z),edge=crown(s,z)
    const bow=Math.min(.013,abs(base[0]-edge[0])*.23)
    return [lerp(base[0],edge[0],t)+s*(d+bow*sin(t*PI)),lerp(base[1],edge[1],t),z]
  }
  // Side glass is inset into the pillars. Give the C-pillar a long painted
  // return into the rear deck, leaving the small triangular quarter light.
  const glassStart=-.864,quarterEnd=1.464
  const glassStation=u=>lerp(glassStart,quarterEnd,sin(PI*u/2))
  const opening=z=>{
    const a=smoothstep(z,glassStart,-.52),rise=smoothstep(z,.32,quarterEnd)
    const lo=.026+.15*(1-a)+.093*rise,hi=lerp(lo,.886-.048*rise,sqrt(a))
    // The top and bottom trims meet around a rounded quarter light.
    const q=Math.max(0,(z-1.09)/(quarterEnd-1.09))
    const radius=sqrt(Math.max(0,1-q*q))
    return [lerp(.52,lo,radius),lerp(.52,hi,radius)]
  }
  for(const s of [-1,1]){
    for(const [a,b] of [[cowl,glassStart],[quarterEnd,shelf]])
      patch(paint,white,20,8,(u,v)=>rail(s,lerp(a,b,u),v))
    const sideGlass=(z,t,d)=>rail(s,z,lerp(...opening(z),t),d)
    for(const region of [0,1,2]){
      patch(region===1?glass:paint,region===1?0x26323d:white,144,8,(u,v)=>{
        const z=glassStation(u),ts=[0,...opening(z),1]
        return rail(s,z,lerp(ts[region],ts[region+1],v))
      })
    }
    // Spend more trim segments on the tight radius at the rear corner.
    const corner=quarterEnd-.125
    for(const t of [0,1])
      stroke(trim,black,series(82,u=>sideGlass(lerp(glassStart,corner,u),t,.003)),.012)
    stroke(trim,black,series(48,u=>sideGlass(lerp(corner,quarterEnd,sin(u*PI)),u>.5?1:0,.003)),.012)
    // Carry the rear door cut up over the painted shoulder to the glass.
    stroke(trim,seal,series(12,v=>{
      const z=1.311-.061*v
      return rail(s,z,v*opening(z)[0],.002)
    }),.0025)
    for(const [a,b,width] of [[.337,.408,.092],[1.19,1.127,.015]]){
      patch(trim,black,4,14,(u,v)=>sideGlass(lerp(a,b,v)+(u-.5)*width,v,.003))
      stroke(trim,slate,series(9,v=>sideGlass(lerp(a,b,v),v,.007)),.002)
    }
    trim.line(black,[s*.843,.915,-.642],[s*.964,1.01,-.672],.045,.03)
    trim.oval(black,s*.99,1.033,-.664,.228,.126,.176,[0,s*.18,.08*s])
    trim.oval(0x65747d,s*.99,1.032,-.615,.196,.094,.087)
    trim.oval(0x949da3,s*1.044,1.02,-.698,.126,.009,.084)
    trim.line(black,[s*.678,.843,-.86],[s*.545,1.31,-.191],.023)
    trim.oval(0x202225,s*.375,.808,.224,.516,.643,.207,[.24,0,0])
    trim.box(0x22252a,s*.375,1.163,.32,.274,.208,.142,.067,[.25,0,0])
    trim.box(0x20242a,s*.36,1.042,1.181,.256,.177,.138,.052)
    trim.box(black,s*.82,.738,.14,.058,.354,2.191)
  }
  const span=z=>.934-.078*smoothstep(z,1.056,shelf)-.053*(1-smoothstep(z,cowl,-.85))
  for(const [a,b,panel] of [[cowl,-.149,glass],[-.149,.907,trim],[.907,shelf,glass]]){
    patch(panel,panel===glass?0x24303b:0x11151b,42,32,(u,v)=>{
      const z=lerp(a,b,v)
      return crown((u*2-1)*span(z),z)
    })
    for(const s of [-1,1]){
      patch(paint,white,8,32,(u,v)=>{
        const z=lerp(a,b,v)
        return crown(s*lerp(span(z),1,u),z)
      })
      stroke(trim,black,series(30,u=>{
        const z=lerp(a,b,u)
        return crown(s*span(z),z)
      }),.008)
    }
    stroke(trim,black,series(32,u=>crown((u*2-1)*span(a),a)),.009)
  }
  stroke(trim,black,series(36,u=>crown((u*2-1)*span(shelf),shelf)),.008)
  const windows=finish(glass)
  windows.material.transparent=true
  windows.material.opacity=studio?.84:.42
  windows.material.roughness=.17
  windows.material.depthWrite=false
  clearCoat(windows,.65)
  trim.box(black,0,.867,-.679,1.59,.135,.535,.043)
  trim.box(black,0,.981,-.53,.386,.17,.035,.01)
  trim.box(black,0,.892,1.46,1.49,.193,.86,.058)
  trim.box(black,0,1.267,-.299,.267,.065,.054,.023)
  // Roof lidar housing and the smaller camera above the rear glass.
  trim.oval(black,0,1.3925,-.145,.273,.083,.31,[.085,0,0])
  trim.box(0x090c12,0,1.401,-.251,.173,.046,.05,.019)
  trim.box(0x3e4651,0,1.41,-.276,.111,.009,.004)
  const cameraZ=1.328
  trim.oval(black,0,roof(cameraZ)[0]+.002,cameraZ,.075,.041,.119,[.24,0,0])
}

// Cross sections across the face of each lamp or duct. All trim follows
// the same plan curvature as the bumper, including the wrap onto the side.
function fascia(body,paint,trim){
  const drl=parts(body,'水滴大灯 · 日间行车灯')
  const stop=parts(body,'刹车灯'),brake=parts(body,'制动灯组'),reverse=parts(body,'倒车灯')
  for(const s of [-1,1]){
    function tools(z){
      const at=(x,y,d)=>face(z,s*x,y,d)
      const strip=(batch,c,rows,d)=>{
        for(let i=1;i<rows.length;i++){
          const [x,a,b]=rows[i-1],[xx,aa,bb]=rows[i]
          patch(batch,c,Math.max(2,Math.ceil((xx-x)*85)),Math.max(2,Math.ceil(Math.max(b-a,bb-aa)*42)),(u,v)=>
            at(lerp(x,xx,u),lerp(lerp(a,aa,u),lerp(b,bb,u),v),d))
        }
      }
      const line=(batch,c,path,d,r)=>{
        const spline=new T.CatmullRomCurve3(path.map(([x,y])=>new T.Vector3(x,y,0)))
        stroke(batch,c,series(Math.max(8,path.length*3),u=>{
          const {x,y}=spline.getPoint(u)
          return at(x,y,d)
        }),r)
      }
      return {at,strip,line}
    }
    {
      const {at,strip,line}=tools(nose)
      // Teardrop housings, four projector elements and the horizontal blade.
      strip(trim,0x080b10,[[.392,.597,.603],[.425,.584,.616],[.516,.57,.643],
        [.66,.562,.688],[.778,.563,.733],[.848,.578,.761],[.881,.62,.768],[.895,.673,.752],[.898,.714,.714]],.004)
      strip(trim,0x242934,[[.414,.597,.603],[.516,.58,.632],[.672,.572,.677],[.785,.575,.72],
        [.858,.6,.748],[.882,.646,.74],[.89,.71,.71]],.008)
      strip(trim,0x47505a,[[.465,.591,.592],[.686,.628,.668],[.805,.657,.72],[.874,.668,.726]],.009)
      for(const x of [.741,.824])for(const k of [0,1]){
        const y=.594+(x-.74)*.225+k*.067
        strip(trim,0x151921,[[x-.031,y-.015,y+.025],[x+.03,y-.01,y+.03]],.012)
        strip(trim,0x758596,[[x-.022,y-.009,y+.016],[x+.019,y-.007,y+.021]],.014)
        line(trim,0xc2d4db,[[x-.018,y+.01],[x+.017,y+.014]],.016,.003)
      }
      line(trim,0x8c99a3,[[.421,.599],[.555,.606],[.702,.622],[.884,.661]],.015,.009)
      line(drl,0xd1efff,[[.43,.599],[.57,.608],[.732,.628],[.874,.659]],.019,.005)
      line(drl,0xc4ddf4,[[.478,.588],[.55,.582],[.68,.579]],.016,.003)
      line(trim,seal,[[.412,.608],[.539,.646],[.694,.697],[.846,.758]],.008,.003)
      // Lower mouth with body-coloured swept surrounds, corner curtains,
      // shutters and the central sensor in the splitter.
      strip(trim,rubber,[[0,.164,.421],[.358,.164,.418],[.515,.163,.393],[.594,.16,.343],[.697,.164,.232],[.735,.184,.193]],.004)
      // The splitter reaches the same front limit as the plate, with a
      // thin edge and a horizontal return into the recessed lower intake.
      const lip=[[.175,0],[.176,.071],[.183,.079],[.199,.073],[.207,.002]]
      patch(trim,black,48,lip.length-1,(u,v)=>{
        const [h,d]=lip[Math.round(v*(lip.length-1))]
        const edge=smoothstep(u,.6,1)
        return at(.876*u,h-.017*edge,d*(1-edge)+.004*edge)
      })
      for(const y of [.219,.3,.381])line(trim,slate,[[0,y],[.195,y],[.354,y]],.007,.006)
      for(const x of [.16,.293])line(trim,black,[[x,.169],[x,.413]],.009,.008)
      line(paint,pearl,[[.346,.218],[.373,.351],[.41,.38],[.505,.37],[.585,.309],[.664,.218],[.625,.214],[.367,.214]],.017,.015)
      line(trim,0x343a40,[[.41,.355],[.489,.35],[.539,.323],[.636,.21]],.022,.006)
      strip(trim,0x070a0f,[[.792,.478,.488],[.831,.47,.506],[.846,.321,.514],[.856,.298,.52],[.866,.325,.524],[.882,.505,.523]],.005)
      line(trim,slate,[[.821,.489],[.845,.46],[.856,.321],[.868,.504]],.009,.005)
      const [x,y,z]=at(.347,.478,.003)
      trim.ring(seal,x,y,z,.028,.0012,[0,0,0])
    }
    {
      const {strip,line}=tools(tail)
      // Smoked halo with a slim central light guide and rising outer corners.
      const outline=[[0,.768,.838],[.359,.768,.84],[.411,.768,.852],[.49,.769,.903],
        [.56,.769,.904],[.712,.766,.887],[.809,.77,.865],[.869,.781,.839],[.898,.796,.818],[.9,.807,.807]]
      strip(trim,0x0c0f13,outline,.004)
      strip(trim,0x353943,[[0,.779,.827],[.36,.779,.828],[.431,.778,.848],[.49,.778,.89],[.613,.778,.883],
        [.761,.777,.866],[.835,.785,.844],[.887,.804,.811]],.008)
      strip(trim,0x191b21,[[0,.788,.817],[.412,.788,.819],[.615,.789,.86],[.77,.79,.847],[.866,.804,.819]],.011)
      const halo=[[0,.785],[.37,.785],[.626,.786],[.84,.795],[.879,.808],[.796,.841],[.627,.874],[.494,.884],[.408,.837],[.332,.829],[0,.829]]
      line(stop,0x50454b,halo,.014,.006)
      line(brake,0xff1926,halo,.018,.011)
      line(brake,0xff2a30,[[.49,.851],[.61,.844],[.767,.825]],.017,.006)
      line(reverse,0xe3ebf2,[[.652,.815],[.79,.811],[.822,.81]],.018,.005)
      line(trim,seal,[[0,.646],[.43,.646],[.55,.651],[.603,.704],[.63,.846],[.656,.944]],.008,.0027)
      line(trim,seal,[[0,.964],[.338,.963],[.556,.958],[.656,.944]],.005,.002)
      // Twin corner inlets and recessed diffuser with narrow reflectors.
      strip(trim,black,[[.811,.543,.584],[.844,.484,.628],[.868,.419,.651],[.882,.422,.611],[.89,.546,.568]],.004)
      line(trim,slate,[[.818,.562],[.852,.532],[.878,.531]],.009,.008)
      strip(trim,0x101217,[[0,.155,.55],[.17,.155,.55],[.35,.155,.54],[.548,.154,.541],
        [.664,.168,.519],[.777,.194,.455],[.85,.215,.347],[.888,.223,.278]],.005)
      strip(paint,white,[[.361,.205,.422],[.375,.195,.473],[.417,.193,.483],[.572,.194,.48],
        [.69,.204,.453],[.768,.226,.372],[.784,.27,.332]],.011)
      strip(trim,0x15161a,[[.38,.188,.307],[.422,.178,.36],[.578,.179,.36],[.681,.189,.333],[.725,.211,.283]],.016)
      line(trim,0x801322,[[.426,.33],[.52,.33],[.628,.323],[.679,.312]],.022,.009)
      line(trim,slate,[[0,.198],[.282,.2],[.342,.205],[.354,.437],[.385,.489],[.546,.49],[.705,.462],[.796,.383]],.016,.011)
    }
  }
  trim.box(black,...face(nose,0,.257,.009),.202,.145,.045,.019)
  const [,h,z]=deck(0,nose+.029)
  const [,h0,z0]=deck(0,nose+.017),[,h1,z1]=deck(0,nose+.041)
  const tilt=Math.atan2(h1-h0,z1-z0)
  trim.oval(alloy,0,h+.008,z,.093,.013,.076,[-tilt,0,0])
  text(body,'mi','#333638',0,h+.017,z-.002,.068,.048,[PI/2-tilt,PI,0])
  const emblem=(word,c,x,y,width,h)=>{
    const z=face(tail,x,y,.01)[2]
    const angle=Math.atan((face(tail,x-.005,y)[2]-face(tail,x+.005,y)[2])/.01)
    text(body,word,c,x,y,z,width,h,[(y>.85?-.554:.143),angle,0])
  }
  emblem('X I A O M I','#46494b',0,.888,.258,.052)
  emblem('小米','#383c41',-.458,.698,.114,.043)
  emblem('SU7','#383c41',.414,.698,.085,.043)
  emblem('Max','#bc1423',.494,.698,.075,.041)
  const plate=formatPlate('su7',stock('su7'))
  for(const s of [-1,1]){
    const y=s<0 ? .472 : .376
    const edge=s<0?half:half-.028
    const depth=s<0?.065:.024
    trim.box(black,0,y,s*(edge-.002-depth/2),.509,.164,depth,.009)
    badge(body,plate,'#102623','#94efa0',0,y,s*edge,.48,.143,[0,s<0?PI:0,0],true)
  }
  // The retracted wing sits flush, with a narrow joint across the lid.
  stroke(trim,seal,series(58,u=>deck((2*u-1)*.71,tail-.069)),.0022)
  for(const s of [-1,1])
    stroke(trim,seal,series(14,v=>deck(s*.71,tail-.069*(1-v))),.0022)
  stroke(brake,0xff2839,series(24,u=>{
    const [x,y,z]=crown((u-.5)*.68,1.046)
    return [x,y+.004,z+.005]
  }),.01)
  const lights=finish(drl),red=finish(stop),lit=finish(brake),back=finish(reverse)
  lights.material.emissive.set(0xb9ddfa)
  lights.material.emissiveIntensity=.43
  red.material.emissive.set(0xff1122)
  lit.material.emissive.set(0xff0c15)
  lit.material.emissiveIntensity=1.7
  back.material.emissive.set(0xf3faff)
  lit.visible=false
  return a=>{
    lit.visible=!!a.braking
    lights.material.emissiveIntensity=a.headlights?3.2:.43
    red.material.emissiveIntensity=a.braking?3:a.headlights?.58:.009
    back.material.emissiveIntensity=a.reversing?2:0
    back.material.color.setScalar(a.reversing?1:.24)
  }
}

function wheels(body,shadowY){
  const pivots=[]
  // 21-inch staggered tyres on a common black split-spoke wheel.
  for(const [z,track,r,w] of [[front,frontTrack,.3525,.1225],[rear,rearTrack,.3595,.1325]]){
    const hub=new T.Group()
    hub.name='合金轮毂'
    const rim=parts(hub,'21 英寸 · 黑色双分叉轮毂',.34)
    const disc=(c,x1,x2,r,n=56)=>rim.line(c,[x1,0,0],[x2,0,0],r,r,n)
    const section=[[-w,.25],[-w,.313],[-w+.008,r-.012],[-w+.026,r], [w-.026,r],[w-.008,r-.012],[w,.313],[w,.252]]
    patch(rim,0x121318,60,section.length-1,(u,v)=>{
      const [x,radius]=section[Math.round(v*(section.length-1))]
      return [x,radius*cos(u*PI*2),radius*sin(u*PI*2)]
    })
    disc(rubber,-w,-w+.02,.274)
    disc(0x48484b,.018,.026,.208)
    disc(black,.027,.058,.096)
    rim.ring(black,w-.014,0,0,.257,.014)
    rim.ring(0x43484d,w-.004,0,0,.264,.002)
    rim.ring(0x202125,w-.003,0,0,.302,.003)
    for(let j=0;j<10;j++){
      const t=PI*j/5,at=(x,r,a=0)=>[x,r*cos(t+a),r*sin(t+a)]
      const fork=at(w-.013,.158,.057)
      rim.line(0x171a1f,at(.066,.041),fork,.017,.011,6)
      for(const dir of [-1,1]){
        const tip=at(w-.012,.253,.052+dir*.137)
        rim.line(black,fork,tip,.012,.01,6)
        rim.line(0x383e44,at(w-.002,.158,.057),at(w-.004,.25,.052+dir*.137),.0027,.002,4)
      }
      rim.line(0x343b43,at(.082,.06),at(w-.002,.158,.057),.0034,.003,5)
      for(let i=0;i<4;i++)rim.line(0x1c1e22,at(.026,.19-i*.012,i*.04),at(.028,.19-i*.012,i*.04),.004,.004,5)
      if(j%2===0)rim.line(0x687076,at(.075,.041),at(.084,.041),.007,.007,7)
    }
    disc(black,.055,.08,.058)
    rim.ring(0x797d81,.082,0,0,.027,.002)
    text(hub,'mi','#dce2e6',.085,0,0,.04,.03,[0,PI/2,0])
    finish(rim).material.roughness=.31
    for(const s of [-1,1]){
      const pivot=wheelAxle(body,s*track/2,r,z,w-.026),wheel=s===1?hub:hub.clone()
      wheel.scale.x=s
      pivot.add(wheel)
      pivots.push({pivot,wheel,r,z})
      const caliper=parts(pivot,'制动卡钳'),k=z===front?1:-1
      caliper.box(0xc60a14,s*.051,.004,k*.16,.041,.184,.076,.019)
      caliper.box(0xff1521,s*.074,.005,k*.171,.012,.119,.039,.005)
      for(const a of [-1,1])caliper.oval(0xd11216,s*.05,.088*a,k*.142,.041,.061,.07)
      caliper.finish()
      const contact=shadow(pivot,.76,.99)
      contact.position.y=shadowY+.001-r
      contact.material.color.setScalar(.04)
    }
  }
  return state=>{
    const curve=Math.tan(state.steer)/wheelbase
    for(const {pivot,wheel,r,z} of pivots){
      wheel.rotation.x=-state.distance/r
      if(z===front)pivot.rotation.y=Math.atan2(curve*wheelbase,1+pivot.position.x*curve)
    }
  }
}
export function makeSU7(parent,studio=false){
  const root=node(parent,'小米 SU7 Max'),body=node(root,'车身'),cab=node(root,'驾驶舱')
  root.userData.isPlayerVehicle=true
  // Clear the raised markings on campus, but hug the floor in the showroom.
  const shadowY=.012
  const shadeUnderCar=shadow(root,3.73,7.45)
  shadeUnderCar.position.y=shadowY
  shadeUnderCar.material.color.setScalar(.08)
  const paint=parts(body,'珍珠白 · 车身钣金',.23)
  const trim=parts(body,'天幕、窗框与空气动力学套件',.21)
  shell(paint,trim)
  cabin(body,paint,trim,studio)
  if(!studio){
    // Low-detail seats and wheel for the exterior view through the glass.
    for(const x of [-.367,.367]){
      trim.box(black,x,.733,.275,.48,.666,.148,.07,[.218,0,0])
      trim.box(black,x,1.134,.363,.267,.193,.129,.045,[.18,0,0])
      trim.box(black,x,.44,-.043,.505,.159,.515,.066)
    }
    trim.ring(black,-.367,.826,-.389,.177,.018,[-.33,0,0])
    trim.box(black,-.367,.826,-.389,.289,.071,.043,.018)
  }
  const lamps=fascia(body,paint,trim),move=wheels(body,shadowY)
  lamps({braking:false,reversing:false})
  const skin=finish(paint)
  clearCoat(skin,.58)
  skin.material.color.setScalar(.756)
  const repaint=paintPanels(skin,white,pearl,shade,handle)
  finish(trim).material.roughness=.33
  const dashboard=su7Cabin(cab,studio)
  const student=studio?null:saloonDriver(body,cab,.112,-.267)
  cab.visible=false
  let state,pose,backs
  return {root,repaint,rearAxle:{halfTrack:rearTrack/2,z:rear},mirrors:studio?null:carMirrors(root,cab),
    cockpit(active,seat='driver'){
      if(studio&&active&&!backs){
        sportInteriorShell(cab,'su7')
        backs=su7Seats(cab)
      }
      if(backs){
        backs.driverBack.visible=!active||seat!=='driver'
        backs.passengerBack.visible=!active||seat!=='passenger'
        shadeUnderCar.visible=!active
      }
      if(cab.visible===active)return
      body.visible=!active;cab.visible=active
      if(active&&state)dashboard(state,pose)
    },
    animate(a,p){
      state=a;pose=p
      lamps(a);move(a);dashboard(a,p)
      if(body.visible)student?.animate()
    }}
}
