import * as T from 'three'
import {parts,patch,finish} from './vehicleParts.js'

const hide=0x202124,suede=0x18191c,ink=0x090b0e,blue=0x1162bd,aluminium=0x9ea1a6
const {sin,cos,PI}=Math
const {lerp}=T.MathUtils
const spline=(rows,closed=false)=>new T.CatmullRomCurve3(rows.map(p=>new T.Vector3(...p)),closed)

// Each door is lofted front to back. Coordinates in the section drawings
// are distances from the car's centre, so the two doors share their contours.
export function su7Doors(cab,studio){
  const skin=parts(cab,'SU7 · 蓝黑软包门板',.035)
  const trim=parts(cab,'SU7 · 门饰条与车窗开关',.48)
  // Terminate the front door padding under the showroom B-pillar, while
  // preserving the handle, switch bank and leading edge against the dash.
  const station=z=>studio&&z>.15?.15+.41*(z-.15):z
  for(const s of [-1,1]){
    const at=(x,y,z)=>[s*x,y,station(z)]
    const box=(kit,color,x,y,z,...args)=>kit.box(color,...at(x,y,z),...args)
    function bead(kit,color,pts,r,closed=false){
      const curve=spline(pts,closed)
      kit.add(new T.TubeGeometry(curve,Math.max(12,pts.length*3),r,6,closed),color,0,0,0)
    }
    const front=-.862,back=.75,top=z=>.906+.039*(station(z)-front)/(back-front)
    const lining=(z,y)=>.834-.025*y+.007*(z+.22)**2
    patch(skin,suede,24,8,(u,v)=>{
      const z=lerp(front,back,u),y=lerp(studio?.205:.21,top(z)-.035,v)
      return at(lining(z,y),y,z)
    })
    const cap=spline([[.843,-.082,0],[.81,-.064,0],[.794,-.041,0],
      [.794,-.019,0],[.805,-.007,0],[.835,0,0],[.883,0,0],[.89,-.028,0]])
    patch(skin,hide,18,16,(u,v)=>{
      const z=lerp(front,back,u),{x,y}=cap.getPoint(v)
      return at(x,top(z)+y,z)
    })
    skin.line(ink,at(.874,top(front),front),at(.874,top(back),back),.008)
    // The head of the door pull curves down from the dash accent.
    const edge=[[-.55,.742],[-.534,.739],[-.472,.732],[-.405,.714],[-.292,.673],
      [-.161,.61],[.005,.574],[.31,.577],[.59,.59],[.737,.598]]
    const border=x=>edge.map(([z,y])=>at(x,y,z))
    bead(skin,ink,border(.811),.008)
    bead(trim,aluminium,border(.803),.0019)
    for(const [depth,drop] of [[.792,.027],[.809,.086],[.81,.094]]){
      for(let z=-.644;z<.19;z+=.011)
        patch(skin,0x6a6969,1,1,(u,v)=>at(depth,top(z)-drop+v*.0011,z+.007*u))
    }

    // The wide blue insert rolls into a dark pocket behind the pull.
    const pad=spline([[-.544,.514,.53],[-.529,.411,.595],[-.487,.366,.65],
      [-.41,.337,.681],[-.226,.336,.586],[.07,.343,.522],[.404,.36,.512],
      [.556,.384,.491],[.6,.42,.452]])
    patch(skin,blue,52,12,(u,v)=>{
      const {x:z,y:lo,z:hi}=pad.getPoint(u)
      const y=lerp(lo,hi,v)
      const roll=Math.min(1,(hi-lo)*9)*Math.pow(sin(PI*v),.38)
      return at(lining(z,y)-.0015-.036*roll,y,z)
    })
    // A swept, rounded cross section keeps the padded handle smooth
    // through both anchor points, including the return over the switches.
    function bolster(color,rows,dz=0,dy=0){
      const path=spline(rows.map(([z,x,y])=>[x,y+dy,z+dz]))
      const radii=spline(rows.map(([,,,w,h])=>[w,h,0]))
      const soft=t=>Math.sign(t)*Math.pow(Math.abs(t),.66)
      patch(skin,color,32,16,(u,v)=>{
        const {x,y,z}=path.getPoint(u),r=radii.getPoint(u)
        return at(x+r.x*soft(cos(2*PI*v)),y+r.y*soft(sin(2*PI*v)),z)
      })
    }
    bolster(ink,[[-.566,.839,.355,.022,.03],[-.44,.778,.334,.038,.045],
      [-.16,.761,.317,.052,.055],[.355,.766,.33,.05,.068],[.65,.84,.383,.02,.056]])
    bolster(hide,[[-.413,.842,.614,.021,.024],[-.348,.808,.59,.026,.035],
      [-.273,.774,.571,.055,.037],[-.114,.769,.551,.056,.039],
      [.19,.777,.554,.057,.043],[.544,.789,.555,.042,.048],[.73,.847,.548,.018,.047]],-.10,.026)
    bolster(0x28292b,[[-.455,.846,.68,.02,.015],[-.427,.795,.68,.033,.029],
      [-.363,.756,.669,.027,.031],[-.265,.735,.625,.024,.029],
      [-.118,.73,.578,.021,.031],[.029,.746,.553,.029,.04],[.22,.801,.552,.024,.03]],-.10)
    // Recessed red mechanical release, separate from the electric switch.
    box(skin,ink,.778,.529,-.456,.035,.091,.057,.015,[-.16,0,0])
    box(skin,0xe71b21,.758,.536,-.457,.019,.061,.039,.009,[-.16,0,0])
    box(skin,0x343639,.777,.682,-.504,.014,.041,.053,.007,[.22,0,0])
    const icon=[[.672,-.414],[.69,-.414],[.69,-.404],[.683,-.395],[.672,-.395],[.672,-.414]]
    for(let i=1;i<icon.length;i++)
      trim.line(0xd6d7d9,at(.769,icon[i-1][0],icon[i-1][1]-.1),at(.769,icon[i][0],icon[i][1]-.1),.00085,.00085,5)
    const angle=[.107,0,0],level=z=>.634-(z+.335)*.107
    box(skin,ink,.782,.626,-.335,.078,.019,.147,.009,angle)
    const rocker=(x,z,w)=>{
      box(skin,0x313236,x,level(z)+.004,z,w,.012,.037,.004,angle)
      box(trim,0xc3c5c7,x,level(z)+.011,z+.006,.012,.0018,.002,0,angle)
    }
    if(s<0){
      for(const x of [.765,.799])for(const z of [-.376,-.331])rocker(x,z,.032)
      rocker(.782,-.288,.05)
    }else rocker(.782,-.358,.046)

    // Rounded speaker grille, with the slots clipped to its actual outline.
    const grille=spline([[-.739,.473,0],[-.722,.527,0],[-.641,.567,0],[-.574,.538,0],
      [-.545,.433,0],[-.569,.357,0],[-.667,.326,0],[-.724,.364,0]],true)
    const rim=grille.getPoints(48)
    const face=new T.ShapeGeometry(new T.Shape(rim.map(({x,y})=>new T.Vector2(x,y))))
    skin.add(face,ink,s*.788,0,0,[0,-PI/2,0])
    bead(skin,ink,rim.slice(1).map(({x:z,y})=>at(.797,y,z)),.013,true)
    bead(trim,0x55565a,rim.slice(1).map(({x:z,y})=>at(.784,y,z)),.002,true)
    for(let y=.33;y<.568;y+=.006){
      const ends=[]
      for(let i=1;i<rim.length;i++){
        const a=rim[i-1],b=rim[i]
        if((a.y>y)!==(b.y>y))ends.push(lerp(a.x,b.x,(y-a.y)/(b.y-a.y)))
      }
      if(ends.length===2)patch(skin,0x535458,1,1,(u,v)=>at(.787,y+.002*v,lerp(...ends,u)))
    }
  }
  finish(trim).material.roughness=.32
  const doors=finish(skin)
  doors.material.roughness=.76
  return doors
}
