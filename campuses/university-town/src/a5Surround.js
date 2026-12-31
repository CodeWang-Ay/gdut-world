import * as T from 'three'
import {parts,patch} from './vehicleParts.js'
import {spline,pad,bead,finishTrim} from './cabinTrim.js'
import {a5DoorSwitches} from './a5DoorSwitches.js'
import {mirrorGlass} from './a5Mirrors.js'

const black=0x101013,charcoal=0x222225,leather=0x39383b,thread=0xcdcbca,silver=0xc0bec1
export const a5MirrorLayout={
  centre:[.002,1.306,-.542,.257,.065,.009],
  door:[1.012,1.012,-.722,.158,.088,.026,-.56]
}

function stitching(batch,points,steps){
  const path=spline(points)
  for(let i=0;i<steps;i++)
    batch.line(thread,path.getPointAt(i/steps).toArray(),path.getPointAt((i+.69)/steps).toArray(),.00063,.00063,4)
}

function seats(soft){
  for(const side of [-1,1]){
    const x=.376*side
    soft.box(black,x,.333,-.006,.46,.233,.587,.044)
    soft.box(0x262629,x,.412,.018,.329,.152,.584,.045)
    pad(soft,0x515053,[[-.302,x,.473,.12,.003],[-.291,x,.478,.141,.036],[-.255,x,.48,.154,.049],
      [-.17,x,.48,.154,.051],[-.13,x,.478,.153,.048],[-.117,x,.472,.15,.037],[-.112,x,.46,.147,.008]])
    pad(soft,0x444346,[[-.124,x,.47,.142,.008],[-.11,x,.477,.15,.045],[.04,x,.487,.148,.044],
      [.171,x,.49,.153,.046],[.248,x,.491,.15,.042],[.288,x,.465,.132,.022],[.29,x,.46,0,0]])
    for(const s of [-1,1]){
      const a=x+.184*s
      pad(soft,0x323134,[[-.253,a,.44,.018,.009],[-.225,a,.451,.044,.065],
        [-.16,a,.455,.054,.099],[-.03,a,.458,.061,.114],[.152,a,.46,.065,.118],
        [.25,a,.46,.058,.112],[.288,a,.451,.05,.097],[.309,a,.439,0,0]])
      for(const d of [.004,.009])
        stitching(soft,[[-.221,.521],[-.169,.553],[-.121,.564],[-.04,.572],[.042,.575],[.13,.577]]
          .map(([z,y])=>[a+d*s,y,z]),53)
    }
  }
}

// In the showroom the clear delivery film picks up narrow streaks of
// skylight. Only the flattened carpet remains when the car is on the road.
function deliveryFilm(cab){
  const film=parts(cab,'A5 · 主驾脚垫保护膜',.11)
  patch(film,0x17171a,34,36,(u,v)=>{
    const x=-.412+(u-.5)*(.397+.014*v)
    const z=-1.024+.475*v-.009*u
    const hem=Math.max(Math.abs(2*u-1)**19,Math.abs(2*v-1)**19)
    const fold=Math.sin(13*u+3*v)*Math.sin(25*v+5*u)+.5*Math.sin(51*v-16*u)
    return [x,.232+.002*fold+hem*(.009+.004*fold),z]
  })
  finishTrim(film,.62,.052,`
    vec2 p=(localTrim.xz+vec2(.405,.778))*vec2(4.8,4.1);
    float edge=smoothstep(.77,1.,max(abs(p.x),abs(p.y)));
    float band=sin(7.*p.x-2.*p.y)+.35*sin(19.*p.x+10.*p.y)+.075*cos(42.*p.x-18.*p.y);
    float fold=sin(101.*p.y+7.*band)+.63*cos(41.*p.x+49.*p.y+2.*band);
    float ridge=sin(93.*p.y+8.*band+2.*fold)+.75*cos(69.*p.x+111.*p.y+15.*band+4.*fold);
    float cell=fract(52.982*fract(dot(floor(localTrim.xz*1800.),vec2(.06711,.005838))));
    float reflection=pow(max(0.,.54*ridge+.16*cell),6.)*(.018+.39*edge+.105*cell);
    float opening=smoothstep(-.9,1.,p.y);
    outgoingLight=(outgoingLight*.17+vec3(.0012+reflection))*opening;
  `)
}

