import {trackRunners} from './trackRunners.js'
import {trackShelter} from './trackShelter.js'
import * as T from 'three'
import {hallKit} from './campusHallKit.js'
import {paint,grain,randomSource} from './materials.js'
import {SPORTS_Y,sportRect,atSport} from './sportsPlan.js'

const {sin,cos,hypot,PI}=Math
const white=0xf4f3e9,steel=0xabbabe,navy=0x29485a
const signs=[-1,1],curve=34.6,lane=1.16,straight=39.3
// Pitch half-width, half-length, goal half-width, frame height and net depth.
const main={centreZ:881.5,w:31,z:48.5,post:3.66,h:2.44,back:2.15}
const trackHalfWidth=sportRect('south')[2]/2
const jumpX=-trackHalfWidth+5.37,pitZ=-49
const practice={w:27,z:42,post:2.5,h:2.1,back:1.5}

// Work in metres, so every flag, frame and runner uses the painted dimensions.
function paintField(c,w,h,site,mini,offset){
  const [,,width,depth]=site
  const rnd=randomSource(mini?744:888)
  const rect=(x,z,b,d,tint)=>{c.fillStyle=tint;c.fillRect(x-b/2,z-d/2,b,d)}
  const circle=(x,z,r,a=0,b=2*PI)=>{c.beginPath();c.arc(x,z,r,a,b);c.stroke()}
  function wear(x,z,b,d,tint){
    c.save();c.translate(x,z);c.scale(b,d)
    const g=c.createRadialGradient(0,0,.08,0,0,1)
    g.addColorStop(0,tint);g.addColorStop(1,tint.slice(0,7)+'00')
    rect(0,0,2,2,g);c.restore()
  }
  c.translate(w/2,h/2);c.scale(w/width,h/depth)
  rect(0,0,width,depth,mini?'#934638':'#508c80')
  if(mini)rect(0,depth/2-1.14,width,2.28,'#ad4740')
  else{
    for(let i=0;i<620;i++)wear((rnd()-.5)*width,(rnd()-.5)*depth,6,6,i%2?'#eee8dc11':'#20262616')
    c.translate(0,-offset)
    // Parallel jump approaches and sand pits alongside the west straight.
    rect(jumpX,-4,5.65,102,'#344f68')
    for(const dir of signs){
      const x=jumpX+dir*1.29
      for(const s of signs)rect(x+s*.62,0,.078,90,'#c8d8dc')
      rect(x,pitZ+8.4,1.27,.34,'#eee5ca')
    }
    function stadium(r,fill){
      c.beginPath();c.roundRect(-r,-straight-r,2*r,2*(straight+r),r)
      if(fill){c.fillStyle=fill;c.fill()}else c.stroke()
    }
    const outer=curve+8*lane
    stadium(outer+.47,'#a95849')
    for(let j=8;j>0;j--)stadium(curve+j*lane,j%2?'#cc735b':'#c87059')
    // The sprint lanes extend beyond both curves on the west side.
    rect(-outer-.47+6.5,0,13,134,'#c9765e')
    for(const s of signs){
      for(let i=0;i<=8;i++)rect(-curve-i*lane,s*(straight+67)/2,.091,67-straight,'#fff0d3ab')
      rect(-curve-4*lane,s*59,8*lane,.126,'#fff0d3d4')
    }
    stadium(curve,'#c96a51')
    c.save();c.clip()
    // Short scuffs follow the tangents of the two bends.
    const scuff=randomSource(700)
    for(const s of signs){
      for(let j=0;j<42;j++){
        const x=rnd()*57-28.5,z=s*(52+rnd()*18.9)
        const len=2+rnd()*7,span=.82+rnd()*2.14
        c.save();c.translate(x,z);c.rotate(Math.atan2(-s*x,Math.abs(z)-straight))
        wear(0,0,len,span,j%3?'#6c4b4422':'#6a45372e')
        for(let i=0;i<4;i++){
          wear((scuff()-.5)*len,(scuff()-.5)*span,len*(.15+.43*scuff()),span*.55,'#6c493c12')
        }
        c.restore()
      }
    }
    c.restore()
    c.strokeStyle='#fff0d3d6';c.lineWidth=.094
    for(let j=0;j<=8;j++)stadium(curve+j*lane)
    c.strokeStyle='#8d5744';stadium(curve-.17)
    c.font='bold .96px sans-serif';c.textAlign='center';c.textBaseline='middle'
    for(const s of signs){
      rect(s*(curve+4*lane),-s*straight,8*lane,.153,'#fff5e0')
      for(let n=0;n<8;n++){
        const r=curve+(n+.5)*lane
        c.save();c.translate(s*r,-s*(straight-1.9));c.scale(s,s*1.92)
        c.fillStyle='#fff2d4';c.fillText(String(n+1),0,0)
        c.restore()
        const a=(s<0?2:1)*PI*n*lane/r
        c.save();c.translate(s*r*cos(a),-s*(straight+r*sin(a)));c.rotate(-a)
        rect(0,0,lane,.134,'#fff5da')
        c.restore()
        for(let j=-3;j<=3;j++)rect(s*(r-.43),j*10,.29,.1,j%2?'#a9dce1':'#fdd66f')
      }
    }
  }
  const {w:a,z:b}=mini?practice:main
  // Align the middle of a light strip with halfway. The practice turf
  // reaches the perimeter apron, while the oval leaves room for the bends.
  const halfWidth=mini?width/2-1.15:a+1.25
  const halfLength=mini?depth/2-1.42:b+2.55
  const bands=mini?29:27,strip=2*halfLength/bands
  const light=mini?'#9fd315':'#a5db1b',dark=mini?'#396c19':'#498319'
  c.save()
  c.beginPath()
  c.roundRect(-halfWidth,-halfLength,2*halfWidth,2*halfLength,mini?.3:2.1)
  c.clip()
  rect(0,0,2*halfWidth,2*halfLength,dark)
  for(let i=-Math.floor(bands/2);i<=bands/2;i++){
    const z=i*strip
    if(i%2===0)rect(0,z,2*halfWidth,strip,light)
    // Subtle variation along the pile, with a fine join between rolls.
    rect(0,z,2*halfWidth,strip,i%3?'#f1ffb906':'#264e130a')
    rect(0,z-strip/2,2*halfWidth,.045,'#15390755')
  }
  for(let i=0;i<155;i++){
    const x=(rnd()-.5)*2*halfWidth,z=(rnd()-.5)*2*halfLength
    wear(x,z,2+rnd()*7,.55+rnd()*1.15,i%3?'#d8fa8a14':'#154b181c')
  }
  for(const s of signs)wear(0,s*b,6,2.6,'#98a14232')
  c.restore()
  const ink='#fffef4',area=mini?13:15,penalty=mini?8:10.6,r=mini?7.5:8.55
  c.strokeStyle=ink;c.lineWidth=.135
  c.strokeRect(-a,-b,2*a,2*b)
  rect(0,0,a*2,.135,ink);circle(0,0,r);circle(0,0,.13)
  for(const s of signs){
    c.strokeRect(-area-4,s*b,2*area+8,-s*area)
    c.strokeRect(-8.46,s*b,16.92,-s*5.22)
    const alpha=Math.acos((area-penalty)/r),theta=-s*PI/2
    circle(0,s*(b-penalty),r,theta-alpha,theta+alpha)
    circle(0,s*(b-penalty),.162)
    for(const t of signs){
      const dir=Math.atan2(-s,-t)
      circle(a*t,b*s,.97,dir-PI/4,dir+PI/4)
    }
  }
  grain(c,w,h,rnd,24)
}

