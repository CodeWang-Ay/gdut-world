import {teaching,branch,roomName,libraryUses} from './indoor-plan.mjs'
import {pi,cos,sin,TAU} from './mesh.mjs'
const sand='#e8deca',chalk='#f6f5ef',cedar='#b47549',steel='#495c60',bronze='#9a6846',peach='#e79270',rail='#79756c'
const rect=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
export function interiors(api){
  for(let f of [teaching,branch])api.frame(f.x,f.z,f.a,()=>floors(api,f))
}
function floors(api,f){
  const {group,box,prism,label,rod,beam,indoorPlant}=api
  const lib=f===branch,part=lib?'馆内·':'教内·',z=lib?-13.5:-7.45
  const W=f.w-.36,D=f.d-.36
  for(let n=0;n<f.floors;n++){
    const y=f.base+f.dy*n,h=f.dy
    group(part+'地面')
    const holes=n?[rect(0,z,7.17,2.48)]:[]
    if(lib&&n)holes.push(rect(0,0,20,17))
    prism(rect(0,0,W,D),y-.2,y,lib&&n===0?'#d5b699':'#c6c9c4',holes)
    // Consecutive storeys share a stairwell, with landings at either end.
    if(n<f.floors-1)for(let i=0;i<24;i++){
      const u=-3.6+(i+.5)*.3,Y=y+(i+1)*h/24
      box(u,Y-.113,z,.305,.226,2.49,'#c2b7a4')
      box(u-.12,Y+.003,z,.046,.006,2.42,'#eece75')
    }
    group(part+'内墙与楼梯')
    for(let side of [-1,1])for(let k=-1;k<=1;k++){
      const u=side*(W/2-.118),v=k*(lib?13:5.4)
      box(u,y+1.91,v,.036,1.98,4.08,'#a8cdd3')
      for(let j=-2;j<=2;j++)box(u-side*.044,y+1.91,v+j,.095,2.05,.055,chalk)
      box(u-side*.082,y+.92,v,.27,.1,4.25,sand)
      box(u-side*.056,y+2.46,v,.09,.058,4.11,chalk)
    }
    for(const s of [-1,1]){
      if(n<f.floors-1){
        const v=z+s*1.22
        beam([-3.6,y+1,v],[3.6,y+h+1,v],.048,bronze)
        beam([-3.6,y+.1,v],[3.6,y+h+.1,v],.052,rail)
        for(let i=0;i<=24;i++)rod(-3.6+i*.3,y+.54+h*i/24,v,.022,.98,rail,5)
      }
      box(0,y+.56,z+s*1.35,7.32,1.13,.123,'#d9d4c8')
      box(0,y+1.153,z+s*1.35,7.4,.07,.199,bronze)
      if(lib)for(let i=-1;i<=1;i++){
        const u=s*11.95,v=i*8.5
        rod(u,y+h*.46,v,.53,h*.93,'#bb9d87',16)
        rod(u,y+h-.48,v,.53,.65,'#c2aa97',16,.91)
      }
    }
    // Direction signs on the stair side of the entrance hall.
    for(let s of [-1,1])rod(1.92*s,y+3.37,z+1.4,.022,.56,steel,6)
    box(0,y+2.75,z+1.4,5.45,.66,.11,steel)
    const title=lib?libraryUses[n]:'← '+roomName(n,-1)+'     '+(n+1)+'F     '+roomName(n,1)+' →'
    label(0,y+2.75,z+1.467,5.35,.6,lib?(n+1)+'F   '+title:title,'#195f5c',chalk)
    indoorPlant(-5.23,y,z+2.05,1.12)
    group(part+'装饰·照明')
    for(let u=-12;u<=12;u+=6)for(let v of (lib?[-18,-11,11,18]:[-2,6])){
      box(u,y+h-.25,v,1.96,.093,.47,'#b3b0a2')
      box(u,y+h-.305,v,1.84,.046,.4,'#fffde9')
    }
    if(lib)reading(api,y,n)
    else classroom(api,y,n)
  }
  if(lib)courtyard(api)
}
function classroom(api,y,n){
  const {group,frame,box,rod,label,indoorPlant}=api
  const white='#ebe6d9'
  group('教内·教室')
  for(const s of [-1,1]){
    const u=s*11.66,number=roomName(n,s)
    box(5*s,y+1.8,7,.15,3.6,8,white)
    box(u,y+3,3,13.37,1.2,.18,white)
    for(let q of [-1,1]){
      box(u+q*3.79,y+1.22,3,5.69,2.44,.18,white)
      box(u+q*3.79,y+.36,2.893,5.7,.72,.04,'#afc2b1')
      box(u+q*.961,y+1.22,3,.097,2.44,.23,cedar)
      box(u+q*3.79,y+1.73,2.88,3.86,.99,.09,'#698e90')
      for(let i=-2;i<=2;i++)box(u+q*3.79+i*.938,y+1.73,2.82,.047,.99,.05,chalk)
    }
    label(u,y+2.72,2.88,1.32,.43,'7-'+number,'#1b5f68',chalk,pi)
    // Face the front wall from the centre aisle.
    frame(u,10.84,pi,()=>{
      box(0,y+.12,.85,9.25,.24,1.59,'#be9a75')
      box(0,y+1.82,.09,8.88,1.98,.18,'#365a54')
      for(let h of [.8,2.84])box(0,y+h,.24,8.95,.083,.25,'#c6c8bc')
      box(0,y+1.96,.224,3.8,2.15,.05,'#f2f5f2')
      label(0,y+1.96,.26,3.72,2.09,'广东工业大学\n建筑与城市设计    '+number,'#eff2ee','#345b58')
      box(-2.64,y+.74,1.17,1.25,1,.64,cedar)
      box(-2.64,y+1.3,1.17,1.39,.1,.73,'#835432')
      box(-2.64,y+1.52,1.17,.57,.35,.09,steel)
      const smart=number==='808'
      for(let i=0;i<4;i++)for(let k of [-3,-2,-1,1,2,3]){
        let x=k*1.63,z=2.76+i*1.16
        box(x,y+.74,z,1.42,.084,.5,smart?'#ece3cc':'#d2945a')
        for(let q of [-1,1]){
          box(x+q*.58,y+.34,z,.085,.68,.42,steel)
          const X=x+q*.32
          box(X,y+.45,z+.39,.54,.088,.41,cedar)
          box(X,y+.71,z+.55,.55,.54,.081,smart?'#527e9c':'#a8663c')
          box(X,y+.23,z+.47,.13,.45,.15,steel)
          if(n===2||smart)for(let j=-2;j<=2;j++)box(X+.078*j,y+.735,z+.6,.024,.35,.015,'#85573e')
        }
      }
      for(let x of [-3.46,3.46]){
        rod(x,y+3.35,4,.035,.44,steel)
        rod(x,y+3.08,4,.147,.18,white)
        for(let k=0;k<3;k++)frame(x,4,k*TAU/3,()=>box(.47,y+3.07,0,.88,.047,.17,white))
      }
    })
    for(let t of [-1,1]){
      box(9.5*s,y+1.8,-6+t*3.16,4.6,3.58,.136,white)
      box(9.5*s,y+1.55,-6+t*3.16+.09,3.15,1.5,.036,'#558385')
    }
    box(14.84*s,y+1.78,-2.84,6.5,3.59,.136,white)
    box(14.8*s,y+1.23,-2.73,1.68,2.47,.12,cedar)
    label(14.8*s,y+2.75,-2.743,1.1,.32,'研讨室','#27555e',white)
    indoorPlant(s*4.21,y,4.34,1.3)
  }
  if(n===0){
    for(let s of [-1,1]){
      rod(3.57*s,y+1.68,8,.44,3.38,'#ae9c8b',18)
      rod(3.57*s,y+3.39,8,.44,.43,'#bdaa99',18,.83)
    }
  }
}
function reading(api,y,n){
  const {group,frame,box,rod,label,indoorPlant,pick}=api
  group('馆内·阅览与展览')
  if(n>0)for(let s of [-1,1]){
    box(s*10.05,y+.57,0,.23,1.14,17.22,peach)
    box(s*10.05,y+1.16,0,.25,.06,17.22,sand)
    if(s===1){
      box(0,y+.57,8.52,20,1.14,.23,peach)
      box(0,y+1.15,8.52,20,.06,.25,sand)
    }
    box(s*5.51,y+.57,-8.52,8.99,1.14,.23,peach)
    box(s*5.51,y+1.15,-8.52,8.99,.06,.25,sand)
    for(let i=-23;i<=23;i+=7.65)box(14.25*s,y+1.79,i,.49,3.59,.49,sand)
  }
  for(let s of [-1,1]){
    indoorPlant(s*10.84,y,11.65,1.29)
    indoorPlant(s*9.17,y,-11.82,1.25)
  }
  const ink=['#b85c41','#3c7079','#587a93','#dfc491','#869758','#db9a42','#bcb9af','#934d40']
  function shelf(x,z,w,detail){
    box(x,y+1.27,z,w,2.54,.42,'#b4a38b')
    for(let k=0;k<=4;k++)box(x+(k/4-.5)*w,y+1.27,z,.065,2.54,.63,chalk)
    for(let k=0;k<6;k++){
      const Y=y+.13+k*.4
      box(x,Y,z,w,.056,.64,chalk)
      const count=detail?56:26
      for(let j=0;j<count;j++){
        const h=.23+api.rnd()*.13
        const u=x+(j/count-.5)*w+w/count*.5
        box(u,Y+h*.5+.02,z,w/count*.94,h,.56,pick(ink))
        if(detail&&j%4!==1)box(u,Y+.093,z+.284,w/count*.65,.046,.014,'#ece1cb')
      }
    }
    box(x,y+2.57,z,w+.1,.097,.67,chalk)
  }
  function desk(x,z){
    box(x,y+.78,z,3.2,.09,1.46,'#dbc4a1')
    for(let s of [-1,1]){
      box(x+1.36*s,y+.39,z,.1,.78,1.32,'#918979')
      for(let k of [-1,1]){
        const u=x+.79*k,v=z+1.04*s,col=pick(['#506c8e','#b4c04e','#c77d48','#779c98'])
        rod(u,y+.21,v,.081,.41,steel,6)
        box(u,y+.44,v,.65,.124,.58,col)
        box(u,y+.78,v+.26*s,.63,.67,.1,col)
      }
    }
    box(x,y+.93,z,3.09,.27,.044,steel)
    rod(x,y+3.12,z,.021,.95,steel)
    rod(x,y+2.58,z,.38,.36,'#da773f',16,.17)
    rod(x,y+2.39,z,.34,.047,'#fffde9')
  }
  for(let s of [-1,1])frame(s*20,0,s*pi/2,()=>{
    for(let i=-2;i<=2;i++){
      if(n>=3)shelf(i*8,-4.2,5.56,n===4)
      else{
        box(i*8,y+1.4,-4,5.4,2.8,.22,sand)
        label(i*8,y+1.6,-3.87,4.75,2.13,libraryUses[n]+'\n设计作品   0'+(i+3),pick(ink),chalk)
        box(i*8,y+.54,-1.8,2.5,1.08,1.37,chalk)
        for(let j=-2;j<=2;j++)box(i*8+j*.37,y+1.27,-1.83,.27,.31+.25*api.rnd(),.72,'#b48d68')
      }
      if(n>0)desk(i*8,.51)
    }
  })
  if(n===4){
    for(let k of [-1,0,1]){
      shelf(k*6.4,14.51,5.92,true)
      desk(k*6.4,18.62)
      desk(k*6.4,23.46)
    }
    label(0,y+2.99,14.7,5.2,.67,'设计学科信息共享空间','#27655f',chalk)
  }else if(n>0){
    for(let i of [-1,1])for(let k of [-1,0,1])desk(i*8.84,15.6+4.09*k)
  }
  for(let i=-1;i<=1;i++)for(let j=0;j<2;j++)desk(i*7,-19.14-j*4.49)
}

