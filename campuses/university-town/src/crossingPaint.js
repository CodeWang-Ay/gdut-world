// Plan in metres, relative to the centre of 挑战路 × 环教北路.
// The east arm is level, the west arm drifts north towards the stadium.
import {challengeTracks,westTurn,eastTurn,lakeDrive,libraryJunction,libraryTables,speedTables,tableDepth} from './crossingPlan.js'
import {randomSource} from './materials.js'

const ivory='#faf7e9',yellow='#f3ca7a',blue='#249ed8'
const drawPath=(c,d,color,width)=>{
  const path=new Path2D(d)
  if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke(path)}
  else{c.fillStyle=color;c.fill(path)}
}
function zebra(c,x,z,n,turn){
  c.save();c.translate(x,z);c.rotate(turn)
  // Local +Z points away from the junction. The pale apron and speed
  // table sit behind a row of individual bars, never across a cycleway.
  const w=n*.68
  c.fillStyle='#ddd8c9';c.fillRect(-w/2,4.48,w,1.82)
  c.fillStyle=ivory
  c.fillRect(-w/2,0,w,.22)
  for(let i=0;i<n;i++)c.fillRect(-w/2+.155+i*.68,.15,.37,4.46)
  c.fillStyle='#ece8da'
  for(let i=0;i<5;i++)c.fillRect(-w*.47+i*w*.194,5.38,w*.157,.12)
  c.restore()
}
function table(c,x,z,w,turn){
  c.save();c.translate(x,z);c.rotate(turn)
  const box=(color,a,b,l,d)=>{c.fillStyle=color;c.fillRect(a,b,l,d)}
  box('#35383e',-w/2,-tableDepth,w,tableDepth*2)
  c.beginPath();c.rect(-w/2,-tableDepth,w,tableDepth*2);c.clip()
  for(let u=-w/2-1.34;u<w/2;u+=1.82)
    drawPath(c,`M${u} -1.24h.94l.78 2.48h-.94Z`,'#ecb662')
  box('#22273564',-w/2,.92,w,.31);box('#fff0bd68',-w/2,-1.2,w,.16)
  for(let i=-w/2+.2;i<w/2;i+=.91)box('#2a2f36ad',i,0,.09,.09)
  c.restore()
}
export function paintLakeDrive(c,detail=true){
  const {length,tables}=lakeDrive
  const rnd=randomSource(135)
  c.save()
  c.fillStyle='#718087';c.fillRect(-4.5,0,9,length)
  for(const side of [-1,1]){
    const x=side<0?-7.65:4.5,w=side<0?3.15:2
    if(detail)paving(c,x,0,w,length,rnd)
    else{c.fillStyle='#c9c2ae';c.fillRect(x,0,w,length)}
    c.fillStyle='#b45c429e';c.fillRect(side*5.56-.85,0,1.7,length)
    c.fillStyle=ivory;c.fillRect(side*3.98-.07,0,.14,length)
    c.save();c.translate(side*2.23,tables[0].z+7)
    if(side<0)c.rotate(Math.PI)
    drawPath(c,'M-.13 2V-1H-.57L0 -2.3L.57 -1H.13V2Z',ivory)
    c.restore()
  }
  c.fillStyle=ivory
  for(let z=1.5;z<length-2.7;z+=6)c.fillRect(-.08,z,.16,2.7)
  for(const {x,z,width,angle} of tables){
    c.fillStyle=yellow
    for(const d of [3.4,4.2,5])c.fillRect(-4,z-d,8,.18)
    table(c,x,z,width,angle)
  }
  if(detail)drains(c,[[-4.18,7],[4.18,30],[-4.18,48],[4.18,67]],[[1,27],[-1,61]])
  c.restore()
}
function bike(c,x,z,angle){
  c.save();c.translate(x,z);c.rotate(angle)
  c.lineJoin='round';c.lineCap='round'
  c.strokeStyle=ivory;c.lineWidth=.105
  for(const a of [-.58,.58]){
    c.beginPath();c.arc(a,0,.385,0,Math.PI*2);c.stroke()
  }
  drawPath(c,'M-.58 0H0L.39 -.51H-.25ZM0 0L-.31 -.68M-.48 -.68H-.19M.58 0L.32 -.8H.58',ivory,.102)
  c.restore()
}
function paving(c,x,z,w,h,rnd){
  c.fillStyle='#aaa9a3';c.fillRect(x,z,w,h)
  c.save();c.beginPath();c.rect(x,z,w,h);c.clip()
  for(let j=0;j<h/.64;j++)for(let i=-1;i<w/1.08;i++){
    c.fillStyle=['#cdccc6','#d5d1c8','#c9cac8','#cfcdc4','#c8c8c4'][Math.floor(5*rnd())]
    c.fillRect(x+(i+j%2*.5)*1.08+.014,z+j*.64+.012,1.05,.614)
  }
  c.restore()
}
function drains(c,grates=[[4.38,-18],[4.4,-34],[-4.45,-36],[7.2,-9.8,-.64],[-7.4,-9.4,.65],
    [30.3,-4.49,1.57],[30.3,4.55,1.57],[-5.99,26],[6.03,26]],
  covers=[[0,-37],[-2.91,-12.6],[1,-12.5],[1.2,-1],[-1,10.1],[1,27],[-3.6,22],[3.6,22],[-18,-21],
    [-24,-16],[-10,-32],[20.4,-7.3],[8,12.6],[-11,2.8],[21.9,23.7]]){
  for(const [x,z,a=0] of grates){
    c.save();c.translate(x,z);c.rotate(a)
    c.fillStyle='#a4a7a4';c.fillRect(-.32,-.52,.64,1.04)
    c.fillStyle='#283740';c.fillRect(-.24,-.44,.48,.88)
    c.fillStyle='#657178'
    for(let j=-.34;j<.4;j+=.13)c.fillRect(-.23,j,.46,.04)
    c.restore()
  }
  for(const [x,z] of covers){
    c.beginPath();c.arc(x,z,.48,0,Math.PI*2)
    c.fillStyle='#454f56';c.fill()
    c.strokeStyle='#a2a9a7';c.lineWidth=.095;c.stroke()
    for(let i=-.22;i<.32;i+=.13){c.fillStyle='#687076';c.fillRect(x-.28,z+i,.56,.035)}
  }
}

