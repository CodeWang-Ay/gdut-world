import * as T from 'three'
import {hallKit} from './campusHallKit.js'
import {paint,grain,randomSource} from './materials.js'

// A shared atlas keeps the desk grain, fabric, chalk and print legible at
// reading distance without a texture or draw call for each little object.
const regions={
  oak:[0,0,1024,128],slats:[0,128,256,192],blind:[256,128,256,384],
  board:[0,512,1024,512],page:[512,128,128,192],sheet:[640,128,128,192],
  dial:[768,128,256,112],logo:[0,320,192,192],warning:[512,320,512,80],
  focus:[512,400,512,112],grille:[768,240,256,80]
}
let atlas
function drawAtlas(c,w,h){
  const rand=randomSource(873)
  function panel(key,colors,draw){
    const [x,y,a,b]=regions[key]
    c.save();c.translate(x,y);c.beginPath();c.rect(0,0,a,b);c.clip()
    const grad=c.createLinearGradient(0,0,0,b)
    colors.forEach((col,i)=>grad.addColorStop(i/(colors.length-1),col))
    c.fillStyle=grad;c.fillRect(0,0,a,b)
    draw(a,b)
    c.restore()
  }
  panel('oak',['#995029','#bd773b','#d69a58','#c07b42','#a55d2d'],(a,b)=>{
    for(let i=0;i<480;i++){
      const u=rand()*a,v=rand()*b
      c.strokeStyle=i%2?'#3a120c27':'#fff7c120'
      c.lineWidth=.45+rand();c.beginPath();c.moveTo(u,v)
      c.quadraticCurveTo(u+170,v+rand()*7-3,u+70+rand()*450,v+rand()*5-2)
      c.stroke()
    }
    for(let i=1;i<6;i++){c.fillStyle='#5a2f112d';c.fillRect(i*a/6,0,1,b)}
  })
  panel('slats',['#bd7541','#87401b','#9d5026','#663018'],(a,b)=>{
    for(let i=1;i<6;i++){
      c.fillStyle='#522412';c.fillRect(i*a/6,38,4,b-54)
      c.fillStyle='#cd8546';c.fillRect(i*a/6+4,38,2,b-54)
    }
  })
  panel('blind',['#294f7d','#4074ae','#719fcb','#94b4cc'],(a,b)=>{
    for(let i=0;i<b;i+=3){c.fillStyle='#14346612';c.fillRect(0,i,a,1)}
    c.fillStyle='#28446a3f';c.fillRect(0,b-25,a,25)
  })
  panel('board',['#16382f','#285747','#224b40','#183e33'],(a,b)=>{
    for(let i=0;i<520;i++){
      c.fillStyle=rand()>.52?'#f3ffe406':'#0a1e1507'
      c.beginPath();c.ellipse(rand()*a,rand()*b,rand()*90,rand()*21,rand()-.5,0,2*Math.PI);c.fill()
    }
    c.fillStyle='#e4eedccc';c.font='30px serif'
    c.fillText('函数的导数',50,65)
    c.font='italic 34px serif'
    c.fillText('f (x) = x²',72,133);c.fillText('f ′(x) = 2x',72,191)
    c.fillStyle='#f2df91';c.fillText('y = f (a) + f ′(a) (x − a)',52,381)
    c.strokeStyle='#eef6e6c0';c.lineWidth=2.8
    c.beginPath();c.moveTo(550,205);c.lineTo(974,205);c.moveTo(754,36);c.lineTo(754,230)
    c.moveTo(566,50);c.quadraticCurveTo(754,360,942,50);c.stroke()
    c.strokeStyle='#f2df91';c.beginPath();c.moveTo(735,214);c.lineTo(960,37);c.stroke()
  })
  panel('page',['#fffdf1','#f2ebd6'],(a,b)=>{
    c.fillStyle='#19395b';c.fillRect(12,20,63,6)
    for(let i=0;i<17;i++){c.fillStyle='#71787a';c.fillRect(12,36+i*8,rand()*23+72,2)}
    c.fillStyle='#598eab';c.fillRect(12,77,62,28)
  })
  panel('sheet',['#eff9fc','#fafafa'],(a,b)=>{
    c.fillStyle='#007367';c.fillRect(0,0,a,30)
    c.fillStyle='#fff';c.font='bold 17px sans-serif';c.fillText('教室使用守则',12,21)
    for(let i=0;i<9;i++){
      c.fillStyle='#087d69';c.fillRect(10,44+i*16,8,8)
      c.fillStyle='#83858a';c.fillRect(25,45+i*16,80+rand()*12,3);c.fillRect(25,51+i*16,72,2)
    }
  })
  panel('dial',['#161620','#21151e'],()=>{
    c.fillStyle='#ff5958';c.font='bold 48px monospace';c.fillText('15:54:16',12,56)
    c.font='23px monospace';c.fillText('星期三    25 °C',26,91)
  })
  panel('logo',['#ffffff','#eeeae3'],()=>{
    c.fillStyle='#a6292b';c.textAlign='center';c.font='bold 58px serif';c.fillText('广工',96,102)
    c.font='bold 19px serif';c.fillText('G D U T',96,134)
    c.lineWidth=4;c.strokeStyle='#a6292b';c.beginPath();c.arc(96,96,84,0,Math.PI*2);c.stroke()
  })
  panel('warning',['#fff179','#e9bd35'],()=>{
    c.fillStyle='#3f4128';c.font='bold 59px sans-serif';c.fillText('小心台阶',144,62)
    for(const x of [0,379])for(let i=0;i<3;i++){
      c.beginPath();c.moveTo(x+41*i,80);c.lineTo(x+41*i+22,0)
      c.lineTo(x+41*i+43,0);c.lineTo(x+41*i+21,80);c.fill()
    }
  })
  panel('focus',['#f6f3e8','#ebe8de'],()=>{
    c.textAlign='center';c.fillStyle='#a1322c';c.font='bold 53px serif'
    c.fillText('团结  勤奋  求是  创新',256,76)
  })
  panel('grille',['#1c2328','#333f46'],(a,b)=>{
    c.fillStyle='#a7b5bc'
    for(let i=0;i<a;i+=9)c.fillRect(i,0,3,b)
    for(let i=0;i<b;i+=10)c.fillRect(0,i,a,2)
  })
  grain(c,w,h,rand,12)
}