function surface(group,site,mini,grit){
  const [,,w,d]=site,px=mini?15:13
  const offset=site[1]-group.position.z
  const map=grit?paint(w*px,d*px,(c,W,H)=>paintField(c,W,H,site,mini,offset)):null
  const mat=new T.MeshLambertMaterial({map,color:map?0xffffff:0x54735f})
  if(grit)mat.onBeforeCompile=shader=>{
    shader.uniforms.rubber={value:grit}
    shader.fragmentShader='uniform sampler2D rubber;\n'+shader.fragmentShader.replace('#include <map_fragment>',
      '#include <map_fragment>\n diffuseColor.rgb *= .83 + .69 * texture2D(rubber, vMapUv*vec2('+(w/4)+','+(d/4)+')).r;')
  }
  const floor=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-PI/2),mat)
  floor.position.z=offset
  floor.receiveShadow=true;floor.name=mini?'小足球场 · 双色草皮':'南田径场 · 八道跑道与足球场'
  group.add(floor)
}

function goals(k,mini){
  const pitch=mini?practice:main,vertices=[],uv=[],indices=[]
  // Rotate the same local goal frame to face either touchline or end line.
  function frame(x,z,angle,{post:p,h,back:d}){
    const a=cos(angle),b=sin(angle),lip=d*.37
    const at=(u,y,v)=>[x+u*a+v*b,y,z-u*b+v*a]
    const wall=(u,v,w,t)=>{
      const [X,,Z]=at(u,0,v)
      k.solid(X,Z,Math.abs(w*a)+Math.abs(t*b),Math.abs(w*b)+Math.abs(t*a))
    }
    function panel(A,B,C,D,w,v,top=w){
      const i=vertices.length/3
      vertices.push(...A,...B,...C,...D)
      uv.push(0,0,w,0,top,v,0,v)
      indices.push(i,i+1,i+2,i,i+2,i+3)
    }
    for(const s of signs){
      const foot=at(p*s,0,0),rear=at(p*s,.05,d),cap=at(p*s,h,0),top=at(p*s,h,lip)
      k.line(white,foot,cap,.062)
      k.line(white,cap,top,.044)
      k.line(steel,top,rear,.033)
      k.line(steel,foot,rear,.041)
      wall(p*s,d/2,.127,d+.127)
      panel(foot,rear,top,cap,d,h,lip)
    }
    k.line(white,at(-p,h,0),at(p,h,0),.065)
    k.line(steel,at(-p,.05,d),at(p,.05,d),.046)
    wall(0,d,2*p,.095)
    panel(at(-p,h,0),at(p,h,0),at(p,h,lip),at(-p,h,lip),2*p,lip)
    panel(at(-p,h,lip),at(p,h,lip),at(p,0,d),at(-p,0,d),2*p,hypot(h,d-lip))
    k.shadow(x+b*d/2,.016,z+a*d/2,1.4+2*p*Math.abs(a)+d,1.4+2*p*Math.abs(b)+d)
  }
  for(const s of signs){
    frame(0,s*pitch.z,s<0?PI:0,pitch)
    if(!mini)frame(s*30.8,s*23,s*PI/2,{post:1.55,h:1.77,back:1.1})
    for(const t of signs){
      const x=t*pitch.w,z=s*pitch.z
      k.line(white,[x,0,z],[x,1.56,z],.023)
      k.box(s<0?0xeb4b34:0xffc44f,x+t*.206,1.409,z,.409,.292,.029)
      k.solid(x,z,.064,.064)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices)
  const map=typeof document==='undefined'?null:paint(128,128,c=>{
    c.fillStyle='#fff'
    for(let j=0;j<8;j++){
      c.fillRect(j*16,0,1.33,128);c.fillRect(0,j*16,128,1.33)
    }
  })
  const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.82})
  mat.forceSinglePass=true
  const nets=new T.Mesh(geo,mat)
  nets.userData.flightSurface=true
  nets.name='足球场 · 球门网';k.group.add(nets)
}