function shell({soft,metal},studio){
  soft.box(black,0,.151,-.132,1.75,.089,2.27)
  soft.box(black,0,.439,-1.152,1.722,.538,.197,.051)
  if(!studio){
    soft.box(charcoal,0,1.451,.212,1.401,.097,1.204,.041)
    soft.box(black,0,1.417,-.33,1.467,.083,.157,.035)
  }
  for(const s of [-1,1]){
    const x=.403*s
    soft.box(0x17171b,x,.207,-.632,.516,.02,.756,.01)
    soft.box(0x212125,x,.22,-.642,.451,.008,.678,.004)
    for(const d of [-.119,.119])soft.line(black,[x+d,.224,-.531],[x+d,.225,-.531],.018,.018,16)
    // A continuous A-pillar and the triangular sail behind the corner tweeter.
    soft.line(black,[s*.832,.883,-1.197],[s*.683,1.425,-.283],.089,.056,22)
    soft.line(0x3c3b3e,[s*.815,.891,-1.181],[s*.658,1.436,-.261],.079,.06,24)
    soft.line(0x545356,[s*.86,.896,-1.153],[s*.695,1.432,-.245],.05,.041,18)
    patch(soft,0x1a1a1e,6,4,(u,v)=>[s*(.813-.054*v),.922+v*(.151-.135*u),-.786-.356*u])
    soft.box(black,s*.731,.974,-.95,.016,.042,.078,.008,[.38,s*.29,0])
    for(let i=-6;i<=6;i++)
      soft.box(0x626165,s*.722,.974+.0027*i,-.947+.00108*i,.002,.001,.064-.0006*i*i,0,[.38,s*.29,0])
    const [mx,my,mz,w,h,r,yaw]=a5MirrorLayout.door
    const angle=yaw*s,c=Math.cos(yaw),d=Math.sin(yaw)
    const mirror=(u,v,t)=>[s*(mx+u*c+t*d),my+v,mz-u*d+t*c]
    soft.line(black,[s*.827,.939,-.794],mirror(-.052,-.05,-.072),.023,.028)
    soft.box(black,...mirror(0,0,-.033),w+.025,h+.029,.058,.027,[0,angle,0])
    metal.oval(0x8794af,...mirror(-.012,.012,-.081),w+.069,h+.034,.117,[.11,angle,-s*.07])
    if(studio)metal.add(mirrorGlass(w,h,r),0xc9dcf4,...mirror(0,0,0),[0,angle,0])
  }
  for(const [x,y,w,h] of [[-.447,.391,.104,.069],[-.283,.375,.053,.143],[-.599,.34,.077,.152]]){
    soft.line(black,[x,.58,-1.031],[x,y,-.902],.016)
    soft.box(0x252528,x,y,-.899,w,h,.026,.009,[-.35,0,0])
    for(let i=-2;i<=2;i++)soft.box(black,x+i*w/6,y,-.884,.003,h*.9,.004,0,[-.35,0,0])
  }
  if(!studio){
    const [x,y,z,w,h]=a5MirrorLayout.centre
    soft.line(black,[x,1.428,-.463],[x,y+.02,z-.03],.014)
    soft.box(black,x,y,z-.021,w+.019,h+.02,.04,.017)
  }
}

// Contoured release with a thin return behind the speaker grille. The
// profile is drawn on the inside face of the door, in longitudinal sections.
function doorFace(batch,col,side,x,profile,r,depth){
  const edge=new T.Shape()
  const mid=(a,b)=>[-side*(a[0]+b[0])/2,(a[1]+b[1])/2]
  edge.moveTo(...mid(profile.at(-1),profile[0]))
  profile.forEach(([z,y],i)=>edge.quadraticCurveTo(-side*z,y,...mid(profile[i],profile[(i+1)%profile.length])))
  const g=new T.ExtrudeGeometry(edge,{depth,bevelThickness:r,bevelSize:r,bevelSegments:3,curveSegments:5})
  batch.add(g,col,side*x,0,0,[0,side*Math.PI/2,0])
}

