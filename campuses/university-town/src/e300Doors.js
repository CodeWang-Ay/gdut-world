import * as T from 'three'
import {parts,patch,series,badge} from './vehicleParts.js'
import {finishTrim,spline,bead} from './cabinTrim.js'

const leather=0xab7257,charcoal=0x242326,shadow=0x131119,chrome=0xe2e2ea,aluminium=0xb4b2bb
const violet=0xef7aff
const {sin,cos,PI}=Math

// Door cards lie in the Z/Y plane. Both sides share profiles and thickness,
// including the return lip of the aluminium inlay and the inset switch pockets.
function card(s,offset){
  const point=(x,z,y)=>[x*s,y,z+offset]
  function face(batch,color,outline,x,depth=.009,r=.002,n=44){
    const curve=spline(outline.map(([z,y])=>[s*z,y,0]),true)
    const path=new T.Shape(curve.getPoints(n).map(p=>new T.Vector2(p.x,p.y)))
    const geo=new T.ExtrudeGeometry(path,{depth,bevelSize:r,bevelThickness:r,bevelSegments:1})
    batch.add(geo,color,s*(x+depth+r),0,offset,[0,-s*PI/2,0])
  }
  function edge(batch,color,points,x,r,loop=false){
    const path=spline(points.map(([z,y])=>point(x,z,y)),loop)
    const n=points.length>8?64:Math.max(12,points.length*3)
    batch.add(new T.TubeGeometry(path,n,r,6,loop),color,0,0,0)
  }
  return {point,face,edge}
}

function rail(s,soft,metal,light,tan){
  const P=(x,y,z)=>[s*x,y,z]
  // Split the lower sill at the B-pillar. A single long bevel spanning
  // both doors can cross the cabin camera's near plane edge-on.
  for(const z of [-.407,.637])soft.box(0x151519,s*.796,.578,z,.136,.656,1.13,.05)
  const top=z=>.941+(z+.47)*.028
  const surface=(z,t,h=0)=>P(.732+t*.126,top(z)+.005*sin(t*PI)+h,z)
  patch(soft,charcoal,8,6,(u,v)=>surface(-.94+2.158*u,v))
  patch(soft,charcoal,8,6,(u,v)=>{
    const z=-.94+2.158*u
    return P(.733-.005*sin(v*PI),top(z)-.07*v,z)
  })
  const lip=series(16,t=>surface(-.803+t*2.01,.025,.001))
  bead(soft,0x393738,lip,.004)
  for(let z=-.702;z<.78;z+=.009)soft.line(0x998876,surface(z,.137,.0007),surface(z+.0057,.137,.0007),.00082,.00082,4)
  const upper=[[.721,.916,-.445],[.721,.914,-.4],[.723,.912,-.308],[.724,.912,-.07],
    [.724,.922,.231],[.726,.938,.781],[.732,.949,1.184]].map(([x,y,z])=>P(x,y,z))
  bead(light,violet,upper,.00165)
  bead(metal,aluminium,upper.map(([x,y,z])=>[x,y+.003,z]),.00091)
  const {face}=card(s,0)
  // The warm hide flows down around the dark pocket, merging into the elbow pad.
  const field=[[-.625,.871],[-.556,.914],[-.241,.909],[.085,.912],[.263,.919],[.293,.786],
    [.279,.465],[.104,.443],[-.035,.494],[-.052,.602],[-.11,.668],[-.242,.713],
    [-.445,.742],[-.531,.731],[-.622,.69]]
  face(tan,leather,field,.727,.038,.007,74)
  face(tan,leather,field.map(([z,y])=>[z+.904,y+.008]),.737,.041,.006,60)
}

