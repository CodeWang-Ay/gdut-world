import * as T from 'three'
import {node,parts,patch,series,finish} from './vehicleParts.js'
import {spline,bead,finishTrim} from './cabinTrim.js'
import {mirrorGlass} from './a5Mirrors.js'
import {e300Canopy} from './e300Canopy.js'

const {sin,PI}=Math
const {lerp}=T.MathUtils
const black=0x08090c,rubber=0x111215,cloth=0x302d2f,chrome=0xbebbb9

// Inside and outside edges meet the dashboard and the top of the door
// respectively. The speaker grille follows the curved inner pillar face.
function pillar(s,lining,metal,grille){
  const inner=spline([[.635,.931,-.732],[.639,.976,-.694],[.656,1.042,-.567],
    [.668,1.143,-.343],[.65,1.292,-.221],[.62,1.368,-.158]])
  const outer=spline([[.812,.913,-.464],[.79,.968,-.477],[.773,1.036,-.43],
    [.743,1.133,-.273],[.716,1.291,-.112],[.698,1.356,-.065]])
  function at(u,v,d=0){
    const a=outer.getPoint(v),b=inner.getPoint(v),crown=.025*sin(PI*u)
    return [s*(lerp(a.x,b.x,u)-.54*crown-.82*d),lerp(a.y,b.y,u),
      lerp(a.z,b.z,u)+crown+.61*d]
  }
  patch(lining,cloth,18,42,(u,v)=>at(u,v))
  for(const k of [0,1]){
    bead(lining,k?rubber:black,series(20,v=>at(k,v)),k?.008:.012)
    bead(lining,0x18171a,series(20,v=>at(k?.965:.046,v)),.0022)
  }
  const frame=spline([[.155,.136,0],[.15,.22,0],[.185,.335,0],[.224,.362,0],
    [.335,.348,0],[.524,.27,0],[.644,.212,0],[.665,.179,0],[.6,.157,0],
    [.33,.125,0],[.202,.118,0]],true)
  const grilleAt=(t,r,d)=>{
    const {x,y}=frame.getPoint(t)
    return at(lerp(.36,x,r),lerp(.19,y,r),d)
  }
  patch(grille,0x656367,48,8,(u,v)=>grilleAt(u,v,.002))
  for(const [c,r,d,w] of [[black,1.04,.001,.0033],[chrome,1,.003,.0016]]){
    bead(metal,c,series(28,t=>grilleAt(t*28/29,r,d)),w,true)
  }
  const script=[[.361,.191],[.383,.179],[.367,.166],[.347,.17],[.383,.19],[.383,.198],[.35,.2]]
  bead(metal,chrome,script.map(([u,v])=>at(u,v,.0034)),.00084)
}

function mirror(s,lining,metal,casework,glass){
  // Asymmetric teardrop profile with the narrow end towards the door.
  const edge=spline([[-.119,-.036,0],[-.102,.002,0],[-.073,.049,0],[-.052,.061,0],
    [.005,.067,0],[.069,.065,0],[.103,.052,0],[.12,.025,0],[.122,-.022,0],
    [.107,-.053,0],[.055,-.064,0],[-.025,-.061,0],[-.096,-.054,0]],true)
  const at=(t,r,z)=>{
    const a=edge.getPoint(t),d=a.x*r
    return [s*(.962+.953*d-.304*z),1.006+a.y*r*1.077,-.406+.304*d+.953*z]
  }
  const section=[[.001,-.098],[.52,-.086],[.915,-.06],[1.037,-.032],
    [1.048,-.009],[1.024,.001],[.996,.004],[.943,.001],[.925,-.008]]
  patch(casework,0x26262b,64,section.length-1,(u,v)=>at(u,...section[Math.round(v*(section.length-1))]))
  for(const [batch,c,r,z,w] of [[metal,0x67656a,1.029,-.001,.0017],[lining,black,.935,-.002,.004]]){
    bead(batch,c,series(40,t=>at(t*40/41,r,z)),w,true)
  }
  patch(glass,0xf6fbff,56,4,(u,v)=>at(u,v*.944,-.005+.002*(1-v*v)))
  // Sweep the support behind the inner corner of the glass.
  const arm=spline([[.755,.936,-.468],[.79,.942,-.475],[.838,.95,-.483],
    [.877,.97,-.505],[.916,.988,-.499]])
  const size=spline([[.003,.003,0],[.039,.047,0],[.027,.034,0],[.035,.036,0],[.003,.005,0]])
  const mount=(u,v)=>{
    const a=arm.getPoint(u),r=size.getPoint(u)
    return [s*a.x,a.y+r.x*sin(v*2*PI),a.z+r.y*Math.cos(v*2*PI)]
  }
  patch(casework,0x101014,20,18,mount)
  bead(metal,0x77757a,series(14,t=>mount(.1+.71*t,-.067)),.00145)
}