function details(group){
  const xyz=[],uv=[],colors=[],indices=[]
  function patch(key,x,y,z,u,v,tint=1){
    const [a,b,w,h]=regions[key],n=xyz.length/3
    for(const [s,t] of [[0,0],[1,0],[1,1],[0,1]]){
      xyz.push(x+u[0]*(s-.5)+v[0]*(t-.5),y+u[1]*(s-.5)+v[1]*(t-.5),z+u[2]*(s-.5)+v[2]*(t-.5))
      uv.push((a+2+s*(w-4))/1024,1-(b+2+(1-t)*(h-4))/1024)
      colors.push(tint,tint,tint)
    }
    indices.push(n,n+1,n+2,n,n+2,n+3)
  }
  function finish(){
    if(typeof document!=='undefined')atlas??=paint(1024,1024,drawAtlas)
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices)
    const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,map:atlas??null,side:T.DoubleSide}))
    mesh.name='教室 · 木纹、卷帘与板书';group.add(mesh)
  }
  return {patch,finish}
}

const sides=[-1,1],ink=0x292f35,brass=0xc6b089,oak=0x91451c,ivory=0xedece4
const rowCount=10,pitch=1,start=-5.38,finish=start+pitch*rowCount
const rise=.09,steps=7,run=.16
// Both back corners meet the corridor at grade. The last seven shallow
// treads take the centre and window aisles down to the rear cross-aisle.
function tierHeight(x){
  if(x<start||x>=finish+steps*run)return 0
  return rise*(x<finish?Math.min(steps,Math.floor((x-start)/pitch)):
    steps-1-Math.floor((x-finish)/run))
}

