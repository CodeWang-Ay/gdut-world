import {MathUtils,Float32BufferAttribute,DataTexture,RepeatWrapping,LinearMipMapLinearFilter,MeshPhongMaterial,DoubleSide} from 'three'
import {patch,ribbon,series,parts} from './vehicleParts.js'
import {panels} from './fsaeLivery.js'

const {sin,PI,abs}=Math
const {lerp,smoothstep}=MathUtils
const black=0x0c0d10,carbon=0x191a1f,alloy=0x909096,silver=0xe1e1e5

// Small repeating twill rather than another full-size texture. The two
// diagonal sets of fibres continue across all three elements of the wing.
function laminate(b){
  const mesh=b.finish(),g=mesh.geometry,p=g.attributes.position
  const uv=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i)+.53*p.getY(i)
    uv.push((x+z)*13,(z-x)*13)
  }
  g.setAttribute('uv',new Float32BufferAttribute(uv,2))
  const pixels=new Uint8Array(32*32*4)
  for(let i=0;i<1024;i++){
    const x=i%32,y=Math.floor(i/32)
    const across=(Math.floor(x/8)+Math.floor(y/8))%4<2
    const f=across?x:y
    const v=(across?180:62)+48*sin(PI*(f%8)/8)+22*(f%2)
    pixels.set([v,v,v,255],i*4)
  }
  const map=new DataTexture(pixels,32,32)
  map.wrapS=map.wrapT=RepeatWrapping;map.generateMipmaps=true
  map.minFilter=LinearMipMapLinearFilter;map.anisotropy=4;map.needsUpdate=true
  mesh.material.dispose()
  mesh.material=new MeshPhongMaterial({map,vertexColors:true,side:DoubleSide,shininess:32,specular:0x181819})
}

// The foils curve up towards the trailing edge. Each has a rounded leading
// edge, a tapered section and a separate slot to the following element.
function foil(b,a,d,section,print){
  function surface(u,v,side){
    const x=lerp(a,d,u)
    const [z,chord,y,rise,camber,t]=section(x)
    return [x,y+rise*v-camber*sin(v*PI)+side*t*Math.sqrt(v)*(1-v),z+v*chord]
  }
  for(const s of [-1,1]){
    if(print&&s<0)print(panels.wing,26,14,(u,v)=>surface(u,1-v,s))
    else patch(b,carbon,26,14,(u,v)=>surface(u,v,s))
  }
  for(const edge of [0,1])patch(b,black,14,1,(u,v)=>surface(edge,u,v*2-1))
}

// Leading edges relative to the axle midpoint. Wing parts below use local
// coordinates measured aft from each kit's leading edge, including its lamps.
export const frontEdge={'07':-1.98,E59:-1.77}

function endplate(print,b,s,compact){
  const edge=(u,v)=>{
    if(compact){
      const top=.218+.027*smoothstep(u,.03,.78)
      return [s*(.77-.008*v),lerp(top,.041+.004*u,v),.643*u+.009*v]
    }
    const top=.24+.029*smoothstep(u,.52,.9)-.014*u**12
    return [s*(.77-.01*v),lerp(top,.041+.133*u**8,v),.824*u-.092*v*u**4]
  }
  print(panels.front[+(s>0)],24,6,edge)
  patch(b,black,24,6,(u,v)=>{
    const [x,y,z]=edge(u,v)
    return [x-.015*s,y,z]
  })
  for(const side of [0,1])patch(b,carbon,24,1,(u,v)=>{
    const [x,y,z]=edge(u,side)
    return [x-s*v*(side?.02:.038),y-.005*v,z]
  })
  b.line(carbon,[s*.752,.04,.01],[s*.752,.04,compact?.64:.564],.005)
  if(compact){
    // The E59's square endplate has a swept channel and three small strakes.
    ribbon(b,carbon,series(18,t=>[s*.766,.099+.142*t*t,.10+.33*t]),.004)
    for(const z of [.48,.534,.588]){
      patch(b,black,8,2,(u,v)=>[s*(.765+.005*sin(PI*u)),.048+.114*u,z+.02*v-.037*u*u])
    }
  }
}

// The 07 carries a stack of three foils with white, rolled inner fences.
function cascade(blades,b,s){
  foil(blades,s*.207,s*.754,()=>[.315,.276,.128,.071,.02,.037])
  foil(blades,s*.222,s*.754,()=>[.524,.258,.191,.065,.018,.032])
  for(const x of [.226,.342,.638]){
    b.line(black,[s*x,.076,.284],[s*x,.179,.48],.006)
    b.line(black,[s*x,.14,.362],[s*x,.223,.716],.006)
  }
  for(const x of [.325,.336]){
    patch(b,silver,16,12,(u,v)=>{
      const curve=sin(v*PI)
      return [s*(x+.016*curve),lerp(.085,.317-.018*u*u,v),.145+.03*curve+.251*u*(.22+.78*v**7)]
    })
  }
  patch(b,silver,16,3,(u,v)=>[s*(.325+.011*v),.317-.018*u*u,.145+.251*u])
  b.line(black,[s*.055,.302,.193],[s*.131,.08,.178],.014)
  b.line(black,[s*.083,.267,.378],[s*.129,.104,.366],.013)
  for(const z of [.178,.278,.366]){
    b.line(alloy,[s*.131,.08,z],[s*.05,.264,.375],.0045)
    b.line(alloy,[s*.131,.08,z],[0,.08,z],.004)
  }
  b.line(alloy,[s*.055,.302,.193],[0,.082,.182],.005)
}

