import {parts,patch,series,finish,badge} from './vehicleParts.js'
import {bead,spline} from './cabinTrim.js'
import {stock,formatPlate} from './vehicleFinish.js'
import {star} from './e300Star.js'
import {noseZ,deck,side,end,trim,chrome,bright} from './e300Shape.js'

const {sin,cos,PI,abs}=Math
const steel=0x6a7681,ink=0x050709,ice=0xe7f7ff
const point=(x,y,d=0)=>[x,y,noseZ(x,y)-d]
const mix=(a,b,k)=>a+(b-a)*k

function ornament(body){
  const sight=parts(body,'奔驰 · 三叉星立标',.55)
  const [,y,z]=deck(0,-2.408)
  const disk=(color,a,b,r,r2=r)=>sight.line(color,[0,y+a,z],[0,y+b,z],r,r2,40)
  disk(0x1b1e21,-.015,.004,.026)
  disk(chrome,.004,.011,.026,.022)
  disk(0x1d2739,.011,.012,.022)
  disk(bright,.012,.017,.016,.011)
  disk(chrome,.017,.029,.009,.003)
  for(const s of [-1,1])sight.line(bright,[s*.006,y+.02,z],[s*.015,y+.028,z],.0024)
  star(sight,0,y+.064,z,.041)
  const mat=finish(sight).material
  mat.roughness=.13
  mat.envMapIntensity=1.8
  return mat
}

function grille(body,dark,metal,guide){
  // One half of the EXCLUSIVE shield, from the bonnet centre to the bottom.
  // Offset along the normal so the chrome does not widen at the corners.
  const rim=spline([[0,.775],[.214,.773],[.365,.767],[.432,.756],[.478,.73],
    [.505,.694],[.516,.646],[.495,.577],[.456,.525],[.412,.483],[.36,.454],
    [.259,.442],[.112,.434],[0,.432]].map(([x,y])=>[x,y,0]))
  for(const s of [-1,1]){
    const border=(u,width,depth)=>{
      const {x,y}=rim.getPointAt(u),t=rim.getTangentAt(u)
      return point(s*(x-t.y*width),y+t.x*width,depth)
    }
    patch(dark,ink,60,12,(u,v)=>{
      const [x,y]=border(u,-.007,0)
      return point(x*(1-v),mix(y,.598,v),.006)
    })
    for(const [kit,c,a,b,d,e] of [
      [dark,0x242833,-.024,-.014,.006,.021],[metal,steel,-.014,-.01,.021,.032],
      [metal,chrome,-.01,-.004,.032,.035],[metal,chrome,-.004,.003,.035,.033],
      [metal,bright,.003,.006,.033,.024],[dark,ink,.006,.024,.024,.007],
      [dark,trim,.024,.026,.007,.002]
    ])patch(kit,c,60,1,(u,v)=>border(u,mix(a,b,v),mix(d,e,v)))
    bead(guide,ice,series(24,t=>border(t,.011,.022)),.002)
    // Recessed radiator vanes and fine black mesh behind the bars.
    for(let i=1;i<=26;i++){
      const x=.0185*i,f=(x/.488)**4
      patch(dark,0x262931,1,7,(u,v)=>point(s*(x+.003*u),mix(.452+.087*f,.757-.074*f,v),.009))
    }
    for(let j=0;j<16;j++){
      const y=.461+j*.0188
      const width=.49-.126*((y-.613)/.172)**2+.04*(y-.613)
      patch(dark,0x1c2026,14,1,(u,v)=>point(s*u*width,y+.002*v,.011))
    }
    // Three twin louvres. Each pair closes into one rounded end just
    // short of the frame, with a dark reveal between the two bevels.
    for(const [y,w] of [[.689,.454],[.609,.456],[.526,.392]]){
      const rail=(u,h,d)=>point(s*mix(.008,w,u),y-.005*u*u+h,d)
      patch(dark,0x080a0d,20,2,(u,v)=>rail(u,.032*(v-.5),.021))
      for(const edge of [-1,1]){
        for(const [a,b,d,e,c] of [[.004,.006,.023,.031,steel],[.006,.013,.031,.032,chrome],
          [.013,.016,.032,.029,chrome],[.016,.018,.029,.018,steel]]){
          patch(metal,c,22,1,(u,v)=>rail(u,edge*mix(a,b,v),mix(d,e,v)))
        }
      }
      patch(metal,chrome,14,3,(t,v)=>{
        const a=(t-.5)*PI
        return point(s*(w+.018*v*cos(a)),y-.005+.017*v*sin(a),.032-.005*v**4)
      })
    }
    patch(metal,bright,4,22,(u,v)=>point(s*u*.012,.445+.321*v,.039-.009*u**2))
  }
  // Front camera on the spine. The plate sits below the shield.
  dark.box(trim,0,.741,noseZ(0,.741)-.037,.061,.027,.019,.008)
  dark.line(0x33495d,point(0,.741,.047),point(0,.741,.051),.008,.008,20)
  dark.box(ink,0,.346,-2.446,.463,.15,.054,.008)
  metal.box(steel,0,.346,-2.4725,.451,.144,.002,.001)
  badge(body,formatPlate('e300',stock('e300')),'#fff','#1040a1',0,.346,-end,.44,.137,[0,PI,0],true)
}

