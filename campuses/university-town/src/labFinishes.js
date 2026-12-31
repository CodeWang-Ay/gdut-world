import * as T from 'three'
import {grain,paint,randomSource} from './materials.js'

const sides=[-1,1],ivory=0xf4f2e9,steel=0x668087,frame=0x364954,ink=0x253136,whiteGlass=0xe7ece9
const half=Math.PI/2

// Each room owns its three small maps, so the room cache can dispose of
// the whole group at once. A plain plane also keeps the survey rays valid
// without the browser's canvas.
function panel(k,name,w,h,x,y,z,rx,ry,color,resolution,draw){
  const map=typeof document==='undefined'?null:paint(resolution,Math.ceil(resolution*h/w),draw)
  const mat=new T.MeshBasicMaterial({map,color:map?0xffffff:color,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
  const plane=new T.Mesh(new T.PlaneGeometry(w,h),mat)
  plane.name=name
  plane.position.set(x,y,z)
  plane.rotation.set(rx,ry,0)
  k.group.add(plane)
}

function glow(c,x,y,w,h,tint){
  c.save()
  c.translate(x,y);c.scale(w,h)
  const gradient=c.createRadialGradient(0,0,0,0,0,1)
  gradient.addColorStop(0,tint);gradient.addColorStop(1,'transparent')
  c.fillStyle=gradient;c.fillRect(-1,-1,2,2)
  c.restore()
}

function tiles(k,{width:w,depth:d,accent},lamps){
  panel(k,'实验室 · 磨石地砖',w,d,0,.006,d/2,-half,0,0xc3cbc9,512,(c,n,m)=>{
    const rnd=randomSource(234)
    c.scale(n/w,m/d);c.translate(w/2,0)
    c.fillStyle='#a2a5a0';c.fillRect(-w/2,0,w,d)
    const tone=c.createLinearGradient(0,0,0,d)
    for(const [stop,color] of [[0,'#bbb9af'],[.47,'#cecec5'],[.86,'#d6d9d6'],[1,'#b7bbb7']])tone.addColorStop(stop,color)
    const a=w/Math.ceil(w/.84),b=d/Math.ceil(d/.84)
    for(let x=-w/2;x<w/2-.01;x+=a)for(let z=0;z<d-.01;z+=b){
      c.fillStyle=tone;c.fillRect(x,z,a-.011,b-.011)
      c.fillStyle=rnd()>.43?'#fffdf516':'#5361660c'
      c.fillRect(x,z,a-.011,b-.011)
    }
    for(const s of sides){
      const edge=s*w/2
      const fall=c.createLinearGradient(edge,0,edge-s*.64,0)
      fall.addColorStop(0,'#332e3054');fall.addColorStop(1,'#332e3000')
      c.fillStyle=fall;c.fillRect(edge,0,-s*.64,d)
      // Break the guide strips where the cross aisle passes the benches.
      for(const z of [1.44,d*.56]){
        const len=d*.44-1.44
        c.fillStyle=accent+'aa'
        c.fillRect(s*1.085,z,s*.041,len)
        c.fillRect(s*1.085,z,s*.203,.041)
        c.fillRect(s*1.085,z+len-.041,s*.203,.041)
      }
    }
    for(const [x,z] of lamps)glow(c,x,z,1.416,1.9,'#fffef943')
    glow(c,0,d-.8,w*.51,2.63,'#ecffffac')
    grain(c,n,m,rnd,5)
  })
}

function lights(k,{width:w,depth:d,ceil:h},high){
  const {box:b,cyl,line}=k
  const rows=w>13?4:3,lamps=[]
  const y=high?4.6:Math.min(h-.141,4.25)
  for(let i=0;i<rows;i++)for(let j=0;j<3;j++)
    lamps.push([w*((i+.5)/rows-.5),d*(.18+.32*j)])
  if(!high){
    panel(k,'实验室 · 吸声吊顶',w,d,0,h,d/2,half,0,0xe1dfd7,384,(c,n,m)=>{
      const rnd=randomSource(781)
      c.scale(n/w,m/d);c.translate(w/2,0)
      c.fillStyle='#aaa9a2';c.fillRect(-w/2,0,w,d)
      const tx=w/Math.round(w/.63),tz=d/Math.round(d/.63)
      for(let x=-w/2;x<w/2-.01;x+=tx)for(let z=0;z<d-.01;z+=tz){
        c.fillStyle=rnd()<.55?'#dddcd6':'#d9d9d5';c.fillRect(x,z,tx-.021,tz-.021)
      }
      for(const [x,z] of lamps)glow(c,x,d-z,1.08,1.74,'#fffef9e8')
      grain(c,n,m,rnd,4)
    })
    // Service trunk, red pipe, hangers and a ceiling return grille.
    b(0xb8bcb9,-w/2+.35,h-.081,d/2,.24,.16,d-.23)
    const px=w/2-.32
    line(0xba5440,[px,h-.157,.12],[px,h-.157,d-.12],.046)
    for(let j=0;j<5;j++){
      const z=d*(.09+.205*j)
      b(steel,px,h-.098,z,.117,.196,.043)
    }
    const x=w*.289
    b(steel,x,h-.023,d*.343,.55,.043,.55)
    for(let j=-4;j<=4;j++)b(ivory,x+j*.059,h-.054,d*.343,.035,.031,.52)
    cyl(whiteGlass,-.76,h-.055,1.47,.211,.11,.211)
    cyl(steel,-.76,h-.116,1.47,.079,.018,.079)
  }
  // A single batch of downward-facing diffusers retains the colour of
  // the lights independently of the shaded fixture housings.
  const emitters=new T.InstancedMesh(new T.PlaneGeometry(.149,1.344).rotateX(half),
    new T.MeshBasicMaterial({color:0xfffef1}),lamps.length*2)
  const pose=new T.Matrix4()
  emitters.name='实验室 · 双排格栅灯'
  let index=0
  for(const [x,z] of lamps){
    if(high){
      // Cantilevered light bars hang below the travelling crane.
      b(steel,x,y+.15,z,.102,.082,1.71)
      for(const s of sides)b(steel,x,y+.097,z+s*.557,.034,.156,.043)
    }else if(h-y>.26){
      for(const s of sides)b(steel,x,(h+y)/2,z+s*.524,.028,h-y,.028)
    }
    b(0x9da8a9,x,y+.033,z,.477,.097,1.451)
    b(ivory,x,y-.022,z,.463,.034,1.445)
    for(const s of sides)emitters.setMatrixAt(index++,pose.makeTranslation(x+s*.099,y-.041,z))
  }
  k.group.add(emitters)
  if(high)for(const z of [.18*d,.5*d,.82*d])b(steel,0,y+.225,z,w-.18,.081,.094)
  return lamps
}

// A diffused view of the facing gallery. The trees and highlights live on
// the inside of the glazing, leaving the existing exterior facade untouched.
function glass(c,n,m,seed){
  const rnd=randomSource(seed)
  const sky=c.createLinearGradient(0,0,0,m)
  for(const [at,tint] of [[0,'#7499ad'],[.48,'#dbedf1'],[1,'#ebf3dc']])sky.addColorStop(at,tint)
  c.fillStyle=sky;c.fillRect(0,0,n,m)
  c.save();c.scale(n/480,m/150)
  c.fillStyle='#d0d7ce';c.fillRect(0,53,480,97)
  for(let j=0;j<3;j++){
    const y=58+j*31
    c.fillStyle='#8aa6b1';c.fillRect(0,y,480,18)
    c.fillStyle='#b4c2c2';c.fillRect(0,y,480,4)
    c.fillStyle='#f5f2dd';c.fillRect(0,y+24,480,3)
  }
  for(let x=6;x<480;x+=48){
    c.fillStyle='#e6e3da';c.fillRect(x,52,5,98)
    c.fillStyle='#bbcbc9';c.fillRect(x+21,57,2,93)
  }
  for(let i=0;i<17;i++){
    const x=rnd()*500,y=97+rnd()*84
    for(let j=0;j<65;j++){
      c.fillStyle=['#63927278','#3e795792','#a4b7657b','#deec9469'][j%4]
      c.beginPath();c.arc(x+rnd()*50-25,y+rnd()*47-23,1+rnd()*7,0,Math.PI*2);c.fill()
    }
  }
  c.fillStyle='#e8f8f740';c.fillRect(0,0,480,150)
  for(let x=24;x<605;x+=107){
    c.fillStyle='#ffffff33'
    c.beginPath();c.moveTo(x,0);c.lineTo(x+24,0);c.lineTo(x-97,150);c.lineTo(x-121,150);c.fill()
  }
  c.restore()
}

function glazing(k,room,high){
  const {width:w,depth:d,ceil:h}=room,{box:b}=k
  const edge=d-.15,bottom=high?2.85:.863,head=high?8.41:Math.min(h-.38,3.644)
  const height=head-bottom,mid=(head+bottom)/2
  const count=Math.max(4,Math.round((w-.89)/1.41)),span=w-.847,bay=span/count
  panel(k,'实验室 · 内侧带窗',span,height,0,mid,edge,0,Math.PI,0xabc4cc,448,
    (c,n,m)=>glass(c,n,m,Number(room.code)||413))
  b(0xd6d8d3,0,bottom/2,edge+.008,w-.16,bottom,.046)
  b(ivory,0,bottom-.025,edge-.081,span+.18,.077,.221)
  b(0xa6afaa,0,.081,edge-.015,w-.18,.162,.04)
  for(const y of [bottom+.033,head-.027,head-height*.234])b(frame,0,y,edge-.045,span,.065,.076)
  if(high)b(frame,0,mid,edge-.045,span,.094,.078)
  for(let i=0;i<=count;i++){
    const x=-span/2+i*bay
    b(frame,x,mid,edge-.048,.063,height,.084)
    if(i===count)break
    // Separate roller shades and cords across each pane, with varied drops.
    const drop=(i+(Number(room.code)||0))%4
    const shade=high?.28:.149+.173*drop
    b(0xd0cbc0,x+bay/2,head-shade/2,edge-.13,bay-.042,shade,.023)
    for(let j=1;j<shade/.082;j++)b(0xedeae2,x+bay/2,head-.082*j,edge-.149,bay-.046,.015,.022)
    b(steel,x+bay/2,head-shade,edge-.132,bay-.046,.03,.041)
    if(!high)b(whiteGlass,x+.082,head-.452,edge-.164,.015,.904,.017)
  }
  b(ivory,0,head+.039,edge-.084,span+.1,.115,.207)
  if(!high&&h-head>1.2){
    // The double-height computer school entrance level has room for
    // a shallow supply plenum and horizontal vents above the blinds.
    b(0xd0d4d3,0,head+.487,edge-.199,w-.21,.445,.441)
    for(let j=1;j<count;j+=2){
      const x=j*bay-span/2
      b(steel,x,head+.489,edge-.428,.876,.218,.024)
      for(let r=-1;r<=1;r++)b(ivory,x,head+.489+r*.056,edge-.451,.834,.022,.028)
    }
  }
}

function switchPanel({box:b,sign},room){
  const s=1.53,z=.154
  b(steel,s,1.373,z,.248,.159,.036)
  for(const dx of [-.073,0,.073])b(ivory,s+dx,1.373,z+.023,.067,.14,.018)
  const x=-1.822
  b(frame,x,1.51,z,.888,.687,.04)
  b(whiteGlass,x,1.51,z+.026,.847,.653,.017)
  sign(x,1.738,z+.038,.844,.176,0,'安全疏散示意图','','#267969','#f4faf6')
  b(0x83a9a4,x,1.397,z+.04,.685,.337,.011)
  for(const s of sides)for(const d of sides)
    b(ivory,x+s*.19,1.397+d*.099,z+.049,.273,.121,.012)
  b(0xcf6549,x-.177,1.298,z+.063,.057,.057,.011)
  for(const t of sides){
    b(0x8b9898,t*(room.width/2-.126),.074,room.depth/2,.06,.148,room.depth-.34)
    b(whiteGlass,t*(room.width/2-.122),.62,room.depth/2,.055,.071,room.depth-.34)
  }
}

// High-bay structure hall only. The trolley, cables and hook remain high
// above the model benches and between the two suspended lighting runs.
function gantry({box:b,line,cyl},room){
  const {width:w,depth:d}=room,track=w/2-.356,z=.663*d,x=.208*w,h=5.62
  for(const s of sides){
    b(frame,s*track,h,d/2,.271,.268,d-.3)
    b(steel,s*track,h+.144,d/2,.097,.066,d-.3)
    b(ink,s*track,h+.305,z,.423,.271,1.551)
    b(0xefaa32,0,h+.507,z+s*.379,track*2,.51,.246)
    b(0xc88523,0,h+.249,z+s*.379,track*2,.063,.263)
    line(frame,[x+s*.165,h+.593,z],[x+s*.079,h-1.62,z],.019)
  }
  b(frame,x,h+.777,z,1.185,.174,1.26)
  b(steel,x,h+.978,z,.696,.343,.923)
  b(0xf8ba37,x,h-1.701,z,.451,.32,.257)
  cyl(frame,x,h-1.699,z,.152,.275,.152,0,half)
  const bend=t=>[x+.097*Math.cos(t),h-1.999+.12*Math.sin(t),z]
  line(frame,[x,h-1.835,z],bend(half),.036)
  for(let j=0;j<8;j++)line(frame,bend(half+j*.626),bend(half+(j+1)*.626),.036)
}
export function finishLab(k,room){
  const high=room.ceil>8
  const lamps=lights(k,room,high)
  tiles(k,room,lamps)
  glazing(k,room,high)
  switchPanel(k,room)
  if(high)gantry(k,room)
}
