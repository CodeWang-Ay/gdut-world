import {MathUtils} from 'three'
import {parts,patch,series,ribbon,finish,clearCoat} from './vehicleParts.js'
import {mirrorGlass} from './a5Mirrors.js'
import {paintPanels} from './vehicleFinish.js'
import {end,front,rear,bootEdge,archRadius,radius,section,deck,foot,opening,side,noseZ,tailZ,
  black,bright,chrome,trim} from './e300Shape.js'

const {cos,sin,abs,PI}=Math
const {lerp,smoothstep:step}=MathUtils
const cowl=-1.04,shelf=1.925,sill=.845
const groove=0x07090c,light=0x44484c,shade=0x0d1014,cap=0x20252a
function panels(paint,dark,metal){
  // Continuous bonnet and deck, cut out between the sills for the interior.
  for(const [a,b] of [[-end,cowl],[shelf,end]]){
    patch(paint,black,80,a<0?52:32,(u,v)=>{
      const z=lerp(a,b,v)
      return deck((2*u-1)*section(z)[0],z)
    })
  }
  for(const [z,Z] of [[-end,noseZ],[end,tailZ]]){
    patch(paint,black,72,36,(u,v)=>{
      const x=(2*u-1)*section(z)[0],y=lerp(foot(x,z),deck(x,z)[1],v)
      return [x,y,Z(x,y)]
    })
  }
  dark.box(trim,0,.179,-.12,1.42,.064,4.34,.026)
  for(const s of [-1,1]){
    patch(paint,black,10,76,(u,v)=>{
      const z=lerp(cowl,shelf,v)
      return deck(s*lerp(sill,section(z)[0],u),z)
    })
    const stations=[-end,front-archRadius,front+archRadius,rear-archRadius,rear+archRadius,end]
    for(let i=1;i<stations.length;i++){
      const a=stations[i-1],b=stations[i],arch=i%2===0
      const zAt=t=>lerp(a,b,arch?.5-.4999999*cos(PI*t):t)
      const edge=z=>arch?opening(z):foot(section(z)[0],z)
      patch(paint,black,i===3?70:40,32,(u,v)=>{
        const z=zAt(u)
        return side(s,z,lerp(edge(z),section(z)[1],v))
      })
      if(arch){
        const lip=(u,v)=>side(s,zAt(u),edge(zAt(u)),-.245*v)
        patch(dark,trim,44,1,lip)
        ribbon(paint,black,series(44,t=>lip(t,.014)),.005)
        const axle=(a+b)/2
        dark.line(trim,[s*.51,.373,axle],[s*.715,.373,axle],.358,.358,48)
        for(const z of [a,b]){
          const edge=(u,v)=>side(s,z,lerp(.163,radius,u),-.245*v)
          patch(dark,trim,6,1,edge)
          ribbon(paint,black,series(7,t=>edge(t,0)),.005)
        }
      }
    }
    // The rear door lower corner follows the forward edge of the arch.
    for(const [base,z] of [[-1.06,-.987],[.157,.191],[.891,1.276]]){
      ribbon(dark,groove,series(42,u=>{
        const t=z>1?u**3.25:u
        const k=lerp(base,z,t)-.017*sin(PI*u)
        return side(s,k,lerp(.226,section(k)[1],u),.0015)
      }),.0028)
      ribbon(dark,groove,series(7,u=>deck(s*lerp(section(z)[0],sill,u),z)),.0028)
    }
    for(const z of [-.031,.972]){
      const y=section(z)[1]-.052
      const cut=(u,v,out)=>{
        const d=u*2-1
        return side(s,z+d*.097,y+.006*d+v*.019*Math.sqrt(1-d**8),out)
      }
      patch(dark,groove,20,2,(u,v)=>cut(u,2*v-1,.004))
      patch(paint,cap,20,3,(u,v)=>cut(.024+.952*u,(2*v-1)*.84,.006))
      ribbon(metal,bright,series(18,t=>cut(.04+.92*t,.49,.008)),.0033)
      dark.line(groove,cut(.765,-.63,.007),cut(.765,.43,.007),.002)
    }
    // Fine seam along the side skirts, swept chrome moulding and fender pressings.
    const skirt=(u,v)=>side(s,lerp(-1.218,.928,u),.211+.021*u+.012*v+.042*(2*u-1)**8,.002+v*.004)
    patch(metal,bright,42,2,skirt)
    ribbon(dark,trim,series(46,t=>skirt(t,1)),.0031)
    ribbon(metal,chrome,series(42,t=>skirt(t,.32)),.0027)
    patch(dark,trim,46,2,(u,v)=>side(s,lerp(-1.237,.945,u),.145+.024*v,.001))
    for(const [a,b] of [[-2.29,-.08],[.64,2.326]]){
      patch(paint,light,42,1,(u,v)=>{
        const z=lerp(a,b,u)
        return side(s,z,.797+.032*z+v*.003*sin(PI*u),.001)
      })
    }
    ribbon(dark,groove,series(38,t=>deck(s*(.537+.254*t),lerp(-end,cowl,t))),.003)
    ribbon(dark,groove,series(27,t=>deck(s*lerp(.548,bootEdge,t),lerp(shelf,end,t))),.003)
    if(s===1)ribbon(dark,groove,series(44,t=>side(s,1.702+.111*cos(PI*2*t),.823+.08*sin(PI*2*t),.002)),.0028)
  }
}