function stepsAndDesks(k,patch,variant){
  const rand=randomSource(6551+variant),seats=[]
  const {box,cyl,solid}=k
  const recline=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),-.09)
  function tread(x,w,h,mark){
    if(h>0)box(0x53575b,x,h/2,0,w,h,10.72)
    if(mark&&h>0){
      box(0xd6dbdc,x-w/2+.054,h+.013,0,.103,.022,10.68)
      for(const z of [0,-4.95,4.95])patch('warning',x-w/2+.055,h+.026,z,[0,0,-.61],[-.092,0,0])
    }
  }
  if(!variant)for(let j=0;j<steps;j++)tread(finish+(j+.5)*run,run,(steps-j-1)*rise,true)
  for(let i=0;i<rowCount;i++){
    const x=start+(i+.5)*pitch,y=variant?0:tierHeight(x)
    if(!variant)tread(x,pitch,y,i>0&&i<=steps)
    for(const s of sides){
      const center=2.60*s,depth=3.79
      // A dark inset under each seat bank suggests occlusion at the feet.
      box(0x393533,x,y+.034,center,.88,.022,depth)
      const top=x-.245
      box(oak,top,y+.762,center,.42,.061,depth)
      patch('oak',top,y+.795,center,[0,0,-depth],[-.418,0,0],.89+.2*rand())
      box(0xd2894c,top+.206,y+.763,center,.014,.024,depth)
      box(0x5f341d,top,y+.593,center,.34,.034,depth)
      box(ink,top-.16,y+.672,center,.033,.132,depth)
      for(let j=0;j<=6;j++){
        const z=center+(j-3)*.625
        box(ink,x,y+.065,z,.84,.05,.064)
        box(ink,top,y+.416,z,.059,.69,.045)
        box(ink,x+.345,y+.386,z,.054,.613,.044)
        box(0x34383b,x+.21,y+.404,z,.36,.07,.036)
        if(j===6)continue
        const seatZ=z+.3125,seatX=x+.145
        box(0xa2572a,seatX,y+.458,seatZ,.361,.045,.527)
        box(oak,x+.359,y+.713,seatZ,.042,.413,.527,recline)
        patch('slats',x+.382,y+.713,seatZ,[0,0,-.525],[.036,.406,0],.86+rand()*.22)
        box(0xbd7543,x+.38,y+.917,seatZ,.054,.014,.517)
        // Keep the aisle seats free. Some interior seats are occupied by
        // readers, selected deterministically so changing views is stable.
        if(j>0&&j<5&&(i*19+j*7+s*13+variant*3+22)%11<2){
          const shirt=[0x445e68,0x9c4d43,0x779984,0xe2ded2,0xc49956,0x393d54][(j+i+(s+1)*2)%6]
          k.person(seatX,y+.035,seatZ,-Math.PI/2,shirt,'',true)
          if((i+j)%2===0)k.ell(0x382c2a,seatX+.174,y+1.23,seatZ,.18,.25,.175)
          for(const dir of sides)patch('page',top,y+.798,seatZ+dir*.089,[0,0,-.172],[-.232,0,0])
          continue
        }
        seats.push({x:seatX,z:seatZ})
        // The small props sit on the desks and leave all seats usable.
        if(rand()>.23)continue
        const v=seatZ+.09*(rand()-.5)
        const color=[0x994d50,0x356375,0x567d52,0x365780,0xf0c87d][(rand()*5)|0]
        if(rand()<.38){
          box(color,top,y+.81,v,.247,.025,.371)
          for(const dir of sides)patch('page',top,y+.825,v+dir*.089,[0,0,-.172],[-.232,0,0])
          box(ink,top+.132,y+.81,v,.012,.012,.151,-.13)
        }else{
          for(let b=0;b<1+(j%3);b++){
            box(0xfff3d7,top,y+.815+.042*b,v,.246,.036,.196,b*.07)
            box(b===0?0x50718e:color,top,y+.836+.042*b,v,.25,.006,.202,b*.07)
          }
        }
        if(rand()<.48){
          cyl(0xcadadf,top-.088,y+.904,v+.241,.075,.208,.075)
          cyl(color,top-.088,y+1.017,v+.241,.06,.025,.06)
        }
      }
      solid(x-.028,center,.887,depth)
    }
  }
  return function seat(x,z){
    let near,d2=1.38**2
    for(const at of seats){
      const d=(x-at.x)**2+(z-at.z)**2
      if(d<d2){near=at;d2=d}
    }
    return near
  }
}