function digitalLight(s,dark,metal,guide,light,lens){
  // The two arcs and the swept brow meet in the return on the wing.
  // On the upper outside corner the lens continues onto the bonnet.
  const rows=spline([[.468,.623,.768],[.505,.618,.767],[.543,.605,.765],
    [.58,.601,.765],[.617,.611,.769],[.655,.641,.775],[.692,.655,.782],
    [.73,.651,.789],[.767,.652,.794],[.805,.67,.799],[.842,.698,.801]])
  const face=(t,v,d)=>{
    const wing=t>1,k=wing?t-1:0
    const row=rows.getPoint(Math.min(t,1))
    const y=mix(row.y+.057*k+.019*k**5,row.z-.001*k-.019*k**4,v)
    const z=-end+.413*k
    const p=wing?side(s,z,y):point(s*row.x,y)
    const x=p[0],a=Math.min(1,k*6),rise=y-deck(x,z)[1]
    if(rise>0){
      let lo=z,hi=-2.018
      for(let i=0;i<10;i++){
        const mid=(lo+hi)*.5
        if(deck(x,mid)[1]<y)lo=mid
        else hi=mid
      }
      p[2]=deck(x,hi)[2]
    }
    d*=1-.78*k
    p[1]+=d*.33*Math.min(1,Math.max(0,(rise+.018)/.032))
    p[0]+=s*a*d
    p[2]-=(1-a)*d
    return p
  }
  const path=(a,b,v,d,n=20)=>series(n,u=>face(mix(a,b,u),v,d))
  patch(dark,trim,16,5,(u,v)=>point(s*(.402+.175*u),mix(.6-.117*(1-u)**3,.77-.005*u,v),.004))
  for(const [a,b,n] of [[0,1,40],[1,2,20]]){
    patch(dark,trim,n,10,(u,v)=>face(mix(a,b,u),v,.005))
    patch(dark,0x0a1119,n,8,(u,v)=>face(mix(a,b,u),.053+.898*v,.008))
    patch(lens,0x718da8,n,10,(u,v)=>face(mix(a,b,u),.026+.948*v,.027))
  }
  // Two dark, softly squared digital projectors with deep lens sockets.
  for(const [x,y] of [[.598,.677],[.745,.71]]){
    const q=n=>Math.sign(n)*abs(n)**.67
    const optic=(a,r,h,d)=>point(s*(x+.049*r*q(cos(2*PI*a))),y+.031*h*q(sin(2*PI*a)),d)
    for(const [a,b,d,e,c] of [[.94,1,.014,.012,steel],[.756,.94,.013,.014,ink],
      [.647,.756,.019,.013,0x3f505d],[.52,.647,.018,.019,0x142434],[.41,.52,.019,.019,0x54728a]]){
      patch(dark,c,24,1,(t,v)=>{
        const f=mix(a,b,v)
        return optic(t,f,f,mix(d,e,v))
      })
    }
    patch(light,ice,24,4,(t,v)=>optic(t,.42*v,.42*v,.02+.003*(1-v*v)))
    bead(metal,0x89a6bf,series(9,t=>optic(.045+.41*t,.98,.98,.015)),.002)
  }
  // A narrowing upper blade and two separate scalloped lower light guides.
  patch(guide,ice,55,2,(u,v)=>{
    const t=.236+1.27*u
    const h=.799+.108*sin(u*PI*.9)
    return face(t,h+(.114-.064*u)*(v-.5),.021)
  })
  for(const [a,b] of [[.229,.529],[.552,1.11]])
    bead(guide,ice,path(a,b,.085,.019,14),.0051)
  for(let i=0;i<4;i++){
    const u=.86+.027*i
    bead(metal,0xa6c8df,series(4,t=>face(u+.036*t,.4+.29*t,.018)),.0019)
  }
}

