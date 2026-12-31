import {boundary,way,close,edge,offset,cos,sin,pi,arc,inside} from './mesh.mjs'
import meta from './osm_metadata.json' with {type:'json'}
import {gate} from './gate.mjs'

export const entry={x:-18.11,z:144.77,a:-.1275}
export const circle=[-30.01,51.95]
const white='#fff6dd',iron='#38585e',granite='#b6aba1'
export function grounds(api){
  const {group,frame,box,rod,poly,prism,walls,path,ring,disc,lanes,block,beam,label,rnd}=api
  const avenue=[]
  group('校界 · 沙盘底座')
  prism(boundary,-12.6,-11.25,'#466767')
  prism(boundary,-11.27,-10.58,'#efcd89')
  prism(boundary,-10.6,-1.31,'#e5decb')
  walls(boundary,-1.32,.01,'#9bba7c')
  poly(boundary,0,'#98b975')
  path(close(boundary),.44,.036,'#f2e0bf')
  group('校道 · 林荫道')
  function road(p,w,main=false,walk=false){
    // Keep footpaths and forecourt trim below the asphalt at junctions.
    // The gate has its own .115 m surface with lane markings above it.
    path(p,w+2.6,.043,'#d6c7b4')
    path(p,w+.35,.066,'#e7dfcb')
    path(p,w,walk?.079:main?.112:.108,walk?'#c6b19b':main?'#817e78':'#99938b')
    lanes.push([p,w/2+1.28])
    if(!walk)avenue.push([p,w/2+2.15,main?8:9.35])
  }
  for(const id of meta.ways.roads){
    if(id===731231063)continue
    const p=way(id)
    if(id===526808172)p.pop()
    if(id===731231056)p.shift()
    // Keep the west bend inside the re-entrant campus boundary.
    if(id===731231057)p.splice(2,0,[-105,-40])
    road(p,6.6)
  }
  const westJunction=[-363.7,-344]
  for(const id of meta.ways.north_roads){
    const p=way(id)
    if(id===530970364)p.shift()
    // Centre the narrow residential lanes between the modelled façades.
    if(id===731236104){
      p[1]=westJunction
      p.splice(5,0,[-343.52,-276],[-340.2,-265.3])
    }
    if(id===731236110)p[0]=westJunction
    if(id===731236105)p[6]=[-244,-323.61]
    if(id===731236107)p.splice(3,0,[-211.8,-395],[-208.6,-385])
    if(id===731236114)p[0]=[-318.2,-305.65]
    road(p,id===530970364?6.55:4.8,id===530970364)
  }
  road(way(731231062),3,false,true)
  road([[-18.11,144.77],circle],9,true)
  road([[-95.37,60.77],[-89,11],[-88,-38]],3.5,false,true)
  road([[-14,27],[-36,30],[-53,32],[-90,37]],5,false,true)
  road([[-105,-16],[-78,-20],[-22,-27],[10,-31]],4,false,true)
  road([[-167,55],[-99,47]],3.2,false,true)
  road([[-105,-16],[-157,-10],[-154,19],[-106,14]],2.8,false,true)
  road([[-37,-278],[38,-280]],3.1,false,true)
  road([[15,23],[22,19],[20,-26],[16,-69],[7,-70]],3.3,false,true)
  road([[15,23],[21,55],[72,46],[76,39]],3.2,false,true)
  road([[-38,-330],[-40,-335]],3.1,false,true)
  road([[-95,61],[-72,59],[-66,81]],2.7,false,true)
  for(const [x,z,w,d,a] of [[-36,21,46,24,-.115],[-52,-107,58,15,-.1288],[-37,-119,79,8,-.013],[-134,52,58,10,-.111],[2,-328,78,8,-.016],[-42,-331,63,6,0]]){
    frame(x,z,a,()=>{
      box(0,.04,0,w,.11,d,'#d3c4ad');block(0,0,w,d)
      for(let s of [-1,1])box(s*(w/2-.9),.097,0,.42,.012,d,'#b18977')
    })
  }
  // North-facing library forecourt, with a paved link right to the threshold.
  path([[-52,-115],[-51,-94]],13,.1,'#d1c3ad')
  path([[-30,52],[-35,10]],12,.101,'#d3c5b1')
  // Keep the frontages and pedestrian approaches clear of planting.
  for(const [x,z,w,d,a] of [[-103,-63.5,13,15,.12],[-141.6,57,16,12,-.12],[-135,46.6,15,9,-.10],[-141.5,19,13,11,-.096],[-124,105,13,6,-.105],[29.6,-119,13,9,.014]]){
    frame(x,z,a,()=>{
      box(0,.037,0,w,.123,d,'#c8baab')
      for(let s of [-1,1])box(s*(w/2-.135),.099,0,.25,.01,d,'#ae8b75')
      block(0,0,w,d)
    })
  }
  group('正门 · 东风东路')
  frame(entry.x,entry.z,entry.a,()=>{
    box(0,.048,4,28,.111,28,'#d2c9b5')
    box(0,.053,-43,9,.124,86,'#817e78')
    for(let s of [-1,1]){
      box(s*5.63,.063,-42,2.24,.137,65,'#b78b70')
      box(s*4.54,.121,-42,.16,.042,65,white)
      box(s*3.85,.123,-41,.105,.014,64,white)
      for(let k=0;k<6;k++)box(s*2.23,.124,-71+k*.66,3.88,.012,.32,white)
      for(let i=0;i<5;i++){
        const v=-16-i*12
        box(s*6.41,.15,v,.55,.3,.55,iron)
        rod(s*6.41,3.17,v,.088,6.12,iron,8,.053)
        beam([s*6.41,5.88,v],[s*5.82,6.3,v],.055,iron)
        box(s*5.57,6.29,v,.81,.122,.32,iron)
        box(s*5.55,6.22,v,.71,.045,.25,white)
      }
    }
    for(let i=0;i<12;i++)box(0,.125,-7.1-i*5.23,.11,.014,2.58,'#e0ded2')
    block(0,2,29,27)
    gate(api)
  })
  group('七号楼前 · 中央花坛')
  frame(...circle,entry.a,()=>{
    disc(0,0,16,.13,'#decbb1')
    for(let [r,w,c] of [[15.8,.34,'#997261'],[14.9,.19,white],[10.4,.42,'#b99b7d'],[8.7,.6,'#a47864']]) ring(0,0,r,w,.144,c)
    for(let i=0;i<32;i++)frame(0,0,pi*i/16,()=>box(0,.15,12.62,.105,.019,4.15,'#b99b84'))
    rod(0,.31,0,7.85,.42,'#b6a795',64)
    rod(0,.53,0,7.96,.15,'#fff2dc',64)
    disc(0,0,7.46,.613,'#668443')
    for(let i=0;i<92;i++){
      const a=i*2.4,r=Math.sqrt(rnd())*6.89
      rod(r*cos(a),.87,r*sin(a),.64,.68+rnd()*.36,i%3?'#688f42':'#85a946',7,.48)
    }
    for(let i=0;i<80;i++){
      const a=i*pi/40
      rod(7.03*cos(a),1.09,7.03*sin(a),.35,.39,i%5?'#dc6857':'#ffaf69',7,.19)
    }
    block(0,0,27,27)
    rod(0,.97,0,1.55,.9,granite,12)
    rod(0,2.43,0,.76,2.24,'#a76c55',8)
    rod(0,10.55,0,.144,16,'#d8dad1',12,.073)
    for(let i=0;i<12;i++){
      const pt=(j,y)=>[j*.31,y+.075*sin(j*.51),.206*sin(j*.83)]
      api.quad(pt(i,18.21),pt(i+1,18.21),pt(i+1,15.91),pt(i,15.91),'#d6352f')
    }
    label(.61,17.65,.23,.47,.46,'★','#d6352f','#ffdd55')
  })
  group('校道 · 长椅与路牌')
  for(let [x,z,a,t] of [[-40,72,-.12,'七号楼 ↑   田径场 →'],[1,-38,-.1,'← 图书馆   五号楼 ↑'],[-78,-110,-.11,'图书馆 →   北门 ↑'],[-46,-231,0,'← 学生宿舍   食堂 ↑'],[-45,-268,0,'北苑   ·   生活区'],[-68,52,-.12,'← 建筑与城市规划学院']]){
    frame(x,z,a,()=>{
      for(let u of [-1.22,1.22])box(u,1.26,0,.091,2.52,.091,iron)
      box(0,2,0,2.7,.85,.15,iron)
      label(0,2,.08,2.54,.68,t,'#1c6058',white)
      block(0,0,2.72,.23)
    })
  }
  for(let [x,z,a] of [[-49,35,-.13],[-55,36,-.13],[-11,63,1.46],[-83,-3,1.46],[-65,-104,-.13],[-72,-103,-.13],[-78,-303,-.02],[-56,-301,-.02],[-22,-325,0]]){
    frame(x,z,a,()=>{
      for(let s of [-1,1])box(s*.87,.36,0,.17,.62,.5,iron)
      for(let k=0;k<4;k++)box(0,.67,-.22+.15*k,2.25,.063,.13,'#ae7851')
      for(let k=0;k<3;k++)box(0,.79+k*.14,-.27,2.25,.114,.063,'#b68150')
      for(let s of [-1,1])box(s*.87,.81,-.31,.08,.88,.08,iron)
      block(0,0,2.4,.8)
    })
  }
  boulevard(api)
  return avenue
}