function trimGroup(cab,card,s,rear,wood,metal,black,light){
  const {point,face,edge}=card
  const island=[[-.482,.846],[-.456,.868],[-.303,.877],[-.071,.886],[.042,.891],[.066,.888],[.075,.88],[.073,.871],
    [.059,.855],[.017,.829],[-.023,.812],[-.168,.774],[-.296,.751],[-.372,.757],[-.43,.788]]
  face(black,shadow,island,.723,.008,.0016,64)
  face(wood,0x483735,island,.721,.002,.0009,64)
  edge(metal,aluminium,island,.72,.0009,true)
  edge(light,violet,island.map(([z,y])=>[z+.009*(z+.21),y+.062*(y-.821)]),.723,.00125,true)
  const handle=[[-.161,.821],[-.131,.851],[-.04,.862],[.024,.868],[.049,.855],[.036,.84],
    [-.035,.816],[-.111,.799],[-.148,.799]]
  face(black,shadow,handle,.719,.002,.001)
  edge(metal,aluminium,handle,.716,.00115,true)
  const latch=[[-.158,.802],[-.132,.803],[-.097,.811],[-.04,.825],[-.032,.833],[-.056,.831],
    [-.123,.818],[-.159,.814]]
  face(metal,0x736f7c,latch,.71,.006,.001)
  edge(metal,chrome,latch.slice(0,5),.709,.00127)
  edge(metal,aluminium,latch.slice(5),.709,.0012)
  for(const z of [-.013,.019]){
    const y=.842+z*.19
    black.box(0x28262a,...point(.714,z,y),.007,.024,.028,.003,[-.19,0,0])
    metal.box(aluminium,...point(.709,z,y-.002),.001,.006,.008)
    edge(metal,chrome,[[z-.003,y],[z-.003,y+.005],[z,y+.007],[z+.003,y+.005],[z+.003,y+.001]],.709,.00075)
  }
  // Memory strip, followed by three separate tactile seat-shaped switches.
  const memory=[[-.432,.846],[-.393,.854],[-.276,.855],[-.24,.847],[-.252,.824],[-.384,.822],[-.423,.829]]
  face(black,0x0e0d12,memory,.719,.004,.0015,28)
  edge(metal,aluminium,memory,.718,.001,true)
  if(!rear)badge(cab,'M     1     2     3','#e4dfe3','#0b090d',
    ...point(.716,-.336,.838),.121,.014,[0,-s*PI/2,0])
  const base=[[-.384,.793],[-.369,.8],[-.314,.787],[-.294,.787],[-.281,.778],[-.296,.771],[-.338,.776],[-.384,.785]]
  const back=[[-.289,.789],[-.269,.792],[-.21,.824],[-.202,.816],[-.252,.783],[-.283,.779]]
  const head=[[-.222,.827],[-.203,.838],[-.186,.836],[-.194,.824],[-.215,.82]]
  for(const piece of [base,back,head]){
    const shape=piece.map(([z,y])=>[z+.001,y+.009])
    face(black,shadow,shape,.717,.005,.001,20)
    face(metal,aluminium,shape,.71,.006,.0015,20)
    edge(metal,chrome,shape,.709,.00085,true)
  }
}

function speaker({face,edge},perforated,black,metal){
  const outline=[[-.573,.651],[-.529,.676],[-.452,.711],[-.379,.734],[-.301,.735],[-.259,.722],
    [-.244,.7],[-.28,.687],[-.429,.66],[-.546,.645]]
  const scaled=f=>outline.map(([z,y])=>[-.389+(z+.389)*f,.687+(y-.687)*f])
  face(black,0x100e15,scaled(1.13),.717,.009,.002)
  face(perforated,0xa3999a,outline,.713,.005,.001)
  edge(metal,aluminium,outline,.713,.0013,true)
  edge(black,shadow,scaled(1.065),.714,.002,true)
}

function elbow(panel,{point,face},rear,tan,metal,black,light,soft){
  const y=.65
  const outline=[[.723,-.346],[.706,-.372],[.676,-.365],[.652,-.336],[.647,-.245],
    [.655,-.135],[.675,-.091],[.716,-.089],[.726,-.126]]
  const path=outline.map(([x,z])=>point(x,z,y))
  const loop=spline(path,true)
  const surface=loop.getPoints(48)
  for(const [batch,c,drop] of [[black,shadow,.041],[panel,chrome,.009]]){
    patch(batch,c,48,1,(u,v)=>{
      const p=surface[Math.round(u*48)]
      return [p.x,p.y-v*drop-(batch===black?.01:0),p.z]
    })
  }
  const trim=path.slice(0,6).map(([x,h,z])=>[x*.99,h-.014,z])
  bead(metal,aluminium,path,.0016,true)
  patch(panel,chrome,48,1,(u,v)=>{
    const p=surface[Math.round(u*48)]
    return new T.Vector3(...point(.671,-.196,y)).lerp(p,v).toArray()
  })
  black.box(0x110d18,...point(.685,-.254,y+.001),.046,.008,.158,.004)
  for(let k=0;k<(rear?1:2);k++)for(const sign of [-1,1]){
    const x=.685+.01*sign,z=-.25+.038*k
    metal.box(0x8d8892,...point(x,z,y+.008),.02,.007,.033,.002,[-.105,0,0])
    metal.box(chrome,...point(x,z+.016,y+.01),.019,.004,.004,.001)
    soft.box(0x39323b,...point(x,z-.002,y+.012),.008,.0008,.004)
  }
  if(!rear){
    black.line(0x2d2836,point(.685,-.302,y+.003),point(.685,-.302,y+.007),.02,.02,24)
    for(let j=0;j<4;j++)metal.box(chrome,...point(.685+.014*cos(j*PI/2),-.302+.014*sin(j*PI/2),y+.008),.003,.001,.003)
  }
  // A single wrap of leather runs from the main panel down to the armrest.
  // The leading edge bends inwards to meet the aluminium switch plate.
  const wrap=spline([[.735,.752,-.04],[.728,.724,-.067],[.725,.702,-.088],[.719,.691,-.102],
    [.697,.679,-.109],[.678,.664,-.106],[.67,.643,-.1],[.673,.618,-.094],
    [.689,.598,-.083],[.716,.581,-.067],[.745,.572,-.041]])
  const at=(u,v)=>{
    const {x,y,z}=wrap.getPoint(u)
    const end=Math.exp(-v*46)
    const depth=Math.max(0,.727-x)
    return point(x+depth*(end*1.14-.17*sin(v*PI)+v**6),
      z+v*(.223-z)-.008*end,y+.012*v-.017*end)
  }
  patch(tan,leather,26,23,(u,v)=>at(u,v*v))
  const edging=series(15,t=>at(.712,.084+.886*t))
  bead(light,violet,[...trim,point(.66,-.113,.631),point(.664,-.098,.619),point(.669,-.084,.615),...edging],.00235)
  for(let j=0;j<42;j++)soft.line(0xe0b18d,at(.657,(j+2)/46),at(.657,(j+2.63)/46),.00082,.00082,4)
  const pocket=[[-.528,.719],[-.401,.74],[-.248,.747],[-.112,.699],[-.066,.637],[-.09,.568],[-.234,.518],[-.488,.472],[-.558,.525]]
  face(soft,0x201e24,pocket,.721,.022,.007)
  const bin=[[-.55,.424],[-.482,.466],[-.234,.484],[.054,.427],[.176,.381],[.186,.323],[-.413,.313],[-.545,.35]]
  face(soft,0x202024,bin,.68,.058,.017)
}

