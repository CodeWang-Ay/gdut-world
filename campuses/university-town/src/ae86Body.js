import {MathUtils} from 'three'
import {patch,series,ribbon,clearCoat,finish} from './vehicleParts.js'
import {lettering} from './ae86Graphics.js'

// The GT APEX 3-door (E-AE86-FCMVF). Metres, with the nose on -Z.
export const carLength=4.205,wheelbase=2.4,front=-1.23,rear=front+wheelbase
export const half=carLength/2,white=0xf5f5f1,black=0x101115,rubber=0x141519,hood=0x121315
export const cowl=-.747,deck=1.80,tip=-1.994,end=2.049
const {lerp,smoothstep:step}=MathUtils
export const deckHeight=.946,tailBase=.579,tailRake=.272
export const rearFace=y=>end-tailRake*(y-tailBase)
const {PI,sin,cos,abs,max,min,sqrt}=Math
const radius=.32,hub=.287
// Raise the sill behind the rear wheel with the tucked lower bumper.
export const valanceLift=z=>.116*step(z,1.55,2.04)
const ground=z=>.192+.042*step(-z,1.55,2)+valanceLift(z)
const ends=z=>.063*step(-z,1.72,2.02)+.044*step(z,1.45,2.11)
// Keep a short, shallow ledge behind the rear glass. Only its last few
// centimetres turn down. At the end, progress along the ledge reaches
// zero velocity so the rounded corner is tangent to the inclined tail.
const turn=.525
const corner=t=>max(0,(t-turn)/(1-turn))
const along=t=>(2*t-(1-turn)*corner(t)**2)/(1+turn)
export function shoulder(z){
  if(z<cowl)return .883-.138*(cowl-z)-.032*(cowl-z)**2
  if(z>deck){
    const t=(z-deck)/(end-deck)
    return deckHeight-.024*along(t)-.045*corner(t)**2
  }
  const base=.883+.039*(z-cowl)/(deck-cowl)-.043*step(z,cowl,-.633)
  return lerp(base,deckHeight,step(z,1.66,deck))
}
function tailDepth(z,y){
  if(z<=deck)return z
  // Keep the lower sheet metal inside the radiused bumper corners.
  if(y<=tailBase)return z-.021*step(z,deck,end)*(1-step(y,.325,.435))
  const t=(z-deck)/(end-deck)
  return lerp(deck,rearFace(y),lerp(t,along(t),step(y,tailBase,.87)))
}
const tumble=(z,y)=>step(y,.56,shoulder(min(z,1.66)))
export const tailWidth=(y,depth)=>.788-.05*tumble(deck,y)-ends(depth)
export function edgeWidth(z){return .738-ends(tailDepth(z,shoulder(z)))}
export function bonnet(x,z){
  const w=edgeWidth(z),t=abs(x)/w
  return [x,shoulder(z)+.022*(1-t*t)+.002*step(t,.49,.6)*(1-step(t,.61,.73)),z]
}
// The studio's three broad light sources can wash the dark lid out to
// pure white at grazing angles. Roll off that specular peak on the black
// enamel, keeping the reflection continuous across the two closed lids.
export function enamel(batch){
  const panel=finish(batch)
  clearCoat(panel,.18)
  const mat=panel.material,coat=mat.onBeforeCompile
  mat.envMapIntensity=.31
  mat.roughness=.235
  mat.customProgramCacheKey=()=>'ae86-enamel'
  mat.onBeforeCompile=shader=>{
    coat(shader)
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',[
      'outgoingLight = outgoingLight / (1.0 + 8.5 * outgoingLight);',
      '#include <opaque_fragment>'
    ].join('\n'))
  }
}
const bonnetWidth=z=>lerp(.646,.559,(z-tip)/(cowl-tip))
const gap=z=>min(abs(z-front),abs(z-rear))
const arch=z=>hub+sqrt(max(0,radius**2-gap(z)**2))
function side(s,z,y,d=0){
  const depth=tailDepth(z,y)
  const rise=tumble(z,y)
  const flare=1-step(Math.hypot(gap(z),max(y-hub,0)),radius+.004,radius+.104)
  const x=.783+.005*step(y,.43,.55)-.041*(1-step(y,ground(z)-.07,.465))
    -.05*rise-ends(depth)+flare*(.804-.788+.05*rise)
  const tuck=.042*step(z,1.65,2)*(1-step(y,.323,.47))
  return [s*(x+d-tuck),y,depth]
}