let display
function smartScreen(k,x){
  // A wide display between two sliding green boards in the smart rooms.
  if(typeof document!=='undefined')display??=paint(1024,512,(c,w,h)=>{
    const bg=c.createLinearGradient(0,0,w,h)
    bg.addColorStop(0,'#092b43');bg.addColorStop(1,'#106e7e')
    c.fillStyle=bg;c.fillRect(0,0,w,h)
    c.font='bold 29px sans-serif';c.fillStyle='#b4ecdf';c.fillText('广东工业大学    /    智慧课堂',52,66)
    c.fillStyle='#ffffff';c.font='bold 68px sans-serif';c.fillText('正弦与余弦',50,221)
    c.font='italic 43px serif'
    for(const i of [0,1]){
      c.fillStyle=c.strokeStyle=i?'#6df3d1':'#ffcd72'
      c.fillText(i?'y = cos x':'y = sin x',56,318+i*63)
      c.lineWidth=7;c.beginPath()
      for(let j=0;j<=500;j++)c.lineTo(455+j,269-128*Math.sin(j*Math.PI/250+i*Math.PI/2))
      c.stroke()
    }
    c.lineWidth=3;c.strokeStyle='#ffffff92';c.beginPath()
    c.moveTo(433,269);c.lineTo(981,269);c.moveTo(455,92);c.lineTo(455,449);c.stroke()
  })
  k.box(ink,x,1.88,0,.118,1.97,3.84)
  const screen=new T.Mesh(new T.PlaneGeometry(3.72,1.86),new T.MeshBasicMaterial({map:display??null}))
  screen.rotation.y=Math.PI/2;screen.position.set(x+.062,1.88,0)
  k.group.add(screen)
}

function teachingWall(k,patch,half,variant){
  const {box,cyl,solid}=k,f=-half
  for(const s of sides){
    box(0xebeae1,s*(half-.132),1.821,0,.025,3.581,10.85)
    box(0x52575d,s*(half-.159),.12,0,.033,.18,10.82)
    const z=s*4.46
    box(ink,f+.291,2.75,z,.269,.522,.311)
    patch('grille',f+.432,2.75,z,[0,0,-.268],[0,.469,0])
    for(const t of [-1,1])box(0xc5b9a6,f+.182,1.48,z+t*.215,.05,.576,.385)
    patch('sheet',f+.212,1.48,z+.215,[0,0,-.367],[0,.532,0])
    patch('page',f+.212,1.48,z-.215,[0,0,-.367],[0,.532,0])
    box(ivory,f+.331,3.02,s*2.589,.161,.145,2.614)
    box(0x585d61,f+.336,2.94,s*2.589,.136,.031,2.43)
  }
  const width=variant===2?7.74:variant?4.35:3.69
  box(brass,f+.196,1.862,0,.102,1.973,width)
  if(variant===2)box(0x245441,f+.249,1.862,0,.012,1.89,width-.09)
  else patch('board',f+.251,1.862,0,[0,0,-width+.091],[0,1.89,0])
  box(brass,f+.262,1.864,0,.041,.042,width)
  box(0x9a8c72,f+.269,.883,0,.121,.046,width+.045)
  for(const z of [-.15,.04,.16])box(0xfff9d4,f+.31,.916,z,.018,.015,.081)
  box(0x4b7370,f+.289,.943,1.33,.07,.065,.176)
  if(variant===2)smartScreen(k,f+.394)
  box(ink,f+.198,3.12,0,.09,.268,.625)
  patch('dial',f+.247,3.12,0,[0,0,-.583],[0,.248,0])
  patch('focus',half-.15,2.46,0,[0,0,3.63],[0,.744,0])
  // The front lectern stays to the side of the central sight line.
  const x=f+.665,z=1.67
  box(0x76817d,x,.53,z,.623,.99,1.42)
  box(0xc1c8c2,x,.73,z,.67,.582,1.5)
  box(0xa56a37,x,1.036,z,.692,.044,1.51)
  patch('logo',x+.339,.762,z,[0,0,-.228],[0,.228,0])
  k.line(ink,[x,1.046,z-.61],[x-.097,1.32,z-.61],.01)
  k.ell(ink,x-.097,1.32,z-.61,.046,.069,.046)
  solid(x,z,.704,1.52)
  cyl(0x87979d,f+2.92,3.287,.0,.051,.684,.051)
  box(0xe7e4d6,f+2.92,2.995,0,.416,.138,.467)
  box(ink,f+2.71,2.995,0,.052,.092,.124)
  box(0x9bc9d2,f+2.68,2.995,0,.009,.07,.069)
}

