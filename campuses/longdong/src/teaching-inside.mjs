// Public teaching block. Building frame and facade are shared with architecture.mjs.
import {pi,cos,sin} from './mesh.mjs'
import {teaching,rooms} from './indoor-plan.mjs'
import {classroom} from './classroom.mjs'
const white='#f7f6f1',wall='#edece4',stone='#c3bfaf',dark='#273e42',teal='#205d59',pine='#246857',silver='#9caeb1',oak='#bf8654',lamp='#fffcee',tile='#cbcabe',floorColor='#b4b6b5',green='#619487'
const signs=[-1,1]
export function portal(api,y,z,w,h,school){
 const {box,frame,label,group}=api
 group((school?'教内':'馆内')+'·入口·1F')
 const half=w*.5,side=half-2.1
 for(const s of signs){
   const x=s*(half+2.1)/2
   box(x,y+1.42,z,side,2.84,.058,'#43767c')
   for(let i=0;i<=3;i++){
     const u=s*(2.1+side*i/3)
     box(u,y+1.42,z,.089,2.84,.12,silver)
     if(i===1)box(u+.1*s,y+1.19,z+.115,.032,.68,.068,white)
   }
   for(let [v,t,c] of [[.15,.28,silver],[1.18,.093,white],[1.06,.077,teal],[2.79,.081,silver]])box(x,y+v,z,side,t,.126,c)
   // Outward-folded metal-framed glass leaves, with a clear centre aisle.
   frame(s*2.1,z,-1.46*s,()=>{
      const u=-s*.532
      box(u,y+1.38,0,1.05,2.72,.046,'#62858b')
      for(const r of signs)box(u+r*.516,y+1.39,0,.057,2.76,.094,silver)
      for(let k of [.1,1.14,2.72])box(u,y+k,0,1.07,.084,.091,white)
      box(u-.36*s,y+1.26,.126,.039,.83,.045,silver)
   })
 }
 box(0,y+2.84,z,w,.14,.22,dark)
 const th=h-2.91
 box(0,y+h-th/2,z,w,th,.067,'#46666c')
 for(let j=-4;j<=4;j++)box(j*w/8,y+h-th/2,z,.068,th,.098,silver)
 const v=y+3.13
 box(0,v,z,3.96,.39,.18,teal)
 label(0,v,z+.101,3.91,.368,school?'教学大楼   ·   入口':'图书馆   ·   入口',teal,white)
 label(0,v,z-.101,3.91,.368,'出  口     ↑     圆形广场',teal,white,pi)
}
export function teachingInterior(api){
 const {frame,box,rod,beam,poly,prism,label,group,indoorPlant}=api
 const {y:base,dy}=teaching
 let i=0
 function part(k){group('教内·'+k+'·'+(i+1)+'F')}
 const decor=()=>part('装饰'),solid=()=>part('墙体'),floor=()=>part('地面')
 function panel(x,y,z,w,h,text,a=0,bg=teal,fg=white){
    frame(x,z,a,()=>{
      box(0,y,0,w+.05,h+.05,.057,dark)
      label(0,y,.036,w,h,text,bg,fg)
    })
 }
 function bench(x,y,z,a){
    frame(x,z,a,()=>{
      for(let j=-2;j<=2;j++)box(0,y+.46,j*.097,2.54,.065,.082,'#b27a47')
      for(let s of signs)box(.91*s,y+.215,0,.094,.43,.45,'#586060')
    })
 }
 // From the lobby the first flight rises to the right. The second returns
 // directly above the rear aisle. Each riser belongs only to its own storey.
 function stairs(y){
    let x=-2.8,L=3.96
    const H=dy/2,n=11
    if(i<6){
      floor()
      box(2.106,y+H-.113,-3.248,1.91,.226,3.68,stone)
      for(let s of signs){
        floor()
        const z=s===1?-2.29:-4.19
        const h=y+(s>0?0:H),start=s===1?x:x+L
        for(let j=0;j<n;j++){
          let u=start+s*(j+.5)*L/n,v=h+(j+1)*H/n
          box(u,v-.104,z,L/n+.001,.208,1.78,stone)
          decor();box(u-s*.14,v+.003,z,.037,.006,1.74,'#7c7266');floor()
        }
        solid()
        for(let k of signs){
          const f=z+k*.88
          for(let j=0;j<=n;j+=1){
             const t=j/n
             rod(start+s*t*L,h+H*t+.54,f,.018,.95,silver,5)
          }
          for(let r of [.29,.53,.77,1.03])beam([start,h+r,f],[start+s*L,h+H+r,f],r>1?.049:.016,r>1?'#834934':silver,7)
        }
      }
      solid()
      for(let z of [-5.08,-1.409]){
        for(let j=0;j<=5;j++)rod(1.18+.37*j,y+H+.48,z,.024,1,silver,6)
        beam([1.165,y+H+1.018,z],[3.05,y+H+1.018,z],.05,'#834934',7)
      }
    }
    solid()
    box(3.205,y+1.82,-3.26,.198,3.64,3.71,tile)
    for(let [u,v] of [[-2.8,3.2]]){
      box((u+v)/2,y+.39,-1.294,v-u,.78,.18,tile)
      box((u+v)/2,y+.82,-1.294,v-u,.077,.24,white)
      box((u+v)/2,y+1.05,-1.294,v-u,.075,.065,'#955e3b')
      for(let j=0;j<=8;j++)rod(u+(v-u)*j/8,y+.93,-1.294,.021,.23,silver,6)
    }
    if(i===6)box(-2.82,y+.5,-2.3,.17,1,1.96,white)
    decor()
    panel(.12,y+1.91,-5.073,2.6,.72,(i+1)+'F    '+(i<6?'楼梯  ↑':'教学大楼'),0,'#15535b')
    for(let j=-18;j<=18;j++)box(.161*j,y+1.79,-5.174,.078,3.58,.056,oak)
 }
 function window(x,y,z,w,a,curtains=false){
    frame(x,z,a,()=>{
      const H=3.64
      box(0,y+.442,0,w,.884,.16,wall)
      box(0,y+3.365,0,w,.55,.18,wall)
      box(0,y+1.975,0,w,2.24,.061,'#bcd9de')
      for(let h of [.89,2.43,3.07])box(0,y+h,0,w,.057,.112,teal)
      const N=Math.ceil(w/1.26)
      for(let j=0;j<=N;j++)box(w*(j/N-.5),y+1.974,0,.057,2.24,.126,teal)
      box(0,y+.89,.056,w,.067,.26,stone)
      if(curtains){
        for(let s of signs)for(let j=0;j<7;j++){
          const u=s*(w/2-.054-j*.103)
          box(u,y+1.967,.147+(j%2)*.052,.125,2.392,.064,j%2?'#d9d2bb':'#b7ac97',s*(j%2?.46:-.46))
        }
        box(0,y+3.207,.167,w,.057,.065,silver)
      }
    })
 }
 function frontDoor(x,y,z,num,a=0){
   frame(x,z,a,()=>{
     for(let s of signs)box(s*.786,y+1.38,0,.1,2.76,.244,teal)
     box(0,y+2.42,0,1.54,.074,.22,teal)
     box(0,y+2.61,0,1.54,.303,.077,'#83acc1')
     box(0,y+3.195,0,1.68,.888,.18,wall)
     panel(0,y+2.989,.129,1.11,.335,num)
     frame(.724,-.083,1.528,()=>{
       box(-.666,y+1.171,0,1.302,2.34,.067,teal)
       box(-.67,y+1.79,.036,1.06,.68,.036,'#639191')
       box(-1.144,y+1.03,.074,.207,.057,.072,silver)
       for(let k=0;k<5;k++)box(-.68,y+.25+k*.062,.039,.8,.035,.034,dark)
     })
   })
 }
 function seminar(x,y,z,num){
   // Compact reading and seminar rooms on the back of the connecting gallery.
   frame(x,z,0,()=>{
     solid()
     for(let s of signs)box(s*5.33,y+1.82,-3.525,.17,3.64,7.07,wall)
     window(0,y,-6.973,10.6,0,true)
     frontDoor(-4.16,y,0,num)
     box(-5.146,y+1.82,0,.34,3.64,.16,wall)
     box(.98,y+1.82,0,8.65,3.64,.17,wall)
     box(1.1,y+1.85,.109,5.7,.96,.073,teal)
     box(1.1,y+1.85,.153,5.59,.86,.038,'#a2c3bf')
     for(let j=0;j<6;j++)box(-1.65+j*1.1,y+1.85,.19,.041,.94,.057,teal)
     box(4.984,y+1.74,-3.59,.14,1.51,5.45,oak)
     box(4.886,y+1.74,-3.59,.09,1.4,5.35,'#214b41')
     for(let j=0;j<5;j++){
        const u=-2.96+1.439*j
        for(let k of [-1,1]){
           let v=-3.46+1.36*k
           box(u,y+.765,v,.61,.075,2.33,'#ba7953')
           box(u,y+.41,v,.078,.677,1.94,'#828e92')
           for(let q of [-.75,0,.75]){
              box(u-.59,y+.446,v+q,.49,.07,.51,'#814833')
              box(u-.794,y+.723,v+q,.065,.53,.51,'#965238')
              box(u-.59,y+.219,v+q,.073,.44,.38,'#6a7475')
           }
        }
     }
     decor()
     for(let u of [-3.4,0,3.4])for(let v of [-1.7,-5.3])box(u,y+3.53,v,1.84,.053,.17,lamp)
     indoorPlant(4.45,y,-.67,.95)
   })
 }
 function corridor(y,s){
   // Open gallery overlooks the stairs and forecourt.
   solid()
   let u=12.71*s
   box(u,y+.28,5.813,10.14,.56,.21,tile)
   for(let j=0;j<5;j++)box((7.94+2.395*j)*s,y+1.82,5.813,.29,3.64,.31,white)
   for(let k=0;k<5;k++)box(u,y+.64+k*.126,5.821,10.22,.041,.047,silver)
   box(u,y+1.22,5.819,10.32,.078,.104,teal)
   if(!i)box(s*6.58,y+1.82,5.813,2.55,3.64,.19,wall)
   else window(s*4,y,5.832,8,pi)
   box(17.783*s,y+1.82,7.058,.176,3.64,2.49,wall)
   window(23*s,y,-5.22,10.97,0,true)
   box(28.266*s,y+1.82,1.522,.19,3.64,13.52,wall)
   bench(s*23.17,y,-4.79,0)
   for(let k of [-1,1])indoorPlant(s*23+k*2.46,y,-4.5,1.3)
   for(let u of [9,13.34,17.68,22.02,26.36]){
     decor()
     box(u*s,y+3.54,3.83,1.41,.067,.244,lamp)
     box((u-1.9)*s,y+3.501,3.8,.24,.277,4.1,white)
   }
   solid()
   const n=rooms[i][s>0?3:0]
   frame(23.064*s,8.35,0,()=>{
     box(0,y+1.82,0,6.72,3.64,.173,wall)
     for(let d of signs){
       frontDoor(4.19*d,y,0,n,pi)
       box(5.11*d,y+1.82,0,.27,3.64,.18,wall)
       for(let j=0;j<3;j++)window(5.17*d,y,2.143+4.28*j,4.28,d*pi/2,true)
     }
     box(0,y+1.82,12.891,10.6,3.64,.182,wall)
     for(let j of [-1,0,1]){
       box(j*3.22,y+2.776,12.77,2.49,.89,.095,teal)
       box(j*3.22,y+2.776,12.719,2.34,.74,.037,'#76999f')
     }
     panel(0,y+1.95,-.142,2.6,.54,n+'  ·  阶梯教室',pi)
     floor();box(0,y+.01,6.4,10.29,.019,12.8,'#906960')
     classroom(api,y+.02,n,i<2)
   })
 }
 portal(api,base,5.905,10.68,3.732,true)
 const rect=(x0,x1,z0,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]]
 for(i=0;i<7;i++){
    const y=base+i*dy,wide=i<5
    const back=rect(-2.797,3.086,-5.107,-1.365)
    const main=rect(wide?-28.383:-8.37,wide?28.383:8.37,-5.313,5.918)
    floor()
    prism(main,y-.19,y,floorColor,i?[back]:[])
    decor()
    poly(main,y+3.642,white,i<6?[back]:[])
    if(wide)for(let s of signs){
       floor();box(23.06*s,y-.095,13.909,10.67,.19,16.0,floorColor)
       decor();box(23.06*s,y+3.732,13.909,10.67,.18,16,white)
    }
    solid()
    box(0,y+1.82,-5.263,14.08,3.64,.164,wall)
    for(let s of signs){
       box(6.803*s,y+1.82,-1.817,.17,3.64,6.92,wall)
       box(6.803*s,y+.41,-1.835,.24,.82,6.9,tile)
       rod(s*5.65,y+1.82,1.74,.345,3.64,tile,16)
       rod(s*5.65,y+.15,1.74,.375,.30,stone,16)
       if(wide){
          corridor(y,s)
          if(i<5)seminar(s*12.283,y,1.76,rooms[i][s<0?1:2])
       }else{
          solid()
          box(s*7.48,y+1.82,-1.95,1.48,3.64,7.2,wall)
          frame(s*4.108,1.72,0,()=>{
            frontDoor(0,y,0,rooms[i][s<0?0:1],pi)
            for(let e of signs){
              box(e*2.447,y+1.82,0,3.238,3.64,.187,wall)
              box(e*4.091,y+1.82,2.106,.145,3.64,4.237,wall)
              for(let j=0;j<2;j++){
                let z=1.16+1.74*j
                box(e*2.213,y+.743,z,2.28,.074,.694,oak)
                box(e*2.213,y+.352,z,1.78,.688,.12,stone)
                for(let u of [-.68,0,.68]){
                  box(e*2.213+u,y+.445,z+.57,.46,.057,.46,pine)
                  box(e*2.213+u,y+.29,z+.57,.079,.57,.27,silver)
                  box(e*2.213+u,y+.68,z+.751,.46,.45,.051,pine)
                }
              }
            }
            window(0,y,4.132,8.2,pi,true)
            decor()
            for(let e of signs)box(e*2,y+3.548,2.41,1.73,.068,.194,lamp)
          })
       }
    }
    stairs(y)
    solid()
    bench(6.144,y,-1.15,pi/2)
    // Noticeboards behind the columns leave both cross-corridors clear.
    panel(-6.654,y+1.85,-1.47,2.36,1.02,'教学公告    ·    '+(i+1)+'F'+
      '\n\n文明自习      轻声慢行      爱护公物',-pi/2,'#f7eddb','#275550')
    panel(6.654,y+1.93,-1.47,2.48,.82,'广东工业大学\nGUANGDONG UNIVERSITY OF TECHNOLOGY',pi/2)
    if(i===0){
      box(-4.3,y+1.115,-4.82,1.14,2.23,.31,teal)
      panel(-4.3,y+1.36,-4.632,1.04,1.38,'教学大楼\n\n楼层导览\n\n01 — 07',0,'#f7f3ec',teal)
    }
    decor()
    for(let s of signs){
       indoorPlant(s*4.75,y,5.33,1.05)
       for(let z of [.18,4.2])box(3.01*s,y+3.546,z,1.47,.072,.23,lamp)
    }
    panel(4.718,y+1.68,-5.071,2.15,2.32,'第 '+(i+1)+' 层\n\n'+rooms[i].join('  ')+'\n\n教学大楼',0,'#e3e7dd',teal)
    panel(0,y+2.976,.38,4.28,.392,'←   '+rooms[i].slice(0,wide?2:1).join('   ')+'        '+(i+1)+'F        '+rooms[i].slice(wide?2:1).join('   ')+'   →')
    for(let s of signs)rod(1.838*s,y+3.407,.38,.014,.447,silver,6)
    label(.21,y+.453,-1.166,4.73,.435,'广东工业大学    ·    龙洞校区',teal,white)
    box(.21,y+.453,-1.198,4.85,.493,.044,teal)
    indoorPlant(-2.2,y,-.58,.966)
    indoorPlant(2.69,y,-.58,.966)
 }
}