export function e300Doors(soft,metal,black,wood,light,cab){
  const tan=parts(cab,'门板 · 焦糖棕真皮包覆')
  const perforated=parts(cab,'Burmester · 螺旋音响罩',.35)
  const panel=parts(cab,'车窗铝合金面板',.3)
  for(const s of [-1,1]){
    rail(s,soft,metal,light,tan)
    for(const rear of [false,true]){
      const door=card(s,rear?.91:0)
      trimGroup(cab,door,s,rear,wood,metal,black,light)
      speaker(door,perforated,black,metal)
      elbow(panel,door,rear,tan,metal,black,light,soft)
    }
  }
  finishTrim(panel,.45,.43,`
    float streak=fract(sin(floor(localTrim.z*3000.)*3.19)*1613.);
    float shade=.31+.23*smoothstep(.646,.702,abs(localTrim.x));
    outgoingLight*=shade+streak*.062;
    outgoingLight+=vec3(.046,.004,.13)*exp(-abs(abs(localTrim.x)-.652)*90.);`)
  finishTrim(tan,.68,.32,`
    float grain=fract(sin(dot(floor(localTrim*1090.),vec3(2.83,37.14,12.42)))*1598.);
    float t=localTrim.z-(localTrim.z>.34?.91:0.);
    float rail=.914+.02*t;
    float rim=.883+.037*t;
    float halo=exp(-100.*abs(localTrim.y-rim))*smoothstep(-.5,-.38,t)*(1.-smoothstep(.042,.076,t));
    float edge=length(vec2(.78*(t-.044),localTrim.y-.868));
    halo+=exp(-133.*abs(edge-.024))*smoothstep(.011,.07,t);
    halo+=exp(-115.*abs(localTrim.y-.818-.44*t))*smoothstep(-.069,-.011,t)*(1.-smoothstep(.034,.063,t));
    float shade=1.-.31*exp(-abs(t+.272)*9.)*exp(-abs(localTrim.y-.758)*21.);
    float highlight=smoothstep(.17,.285,t)*.04+.68*smoothstep(.65,.725,abs(localTrim.x));
    shade*=1.24-.36*highlight;
    outgoingLight=outgoingLight*shade*(.55+.065*grain)+vec3(.3,.006,.46)*halo+vec3(.23,.006,.32)*exp(-abs(localTrim.y-rail)*97.);`)
  finishTrim(perforated,.31,.43,`
    vec2 p=localTrim.zy-vec2(localTrim.z<.25?-.404:.506,.696);
    float r=length(p),a=atan(p.y,p.x);
    float row=r*355.;
    float skew=a*floor(row)*.97-row*.19;
    float perforation=smoothstep(.15,.41,length(fract(vec2(row,skew))-.5));
    float rays=.5+.5*cos(a*39.+165.*r);
    float swirl=.5+.5*cos(a*3.+199.*r);
    float disc=1.-smoothstep(.019,.022,r);
    float fade=smoothstep(0.,.13,r);
    outgoingLight*=mix(.29+.36*rays,.045+.16*swirl,disc)*(.28+.72*perforation)*(1.-.38*fade);
    outgoingLight+=vec3(.08,.018,.11)*exp(-abs(localTrim.y-.671)*95.);`)
}