function light(k,x,z,small){
  const h=small?13.5:18,yaw=Math.atan2(-x,-z)
  k.out(0xb6b2a4,x,.29,z,1.16,.58,1.16)
  k.column(0x86979b,x,h*.355,z,.32,h*.71,.32)
  k.column(steel,x,h*.84,z,.21,h*.36,.21)
  k.cyl(0x486570,x,.85,z,.37,.52,.37)
  k.shadow(x,.01,z,3.7,3.7);k.solid(x,z,1.17,1.17)
  for(const y of [h-.86,h]){
    const n=small?1:2
    k.box(0x6b787e,x,y,z,2*n+.91,.14,.18,yaw)
    for(let j=-n;j<=n;j++){
      const X=x+cos(yaw)*j,Z=z-sin(yaw)*j
      const lamp=(d,col,w,b,t)=>k.out(col,X+d*sin(yaw),y-.56*d,Z+d*cos(yaw),w,b,t,yaw,.52)
      lamp(.24,navy,.86,.67,.25)
      lamp(.39,0xfff8e1,.73,.54,.073)
    }
  }
}

// The pale cover spans both sand boxes at the end nearest the shelter.
function jumpArea(k){
  const x=jumpX,z=pitZ
  k.box(0x447aa4,x,.012,z,5.58,.024,9.12)
  for(const dir of signs){
    k.out(0xe6ece9,x+dir*1.365,.034,z,2.73,.024,9)
    k.box(0xc1d1d9,x+dir*2.69,.049,z,.08,.01,9)
    for(let j=-2;j<=2;j++)k.box(0x9cabb4,x+dir*2.71,.05,z+j*2,.093,.02,.078)
  }
  for(let j=-3;j<=3;j++)k.box(0xc0cdd1,x,.047,z+j*1.125,5.39,.006,.024)
  // Low blue seats sit between the runway and the warm-toned perimeter wall.
  for(const centre of [-39,-28,-17,-6,6,17,28,39]){
    const u=-trackHalfWidth+1.09
    k.box(steel,u,.32,centre,.16,.16,10.35)
    for(const d of [-4.6,0,4.6])k.box(navy,u,.2,centre+d,.45,.4,.1)
    for(let i=-9;i<=9;i++){
      k.box(0x337bc7,u,.46,centre+i*.55,.5,.1,.51)
      k.box(0x245898,u-.22,.66,centre+i*.55,.077,.4,.51)
    }
    k.solid(u,centre,.52,10.43)
  }
}