// Both ends of 挑战路 have the same 13 m approach and tree-lined brick
// islands. Keep their tangent points, lane colour and cycle stencils together.
function cycleLane(c,lane){
  drawPath(c,lane,blue)
  drawPath(c,lane,'#f4f3dc',.11)
}
export function paintChallengeTracks(c,detail=true){
  for(const [i,[l,start,r,end]] of challengeTracks.entries()){
    c.fillStyle=blue
    c.fillRect(l,start,r-l,end-start)
    if(!detail)continue
    for(const x of [l,r-.065]){
      c.fillStyle=ivory
      c.fillRect(x,start,.065,end-start)
    }
    for(let z=start+20;z<end;z+=35)bike(c,(l+r)/2,z,i===0?Math.PI:0)
  }
}
function challengeTurns(c,library=false){
  const {west,east,north}=libraryJunction
  const reach=library?north:50
  const left=library?`H${-west}V6.95H-24`:'L-39 1.45V4.8L-24 6.4'
  const right=library?`H24L${east} 4.2V7.35Q27 8.62 23 8.62`:'H36V8.62H23'
  cycleLane(c,`M${westTurn.start} ${westTurn.out}${left} C-18 7 -16.5 10.5 -16.5 16V${reach}H-13.25V16Z`)
  cycleLane(c,`M${eastTurn.start} ${eastTurn.out}${right} Q18.15 8.62 18.15 14V${reach}H15V16Z`)
}
function turnBikes(c,dir=1){
  bike(c,-14.3,12.99*dir,-.74*dir)
  bike(c,15.73,12.94*dir,-.67*dir)
}