// Sample the cut-outs at angular intervals to keep the rolled flange,
// moulding and the black wheel well joined at the spring points.
function flanks(s,paint,trim,gloss){
  const stations=[tip,front-radius,front+radius,rear-radius,rear+radius,end]
  const bands=[
    [0,.205,trim,black,0],[.205,.229,gloss,0x19191b,0],
    [.229,.478,trim,0x212225,0],[.478,.486,gloss,0x101114,0],
    [.486,.532,paint,white,0],[.532,.539,trim,black,0],
    [.539,.582,gloss,black,.004],[.582,.588,trim,0x2a292a,0],
    [.588,1,paint,white,0]
  ]
  for(let j=0;j<5;j++){
    const cut=j%2===1,axle=j===1?front:rear
    const at=t=>cut?axle-radius*cos(t*PI):lerp(stations[j],stations[j+1],t)
    for(const [low,high,batch,color,depth] of bands){
      if(cut&&high<=hub)continue
      const corner=j===4&&high===1
      const rows=high===1?16:high-low>.09?5:2
      patch(batch,color,corner?64:cut?68:32,rows,(u,v)=>{
        const z=at(u),base=cut?arch(z):ground(z)
        const y=lerp(max(base,low),max(base,min(high,shoulder(z))),v)
        return side(s,z,y,depth*sin(PI*v))
      })
    }
    if(!cut){
      patch(trim,black,32,1,(u,v)=>{
        const z=at(u),y=ground(z)
        const [x,,depth]=side(s,z,y)
        return [x*v,y,depth]
      })
      continue
    }
    const lip=(u,v)=>{
      const a=u*PI,r=radius+v*.048
      return side(s,axle-r*cos(a),hub+r*sin(a),.0085)
    }
    patch(gloss,0x16171a,56,5,lip)
    ribbon(trim,0x323337,series(42,t=>lip(t,1)),.0024)
    patch(trim,0x08090b,56,2,(u,v)=>{
      const [x,y,z]=lip(u,0)
      return [lerp(x,.53*s,v),y,z]
    })
    patch(trim,black,48,2,(u,v)=>{
      const z=at(u)
      return [.53*s,lerp(.2,arch(z)+.004,v),z]
    })
    for(const k of [-1,1]){
      const z=axle+k*radius
      patch(trim,black,5,3,(u,v)=>{
        const y=lerp(ground(z),hub,v)
        return [lerp(side(s,z,y)[0],.53*s,u),y,z]
      })
      patch(trim,black,4,2,(u,v)=>{
        const b=z+u*k*.047
        return side(s,b,lerp(ground(b),hub,v),.0085)
      })
    }
    trim.box(rubber,s*.704,.202,axle+.34,.185,.182,.022,.007,[.09,0,0])
  }
  const line=(z,y)=>side(s,z,y,.003)
  for(const [top,bottom] of [[cowl,-.735],[.539,.541]]){
    ribbon(trim,0x21232b,series(32,t=>{
      const z=lerp(bottom,top,t)+(top<0?-.031:.042)*sin(PI*t)
      return line(z,lerp(.248,shoulder(z),t))
    }),.0032)
  }
  ribbon(trim,0x0f1013,series(24,u=>line(lerp(-.735,.541,u),.248)),.003)
  ribbon(gloss,0x111214,series(28,u=>line(lerp(-.9,.84,u),.21)),.009)
  const grip=(col,z,y,d,w,h)=>trim.box(col,...side(s,z,y,d),.014,h,w,.006,[0,0,s*.2])
  grip(0x48484a,.398,.776,.004,.17,.056)
  grip(black,.398,.776,.011,.163,.05)
  grip(0x23252a,.398,.784,.018,.143,.024)
  trim.line(black,line(.456,.716),side(s,.456,.716,.013),.015,.015,16)
  trim.line(0x98999c,side(s,.456,.716,.013),side(s,.456,.716,.015),.01,.01,16)
  trim.box(black,...side(s,.456,.716,.016),.002,.011,.002)
  if(s===1){
    // The side reference has a square fuel door just above the waist stripe.
    const curve=t=>Math.sign(t)*abs(t)**.29
    ribbon(trim,0x464742,series(40,u=>line(1.545+.09*curve(cos(2*PI*u)),.641+.079*curve(sin(2*PI*u)))),.0027)
  }
}

