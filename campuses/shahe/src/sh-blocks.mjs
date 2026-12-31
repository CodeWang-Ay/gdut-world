import {pi,cos,sin} from './mesh.mjs'
const sand='#e0cfb5',cream='#f1eade',red='#ba7055',glass=['#55717c','#415c69','#6d8590','#859b9f','#3f5864'],iron='#565957',white='#f4f1e8'
export function neighbourhood(api){
  const {frame,group,box,beam,rod,prism,block,pick,tree,disc,label}=api
  // Repeated window and balcony bays sit in front of separate stair towers.
  function building(x,z,w,d,h,a,type='flat',name=''){
    frame(x,z,a,()=>{
      const park=type==='park',home=type==='home',office=type==='office',veranda=type==='gallery'
      const dy=park?3.63:home?3.14:3.56,H=h*dy,wall=park?red:office?'#d9a582':home?pick(['#dfc9ad','#d4bb9e','#debd9b','#cbbca8']):sand
      block(0,0,w,d)
      box(0,H/2,0,w,H,d,wall)
      box(0,.355,0,w+.13,.68,d+.13,park?'#92553f':'#8b7764')
      box(0,H+.111,0,w+.58,.272,d+.58,cream)
      box(0,H+.266,0,w-.07,.078,d-.07,'#afa899')
      for(let s of [-1,1]){
        box(s*(w/2-.1),H+.61,0,.196,.776,d,wall)
        box(0,H+.611,s*(d/2-.1),w,.763,.196,wall)
        box(0,H+1.01,s*(d/2-.1),w,.087,.257,cream)
      }
      const n=Math.floor(w/(home?3.73:3.28)),bay=w/n
      for(let s of [-1,1]){
        const z=s*d/2
        for(let f=0;f<h;f++){
          const y=f*dy
          box(0,y+dy-.106,z+s*.093,w+.17,.158,.241,white)
          for(let i=0;i<n;i++){
            const u=(i+.5-n/2)*bay,v=home?1.76:park?2.73:2.28
            if(f===0&&i===Math.floor(n/2)&&s>0)continue
            box(u,y+1.766,z+s*.053,v+.15,1.82,.13,park?'#573f3b':'#b4a991')
            box(u,y+1.766,z+s*.129,v,1.709,.074,pick(glass))
            box(u,y+1.753,z+s*.174,.053,1.74,.054,cream)
            box(u,y+2.197,z+s*.179,v,.055,.063,cream)
            box(u,y+.895,z+s*.164,v+.28,.083,.31,white)
            if(s>0&&home&&f>0&&i%3!==2){
              box(u,y+.05,z+.588,bay-.152,.17,1.195,cream)
              box(u,y+.506,z+1.15,bay-.216,.687,.085,'#b59479')
              box(u,y+.946,z+1.151,bay-.156,.053,.10,white)
              box(u-bay*.478,y+1.562,z+.63,.146,3.121,1.09,cream)
              for(let k=-2;k<=2;k++)box(u+k*bay/5.53,y+1.64,z+1.12,.027,1.88,.032,iron)
            }else if(f>0&&(i+f)%4===1&&!veranda){
              box(u+.57,y+.616,z+s*.387,.844,.572,.46,'#c6c5b8')
              box(u+.554,y+.617,z+s*.625,.681,.435,.033,'#837f75')
            }
          }
          if(s>0&&veranda){
            box(0,y+.072,z+1.127,w+.167,.202,2.35,white)
            if(f){box(0,y+.595,z+2.2,w,.872,.173,'#d0a786');box(0,y+1.133,z+2.21,w,.055,.188,white)}
          }
          for(const v of [-.267,.267])box(s*(w/2+.044),y+1.765,d*v,.142,1.68,1.52,pick(glass))
        }
        for(let j=0;j<=n;j+=3){
          const u=(j-n/2)*bay
          if(veranda&&s>0)box(u,H/2,z+2.14,.281,H,.259,cream)
          else rod(u,H/2,z+s*.252,.072,H,'#e4dbcd',6)
        }
      }
      const g=d/2
      box(0,1.33,g+.193,3.31,2.53,.189,iron)
      for(const u of [-.747,.747])box(u,1.33,g+.31,1.407,2.355,.058,'#405460')
      box(0,2.923,g+1.02,4.842,.326,2.68,white)
      box(0,.157,g+1.03,4.476,.259,2.677,'#cbbca6')
      if(name)label(0,2.95,g+2.38,3.35,.42,name,park?'#955438':'#51736f',cream)
      const u=w*.322
      box(u,H+1.543,-.83,4.58,2.581,4.87,wall)
      box(u,H+2.878,-.83,4.877,.197,5.22,white)
      box(u,H+1.464,1.62,1.55,1.98,.087,iron)
      for(let j=-1;j<=1;j++){
        box(-u+j*1.96,H+.77,-.88,1.47,.943,1.42,'#dbd8cb')
        rod(-u+j*1.96,H+1.28,-.88,.528,.09,'#7d8581',12)
      }
    })
  }
  group('科技园二期 · 东楼与转角外廊')
  building(117,-.35,38,15.45,8,pi/2,'park')
  // Staggered balcony slabs with round ends around the north-west corner.
  for(let i=0;i<8;i++){
    const y=i*3.63
    for(const [h,c] of [[.12,white],[1.08,red],[1.58,white]]){
      const thick=h===1.08?.97:.17
      box(113.42,y+h,-20.08,19.29,thick,3.22,c)
      box(106.62,y+h,-17.81,3.236,thick,7.36,c)
      rod(103.82,y+h,-20.07,1.61,thick,c,18)
      rod(106.62,y+h,-14.05,1.61,thick,c,18)
      box(104.26,y+h,-16.95,2.62,thick,5.71,c,-.638)
    }
    for(let x=109;x<124;x+=4.1)box(x,y+1.79,-19.22,.39,3.68,.37,cream)
    box(115.77,y+1.7,-22.119,11.19,1.62,.114,'#405461')
  }
  box(110.06,15.233,18.37,8.51,30.42,7.82,red)
  box(110.06,30.61,18.37,8.96,.65,8.13,cream)
  for(let f=0;f<8;f++)box(105.78,2.16+f*3.63,18.46,.14,1.72,2.81,'#464f54')
  group('科技园二期 · 双楼与电梯连廊')
  for(const z of [-51,-25]){
    building(62,z,50,11.48,7,0,'park')
    for(let f=0;f<7;f++)box(87.28,3.63*(f+1),z,1.029,.17,11.95,white)
  }
  block(84,-38,4.8,5.1)
  for(const x of [81.12,86.81])for(const z of [-43.23,-40.51,-35.69,-32.92])box(x,12.974,z,.271,25.89,.271,iron)
  box(83.98,13.178,-38,4.627,26.33,4.89,'#566671')
  for(let i=0;i<8;i++){
    const y=3.63*i
    box(83.98,y+.173,-38,5.946,.29,15.36,'#a7aaa6')
    if(i===7)break
    box(86.42,y+1.857,-38,.23,2.791,3.43,'#78939a')
    for(const x of [81.11,86.83]){
      for(let s of [-1,1]){
        const z=-38+s*5.12
        box(x,y+1.16,z,.067,.07,5.38,iron)
        for(let j=-7;j<=7;j++)box(x,y+.679,z+j*.351,.024,1.053,.025,iron)
      }
    }
  }
  group('科技园后场 · 停车坪')
  const lot=[[27,-17],[91,-17],[91,5],[78,11],[37,-.64],[28,-4]]
  api.poly(lot,.044,'#b7b4ac');api.keep(lot,.061)
  function car(x,z,a,c){
    frame(x,z,a,()=>{
      box(0,.717,0,1.85,.791,4.47,c);box(0,1.238,.165,1.67,.676,2.706,'#43545b')
      box(0,1.589,.168,1.806,.091,2.59,c)
      for(const s of [-1,1]){
        box(s*.85,1.266,.16,.069,.594,.121,c)
        for(const d of [-1,1]){
          beam([s*.809,.419,d*1.47],[s*.981,.419,d*1.47],.344,'#282f34',12)
          beam([s*.981,.419,d*1.47],[s*.985,.419,d*1.47],.213,'#b4b6b0',10)
          box(s*.656,.881,d*2.239,.396,.163,.089,d===1?'#f6edcf':'#ae4937')
        }
      }
    })
  }
  for(let i=0;i<18;i++){
    const x=34+i*3.04
    for(const z of [-2.1,-16.48]){
      box(x,.082,z,.085,.014,5.11,white)
      if(i%4!==0&&(z< -10||i>5)&&i!==12&&i<17)car(x+1.52,z,0,pick(['#d0d4ce','#344958','#a4a9a5','#ecece7','#38454b','#825250']))
    }
  }
  for(let j=0;j<6;j++)car(97+j*2.55,48+j*1.56,.542,pick(['#e6e2da','#45525b','#959fa3','#843f32']))
  group('东侧楼群')
  building(123,-48,33.4,12.25,5,0,'gallery')
  building(123,-76,33.4,10.89,4,0,'office')
  building(128,-28,17,7.21,2,0)
  group('北端长楼')
  building(95,-122,54,17.35,7,0,'gallery')
  group('西片 · 教职工住宅')
  for(let [x,z,w,d,n,a] of [[-118,108,31,12,6,.154],[-112,83,36,11,6,.16],[-103,60,41,11,7,.178],[-99,-34,24,9,6,.154],[-96,-48,24,9,6,.154],[-60,-6,40,11,7,.159],[-57,-27,39,9,7,.158],[-55,-41,39,9,7,.162],[13,-23,26,9,6,0],[13,-53,26,9,6,0],[13,-78,26,9,6,0]]){
    building(x,z,w,d,n,a,'home')
  }
  group('西片 · 办公楼与配套')
  building(-75,19,50,12,5,.152,'office','办公楼')
  building(-42,-78,42,10.5,6,0,'gallery')
  building(-95,-10,27,10,2,pi/2+.147)
  building(-71,93,19,12,2,.153)
  building(-64,80,24,8,2,pi/2+.153)
  for(const [x,z] of [[-107,124],[-78,110],[-52,91],[-29,78],[5,62],[33,84],[35,89],[117,-91],[104,-91],[134,25]])tree(x,z,4.4)
}