// The map and the close-up surface use the same curves. Keep joints,
// stencils and small ironwork out of the low-resolution navigation atlas.
export function paintCrossing(c,detail=true){
  c.save()
  c.lineCap='butt'
  const rnd=randomSource(8741)
  const path=(...args)=>drawPath(c,...args)
  function plaza(x,z,w,h){
    if(detail)paving(c,x,z,w,h,rnd)
    else{c.fillStyle='#cecdc4';c.fillRect(x,z,w,h)}
  }
  plaza(-30,-41,25.5,36)
  plaza(5,-41,25,36)
  plaza(-30,4,24,12)
  plaza(6,4,30,12)
  plaza(-30,16,16.75,34)
  plaza(15,16,10,34)
  // The western car-park throat passes between the two sections of paving.
  path('M-30 24.7H-6.5V31.25H-30Z','#bdb5a7')
  path('M-42 -9.65L-20 -8.6V2.8L-42 4.4Z M30 -8L42 -6.95V6.95L36 8H30Z','#d3cabb')
  // Curved corners of the motor lane. Widen back to the existing
  // 13-metre carriageway behind the south crossing.
  const road=`M-4.5 -41H4.5L4.9 -17 C4.9 -10.3 9 -5.15 17.8 -5.15H27L42 -3.8V3.8L27 5.15H18.2 ${eastTurn.back}V50H-6.5V16 ${westTurn.out}L-42 1.108V-6.492L-18 -6.2 C-10.6 -5.95 -4.86 -9.1 -4.86 -17Z`
  const ash=c.createLinearGradient(0,-41,0,50)
  for(const [p,col] of [[0,'#57636b'],[.21,'#515f69'],[.47,'#485560'],[.7,'#535f68'],[1,'#626f77']])ash.addColorStop(p,col)
  path(road,ash)
  for(const side of [-1,1]){
    const edge=c.createLinearGradient(26*side,0,42*side,0)
    edge.addColorStop(0,'#71808700');edge.addColorStop(1,'#718087')
    c.save();c.clip(new Path2D(road));c.fillStyle=edge
    c.fillRect(26*side,-9,16*side,16);c.restore()
  }
  // Widening from the two existing blue strips below the overpass.
  const lanes=[
    'M-4.62 -41L-4.85 -17 C-4.85 -9.1 -10.6 -5.95 -18 -6.2L-30 -6.35V-9.7L-21 -9.6 Q-12.35 -9.5 -12.35 -16.6V-29 Q-8.43 -30.2 -8.46 -34V-41Z',
    'M4.62 -41H8.46 C8.46 -35 10.95 -34 10.95 -29V-17 C10.95 -12.7 15.5 -8.65 20 -8.65H29V-5.15H17.8 C9 -5.15 4.9 -10.3 4.9 -17Z',
  ]
  for(const lane of lanes)cycleLane(c,lane)
  challengeTurns(c)
  // Continuous east cycle track along the north plaza.
  path('M-16.5 24.7H-13.4M-16.5 31.25H-13.4',ivory,.13)
  // Three pedestrian crossings, each with its own line and black/gold hump.
  zebra(c,0,9.65,19,0)
  zebra(c,15.15,0,15,-Math.PI/2)
  zebra(c,-15.5,-1.16,14,Math.PI/2+.064)
  for(const {x,z,width,angle} of speedTables)table(c,x,z,width,angle)
  path('M0 -41V-38 M0 -32V-27.5 M0 -21.5V-16 M0 19.1V24.5 M0 31V35.5 M0 42V50 M24.8 0H28.4 M31.4 0H35 M39 0H42 M-42 -2.692L-39 -2.5 M-34 -2.18L-30 -1.92 M-27 -1.73L-25 -1.6',yellow,.15)
  path('M-4.8 -16H0 M-4.72 -37L-4.83 -16',ivory,.17)
  path('M-5.99 19V50M5.99 19V50 M31 -4.23L42 -3.28 M31 4.23L42 3.28 M-42 -5.97L-25 -5.75 M-42 .59L-25 2.58',ivory,.12)
  // Broken turn guides converge on the incoming yellow centre lines.
  c.save();c.setLineDash([2.2,2.55])
  for(const d of ['M0 -13.6Q-1.92 -5.3 -14.7 -1.28','M0 -13.6Q3 -.8 19 0','M13.7 0Q6.3 .56 1.9 9','M-14 -1.38Q-6.1 .57 -3 8.88'])path(d,yellow,.15)
  c.restore()
  path('M-.4 -11.72L0 -13.87L.38 -11.7 M12 -.37L14.18 0L11.94 .25',yellow,.17)
  if(detail){
    for(const x of [-14.875,16.575]){
      bike(c,x,40,x<0?Math.PI:.02)
      path(`M${x-1.45} 49.5h2.9`,ivory,.24)
    }
    turnBikes(c)
    for(const [x,z,a] of [[-10.48,-19.1,.73],[7.97,-19,-.78],[30.09,7.21,.84],[-33.5,3.1,.06]])bike(c,x,z,a)
    for(const [x,z] of [[28.5,-6.9],[35.53,6.89]]){
      path(`M${x} ${z-1.49}v2.98`,ivory,.23)
      c.save();c.translate(x-.74,z);c.rotate(Math.PI/2)
      c.fillStyle=ivory;c.font='bold 0.65px sans-serif';c.textAlign='center';c.fillText('STOP',0,.2);c.restore()
    }
    drains(c)
  }
  c.restore()
}