// The bowed windshields, roof, pillars and side windows share the same rails.
// Stations are z, centre height, rail height and rail half-width.
const canopy=[
  [cowl,deck(0,cowl)[1],deck(sill,cowl)[1],sill],
  [-.79,1.12,1.074,.789],[-.5,1.295,1.245,.729],[-.227,1.411,1.354,.693],
  [.045,1.461,1.405,.67],[.43,1.48,1.421,.663],[.735,1.469,1.41,.669],
  [1.047,1.43,1.37,.679],[1.288,1.371,1.307,.702],[1.572,1.25,1.195,.75],
  [1.727,1.157,1.11,.794],[shelf,deck(0,shelf)[1],deck(sill,shelf)[1],sill]
]
function rail(z){
  let i=1
  while(i<canopy.length-1&&z>canopy[i][0])i++
  const a=canopy[i-1],b=canopy[i],p=canopy[Math.max(i-2,0)],q=canopy[Math.min(i+1,canopy.length-1)]
  const d=b[0]-a[0],t=(z-a[0])/d
  const value=k=>{
    const l=(a[k]-p[k])*(b[k]-a[k])<=0?0:(b[k]-p[k])/(b[0]-p[0])
    const r=(b[k]-a[k])*(q[k]-b[k])<=0?0:(q[k]-a[k])/(q[0]-a[0])
    return lerp(a[k],b[k],t*t*(3-2*t))+d*t*(1-t)*((1-t)*(a===p?(b[k]-a[k])/d:l)-t*(q===b?(b[k]-a[k])/d:r))
  }
  return [value(1),value(2),value(3)]
}
function top(t,z,d=0){
  const [centre,h,w]=rail(z)
  const f=step(z,cowl,-.55)*(1-step(z,1.58,shelf))
  const fromDeck=z<0?cowl:shelf
  const bend=deck(t*sill,fromDeck)[1]-deck(0,fromDeck)[1]-(deck(sill,fromDeck)[1]-deck(0,fromDeck)[1])*t*t
  return [t*w,lerp(centre,h,t*t)+d+(1-f)*bend,z]
}
function greenhouse(body,paint,dark,metal){
  const glass=parts(body,'弧面风挡与隔热侧窗',.22)
  const pane=0x142631
  const low=-.217,high=1.185
  // Fully glazed panoramic roof with a transverse joint between the two panes.
  patch(dark,0x10181f,40,48,(u,v)=>top((u*2-1)*.9,lerp(low,high,v)))
  for(const z of [low,.59,high])ribbon(dark,groove,series(28,t=>top(1.8*t-.9,z)),.005)
  for(const [a,b] of [[cowl,low],[high,shelf]]){
    const limit=z=>a<0?.938:.877-.149*step(z,high,shelf)
    patch(glass,pane,52,28,(u,v)=>{
      const z=lerp(a,b,v)
      return top((2*u-1)*limit(z),z)
    })
    for(const z of [a,b])ribbon(dark,trim,series(38,t=>top((2*t-1)*limit(z),z)),.012)
    for(const s of [-1,1]){
      patch(paint,black,8,33,(u,v)=>{
        const z=lerp(a,b,v)
        return top(s*lerp(limit(z),1,u),z)
      })
      ribbon(dark,trim,series(28,t=>{
        const z=lerp(a,b,t)
        return top(s*limit(z),z)
      }),.009)
    }
  }
  for(const [u,v] of [[-.89,-.02],[-.1,.795]]){
    ribbon(dark,trim,series(19,t=>top(lerp(u,v,t),cowl+.074-.064*t,.009)),.006)
    dark.line(groove,top(v-.1,cowl,.008),top((u+v)/2,cowl+.041,.01),.006)
  }
  // Rear demister grid sits on the inside face of the glass.
  for(let i=0;i<12;i++){
    const z=1.278+i*.05
    ribbon(dark,0x604a3b,series(12,t=>top((t-.5)*1.425,z,-.002)),.00065)
  }
  for(const s of [-1,1]){
    patch(paint,black,6,40,(u,v)=>top(s*lerp(.9,1,u),lerp(low,high,v)))
    ribbon(dark,trim,series(44,t=>top(s*.904,lerp(low,high,t))),.005)
    const flank=(z,t,out=0)=>{
      const [,h,w]=rail(z),y=deck(sill,z)[1]
      return [s*(lerp(sill,w,t)+.021*sin(PI*t)+out),lerp(y,h,t),z]
    }
    const first=-.915,last=1.634
    const bounds=z=>{
      const y=deck(sill,z)[1],dh=rail(z)[1]-y
      const taper=Math.sqrt(Math.max(0,1-((z-first)/(last-first))**12))
      const lo=.008/dh,hi=1-(.052+.043*step(z,1.25,last))/dh
      const m=(lo+hi)*.5,gap=Math.max(0,(hi-lo)*.5)*taper
      return [m-gap,m+gap]
    }
    const paneAt=(z,t,d=0)=>{
      const [a,b]=bounds(z)
      return flank(z,lerp(a,b,t),d)
    }
    for(const [a,b] of [[cowl,first],[last,shelf]])
      patch(paint,black,18,8,(u,v)=>flank(lerp(a,b,u),v))
    for(const dir of [0,1]){
      patch(paint,black,96,4,(u,v)=>{
        const z=lerp(first,last,u)
        return flank(z,lerp(dir,bounds(z)[dir],v))
      })
      const path=d=>series(94,t=>paneAt(lerp(first,last,t),dir,d))
      ribbon(dark,trim,path(0),.015)
      ribbon(metal,bright,path(.009),.009)
      ribbon(metal,chrome,path(.016),.003)
    }
    for(const [a,b,col] of [[first,-.747,trim],[-.747,.099,pane],[.099,.242,trim],
      [.242,1.23,pane],[1.23,1.258,trim],[1.258,last,pane]]){
      patch(col===pane?glass:dark,col,32,12,(u,v)=>paneAt(lerp(a,b,u),v))
    }
    for(const z of [-.747,.119,.191,.231,1.24]){
      ribbon(dark,z===.191?0x242b30:groove,series(14,t=>paneAt(z,t,.003)),.0045)
    }
  }
  const mesh=finish(glass)
  clearCoat(mesh,.72)
  mesh.material.transparent=true
  mesh.material.opacity=.66
  mesh.material.depthWrite=false
  mesh.material.forceSinglePass=true
  return mesh
}