function doors(cab,{soft,metal},studio){
  const grille=parts(cab,'A5 · 车门扬声器与菱格饰面')
  for(const s of [-1,1]){
    const at=(x,y,z)=>[s*x,y,z]
    const sweep=(col,rows)=>{
      // Round off the exposed ends of the front armrest and door rolls
      // into the B-pillar when viewed from the rear bench.
      if(studio&&rows.at(-1)[0]>.39){
        const edge=rows.at(-1)
        edge[0]=.34
        rows.push([.388,.76,edge[2],.018,edge[4]*.72],[.402,.765,edge[2],0,0])
      }
      pad(soft,col,rows.map(([z,x,y,w,h])=>[z,s*x,y,w,h]))
    }
    soft.box(0x19191c,...at(.852,.572,-.128),.098,.749,1.864,.041)
    sweep(0x38373b,[[-1,.802,.829,.04,.101],[-.747,.797,.832,.043,.114],
      [-.469,.797,.852,.049,.112],[-.25,.787,.853,.052,.119],[.224,.791,.847,.059,.127],[.703,.821,.847,.04,.117]])
    const seal=[[-.95,.942],[-.694,.95],[-.458,.965],[-.241,.975],[.43,.976]]
    bead(soft,black,seal.map(([z,y])=>at(.816,y,z)),.0061)
    for(const offset of [0,.006])stitching(soft,seal.map(([z,y])=>at(.79-offset,y-.0002,z)),173)
    // Metallic door release wraps around the perforated speaker grille.
    const upper=[[-.293,.929],[-.263,.927],[-.167,.923],[-.095,.92],[studio?.372:.516,.914]]
    bead(soft,black,upper.map(([z,y])=>at(.729,y+.001,z)),.005)
    bead(metal,silver,upper.map(([z,y])=>at(.723,y,z)),.003)
    const handle=[[-.258,.929],[-.307,.931],[-.411,.931],[-.559,.923],[-.759,.909],
      [-.76,.904],[-.56,.915],[-.43,.921],[-.367,.922],[-.332,.92],[-.34,.907],
      [-.367,.89],[-.41,.87],[-.496,.853],[-.512,.849],[-.508,.832],[-.493,.832],
      [-.37,.855],[-.349,.861],[-.305,.889],[-.264,.923]]
    doorFace(soft,black,s,.727,handle,.0052,.024)
    doorFace(metal,silver,s,.722,handle,.0026,.019)
    doorFace(grille,0x49484c,s,.731,[[-.784,.896],[-.556,.915],[-.375,.922],[-.336,.918],
      [-.363,.888],[-.397,.87],[-.549,.833],[-.711,.811],[-.773,.816]],.002,.025)
    if(s>0){
      metal.box(0x79787b,...at(.727,.868,-.600),.008,.029,.107,.004,[-.04,0,0])
      for(const z of [-.625,-.574])metal.box(0x87868a,...at(.722,.869,z),.004,.024,.047,.002,[-.04,0,0])
    }
    sweep(leather,[[-.89,.777,.776,.052,.039],[-.685,.766,.778,.052,.036],[-.448,.761,.803,.049,.042],
      [-.342,.768,.832,.042,.048],[-.267,.766,.862,.038,.063],[-.142,.781,.86,.039,.061],[.56,.786,.857,.036,.052]])
    patch(grille,charcoal,24,12,(u,v)=>at(.798-.016*Math.sin(v*Math.PI),.48+.3*v,-.793+u*.943))
    sweep(0x1f1f23,[[-.865,.795,.445,.032,.077],[-.652,.76,.358,.065,.087],
      [-.408,.739,.313,.072,.059],[-.031,.736,.301,.068,.057],[.404,.758,.327,.063,.088]])
    // Raised armrest with its controls sharing a common sloping top surface.
    soft.box(0x2d2c2e,...at(.743,.639,-.433),.137,.056,.292,.025,[.31,0,0])
    sweep(0x3d3c40,[[-.613,.814,.695,.017,.025],[-.586,.739,.684,.03,.045],
      [-.54,.681,.666,.019,.048],[-.39,.676,.616,.019,.047],[-.27,.699,.575,.031,.054],
      [-.09,.729,.556,.069,.065],[.216,.737,.568,.079,.061],[.526,.754,.58,.05,.062]])
    const stitches=[[.801,.713,-.609],[.736,.728,-.589],[.692,.713,-.564],
      [.663,.69,-.536],[.656,.661,-.459],[.656,.637,-.394],[.659,.612,-.327],
      [.664,.594,-.276],[.666,.589,-.235],[.658,.581,-.117],[.657,.589,.16]]
    for(const d of [0,.005])stitching(soft,stitches.map(([x,y,z])=>at(x,y-d,z)),125)
  }
  finishTrim(grille,.48,.46,`
    vec2 st=localTrim.yz;
    vec2 tile=vec2(st.x+st.y,st.y-st.x);
    float hole=length(fract(tile*243.)-.5);
    float seam=min(abs(fract(tile.x*22.)-.5),abs(fract(tile.y*22.)-.5));
    float perforation=.16+.43*smoothstep(.21,.4,hole);
    float diamond=.14+.075*smoothstep(.0,.17,seam);
    outgoingLight*=localTrim.y>.788?perforation:diamond;
  `)
  a5DoorSwitches(cab)
}

export function a5Surround(cab,kit,studio){
  shell(kit,studio)
  if(studio)deliveryFilm(cab)
  seats(kit.cushions??kit.soft)
  doors(cab,kit,studio)
}