// The bridge deck connects two independent flights on either bank of Huanshi East Road.
export const bridgeX=-21.6, bridgeH=6.36
function boulevard(api){
  const {group,frame,box,rod,beam,label,block,lanes}=api
  const x=bridgeX,H=bridgeH
  group('环市东路 · 林荫分隔带')
  box(27.45,.012,-176.6,266.9,.111,48.8,'#d5c7b7')
  box(27.45,.046,-178,266.9,.088,32,'#777b7d')
  lanes.push([[[-106,-178],[161,-178]],23.5])
  for(let k=-3;k<=3;k++){
    if(k===0||Math.abs(k)===2){
      box(27.45,.202,-178+4*k,266.9,.25,k===0?1.2:.66,'#c8bebb')
      box(27.45,.42,-178+4*k,266.9,.46,k===0?.93:.48,'#5b8052')
    }else for(let i=-101;i<=158;i+=6.5)box(i,.109,-178+4*k,3,.018,.132,white)
  }
  for(let i=-95;i<161;i+=19){
    if(Math.abs(i-x)<6)continue
    rod(i,4.7,-178,.13,9.4,iron,8,.068)
    for(let s of [-1,1]){
      beam([i,8.65,-178],[i,9.67,-178+s*2.04],.065,iron)
      box(i,9.67,-178+s*2.27,.45,.133,1.29,'#dedacc')
    }
  }
  group('环市东路 · 车辆')
  for(let i=0;i<29;i++){
    const u=-99+(i*77.3)%247,v=-178+[-14,-10,-6,-2,2,6,10,14][i%8]
    if(Math.abs(u-x)<9)continue
    frame(u,v,v<-178?pi:0,()=>{
      const paint=['#c4764c','#607f94','#e6e5dd','#206d69','#b2b4ae','#913d37'][i%6]
      const bus=i%7===0,L=bus?10.6:4.48
      box(0,bus?.97:.68,0,L,bus?1.26:.72,bus?2.52:1.9,paint)
      box(-.12,bus?2.02:1.27,0,bus?10.09:2.81,bus?1.22:.62,bus?2.49:1.69,'#354e59')
      box(-.12,bus?2.76:1.62,0,bus?10.4:2.66,.17,bus?2.55:1.77,paint)
      for(let s of [-1,1])for(let k of [-1,1]){
        let px=s*L*.326,pz=k*(bus?1.23:.9)
        beam([px,.47,pz-.13],[px,.47,pz+.13],.39,'#2e3a40',10)
        box(s*(L/2+.015),.73,k*.65,.05,.22,.36,s>0?white:'#c93e29')
      }
    })
  }
  group('人行天桥 · 桥面')
  box(x,H-.33,-175.5,4.33,.66,47.1,'#dfdccb')
  box(x,H-.031,-175.5,4.07,.062,47.05,'#bd9d82')
  for(let z of [-196.9,-187,-169,-154.2]){
    rod(x,H*.47,z,.62,H*.94,'#aaa99c',14)
    box(x,H-.86,z,3.77,.6,.89,'#cccabb')
  }
  function rail(a,b){
    const length=Math.hypot(a[0]-b[0],a[2]-b[2]),count=Math.ceil(length/.56)
    for(let j=0;j<=count;j++){
      const [x,y,z]=a.map((n,k)=>n+(b[k]-n)*j/count)
      rod(x,y+.51,z,.036,1.08,iron,5)
    }
    for(let h of [.17,.59,1.11])beam([a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],h===1.11?.066:.033,iron)
  }
  for(let s of [-1,1]){
    let u=x+s*2.025
    rail([u,H,-195.3],[u,H,-155.7])
    box(u,H+.185,-175.5,.31,.43,39.6,'#ae765a')
    for(let i=0;i<70;i++){
      const z=-194.9+i*.56
      const leaf=i%3?'#558840':'#779f43'
      rod(u,H+.53,z,.36,.47,leaf,6,.28)
      api.crowns.push([u,H+.6,z,.39,.26,leaf,false])
      for(let k=0;k<5;k++){
        const a=i*1.726+k*1.257,t=.14+.094*cos(i*3+k)
        rod(u+t*sin(a),H+.782+.07*sin(k+i),z+t*cos(a),.079,.092,k%3?'#cb4772':'#f3a0ac',5,.051)
      }
    }
  }
  for(let i=0;i<=42;i++)box(x,H+.008,-196.5+i,3.92,.013,.017,'#a07f6c')
  for(let s of [-1,1])box(x+s*1.4,H+.009,-175.5,.073,.014,41.8,'#e3ca97')
  for(let [z,run,dir] of [[-154,10.7,1],[-197,15.8,-1]]){
    rail([x-2.1,H,z+dir*1.67],[x+2.1,H,z+dir*1.67])
    for(let s of [-1,1]){
      const n=36,tread=run/n,rise=(H-.07)/n
      const start=x+s*(2.08+run)
      for(let k=0;k<n;k++){
        const u=start-s*(k+.5)*tread,y=.07+(k+1)*rise
        box(u,y-.206,z,tread+.002,.412,3.44,'#dfd9c9')
        box(u,y-.006,z,tread,.012,3.22,'#c4ad90')
        box(u+s*(tread/2-.032),y+.007,z,.055,.013,3.21,k%12?'#efdfbb':'#e1a744')
      }
      for(let v of [-1.62,1.62])rail([start,.15,z+v],[x+s*2.08,H,z+v])
      rod(x+s*(2.08+run*.39),1.86,z,.43,3.72,'#b5b0a3')
    }
    for(let s of [-1,1])block(x+s*9,z,20,4)
  }
  for(let s of [-1,1])frame(x,-175.5,-pi/2*s,()=>{
    box(0,H-.39,2.19,14.25,.81,.13,'#426765')
    label(0,H-.39,2.27,13.98,.76,'广东工业大学    ·    东风路校区','#426765',white)
  })
}