// Four-post timber canopy, tiled eaves and a helicoidal stair in the light well.
function courtyard(api){
  const {group,box,frame,quad,beam,rod,prism,rnd,pick}=api
  const Y=branch.base
  group('馆内·地面')
  for(let i=0;i<3;i++)box(0,Y+.085+i*.16,0,7.35-i*.77,.17,5.24-i*.3,'#d3c0a0')
  box(0,Y+.5,0,4.52,.07,3.67,'#bb9371')
  const r=2.27,center=-6.24
  for(let n=0;n<branch.floors;n++){
    const y=Y+n*branch.dy
    box(0,y-.093,-8.32,1.95,.186,1.51,'#d5bda9')
    if(n===branch.floors-1)break
    const P=(a,R,h)=>[R*cos(a),h,center+R*sin(a)]
    for(let i=0;i<26;i++){
      const a=-pi/2+.387+(TAU-.774)*i/26,b=a+(TAU-.774)/26,h=y+branch.dy*(i+1)/26
      const p=[P(a,.58,h),P(a,r,h),P(b,r,h),P(b,.58,h)]
      prism(p.map(([x,_,z])=>[x,z]),h-.206,h,'#e2c2a6')
      group('馆内·螺旋梯')
      const R=r-.055
      beam(P(a,R,h+.879),P(b,R,h+1.025),.047,bronze,7)
      beam(P(a,R,h+.006),P(b,R,h+.15),.044,rail)
      for(let j=0;j<=2;j++){
        const theta=a+(b-a)*j/3
        beam(P(theta,R,h-.05),P(theta,R,h+.905+.049*j),.017,rail,5)
      }
      group('馆内·地面')
    }
  }
  group('馆内·中庭')
  rod(0,Y+15.15,center,.68,30.3,'#d8a281',24)
  for(let s of [-1,1])for(let t of [-1,1]){
    const x=s*1.58,z=t*1.22
    rod(x,2.21,z,.146,3.14,'#503426',10)
    rod(x,.81,z,.22,.23,'#78533b')
    box(0,3.57,z,4.26,.23,.18,'#643d2c')
    box(x,3.64,0,.23,.23,3.34,'#4f3628')
    const X=2.19*s,Z=t*1.69
    for(let j=0;j<4;j++)rod(X,3.33-j*.222,Z,.132,.216,'#bf3524',9,.097)
    beam([X,3.56,Z],[X,2.41,Z],.022,'#dea545')
    box(s*7.55,Y+.26,t*4.99,4.07,.54,6.66,'#c5b9a4')
    box(s*7.55,Y+.54,t*4.99,3.87,.07,6.42,'#617a4d')
    for(let i=0;i<132;i++){
      const u=s*7.55+(rnd()-.5)*3.87,v=t*4.99+(rnd()-.5)*6.42
      rod(u,Y+.72,v,.3,rnd()*.35+.27,pick(['#47704c','#5b8a52','#769953','#477963']),6,.16)
    }
  }
  for(let s of [-1,1])for(let i=0;i<28;i++){
    const x=-2.65+i*5.30/28
    const pt=(X,t)=>[X,3.49+.96*(1-t)**2+.27*t**5+.15*(X/2.65)**4,t*s*2.1]
    for(let j=0;j<7;j++){
      const a=j/7,b=(j+1)/7,u=x+5.3/28
      quad(pt(x,a),pt(u,a),pt(u,b),pt(x,b),i%3?'#655747':'#756556')
      beam(pt(x,a),pt(x,b),.046,'#978875',5)
    }
  }
  beam([-2.75,4.57,0],[2.75,4.57,0],.108,'#74624c')
}
