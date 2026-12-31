import * as T from 'three'
import {parts,patch,series,finish} from './vehicleParts.js'
import {spline,bead} from './cabinTrim.js'

const {lerp,smoothstep}=T.MathUtils
const {PI,sin,cos}=Math
const black=0x0b0b0e,seal=0x141418,fabric=0x343135,flock=0x29282b,satin=0x9c999c
const roof=(x,z)=>1.41-.068*x*x-.088*(z-.39)**2-.062*Math.max(0,z-.68)**2
const top=(x,z,d=0)=>[x,roof(x,z)+d,z]
const front=x=>-.256+.095*x*x
const end=x=>1.193-.083*x*x
const belt=z=>.941+.028*(z+.47)
const apron=.53

export function e300Canopy(group,lining,metal,casework){
  const panes=parts(group,'双片全景天窗与隔热车窗')
  roofPanels(lining,casework,panes)
  for(const s of [-1,1])sideFrame(s,lining,metal,panes)
  rearWindow(lining,panes)
  fitGlass(panes)
  lights(group,lining,metal,casework)
}

function lights(group,lining,metal,casework){
  const lens=parts(group,'前后排 · 阅读灯与触控键')
  for(const rear of [true,false]){
    const z=rear?.596:-.077,y=rear?roof(0,z)-.022:1.325
    lining.box(black,0,y+.014,z,.213,.034,.079,.016)
    casework.box(black,0,y-.003,z,.2,.009,.069,.004)
    for(const s of [-1,1]){
      const x=s*.068
      metal.ring(satin,x,y-.009,z,.022,.0024,[PI/2,0,0])
      lens.line(0xe6dac9,[x,y-.008,z],[x,y-.01,z],.019,.019,24)
      casework.box(0x27242a,s*.018,y-.009,z,.032,.004,.033,.002)
      lens.line(0xf0ece9,[s*.018,y-.011,z],[s*.018,y-.012,z],.0032,.0032,12)
    }
    lens.box(0xefa8ff,0,y-.008,z+.028,.107,.002,.0013)
  }
  const mesh=finish(lens)
  mesh.material.dispose()
  mesh.material=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
}

// From the inner roof edge down to the side glass. The same return lip
// forms the top of both doors and continues around the rear quarter.
const beam=(s,t,z)=>{
  const x=apron+.164*sin(t*1.54)
  return top(s*x,z,-.057*t**3-.025*smoothstep(z,.86,1.17)*t)
}
const quarter=spline([[.791,.976,1.345],[.778,1.035,1.337],[.755,1.139,1.301],
  [.714,1.219,1.212],[.694,1.261,1.11]])
const back=(u,v)=>[
  u*(.548+.071*v),
  lerp(roof(.548*u,end(.548*u)),1.008-.011*u*u,v)+.049*sin(PI*v),
  lerp(end(.548*u),1.863-.049*u*u,v)
]