// The library has a T instead of a fourth arm. Draw it in exactly the
// same local frame as the south approach, then mirror the whole surface.
export function paintLibraryCrossing(c,detail=true){
  c.save()
  c.lineCap='butt'
  const {west,east,north}=libraryJunction
  const path=(...args)=>drawPath(c,...args)
  const rnd=randomSource(647)
  for(const [x,z,w,h] of [[-west,-7.35,west+east,3.55],[-23,5,16.5,11],[6.5,5,18.5,11]]){
    if(detail)paving(c,x,z,w,h,rnd)
    else{c.fillStyle='#cecdc4';c.fillRect(x,z,w,h)}
  }
  const road=`M${westTurn.start}V${north}H6.5V16 ${eastTurn.out}H24L${east} 4.2V-4.2H1 Q-6 -4.2 -13 -3.8H${-west}V3.8H-19 ${westTurn.back}Z`
  const ash=c.createLinearGradient(0,0,0,north)
  ash.addColorStop(0,'#485560');ash.addColorStop(.52,'#535f68');ash.addColorStop(1,'#626f77')
  path(road,ash)
  c.save();c.clip(new Path2D(road))
  for(const x of [-west,east]){
    const fade=c.createLinearGradient(x,0,x-Math.sign(x)*8,0)
    fade.addColorStop(0,'#718087');fade.addColorStop(1,'#71808700')
    c.fillStyle=fade;c.fillRect(x,-5,-Math.sign(x)*8,11)
  }
  c.restore()
  challengeTurns(c,true)
  zebra(c,0,9.65,19,0)
  zebra(c,15.15,.47,14,-Math.PI/2)
  zebra(c,-15.5,0,11,Math.PI/2)
  for(const {x,z,width,angle} of libraryTables)table(c,x,z,width,angle)
  path(`M0 19.1V24.5 M0 28V${north} M-26 0H${-west} M25 .36L28.7 .2 M31.6 .1L${east} 0`,yellow,.15)
  path(`M-5.99 19V${north}M5.99 19V${north} M-25 3.28H${-west} M25 4.55L${east} 3.68 M${-west} -3.28H-25 M25 -3.68H${east}`,ivory,.12)
  c.save();c.setLineDash([2.2,2.55])
  path('M13.7 .47Q5.5 .6 1.9 9 M-14 0Q-6.1 .57 -3 8.88',yellow,.15)
  c.restore()
  if(detail){
    // Mirror the road layout but keep the cycle stencils upright.
    c.save();c.scale(1,-1)
    turnBikes(c,-1)
    for(const x of [-14.875,16.575]){
      bike(c,x,-29,x<0?Math.PI:0)
      path(`M${x-1.44} ${.48-north}h2.88`,ivory,.24)
    }
    bike(c,-24.6,-5.56,0);bike(c,29.6,-6.26,0)
    c.restore()
    drains(c,[[5.99,26],[-5.99,26]],[[1.2,1],[-3.6,22],[3.6,22],[8,12.6]])
  }
  c.restore()
}