function blindsAndCeiling(k,patch,width,variant){
  const {box,cyl}=k,half=width/2
  box(0xf6f6f2,0,3.622,0,width-.29,.022,10.77)
  for(const x of [-5.47,-1.89,1.89,5.47]){
    box(0xebe9e0,x,3.485,0,.283,.253,10.78)
  }
  for(const s of sides){
    const z=5.31*s,span=(half-2.68)/5
    box(0x697a80,0,3.34,z,10*span,.075,.076)
    box(0xe6e2d7,0,1.805,s*5.285,.31,3.61,.25)
    box(ink,0,2.62,s*5.06,.223,.41,.21)
    for(let i=0;i<10;i++){
      const x=(i-4.5)*span
      const h=(variant?1.27:1.64)+.17*Math.sin(i*1.44+s)+.1*s
      patch('blind',x,3.331-h/2,z,[span-.021,0,0],[0,h,0],.85+(i%3)*.066)
      box(0xadbdc3,x,3.33-h,z,span-.022,.029,.029)
    }
    box(0xdedfd9,0,3.406,4.32*s,width-.33,.393,.469)
    for(const x of [-6.65,-3.57,0,3.57,6.65]){
      patch('grille',x,3.395,4.08*s,[1.025,0,0],[0,.196,0])
    }
    for(const x of [-4.22,0,4.22]){
      const v=2.27*s
      cyl(0x548782,x,3.393,v,.028,.454,.028)
      cyl(0x40867f,x,3.16,v,.22,.126,.22)
      cyl(0x88b9ae,x,3.097,v,.154,.059,.154)
      for(let j=0;j<3;j++){
        const a=x*1.35+s+j*2*Math.PI/3
        box(0x69aa9e,x+.359*Math.cos(a),3.138,v-.359*Math.sin(a),.57,.023,.138,a,.13)
      }
    }
  }
  for(const z of [-3.42,0,3.42])for(const x of [-3.55,0,3.55,6.58]){
    box(0xc5cdce,x,3.535,z,1.44,.096,.282)
    for(const side of sides)box(0xffffff,x,3.475,z+side*.066,1.4,.046,.062)
  }
}

// Local +X runs from teaching wall to rear wall. The shell, windows and
// both pairs of doors belong to the exterior to avoid duplicated surfaces.
export function classroom(width,variant=0){
  const group=new T.Group()
  group.name='创谷教室 · 家具与人物'
  const k=hallKit(group,['阶梯教室','普通教室','智慧教室'][variant],0,0)
  const {patch,finish:finishDetails}=details(k.group)
  blindsAndCeiling(k,patch,width,variant)
  teachingWall(k,patch,width/2,variant)
  const seat=stepsAndDesks(k,patch,variant)
  k.finish();finishDetails()
  return {group,seat,blocked:(x,z,r=.235)=>k.blocked(x,z,r),height:variant?()=>0:tierHeight}
}