function sideFrame(s,lining,metal,panes){
  const p=(x,y,z)=>[x*s,y,z]
  const sill=z=>p(.805,belt(z)+.005,z)
  patch(lining,fabric,16,42,(u,v)=>{
    const x=apron+.164*sin(u*1.54)
    return beam(s,u,lerp(front(x),end(x),v))
  })
  bead(lining,seal,series(18,t=>beam(s,.97,lerp(-.094,1.146,t))),.014)
  bead(lining,black,series(18,t=>beam(s,.862,lerp(-.101,1.162,t))),.0036)
  bead(lining,seal,series(10,t=>sill(lerp(-.485,1.35,t))),.009)

  // The B-pillar has a wide shoe over the door seals, a narrow shoulder
  // beside the occupant and a flared neck under the roof rail.
  const upright=(u,v)=>{
    const x=.739-.078*v-.012*sin(PI*v)
    const half=.052+.025*(1-v)**6+.044*v**8
    return p(x+.029*u**4,.913+.474*v,.277+.035*v+half*u)
  }
  patch(lining,fabric,18,16,(u,v)=>upright(2*u-1,v))
  for(const k of [-1,1]){
    bead(lining,black,series(10,v=>upright(k,v)),.017)
    bead(lining,seal,series(10,v=>upright(.88*k,v)),.0036)
    patch(lining,seal,3,10,(u,v)=>{
      const [x,y,z]=upright(k,v)
      return [x+s*.092*u,y,z+k*.009*u]
    })
  }
  // Folded rear quarter trim joining the side and rear windows.
  const cPillar=(u,v)=>{
    const a=quarter.getPoint(v),b=back(s,1-v)
    const bend=sin(PI*u)
    return [lerp(s*a.x,b[0],u)-s*.012*bend,lerp(a.y,b[1],u)+.043*bend*v,
      lerp(a.z,b[2],u)+.034*bend]
  }
  patch(lining,fabric,20,22,cPillar)
  patch(lining,flock,20,3,(u,v)=>{
    const [x,y,z]=cPillar(u,0)
    return [x,y-.101*v,z]
  })
  bead(lining,seal,series(20,t=>cPillar(0,t)),.015)
  bead(lining,black,series(20,t=>cPillar(.022,t)),.003)
  // Close the shoulder between the rear door and the parcel shelf.
  patch(lining,flock,8,14,(u,v)=>{
    const z=1.162+.433*v
    return p(.73+.098*u,belt(z)+.004*sin(PI*u)-.023*smoothstep(z,1.315,1.49),z)
  })
  patch(lining,seal,2,6,(u,v)=>{
    const z=1.181+.25*v
    return p(.805,belt(z)-.062*u,z)
  })
  lining.box(flock,s*.787,.597,1.316,.124,.746,.31,.041)
  lining.box(black,s*.74,.883,1.233,.027,.174,.057,.011)
  // The thin insulating pane lies outside the sloping window seals.
  patch(panes,0x0000ff,22,10,(u,v)=>p(.827-.119*v+.017*sin(PI*v),.934+.452*v,lerp(-.52,1.371,u)))
  for(const z of [.102,.894])assistGrip(s,z,lining,metal)
}

function assistGrip(s,z,lining,metal){
  const ph=t=>roof(.614,z+t)-.011
  const at=(x,d,t)=>[s*x,ph(t)-d,z+t]
  for(const k of [-1,1]){
    const t=.088*k
    lining.box(black,...at(.61,.002,t),.065,.032,.056,.015)
    lining.box(flock,...at(.61,.01,t),.052,.029,.042,.012)
    metal.line(satin,at(.591,.018,t),at(.629,.018,t),.006)
  }
  const grip=[[-.088,.012],[-.088,.033],[-.079,.047],[-.053,.05],[0,.051],
    [.053,.05],[.079,.047],[.088,.033],[.088,.012]]
  bead(lining,0x514f51,grip.map(([t,d])=>at(.61,d,t)),.013)
  bead(lining,0x39383a,grip.map(([t,d])=>at(.615,d+.002,t)),.011)
}

function rearWindow(lining,panes){
  patch(panes,0x00ff00,40,24,(u,v)=>back(2*u-1,v))
  for(const s of [-1,1])bead(lining,seal,series(18,v=>back(s,v)),.016)
  for(const v of [0,1])bead(lining,seal,series(30,u=>back(2*u-1,v)),.018)
  patch(lining,flock,40,8,(u,v)=>{
    const t=2*u-1
    return [t*.786,.998-.008*t*t+.009*v,lerp(1.372,1.91,v)]
  })
  lining.box(black,0,1.015,1.664,1.016,.022,.051,.011)
  lining.box(seal,0,1.025,1.668,.979,.004,.015,.002)
  lining.box(flock,0,1.032,1.788,.322,.061,.108,.023)
}

