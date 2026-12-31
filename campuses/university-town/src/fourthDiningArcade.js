import * as T from 'three'
import {grain,randomSource,sharedPaint} from './materials.js'
import {fourthArcade,westDiningFloors} from './westDiningPlan.js'

const chalk=0xe9e5d8,wall=0xdad5c6,rail=0x284b44,ink=0x303838
const soffit=0xaaa99f,sill=0xe3e1d6,aluminium=0xa8b1ac
const east=Math.PI/2
const faceEast=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),-east)

// The exposed slab edges have shallow streaks under the handrails.
function fascia(group,x,n,s){
  const map=sharedPaint('fourth-fascia',1024,64,(c,w,h)=>{
    const rand=randomSource(447)
    const plaster=c.createLinearGradient(0,0,0,h)
    plaster.addColorStop(0,'#c5c1ac');plaster.addColorStop(.17,'#e1decf')
    plaster.addColorStop(.92,'#ebe8dc');plaster.addColorStop(1,'#cbc9b8')
    c.fillStyle=plaster;c.fillRect(0,0,w,h)
    for(let j=0;j<10;j++){
      const u=rand()*w
      for(let i=0;i<14;i++){
        const run=h*(.1+rand()*.88),shade=c.createLinearGradient(0,0,0,run)
        shade.addColorStop(0,'#524f3b1c');shade.addColorStop(1,'#524f3b00')
        c.fillStyle=shade;c.fillRect(u+rand()*39,0,1+rand()*7,run)
      }
    }
    grain(c,w,h,rand,10)
  })
  if(!map)return
  map.repeat.x=4
  const concrete=new T.MeshLambertMaterial({map})
  for(const [h,y] of [[.55,4.045],[.44,8.275]]){
    const strip=new T.Mesh(new T.PlaneGeometry(s-n,h),concrete)
    strip.rotation.y=east;strip.position.set(x+.006,y,(s+n)/2)
    strip.name='四饭 · 东侧檐口'
    group.add(strip)
  }
}

// The long face to the left of the intersection is the kitchen side.
// A projecting balcony runs around the corner above the north shopfronts.
function balcony(k,p){
  const x=p.w/2+2.15,n=p.north-2.5,s=p.south,w=-p.w/2
  const {out}=k,y=westDiningFloors[1]
  fascia(k.group,x,n,s)
  k.floor([[x,n],[x,s],[x-2.15,s],[x-2.15,n]],.025,'#c8c1b3')
  for(const [u,v] of fourthArcade.posts){
    out(chalk,u,4.02,v,.46,8.04,.46)
    out(0x97998f,u,.22,v,.49,.44,.49)
    for(const level of [0,4.1])out(wall,u,3.69+level,v,.64,.24,.64)
    k.shadow(u,.032,v,1.59,1.59)
  }
  function span(axis,a,b,fixed){
    const len=b-a,mid=(a+b)/2
    const bar=(c,h,length,height,d,depth,t=mid)=>{
      if(axis==='x')out(c,t,h,fixed+d,length,height,depth)
      else out(c,fixed-d,h,t,depth,height,length)
    }
    bar(chalk,y-.288,len,.576,1.08,2.16)
    bar(sill,y-.025,len,.057,1.08,2.16)
    bar(soffit,y-.55,len,.053,1.12,2.03)
    bar(soffit,7.991,len,.133,1.23,2.23)
    for(const h of [3.64,7.83])bar(0xbdbdb2,h,len,.22,.82,.4)
    const panels=Math.ceil(len/2.36)
    for(let j=0;j<=panels;j++){
      const t=a+.092+(len-.184)*j/panels
      bar(rail,y+.47,.068,.947,.1,.074,t)
      bar(rail,y+.051,.133,.096,.1,.134,t)
    }
    for(const h of [.18,.42,.66,.92])bar(rail,y+h,len-.12,h>.9?.075:.045,.1,.068)
    // Fine slab joints and run-off just below the railing stanchions.
    for(let j=1;j<panels;j++){
      const t=a+len*j/panels
      bar(0xbbb9ae,y-.275,.015,.53,-.006,.015,t)
      bar(0xd1cec0,y-.074,.082,.145,-.008,.019,t-.039)
    }
  }
  span('x',w,x,n)
  span('z',n+2.16,s,x)
  // Handrail around the projecting corner and returns to the building.
  for(const h of [.18,.42,.66,.92]){
    const thick=h>.9?.075:.045
    out(rail,x-.1,y+h,n+1.09,.068,thick,2.08)
    out(rail,x-1.12,y+h,s-.1,2.08,thick,.068)
    out(rail,w+.1,y+h,n+1.29,.068,thick,2.44)
  }
  out(sill,0,y-.275,n+2.29,p.w,.54,.45)
  out(soffit,0,8,n+2.38,p.w,.12,.42)
}

function condenser(k,x,y,z){
  const {out,column}=k
  out(0xc9c9c0,x,y,z,.37,.57,.83)
  column(0x444f4c,x+.194,y,z+.103,.441,.034,.441,faceEast)
  for(let i=-3;i<=3;i++)out(aluminium,x+.218,y+i*.054,z+.103,.015,.014,.43-i*i*.015)
  out(0x637775,x+.19,y+.146,z-.274,.022,.055,.16)
  for(const side of [-1,1])out(0x5f6966,x-.05,y-.32,z+.27*side,.55,.05,.055)
}

