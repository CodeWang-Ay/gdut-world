import * as T from 'three'
import {node,parts,patch,finish,ribbon,series} from './vehicleParts.js'

const {sin,cos,PI,abs,sqrt}=Math
const white=0xf6f9fb,red=0xe3123c,navy=0x182f50,glass=0x204361
const black=0x17202d,steel=0x96acbc,gold=0xffc74d,sides=[-1,1]

// Print into the curved skin instead of putting a flat sign above the wing.
export function lettering(parent,words,color,at){
  if(typeof document==='undefined')return
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=144
  const c=canvas.getContext('2d')
  c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
  c.font='italic 900 148px Arial, sans-serif'
  c.fillText(words,256,79,496)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const geo=new T.PlaneGeometry(1,1,64,14)
  const {position,uv}=geo.attributes
  for(let i=0;i<uv.count;i++)position.setXYZ(i,...at(uv.getX(i),uv.getY(i)))
  const label=new T.Mesh(geo,new T.MeshBasicMaterial({map,alphaTest:.45,side:T.DoubleSide,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
  label.name=words;parent.add(label)
}

// The lower surface stops at the loading sill. The crown carries on above
// the opening, narrowing into the tail cone.
function fuselage(b){
  const body=[
    [-12,.015,.015,-.37],[-11.83,.58,.45,-.31],[-11.38,1.07,.86,-.23],
    [-10.7,1.41,1.15,-.13],[-10.15,1.55,1.34,-.05],[-9,1.78,1.81,.035],
    [-8,1.86,1.93,0],[-6.9,1.9,1.99,0],[3.1,1.9,1.99,0],[4.8,1.78,1.89,.08],[5.65,1.65,1.76,.2]
  ]
  const roof=[body.at(-1),[7.9,1.25,1.43,.53],[9.8,.83,1.09,.91],[11.42,.4,.58,1.42],[12,.03,.03,1.95]]
  const panel=(rows,start,end,col,n)=>patch(b,col,n,rows.length-1,(u,v)=>{
    const [z,w,h,y]=rows[Math.round(v*(rows.length-1))]
    const a=start+(end-start)*u
    return [w*cos(a),y+h*sin(a),z]
  })
  for(const rows of [body,roof]){
    panel(rows,-.13,PI+.13,white,34)
    for(const a of [0,PI]){
      const s=a===0?1:-1
      panel(rows,a-s*.13,a-s*.22,navy,2)
      panel(rows,a-s*.22,a-s*.255,white,2)
      panel(rows,a-s*.255,a-s*.53,red,4)
    }
  }
  panel(body,PI+.53,2*PI-.53,red,16)
  // Split windscreen with a centre post and wraparound side windows.
  function skin(z){
    const i=body.findIndex(row=>row[0]>=z)
    const a=body[i-1],b=body[i],t=(z-a[0])/(b[0]-a[0])
    return a.map((v,j)=>v+(b[j]-v)*t)
  }
  for(const s of sides){
    for(const [a,bend] of [[.026,.77],[.83,1.24],[1.3,1.6]]){
      patch(b,glass,12,8,(u,v)=>{
        const t=a+u*(bend-a),angle=(1.34-.41*v)*t/1.6
        const [z,w,h,y]=skin(-8.55-(2.95-1.34*v)*cos(t))
        return [s*(w+.023)*sin(angle),y+(h+.023)*cos(angle),z]
      })
    }
    for(let i=0;i<8;i++){
      if(i===1)continue
      const z=-6.85+i*1.42
      b.oval(steel,s*1.865,.32,z,.101,.48,.465)
      b.oval(glass,s*1.90,.32,z,.082,.365,.357)
    }
    // Retracted gear fairing, service door and its inspection window.
    b.oval(white,s*1.67,-.93,.7,1.08,1.25,7.35)
    b.oval(navy,s*1.72,-1.13,.6,1,.83,6.55)
    b.box(steel,s*1.864,-.11,-5.43,.085,1.96,1.02,.042)
    b.box(white,s*1.882,-.11,-5.43,.086,1.86,.91,.042)
    b.oval(glass,s*1.926,.32,-5.43,.05,.34,.335)
    b.box(navy,s*1.93,-.25,-5.2,.03,.045,.24)
  }
  // Recessed cargo bay and a lowered ramp. The player exits at z = 8.5.
  b.box(black,0,-.16,5.56,2.95,2.57,.18,.08)
  b.box(navy,0,-1.40,6.74,2.77,.15,3.85,.04,[.064,0,0])
  b.box(steel,0,-1.32,6.72,2.48,.036,3.83,0,[.064,0,0])
  for(const s of sides){
    b.box(gold,s*1.12,-1.29,6.72,.083,.034,3.78,0,[.064,0,0])
    b.line(steel,[s*1.34,.1,5.48],[s*1.32,-1.41,8.36],.045)
    b.box(0x30d7bc,s*1.19,.52,5.67,.12,.34,.1,.035)
  }
  for(let i=0;i<9;i++)b.box(black,0,-1.405+i*.01856,8.48-i*.29,2.08,.035,.065)
  b.box(gold,0,-1.428,8.57,2.6,.06,.10)
  b.line(navy,[0,1.88,-6],[0,2.38,-5.72],.075,.034)
  b.line(navy,[0,1.92,3],[0,2.38,3.31],.076,.034)
}

function wings(b,plane){
  // Parametric chord, camber and dihedral shared by the foil, flaps and ink.
  function foil(x,v,top=1,tail=false){
    const f=abs(x)/(tail?5.75:14.5)
    const chord=tail?3.02-1.42*f:5.18-3.31*f
    const z=(tail?7.86+2.47*f:-3.97+2.75*f)+chord*v
    const y=tail?2.02+.25*f:1.67+.58*f*f
    const bulge=sqrt(Math.max(v*(1-v),0))*(1.4-.85*v)
    return [x,y+chord*(.025*sin(PI*v)+top*.112*bulge),z]
  }
  for(const s of sides){
    for(const tail of [false,true]){
      const bands=tail?[[0,4.3,white],[4.3,5.75,red]]:
        [[0,6.6,white],[6.6,6.89,navy],[6.89,7.12,white],[7.12,12.65,red],[12.65,12.91,white],[12.91,14.5,navy]]
      for(const [lo,hi,col] of bands){
        for(const top of sides)patch(b,col,6,24,(u,v)=>foil(s*(lo+u*(hi-lo)),v,top,tail))
        const end=hi===bands.at(-1)[1]
        if(end)patch(b,col,1,24,(u,v)=>foil(s*hi,v,2*u-1,tail))
        ribbon(b,steel,series(8,u=>foil(s*(lo+u*(hi-lo)),.76,1,tail)),.014)
      }
    }
    lettering(plane,'GDUT','#ffffff',(u,v)=>{
      const x=s*9.85+(u-.5)*4.52
      const [a,y,z]=foil(x,.48+(.5-v)*1.21/(5.18-3.31*abs(x)/14.5))
      return [a,y+.012,z]
    })
    // Tall swept fin behind the cargo opening.
    const fin=(y,v)=>{
      const t=(y-1.75)/4.14
      return [s*(.235-.155*t)*(.44+.56*sin(PI*v)),y,5.16+4.73*t+(6.48-4.78*t)*v]
    }
    for(const [lo,hi,col] of [[1.75,3.06,navy],[3.06,3.31,white],[3.31,5.53,red],[5.53,5.89,white]]){
      patch(b,col,3,12,(u,v)=>fin(lo+u*(hi-lo),v))
      for(const edge of [0,1])patch(b,col,1,1,(u,v)=>{
        const [x,y,z]=fin(lo+u*(hi-lo),edge)
        return [v*x,y,z]
      })
    }
    patch(b,white,1,12,(u,v)=>{
      const [x,y,z]=fin(5.89,v)
      return [u*x,y,z]
    })
    ribbon(b,navy,series(5,u=>fin(2.37+u*3.26,.81)),.017)
    lettering(plane,'GDUT','#ffffff',(u,v)=>{
      const [x,y,z]=fin(3.63+v*.62,.465+(.5-u)*s*.669)
      return [x+s*.02,y,z]
    })
    b.box(red,s*14.45,2.40,-.23,.12,.50,1.06,.055,[-.33,0,0])
  }
}

function engines(b,plane){
  const rotors=[]
  for(const s of sides){
    const x=s*4.85,y=1.03
    const cowl=(color,from,to,r,r2=r)=>b.line(color,[x,y,from],[x,y,to],r,r2,32)
    cowl(white,-3.81,.1,.79,.69)
    cowl(white,.10,1.28,.69,.22)
    cowl(red,-4.44,-3.81,.81,.79)
    cowl(steel,-4.54,-4.44,.77,.81)
    cowl(black,-4.57,-4.54,.69)
    cowl(navy,-4.77,-4.57,.31)
    cowl(steel,-5.39,-4.77,.08,.385)
    cowl(red,-5.46,-5.26,.015,.161)
    b.line(steel,[x+s*.48,y-.38,-2.46],[x+s*.84,y-.55,-1.13],.22,.19)
    b.line(black,[x+s*.84,y-.55,-1.13],[x+s*.85,y-.56,-1.07],.16)
    const rotor=node(plane,'四叶涡桨',x,y,-4.75)
    const blades=parts(rotor,'桨叶与黄白桨尖')
    for(let i=0;i<4;i++){
      const a=i*PI/2
      const p=r=>[cos(a)*r,sin(a)*r,0]
      blades.line(black,p(.28),p(1.84),.108,.135)
      blades.line(white,p(1.84),p(1.97),.135,.126)
      blades.line(gold,p(1.97),p(2.18),.126,.087)
    }
    const props=blades.finish()
    props.material.transparent=true;props.material.opacity=.53;props.material.depthWrite=false
    const blur=new T.Mesh(new T.RingGeometry(.35,2.18,64),new T.MeshBasicMaterial({
      color:navy,transparent:true,opacity:.115,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}))
    rotor.add(blur);rotors.push(rotor)
  }
  return rotors
}

export function transport(plane){
  const b=parts(plane,'广工 · 双发运输机',.115)
  fuselage(b);wings(b,plane)
  const rotors=engines(b,plane)
  finish(b)
  const light=parts(plane,'机翼航行灯')
  for(const s of sides)light.oval(s<0?0xff173c:0x29ffc3,14.5*s,2.3,-1.03,.20,.18,.43)
  light.oval(0xff3958,0,5.89,11.1,.22,.18,.32)
  const beacons=light.finish()
  beacons.material.dispose();beacons.material=new T.MeshBasicMaterial({vertexColors:true})
  return time=>{
    rotors[0].rotation.z=time*1250*PI/30
    rotors[1].rotation.z=-rotors[0].rotation.z+.37
  }
}