function bumper(dark,metal){
  // Each separate intake points in towards the centre of the apron.
  const surround=spline([[.62,.342],[.635,.323],[.718,.272],[.791,.243],
    [.82,.254],[.816,.305],[.79,.386],[.758,.43],[.717,.425],
    [.647,.378]].map(([x,y])=>[x,y,0]),true)
  for(const s of [-1,1]){
    const intake=(u,v,d)=>{
      const x=u*mix(.595,.435,v)-u**10*(.022*v**7+.019*(1-v)**7)
      const y=.202+.144*v+.005*u**4+u**12*(.012*(1-v)**6-.012*v**6)
      return point(s*x,y,d)
    }
    patch(dark,ink,34,14,(u,v)=>intake(u,v,.008))
    for(const v of [.15,.35,.55,.75,.92])bead(dark,0x272d32,series(14,t=>intake(t,v,.011)),.0035)
    const edge=(t,k,d)=>{
      const {x,y}=surround.getPoint(t)
      return point(s*mix(.735,x,k),mix(.342,y,k),d)
    }
    patch(dark,ink,52,6,(u,v)=>edge(u,v,.008))
    patch(dark,0x252831,52,2,(u,v)=>edge(u,.947+.053*v,.017-.009*v))
    for(const k of [-1,1]){
      for(const [a,b,c] of [[-.006,-.003,steel],[-.003,.002,bright],[.002,.005,chrome]]){
        patch(metal,c,16,1,(u,v)=>{
          const y=.344+.005*u+k*(.006+.002*u)
          return point(s*mix(.63,.798,u),y+mix(a,b,v),.022)
        })
      }
    }
    // The polished return follows the central opening only.
    const edgeAt=(t,d,out=0)=>point(s*.601*t,.195+.004*t*t+.017*t**12+out,d)
    bead(dark,trim,series(18,t=>edgeAt(t*.982,.01)),.006)
    patch(metal,chrome,42,4,(u,v)=>{
      const w=(.005+.005*u**4)*(1-u**64)
      return edgeAt(u,.014+.006*sin(PI*v),w*(2*v-1))
    })
    for(const [x,y] of [[.315,.388],[.617,.428]]){
      dark.ring(0x333942,...point(x*s,y,.004),.012,.0016,[0,-s*x**3*1.72,0])
    }
  }
}

export function e300Front(body,studio){
  const sight=ornament(body)
  // The campus has no environment texture. Give the chrome its reflected
  // sky light so that the fine rim stays legible against the road.
  if(!studio)sight.emissive.set(0xd1e1ef)
  const dark=parts(body,'亮黑进气格栅和双透镜',.27),metal=parts(body,'立标版 · 三道镀铬横栅',.54)
  const guide=parts(body,'双弧日行灯与格栅光带'),light=parts(body,'数字大灯 · 近光')
  const lens=parts(body,'数字大灯 · 透明灯罩',.16)
  grille(body,dark,metal,guide)
  for(const s of [-1,1])digitalLight(s,dark,metal,guide,light,lens)
  bumper(dark,metal)
  const surround=finish(dark).material
  surround.roughness=.48;surround.envMapIntensity=.22
  const polished=finish(metal).material
  polished.roughness=.21;polished.envMapIntensity=1.27
  const glass=finish(lens).material
  glass.transparent=true;glass.opacity=.13;glass.depthWrite=false;glass.roughness=.17
  const path=finish(guide).material,led=finish(light).material
  path.emissive.set(0xc5e7ff)
  led.emissive.set(0xd3efff)
  led.roughness=.24;led.envMapIntensity=.42
  function animate({night,headlights=night}){
    sight.emissiveIntensity=night?.038:.43
    path.emissiveIntensity=headlights?1.68:.39
    led.emissiveIntensity=headlights?4.6:0
    led.color.setScalar(headlights?1:.008)
  }
  animate({})
  return animate
}