function mirrors(batch,accent){
  for(const s of [-1,1]){
    const x=s*.938,y=.996,z=-.551,rot=[0,-s*.17,0]
    accent.oval(trim,.855*s,.93,-.647,.053,.054,.147,[0,0,-s*.34])
    accent.line(trim,[s*.853,.924,-.614],[s*.927,.974,-.606],.027,.033,16)
    // A rounded, tapering cap and lip follow the angle of the reflective plane.
    const cap=(u,v,out=0)=>{
      const w=cos(u*2*PI),h=sin(u*2*PI)
      const ease=n=>Math.sign(n)*abs(n)**.67
      const r=Math.sqrt(Math.max(0,1-v*v))
      const dx=ease(w)*r*(.089+out),dz=-v*.138
      return [x+s*(dx*cos(.17)-dz*sin(.17)),y+ease(h)*r*(.055+out)+v*.011,z+dx*sin(.17)+dz*cos(.17)]
    }
    for(const [a,b,kit,col] of [[0,.5,batch,black],[.5,1,accent,trim]]){
      patch(kit,col,32,18,(u,v)=>cap(lerp(a,b,u),v))
    }
    accent.add(mirrorGlass(.18,.11,.039),trim,x,y,z,rot)
    accent.add(mirrorGlass(.156,.083,.026),0x607480,x,y,z+.001,rot)
    ribbon(accent,trim,series(48,t=>cap(t,0)),.004)
    for(const k of [.485,.514])ribbon(accent,0xd8e6ef,series(24,t=>{
      const v=lerp(.14,.98,t)
      return cap(.5-k,v,.002)
    }),.0029)
  }
}
export function e300Body(body){
  const paint=parts(body,'曜岩黑 · 车身钣金',.35),dark=parts(body,'车顶玻璃与高光黑饰板',.2)
  const metal=parts(body,'车窗与门槛镀铬饰条',.57),caps=parts(body,'车身同色后视镜',.33)
  panels(paint,dark,metal)
  const windows=greenhouse(body,paint,dark,metal)
  mirrors(caps,dark)
  const coat=batch=>{
    const m=finish(batch)
    clearCoat(m,.57)
    m.material.roughness=.25
    m.material.envMapIntensity=.47
    // Preserve chrome contrast on the obsidian bonnet under studio strips.
    const wrapCoat=m.material.onBeforeCompile
    m.material.onBeforeCompile=shader=>{
      wrapCoat(shader)
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
        'outgoingLight -= .74 * reflectedLight.directSpecular;\n        outgoingLight /= 1.0 + .60 * outgoingLight;\n#include <opaque_fragment>')
    }
    return paintPanels(m,black,light,shade,cap)
  }
  const skin=coat(paint),mirror=coat(caps)
  const roof=finish(dark)
  clearCoat(roof,.46)
  roof.material.envMapIntensity=.52
  finish(metal).material.roughness=.2
  return {repaint(c){skin(c);mirror(c)},cockpit(active){windows.visible=!active}}
}
