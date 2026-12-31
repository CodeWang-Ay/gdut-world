// Facing the lake (+z), +x west. The origin is the centre of the round reading room.
import {arc,pi,TAU} from './mesh.mjs'

const floors=[.55,7.75,13.15,18.55,23.95,29.35]
const [ground,lobby,hall,reading,terrace,sky]=floors
const ivory='#eee9e0',stone='#d8d2c8',white='#f9f7ee',tile='#ded9cd',
  charcoal='#35464c',silver='#9fa9aa',glass='#4c707e',brass='#b89a71'
const rect=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
const stairHole=rect(21.5,16,3.6,12)
const glasses=['#587882','#557383','#476d79','#64818a','#577680','#557985']

export function library(api){
  const {group,frame,block,box,quad,beam,rod,poly,prism,disc,ring,label,indoorPlant}=api
  const part=s=>group('图书馆 · '+s)
  part('北入口大阶梯与广场')
  block(0,4.5,120,101)
  block(0,-55,37,21)
  for(const s of [-1,1])block(s*66,0,14,11)

  function deck(p,y,t,holes=[],top=tile){
    prism(p,y-t,y,top,holes)
    poly(p,y-t,ivory,holes)
  }
  // A flight runs from the local +z end to the -z end. Rails stop at landings.
  function stairs(x,z,a,width,run,y0,y1,count,flights,rails=[]){
    const n=count/flights,rise=(y1-y0)/count,step=(run-(flights-1)*1.2)/count
    frame(x,z,a,()=>{
      let start=0
      for(let j=0;j<flights;j++){
        const h=y0+j*n*rise,end=start+n*step
        for(let k=0;k<n;k++){
          const y=h+(k+1)*rise,t=start+(k+.5)*step
          box(0,y-.23,-t,width,.46,step,k%2?'#dad5ca':'#d6d1c6')
        }
        const y=h+n*rise
        if(j<flights-1)box(0,y-.23,-end-.6,width,.46,1.2,stone)
        for(const u of rails){
          const extra=j<flights-1?1.2:0
          beam([u,h+1,-start],[u,y+1,-end],.045,charcoal)
          if(extra)beam([u,y+1,-end],[u,y+1,-end-extra],.045,charcoal)
          for(let m=0;m<=4;m++)rod(u,h+.5+(y-h)*m/4,-start-(end-start)*m/4,.031,1,silver,6)
          if(width>8&&Math.abs(u)>width/2-1){
            const side=[[u,y0-.06,-start],[u,h+.24,-start],[u,y+.24,-end],[u,y0-.06,-end]]
            quad(...side,stone)
            if(extra)box(u,(y+.24+y0)/2,-end-extra/2,.15,y+.24-y0,extra,stone)
          }
        }
        start=end+1.2
      }
    })
  }
  // The lake walk crosses the forecourt in front of the seating steps.
  const paving='#cececa'
  box(0,.05,57.2,128,.12,5.5,paving)
  box(0,.08,64,29,.11,9,paving)
  for(const s of [-1,1]){
    box(s*62,.05,51,4,.12,7,paving)
    for(const z of [63.9,65.7]){
      box(s*8.2,.31,z,11.4,.35,.84,stone)
      box(s*8.2,.515,z,11.46,.06,.88,'#926f61')
    }
  }
  stairs(0,55,0,17,1.8,.1,ground,3,1)
  box(0,ground/2,48.6,17,ground,9.2,tile)
  // Three lower flights meet at a continuous landing. Only the outside two
  // continue to the doors, on either side of the stepped planting beds.
  const mid=(ground+lobby)/2
  function bed(x,width,z,y0,y1){
    for(let k=0;k<3;k++){
      const top=y0+(k+1)*(y1-y0)/3,t=z-1.9-3.8*k
      const curb=top-.82
      box(x,(curb+ground)/2,t,width,curb-ground,3.8,stone)
      box(x,curb+.5,t,width-.12,1,3.68,['#56793f','#73914d','#53743c'][k])
    }
  }
  box(0,mid-.23,32,13.5,.46,1.2,stone)
  stairs(0,44,0,4.1,11.4,ground,mid,20,1,[-1.96,1.96])
  bed(0,5.2,31.4,mid,lobby)
  for(const s of [-1,1]){
    stairs(s*4.65,44,0,4.1,11.4,ground,mid,20,1,[-1.96,1.96])
    stairs(s*4.65,31.4,0,4.1,11.4,mid,lobby,20,1,[-1.96,1.96])
    bed(s*2.325,.55,44,ground,mid)
    bed(s*7.31,1.22,44,ground,mid)
    box(s*7.31,(mid+ground)/2,32,1.22,mid-ground,1.2,stone)
    bed(s*7.31,1.22,31.4,mid,lobby)
    stairs(s*72,0,-s*pi/2,10,20,.1,lobby,42,2,[-4.8,4.8])
    for(const x of [3.2,7.45]){
      box(x*s,1.02,49,.32,.94,.32,charcoal)
      box(x*s,1.44,49,.34,.24,.34,'#fff3c4')
    }
  }
  stairs(0,-65,pi,16,30,.1,hall,72,3,[-7.85,-3,3,7.85])
  for(const s of [-1,1]){
    for(let k=0;k<6;k++){
      const h=hall*(k+1)/6
      box(s*12.5,h/2,-62.5+5*k,9,h,5,'#ccc4b7')
      box(s*12.5,h+.02,-62.5+5*k,8.2,.04,4.3,'#7c995d')
    }
  }

  // The 24-hour study room also has a separate entrance on the lake front.
  stairs(33.75,45.8,0,4.7,1.8,.1,ground,3,1)
  box(33.75,ground+2.97,43.6,3.8,.59,.18,charcoal)
  label(33.75,ground+2.97,43.72,3.75,.55,'24 小时自习室',charcoal,white)

  // A straight ribbon of wall, split into panes with an overhanging upper spandrel.
  function facade(x,z,a,w,y,h,entry=0){
    frame(x,z,a,()=>{
      const light=y===ground?3.32:2.78
      const top=y+h+1.08
      box(0,(y+light+top)/2,0,w,top-y-light,1.16,ivory)
      box(0,top-.08,0,w+.025,.16,1.2,white)
      box(0,y+light-.07,-.14,w,.14,1.21,stone)
      if(y>ground&&!entry)box(0,y+.49,-.5,w,.98,.22,ivory)
      if(w>4){
        const lip=top-y-light
        for(let i=1;i<6;i++){
          const q=y+light+lip*i/6
          quad([-w/2,q,.59],[w/2,q,.59],[w/2,q+.016,.59],[-w/2,q+.016,.59],stone)
        }
        for(let i=4;i<w;i+=4){
          const x=i-w/2
          quad([x,y+light,.59],[x+.02,y+light,.59],[x+.02,top,.59],[x,top,.59],stone)
        }
      }
      function band(u,v){
        let count=Math.max(1,Math.round((v-u)/1.48))
        let low=y+(y===ground?0:.97),high=y+light-.1
        if(entry)low=y
        const pane=(x0,x1,b,t,d,c)=>quad([x0,b,d],[x1,b,d],[x1,t,d],[x0,t,d],c)
        for(let j=0;j<count;j++){
          const x0=u+(v-u)*j/count,x1=u+(v-u)*(j+1)/count
          pane(x0,x1,low,high,-.45,glasses[j%6])
          pane(x0-.045,x0+.045,low,high,-.41,charcoal)
        }
        pane(u,v,high-.1,high,-.4,charcoal)
        if(y===ground)pane(u,v,y+2.47,y+2.55,-.4,charcoal)
      }
      if(entry){
        band(-w/2,-entry/2)
        band(entry/2,w/2)
      }else band(-w/2,w/2)
    })
  }
  // Floor plates step back at different rates to either side of the atrium.
  part('东西两翼与退台横窗')
  for(const s of [-1,1]){
    const spans=s<0?[[59,52],[46,48],[46,42],[51,37]]:[[59,44],[46,39],[51,34],[51,31]]
    for(let i=0;i<4;i++){
      const [w,z]=spans[i],y=floors[i],h=floors[i+1]-y
      const south=[54,54,50,46][i],rear=[-43,-43,-42,-40][i]
      const p=[[8.5,z],[w,z],[w,6],[south,6],[south,rear],[8.5,rear]].map(([x,Z])=>[s*x,Z])
      if(i===1)p.splice(3,1,[s*52,6],[s*52,-5],[s*54,-5])
      deck(p,y,i?.52:.55,i>=2&&s===1?[stairHole]:[])
      if(i===3)deck(p,terrace,.5,s===1?[stairHole]:[],'#c6cacb')
      else {
        // Terrace of the larger lower plate covers the recessed wall above it.
        const outline=p.slice()
        if(i===0)outline.splice(3,1,[s*52,6],[s*52,-5],[s*54,-5])
        deck(outline,y+h-.045,.44,i&&s===1?[stairHole]:[],'#c6cacb')
      }
      facade(s*(w+8.5)/2,z,0,w-8.5,y,h,!i&&s>0?3.8:0)
      facade(s*w,(z+6)/2,-s*pi/2,z-6,y,h)
      facade(s*(w+south)/2,6,w<south?0:pi,Math.abs(w-south),y,h)
      facade(s*(south+8.5)/2,rear,pi,south-8.5,y,h)
      if(i<2){
        facade(s*south,(rear-5)/2,-s*pi/2,-5-rear,y,h)
        if(!i)box(s*51.8,3.5,0,.36,7,11,stone)
      }else facade(s*south,(rear+6)/2,-s*pi/2,6-rear,y,h)
      for(let x=16;x<w-4;x+=8.5)for(let u=rear+7;u<z-3;u+=8.5){
        if(Math.abs(x-25)<1&&Math.abs(u)<8)continue
        box(s*x,y+h/2,u,.75,h,.75,'#d5d1c8')
      }
      // Atrium openings and the recessed, glazed sides flanking the entrance stair.
      facade(s*8.5,(z+20)/2,s*pi/2,z-20,y,h)
      facade(s*8.5,(rear-18)/2,s*pi/2,-rear-18,y,h)
      if(i===0)box(s*8.5,y+h/2,1,.4,h,38,stone)
      else{
        box(s*8.5,y+h-.92,1,.6,1.84,38,ivory)
        for(const zz of [-16,-8,0,8,16])box(s*8.5,y+h/2,zz,.7,h,.7,ivory)
        if(i>=2)balcony(s*8.48,y,0,32,pi/2)
      }
    }
    // Raised side portals extend beyond the recessed staircase.
    box(s*52.06,lobby-.29,0,.12,.53,10,stone)
    box(s*53.7,lobby+3.62,0,1.25,1.4,10,ivory)
    for(const z of [-5,5])box(s*53.7,lobby+1.5,z,.94,3,.5,ivory)
  }
  function balcony(x,y,z,w,a=0){
    frame(x,z,a,()=>{
      box(0,y+.49,0,w,.98,.1,'#73949c')
      box(0,y+1,0,w,.05,.16,charcoal)
      for(let k=0;k<=w;k+=2)box(k-w/2,y+.5,0,.05,1,.14,silver)
    })
  }
  part('中庭挑廊与观光电梯')
  deck(rect(0,1,17,38),lobby,.55)
  for(const y of [hall,reading,terrace]){
    deck(rect(0,19.5,17,7),y,.7)
    deck(rect(0,-18,17,4),y,.7)
    box(0,y-.22,22.8,17,2.42,.46,'#b5a693')
    balcony(0,y,16,17)
    for(const s of [-1,1])balcony(s*6,y,-16,5)
  }
  deck(rect(0,-27.5,17,15),hall,.6)
  deck(rect(0,-26,17,12),reading,.55)
  deck(rect(0,-26,17,12),terrace,.55)
  for(const y of [reading,terrace])facade(0,-32,pi,17,y-5.4,5.4,y===reading?7:0)
  for(let i=1;i<=5;i++){
    const y=floors[i]
    box(0,y+2.65,-15.7,5.76,5.3,3.4,'#325f70')
    for(const x of [-2.87,-1.43,0,1.43,2.87])box(x,y+2.7,-13.95,.115,5.4,.18,charcoal)
    for(let j=0;j<4;j++)box(0,y+j*1.35,-13.94,5.84,.11,.15,charcoal)
    for(const x of [-1.4,1.4]){
      box(x,y+1.14,-13.91,1.78,2.28,.23,'#608089')
      box(x,y+1.14,-13.78,.045,2.28,.06,charcoal)
      box(x,y+2.45,-13.81,.4,.21,.1,charcoal)
    }
    label(0,y+2.87,-13.76,.68,.46,(i+1)+'F',charcoal,white)
  }
  // Level access through the centre of the north doors.
  for(const s of [-1,1]){
    const x=s*5.4
    box(x,lobby+1.65,18,6.15,3.3,.13,glass)
    for(let i=0;i<5;i++)box((2.34+1.53*i)*s,lobby+1.65,18,.09,3.3,.23,charcoal)
    for(let i=0;i<3;i++){
      box(s*(1.72+i*1.35),lobby+.48,15,.32,.96,1.35,silver)
      box(s*(1.72+i*1.35),lobby+.98,15,.34,.07,1.36,charcoal)
    }
    indoorPlant(s*6.95,lobby,15.6,1.4)
  }
  box(0,lobby+3.62,18,17,.66,.3,charcoal)
  label(0,lobby+3.62,18.17,4.7,.62,'图书馆    LIBRARY',charcoal,white)
  // Check-in counter and book return terminals, off the central through path.
  for(const s of [-1,1]){
    const x=s*5.45
    box(x,lobby+.47,-7.9,4.28,.94,.99,'#b09378')
    box(x,lobby+.98,-7.9,4.47,.1,1.08,white)
    box(x,lobby+.12,-7.9,4.32,.15,1.02,charcoal)
    for(const d of [-1,1]){
      box(x+d,lobby+1.16,-7.92,.075,.26,.1,charcoal)
      box(x+d,lobby+1.36,-7.92,.58,.36,.088,charcoal)
      box(x+d,lobby+1.36,-7.85,.53,.32,.02,glass)
    }
    label(x,lobby+.56,-7.38,2.56,.4,s>0?'借还服务':'馆藏检索','#b09378',white)
  }
  ring(0,0,6,.13,lobby+.012,brass)
  ring(0,0,5.7,.036,lobby+.014,brass)
  disc(0,0,4.85,lobby+.012,'#cbb090')
  for(let i=0;i<16;i++){
    const a=TAU*i/16
    box(5.35*Math.sin(a),lobby+.023,5.35*Math.cos(a),.1,.01,.38,ivory,-a)
  }

  part('交通核心与架空阅读层')
  for(const s of [-1,1])for(const k of [-1,1]){
    const x=s*25,z=k*18
    box(x,(sky+5.5+lobby)/2,z,3,sky+5.5-lobby,11,ivory)
    for(const y of floors.slice(1)){
      box(x-s*1.56,y+1.2,z,.18,2.4,2.3,silver)
      box(x-s*1.7,y+1.2,z,.1,2.4,.05,charcoal)
    }
  }
  for(let i=1;i<5;i++){
    const y=floors[i]
    stairs(21.5,22,0,3.55,12,y,floors[i+1],30,2,[-1.68,1.68])
    box(21.5,y+2.91,22.3,2.4,.54,.08,charcoal)
    for(const x of [20.5,22.5])rod(x,y+3.8,22.3,.02,1.55,charcoal,6)
    label(21.5,y+2.91,22.37,2.35,.5,'上行   '+(i+2)+'F',charcoal,white)
  }
  for(const y of floors.slice(2)){
    for(const x of [19.7,23.3])balcony(x,y,16,12,pi/2)
  }
  for(const s of [-1,1]){
    box(s*8.5,terrace+.48,0,.32,.96,32,white)
    for(const x of [18,36])for(const z of [-13.5,-4.5,4.5,13.5])
      rod(s*x,terrace+2.7,z,.61,5.4,'#c5c6c1')
    // Bring the northern pair just inside the shorter west terrace.
    for(const z of [-34.5,-22.5,22.5,30.2])rod(s*9.15,terrace+2.7,z,.62,5.4,'#c5c6c1')
  }

  part('六层环形阅览室与屋面')
  const circle=(r,n=160)=>arc(0,0,r,0,TAU,n).slice(0,-1)
  deck(circle(42.55),sky,1.12,[circle(16.85,80),stairHole],ivory)
  deck(circle(42.55),35.95,.8,[circle(16.85,80)],'#e8ebeb')
  prism(circle(22.45),35.95,36.09,'#61c7bc',[circle(17.07,80)])
  ring(0,0,22.4,.14,36.10,'#459b99',160)
  ring(0,0,35.9,.7,36.04,silver,160)
  for(const r of [17,42.4]){
    ring(0,0,r,.22,36.08,white,160)
    ring(0,0,r,.2,sky+.012,silver,160)
  }
  for(let i=0;i<80;i++){
    let a=TAU*i/80
    frame(0,0,a,()=>{
      box(32.36,35.962,0,19.72,.023,.05,'#c3c6c7')
      box(19.75,36.10,0,5.2,.016,.038,'#8ed4ce')
      if(i%10===0){
        box(28.5,36.09,0,1.72,.28,1.95,silver)
        box(28.5,36.3,0,1.41,.14,1.64,white)
      }
    })
  }
  for(const [r,n,s] of [[41.62,160,1],[17.51,80,-1]]){
    for(let i=0;i<n;i++){
      const a=TAU*i/n,w=2*r*Math.sin(pi/n),b=r*Math.cos(pi/n)
      frame(b*Math.sin(a),b*Math.cos(a),-a,()=>{
        const c=glasses[i%6]
        const pane=(l,h,d,color)=>quad([-w/2,l,d],[w/2,l,d],[w/2,h,d],[-w/2,h,d],color)
        const clear=s===1&&(i<3||i>n-3)
        const sill=clear?.55:.88
        pane(sky,sky+sill,0,c)
        pane(sky+(clear?2.75:2.16),35.15,0,c)
        for(const y of [sill,2.75,4.7])box(0,sky+y,0,w,.072,.12,charcoal)
        box(-w/2,sky+2.9,0,.108,5.8,.16,charcoal)
        if(!clear&&(i%4===0||i%4===1)){
          box(0,sky+2.16,0,w,.067,.11,charcoal)
          quad([-w/2,sky+.91,s*.3],[w/2,sky+.91,s*.3],[w/2,sky+2.14,0],[-w/2,sky+2.14,0],c)
          box(0,sky+.91,s*.3,w,.082,.1,charcoal)
        }else if(!clear&&i%4===2)pane(sky+sill,sky+2.16,0,c)
      })
    }
  }
  ring(0,0,19.73,4.29,sky+.016,'#c09a6c',144)
  for(const r of [21.85,39])ring(0,0,r,.14,35.13,'#fff4cb',144)
  for(let i=0;i<72;i++){
    const a=TAU*i/72
    box(30.3*Math.cos(a),35.105,30.3*Math.sin(a),14,.08,.12,'#fff7dc',a)
  }
  for(const s of [-1,1]){
    for(const z of [-13.5,-4.5,4.5,13.5])for(const x of [18.8,36]){
      rod(s*x,sky+2.9,z,.58,5.8,'#c9c7bf')
      rod(s*x,sky+.055,z,.605,.11,charcoal)
    }
    for(const z of [-34.5,-22.5,22.5,30.2])rod(s*9.15,sky+2.9,z,.58,5.8,'#c9c7bf')
  }

  part('书架与阅览桌')
  function desk(x,y,z,a=0){
    frame(x,z,a,()=>{
      box(0,y+.76,0,3.4,.084,1.29,'#d8b589')
      for(const s of [-1,1]){
        for(const k of [-1,1])box(s*1.55,y+.36,k*.54,.06,.72,.06,charcoal)
        for(const u of [-1,0,1]){
          box(u,y+.43,s*.96,.48,.08,.44,'#d5b66a')
          box(u,y+.68,s*1.16,.48,.47,.07,'#e0c47f')
          for(const k of [-1,1])box(u+k*.202,y+.21,s*.96,.036,.42,.38,silver)
        }
      }
      box(.8,y+.82,.26,.52,.028,.35,white,.09)
    })
  }
  function shelf(x,y,z){
    box(x,y+1.02,z,3.42,2.04,.62,'#aa8e73')
    for(let i=0;i<6;i++)box(x,y+i*.395+.052,z,3.58,.064,.74,ivory)
    for(const u of [-1.72,0,1.72])box(x+u,y+1,z,.06,2,.73,ivory)
    const books=['#73898e','#b88c76','#929b78','#79849d','#d7c4a0']
    for(let j=0;j<5;j++)for(let k=0;k<8;k++){
      const h=.21+((k*3+j)%5)*.026
      const a=x+(k-3.5)*.42-.195,b=y+j*.395+.084
      for(const s of [-1,1]){
        const u=z+s*.335
        quad([a,b,u],[a+.39,b,u],[a+.39,b+h,u],[a,b+h,u],books[(k+3*j)%5])
      }
    }
  }
  for(let i=0;i<36;i++){
    const a=TAU*(i+.5)/36,x=Math.sin(a),z=Math.cos(a)
    if(Math.abs(38*x)<2||Math.abs(Math.abs(38*x)-36)<.8)continue
    desk(38*x,sky,38*z,-a)
  }
  for(const y of [lobby,hall,reading,sky]){
    for(const s of [-1,1]){
      for(const z of [-7,-3,1,5])shelf(s*30,y,z)
      for(const z of [-6,0,6])desk(s*25,y,z)
    }
  }
  for(const x of [14,19,23,28,37,42])for(const z of [30,35,40])desk(x,ground,z)
  for(const x of [-7,7]){
    indoorPlant(x,lobby,-10,1.6)
    indoorPlant(x,sky,35,1.9)
  }
}