function stripes(body){
  const sticker=(s,z,y,w,h)=> (u,v)=>side(s,z-s*(u-.5)*w,y+(v-.5)*h,.002)
  lettering(body,'藤原とうふ店（自家用）',1024,152,sticker(1,-.217,.716,.939,.139),(ctx,w,h)=>{
    ctx.font='900 117px "Hiragino Sans GB","PingFang SC","Noto Sans CJK JP",sans-serif'
    ctx.fillText('藤原とうふ店',5,h*.8,732)
    ctx.strokeText('藤原とうふ店',5,h*.8,732)
    ctx.font='bold 60px "Hiragino Sans GB","PingFang SC",sans-serif'
    ctx.fillText('（自家用）',711,h*.8,305)
  })
  lettering(body,'441B.W.',512,110,sticker(-1,-.476,.71,.295,.066),(ctx,w,h)=>{
    ctx.font='900 116px Arial,sans-serif'
    ctx.fillStyle='#494b4e'
    ctx.fillText('441B.W.',4,h*.91,w-8)
  })
  for(const s of [-1,1]){
    lettering(body,'TRUENO',384,76,sticker(s,.674,.51,.168,.035),(ctx,w,h)=>{
      ctx.font='bold italic 79px Arial,sans-serif'
      ctx.fillText('TRUENO',10,h*.91,w-20)
    })
  }
}

export function ae86Body(body,paint,trim,gloss){
  // The hood and both headlamp covers share this surface, including the
  // slight ridge on either side. The fender return stays body-coloured.
  patch(gloss,hood,60,22,(u,v)=>{
    const z=lerp(tip,cowl,v)
    return bonnet((2*u-1)*bonnetWidth(z),z)
  })
  for(const s of [-1,1]){
    flanks(s,paint,trim,gloss)
    patch(paint,white,5,22,(u,v)=>{
      const z=lerp(tip,cowl,v)
      return bonnet(s*lerp(bonnetWidth(z),edgeWidth(z),u),z)
    })
    ribbon(trim,black,series(24,t=>{
      const z=lerp(tip,cowl,t)
      return bonnet(s*bonnetWidth(z),z)
    }),.003)
    for(const k of [0,1]){
      const [x,y,z]=bonnet(s*(k?.52:.29),k?-.832:-.938)
      trim.oval(black,x,y,z,.033,.018,.026)
    }
  }
  stripes(body)
  trim.box(black,0,.206,0,1.12,.062,3.59,.008)
  patch(gloss,hood,52,16,(u,v)=>{
    const y=lerp(ground(tip),shoulder(tip),v)
    const x=(2*u-1)*side(1,tip,y)[0]
    return [x,y+(bonnet(x,tip)[1]-shoulder(tip))*v,tip]
  })
  for(const [batch,color,low,high] of [[trim,black,ground(end),tailBase],[paint,white,tailBase,shoulder(end)]]){
    patch(batch,color,2,16,(u,v)=>{
      const y=lerp(low,high,v)
      return [(2*u-1)*side(1,end,y)[0],y,tailDepth(end,y)]
    })
  }
  patch(paint,white,28,36,(u,v)=>{
    const z=lerp(deck,end,v)
    return [(2*u-1)*edgeWidth(z),shoulder(z),tailDepth(z,shoulder(z))]
  })
  trim.box(black,0,.773,1.6,1.406,.048,.61,.012)
}