// A shorter two-element assembly sits under the E59 nose. Broad dark
// mounting plates replace the 07's exposed triangulated supports.
function compactWing(blades,b,s){
  foil(blades,s*.192,s*.755,()=>[.317,.311,.124,.111,.032,.04])
  for(const x of [.225,.455,.638])
    b.line(black,[s*x,.079,.302],[s*x,.182,.542],.006)
  const plate=(u,v)=>[s*(.102-.04*v),.078+.204*v-.03*u,.08+.211*u+.036*v]
  patch(b,carbon,8,5,plate)
  for(const u of [0,1])b.line(black,plate(u,0),plate(u,1),.008)
  b.line(alloy,plate(.17,0),plate(.93,1),.005)
  b.line(black,[s*.095,.224,.349],[s*.124,.107,.342],.013)
}

export function frontWing(parent,print,b,compact){
  const blades=parts(parent,'前翼 · 斜纹碳纤维')
  foil(blades,-.758,.758,x=>[.049*(1-(x/.758)**2),compact?.391:.385,.078+.012*abs(x),.045,.027,.044])
  for(const s of [-1,1]){
    endplate(print,b,s,compact)
    if(compact)compactWing(blades,b,s)
    else cascade(blades,b,s)
    b.box(black,s*.463,.095,.113,.2,.024,.028,.008)
  }
  laminate(blades)
}

function rearWing(print,b,blades){
  // The endplate leans outwards from .571 m. Inset the foil tips so the
  // upper blade cannot pierce the team badge on the outside face.
  const span=.568
  foil(blades,-span,span,x=>[.713+.047*(x/span)**2,.487,.909,.125,.103,.057])
  foil(blades,-span,span,()=>[1.104,.218,1.032,.104,.046,.045])
  foil(blades,-span,span,()=>[1.261,.257,1.114,.151,.025,.041],print)
  for(const s of [-1,1]){
    const i=+(s>0)
    const edge=(u,v)=>{
      const top=1.277-.012*u,bottom=.492+.013*u+.288*u**6
      return [s*(.571+.007*v),lerp(top,bottom,v),.655+.885*u+.075*(1-u)*v**3,u,v*(top-bottom)/.785]
    }
    print(panels.fin[i],30,12,edge)
    patch(b,black,30,12,(u,v)=>{
      const [x,y,z]=edge(u,v)
      return [x-.009*s,y,z]
    })
    for(const v of [0,1])patch(b,black,30,1,(u,t)=>{
      const [x,y,z]=edge(u,v)
      return [x-s*.013*t,y,z]
    })
    // Main pylons flare out from the frame to the wing underside.
    patch(b,carbon,20,4,(u,v)=>{
      const x=s*(.144+.045*u),y=.354+.558*u
      return [x,y,.781+.227*u-.083*sin(u*PI)+v*(.157-.092*sin(PI*u))]
    })
    b.line(black,[s*.152,.359,.825],[s*.18,.865,1.016],.02)
    b.line(alloy,[s*.148,.352,1.031],[s*.167,.768,.911],.009)
    b.line(black,[s*.095,.334,1.047],[s*.415,.901,1.115],.012)
    b.line(black,[s*.196,.476,.687],[s*.49,.905,.872],.012)
    for(const [z,y] of [[.88,.891],[1.142,.965],[1.175,1.042],[1.292,1.128],[1.457,1.205]])
      b.line(alloy,[s*.567,y,z],[s*.577,y,z],.006,.006,8)
    // Triangular side deflectors turn the edge of the floor up in front
    // of the rear tyres. Leave a channel between them and the sidepods.
    const vane=(u,v)=>{
      const h=.106+.384*smoothstep(u,.08,.69)
      return [s*(.574-.027*v+.029*u),lerp(h,.06,v),.199+.392*u-.074*v, u,1-(h-.06)*(1-v)/.43]
    }
    print(panels.vane[i],18,8,vane)
    patch(b,black,18,8,(u,v)=>{
      const [x,y,z]=vane(u,v)
      return [x-.005*s,y,z]
    })
    patch(b,carbon,18,1,(u,v)=>{
      const [x,y,z]=vane(u,0)
      return [x-s*v*.067,y-.013*v,z]
    })
    foil(blades,s*.385,s*.586,()=>[.39,.152,.399,.056,.015,.023])
    foil(blades,s*.374,s*.58,()=>[.42,.163,.461,.054,.016,.021])
    b.line(carbon,[s*.377,.351,.41],[s*.377,.513,.56],.007)
  }
}

function diffuser(b){
  const width=z=>.347+.267*smoothstep(z,-.634,-.48)*(1-smoothstep(z,.334,.59))
  for(const s of [-1,1]){
    for(const y of [.046,.062])patch(b,carbon,42,6,(u,v)=>{
      const z=lerp(-.72,1.165,u)
      return [s*width(z)*v,y+.112*smoothstep(z,.55,1.165)+.008*v**5,z]
    })
    patch(b,black,42,1,(u,v)=>{
      const z=lerp(-.72,1.165,u)
      return [s*width(z),.054+.016*v+.112*smoothstep(z,.55,1.165),z]
    })
    ribbon(b,carbon,series(34,u=>{
      const z=lerp(-.67,.712,u)
      return [s*width(z),.067+.112*smoothstep(z,.55,1.165),z]
    }),.009)
    for(const x of [.061,.187,.31])patch(b,black,18,2,(u,v)=>
      [s*x*(.71+.29*u),.038+.122*v*smoothstep(u,0,1),.55+.614*u])
  }
}

export function aero(parent,print,b){
  const blades=parts(parent,'尾翼 · 斜纹碳纤维')
  rearWing(print,b,blades);diffuser(b)
  laminate(blades)
}