function training(k,small){
  const x=small?29.6:-50.5,z=small?22:62
  for(const dz of [-1.5,1.5]){
    k.out(0x727b79,x,.23,z+dz,.55,.46,.21)
    k.box(steel,x-.27,.67,z+dz,.071,.5,.08)
  }
  for(let j=-2;j<=2;j++)k.box(0xac734f,x+.1*j,.48,z,.087,.066,3.72)
  for(const y of [.73,.86])k.box(0xad7144,x-.27,y,z,.064,.108,3.72)
  k.solid(x,z,.61,3.76);k.shadow(x,.011,z,1.5,5.4)
  for(let j=0;j<7;j++){
    const u=x+(small?-1:1)*(1.2+j%2),v=z-4-j*1.51
    k.cyl(0xe35c25,u,.035,v,.29,.066,.29)
    k.cyl(0xfc8346,u,.109,v,.18,.12,.18)
    k.cyl(white,u,.164,v,.135,.032,.135)
    k.cyl(0xef682e,u,.204,v,.11,.079,.11)
    k.shadow(u,.01,v,.56,.57)
  }
}

export function buildSouthFields(scene){
  const grit=typeof document==='undefined'?null:paint(192,192,(c,w,h)=>{
    const rnd=randomSource(522)
    c.fillStyle='#888';c.fillRect(0,0,w,h)
    for(let i=0;i<10500;i++){
      const x=rnd()*w,y=rnd()*h
      c.strokeStyle=i%2?'#f5f5f568':'#25252568'
      c.beginPath();c.moveTo(x,y);c.lineTo(x+1.2*rnd()-.6,y+1+2*rnd());c.stroke()
    }
    grain(c,w,h,rnd,58)
  })
  const team=[
    [1,41.3,3.25,0xc34332,1],[2,35.6,3.1,0x2c86aa,.93],
    [5,104,3.83,0xefad35,1.02],[3,211,2.95,0xf5f0d6,.96],[1,312,3.47,0x31567f,.99]
  ]
  const sites=[]
  let update
  for(const key of ['mini','south']){
    const small=key==='mini',site=sportRect(key),[x,mid]=site
    const z=small?mid:main.centreZ
    const k=hallKit(scene,small?'小足球场':'南田径场',x,z)
    k.group.position.y=SPORTS_Y
    surface(k.group,site,small,grit)
    goals(k,small);training(k,small)
    if(!small)jumpArea(k)
    for(const s of signs)for(const t of [-1,0,1]){
      light(k,s*(small?30:trackHalfWidth-1.9),t*(small?40.7:67),small)
    }
    k.finish()
    if(!small)update=trackRunners(k.group,{straight,curve,lane},team)
    sites.push({key,x,z,k})
  }
  const kiosk=trackShelter(scene)
  return {update,action:kiosk.action,reset:kiosk.reset,blocked(x,z,r=.235){
    return kiosk.blocked(x,z,r)||sites.some(site=>atSport(site.key,x,z,r)&&site.k.blocked(x-site.x,z-site.z,r))
  }}
}