function kitchenSide(k,p,windows,lights){
  const {out,box}=k,a=p.w/2,n=p.north
  // The corner is open to the street, with the restaurant windows set
  // back behind the two free-standing rows of concrete columns.
  for(const floor of westDiningFloors){
    const h=3.58
    const edge=n+5.45
    windows.add(a,floor+h/2,n+2.725,5.45,h,-east,true)
    for(let j=0;j<=4;j++)out(ink,a,floor+h/2,n+5.45*j/4,.116,h,.076)
    for(const y of [.08,2.73,3.49])out(ink,a,floor+y,n+2.725,.115,.095,5.45)
    out(0x8e8f85,a+.05,floor+h-.16,n+2.725,.21,.32,5.45)
    const bays=10,pitch=(p.south-edge)/bays
    for(let i=0;i<bays;i++){
      const z=edge+(i+.5)*pitch
      const low=floor+.96,high=floor+2.54,gap=1.42
      out(wall,a,floor+.48,z,.24,.96,pitch)
      out(wall,a,floor+3.14,z,.24,1.2,pitch)
      for(const side of [-1,1])
        out(wall,a,(low+high)/2,z+side*(pitch+gap)/4,.24,high-low,(pitch-gap)/2)
      // Deep charcoal service windows alternate between sliding lights
      // upstairs and dark louvres in the ground floor kitchen.
      const mid=(low+high)/2
      out(ink,a-.056,mid,z,.073,high-low,gap)
      if(floor>1){
        for(const side of [-1,1])k.windowWall(140+i,0,1,0x364544,a-.008,mid,z+side*.34,.038,1.43,.61)
        out(ink,a+.03,high-.42,z,.093,.08,gap)
      }else for(let j=0;j<12;j++)out(0x46514d,a+.01,low+.11+j*.122,z,.068,.041,1.32)
      out(sill,a+.072,low-.036,z,.276,.072,gap+.14)
      if(i%3===1)condenser(k,a+.326,floor+2.57,z-1.29)
      if(i%2===0){
        const x=a+1.18,y=floor+3.45
        box(0xf8f7da,x,y,z,.175,.065,1.15)
        lights.bar(0xffe2ae,p.x+x,y-.042,p.z+z,.14,.025,1.11)
        lights.pool(p.x+x,floor>1?floor+.017:.035,p.z+z,1.58,2.94,0xffe4a1,.13)
      }
    }
    out(0x9d9d91,a+.135,floor+3.42,(edge+p.south)/2,.061,.39,p.south-edge)
  }
  // Side service window, framed notice board and stacks of plastic crates.
  const [x,z,w,d]=fourthArcade.kiosk,face=x+w/2
  out(0xeeeade,x,1.89,z,w,3.78,d)
  out(0xb0aea4,x,.17,z,w+.072,.34,d+.06)
  out(ink,face+.028,1.77,z,.078,1.12,2.09)
  out(0xbed2cf,face+.071,1.77,z,.034,.98,1.94)
  out(aluminium,face+.114,1.157,z,.24,.081,2.16)
  condenser(k,face+.185,2.86,z-.48)
  for(const side of [-1,1]){
    const c=side===1?0x317267:0xe1af36
    for(let i=0;i<(side>0?3:2);i++){
      const y=.16+.23*i,v=z+side*.91
      out(c,face+.28,y,v,.45,.225,.65)
      for(let j=-2;j<=2;j++)box(ink,face+.508,y,v+j*.115,.013,.086,.063)
      out(c,face+.28,y+.104,v,.48,.046,.67)
    }
  }
}

function noodleSign(k,p){
  const x=p.w/2+2.21,y=4.52,z=p.north+5.64
  const w=3.75,h=1.45
  k.out(0x274968,x,y,z,.136,h+.047,w+.046)
  for(const d of [-1,1])k.out(0x475b5b,x-.25,y-.39,z+d*1.48,.51,.068,.083)
  const map=sharedPaint('fourth-noodles',1024,400,(c,w,h)=>{
    const fill=c.createLinearGradient(0,0,w,h)
    fill.addColorStop(0,'#368fc7');fill.addColorStop(.67,'#0d55a0');fill.addColorStop(1,'#114379')
    c.fillStyle=fill;c.fillRect(0,0,w,h)
    c.fillStyle='#66bddd';c.beginPath();c.moveTo(0,0);c.lineTo(171,0);c.lineTo(49,h);c.lineTo(0,h);c.fill()
    c.fillStyle='#f7faff';c.textAlign='center';c.textBaseline='middle'
    c.font='900 169px "PingFang SC","Microsoft YaHei",sans-serif'
    c.fillText('兰州拉面',572,184,780)
    c.fillRect(193,294,758,5)
    c.font='bold 36px sans-serif';c.fillText('L A N Z H O U    ·    N O O D L E S',572,344)
    c.strokeStyle='#f7faff';c.lineWidth=7
    c.beginPath();c.arc(109,115,68,0,2*Math.PI);c.stroke()
    c.beginPath();c.arc(109,114,45,0,Math.PI);c.fill()
    for(const i of [-1,0,1]){
      const u=109+i*21
      c.beginPath();c.moveTo(u,102);c.bezierCurveTo(u-15,82,u+12,86,u,67);c.stroke()
    }
    grain(c,w,h,randomSource(405),6)
  })
  const board=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,color:map?0xffffff:0x1f64a3}))
  board.name='四饭 · 兰州拉面'
  board.rotation.y=east
  board.position.set(x+.074,y,z)
  k.group.add(board)
}

export function fourthDiningArcade(k,p,windows,lights){
  balcony(k,p)
  kitchenSide(k,p,windows,lights)
  noodleSign(k,p)
}