function centreMirror(lining,metal,casework,glass){
  const y=1.281,z=-.314
  lining.box(rubber,0,1.357,-.269,.148,.048,.163,.018,[-.15,0,0])
  lining.line(black,[0,1.344,-.334],[0,y+.006,z-.036],.018,.012,20)
  lining.oval(black,0,y,z-.019,.132,.061,.052)
  casework.box(black,0,y,z,.27,.084,.033,.016)
  metal.add(mirrorGlass(.255,.071,.012),0x808086,0,y,z+.017)
  glass.add(mirrorGlass(.251,.067,.011),0xffffff,0,y,z+.0185)
  lining.box(rubber,0,y-.042,z+.001,.044,.009,.023,.004)
  metal.oval(0x94c6ac,.02,y-.038,z+.014,.003,.002,.001)
}

function visors(lining,metal){
  for(const s of [-1,1]){
    lining.box(0x353436,s*.391,1.348,-.116,.45,.048,.175,.02,[-.085,0,-s*.036])
    lining.box(cloth,s*.389,1.325,-.114,.209,.013,.121,.006,[-.085,0,-s*.036])
    for(const x of [.205,.57]){
      lining.box(rubber,x*s,1.339,-.192,.049,.034,.046,.01)
      metal.line(0x888487,[(x-.021)*s,1.336,-.195],[(x+.021)*s,1.336,-.195],.006)
    }
  }
  lining.box(black,0,1.362,-.087,.227,.057,.267,.024)
  lining.box(cloth,0,1.333,-.072,.207,.012,.214,.006)
  for(const s of [-1,1])metal.box(chrome,.062*s,1.326,-.126,.032,.006,.058,.003)
}

export function e300Header(cab){
  const group=node(cab,'E 300 · 前风挡内饰与后视镜')
  const lining=parts(group,'绒面顶衬与 A 柱',.02)
  const metal=parts(group,'高音扬声器与后视镜饰边',.45)
  const grille=parts(group,'Burmester · 前柱高音扬声器',.28)
  const casework=parts(group,'高光黑外后视镜外壳',.36)
  const glass=parts(group,'车内及左右车外后视镜镜面')
  e300Canopy(group,lining,metal,casework)
  visors(lining,metal)
  centreMirror(lining,metal,casework,glass)
  for(const s of [-1,1]){
    pillar(s,lining,metal,grille)
    mirror(s,lining,metal,casework,glass)
  }
  finishTrim(lining,.83,.31,`
    float n=fract(52.982*fract(dot(floor(localTrim*1370.),vec3(.06711,.00584,.09552))));
    float grain=mix(n,.5,smoothstep(.0007,.0023,length(fwidth(localTrim))));
    outgoingLight*=.53+.32*grain;
    vec2 p=vec2(abs(localTrim.x)-.068,localTrim.z);
    float reading=length(vec2(p.x,min(abs(p.y-.596),abs(p.y+.077))));
    outgoingLight+=vec3(.016,.013,.009)*exp(-reading*20.)*smoothstep(1.26,1.34,localTrim.y);
  `)
  finishTrim(grille,.57,.32,`
    vec2 q=vec2(abs(localTrim.x)-localTrim.z,localTrim.y)*vec2(178.,218.);
    float blur=smoothstep(.21,.53,length(fwidth(q)));
    q.x+=mod(floor(q.y),2.)*.5;
    float holes=smoothstep(.12,.41,length(fract(q)-.5));
    outgoingLight*=.055+.24*mix(holes,.68,blur);
  `)
  finishTrim(metal,.29,.69,'outgoingLight*=.84;')
  finishTrim(casework,.215,.82,'outgoingLight*=.85;')
  const panes=finish(glass)
  // The white studio floor fades into a pale blue sweep above the mirrors.
  const {position,color}=panes.geometry.attributes
  const sky=new T.Color(0xe0f6ff),centre=new T.Color(0xabc1d3),c=new T.Color()
  for(let i=0;i<position.count;i++){
    const y=position.getY(i)
    if(y>1.2)c.setHex(0xeff7fc).lerp(centre,T.MathUtils.smoothstep(y,1.266,1.341))
    else c.setHex(0xffffff).lerp(sky,T.MathUtils.smoothstep(y,.936,1.083))
    color.setXYZ(i,c.r,c.g,c.b)
  }
  panes.material.dispose()
  panes.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})
  return group
}