function fitGlass(panes){
  const glazing=finish(panes)
  glazing.material.dispose()
  glazing.material=new T.ShaderMaterial({
    vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,
    vertexShader:`
      varying vec3 p,eye,n,kind;
      void main(){
        p=position;kind=color;
        vec4 view=modelViewMatrix*vec4(position,1.);
        eye=-view.xyz;n=normalMatrix*normal;
        gl_Position=projectionMatrix*view;
      }
    `,
    fragmentShader:`
      varying vec3 p,eye,n,kind;
      void main(){
        float rim=pow(1.-abs(dot(normalize(n),normalize(eye))),3.);
        vec3 tint=vec3(.54,.732,.806);
        float opacity=.055+.065*rim;
        if(kind.r>.5){
          float c=p.z<.59?.2875:.87;
          vec2 h=vec2(.459,p.z<.59?.2045:.167);
          vec2 d=abs(vec2(p.x,p.z-c))-h+.042;
          float dist=.042-length(max(d,0.))-min(0.,max(d.x,d.y));
          float mask=smoothstep(.008,.032,dist);
          float frit=1.-smoothstep(.17,.41,length(fract(p.xz*340.)-.5));
          float stripe=p.x+.26*p.z-.387;
          float reflection=1.-smoothstep(.011,.03,abs(stripe));
          reflection+=.45*(1.-smoothstep(.001,.008,abs(stripe+.04)));
          float cloud=.65+.21*cos(5.*p.z+2.*p.x)-1.5*p.x*p.x;
          vec3 sky=mix(vec3(.095,.19,.27),vec3(.36,.55,.71),cloud);
          tint=mix(vec3(.015,.022,.03),sky+reflection*.064+rim*.165,mask);
          opacity=.985-.215*mask+.19*frit*mask*(1.-smoothstep(.024,.04,dist));
        }else if(kind.g>.5){
          float demister=abs(fract((p.z-1.203)*18.)-.5);
          float trace=(1.-smoothstep(.004,.014+fwidth(p.z)*14.,demister))*.36;
          opacity=.16+trace;
          tint=mix(tint,vec3(.38,.268,.196),trace*2.);
        }
        gl_FragColor=vec4(tint,opacity);
        #include <colorspace_fragment>
      }
    `
  })
}

// Each roof module has a sewn edge, a recessed sunblind track, a black
// ceramic border and a curved glass pane above the plane of the upholstery.
function roofPanels(lining,casework,panes){
  const span=(a,b)=>patch(lining,fabric,36,6,(u,v)=>{
    const x=(2*u-1)*apron
    return top(x,lerp(a(x),b(x),v))
  })
  span(front,()=>.015)
  span(()=>.56,()=>.635)
  span(()=>1.105,end)
  // The backing tape under each joint prevents the bright studio from
  // showing through T-junctions between differently tessellated sections.
  for(const z of [.015,.56,.635,1.105]){
    patch(lining,flock,22,1,(u,v)=>top(1.1*u-.55,z+.026*v-.013,.003))
  }
  for(const s of [-1,1]){
    patch(lining,flock,1,26,(u,v)=>top(s*(apron+.035*u-.0175),1.397*v-.221,.003))
  }
  for(const [a,b] of [[.015,.56],[.635,1.105]]){
    const z=(a+b)/2,h=(b-a)/2
    // Four arcs, interleaved with the long edges. The topological corners
    // of the outer loop coincide with those of the adjoining roof patches.
    const ring=(t,w,d,r,y)=>{
      const u=t*4,k=Math.floor(u)%4,f=u-Math.floor(u)
      const theta=(k+Math.min(f*2,1))*PI/2
      const corner=i=>[(w-r)*(i===0||i===3?1:-1),(h-d-r)*(i<2?1:-1)]
      const p=corner(k),q=corner((k+1)%4),m=Math.max(f*2-1,0)
      return top(lerp(p[0],q[0],m)+r*cos(theta),z+lerp(p[1],q[1],m)+r*sin(theta),y)
    }
    const sections=[[apron,0,.001,0],[.5,.027,.056,-.003],[.491,.036,.055,-.002],
      [.484,.043,.051,.006],[.482,.045,.049,.022],[.48,.047,.047,.03],
      [.469,.058,.044,.035],[.459,.068,.042,.035]]
    for(const [batch,c,lo,hi] of [[lining,fabric,0,4],[casework,black,4,7]]){
      patch(batch,c,80,hi-lo,(u,v)=>ring(u,...sections[lo+Math.round((hi-lo)*v)]))
    }
    const rim=series(79,t=>ring(t*79/80,...sections[4]))
    bead(lining,seal,rim,.0035,true)
    patch(panes,0xff0000,32,14,(u,v)=>top((2*u-1)*.47,lerp(a+.054,b-.054,v),.038))
  }
  bead(lining,seal,series(30,u=>{
    const x=(2*u-1)*.693
    return top(x,front(x),-.011)
  }),.021)
}
