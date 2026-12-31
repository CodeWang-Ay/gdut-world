import {at} from './plan.mjs'
import {landmarks} from './landmarks.mjs'
import {pi} from './mesh.mjs'
const chalk='#f6f4eb',stone='#e8e5da',soffit='#cdc8ba',steel='#52626a',dark='#565b5e',steelBlue='#53717e',sides=[-1,1]

export function buildings(api){
  const {group,frame,box,block,label,quad,beam,tree,local,rod,pick}=api
  const site=(u,v,f,a=.057)=>frame(...at(u,v),a,f)
  function paving(x,z,w,d,c='#dbd4c3'){
    block(x,z,w,d)
    box(x,.027,z,w,.054,d,c)
  }
  function roof(w,d,h,core=true){
    box(0,h,0,w+.79,.47,d+.79,chalk)
    box(0,h+.23,0,w-.44,.174,d-.44,'#ccccc4')
    for(const s of sides){
      box(s*w/2,h+.41,0,.32,.79,d+.3,stone)
      box(0,h+.41,s*d/2,w,.79,.32,stone)
    }
    if(core){
      box(w*.24,h+1.43,-d*.19,5.8,2.5,4.52,stone)
      box(w*.24,h+2.75,-d*.19,6.23,.24,4.96,soffit)
      for(let i=0;i<w/14;i++){
        box(-w*.32+i*2.73,h+.72,d*.17,2.04,.84,1.43,'#a4aca6')
        for(let k of sides)rod(-w*.32+i*2.73+k*.49,h+1.17,d*.17,.34,.096,'#777e7b',8)
      }
    }
  }
  // White lintels over recessed blue-grey window bands.
  function wing(x,z,w,d,n,a=0,fh=3.85){
    const h=n*fh
    frame(x,z,a,()=>{
      block(0,0,w,d)
      box(0,h*.5,0,w-.31,h,d-.67,stone)
      roof(w,d,h,w>24)
      for(const s of sides)frame(0,0,s<0?pi:0,()=>{
        const count=Math.round((w-2)/3.96),pitch=(w-2)/count
        for(let j=0;j<n;j++){
          const y=j*fh+fh*.54
          box(0,y,d/2-.19,w-1,fh*.62,.3,j===0?steelBlue:pick(['#56727f','#455e6c','#49626f','#64848e']))
          box(0,y+fh*.296,d/2-.024,w-1,.11,.16,dark)
          box(0,j*fh+.53,d/2-.04,w-.16,1,.43,stone)
          for(let i=0;i<count;i++){
            const u=pitch*(i+.5)-w/2+1
            quad([u-.049,y-fh*.31,d/2],[u-.049,y+fh*.31,d/2],[u+.049,y+fh*.31,d/2],[u+.049,y-fh*.31,d/2],steel)
          }
        }
        for(let i=0;i<=count;i++){
          const edge=i===0||i===count
          box(pitch*i-w/2+1,h/2,d/2+.05,edge?1.96:.47,h,.75,edge?chalk:stone)
        }
        box(-w/2,h/2,0,.51,h,d,chalk)
        box(-w/2-.29,h/2,-.83,.19,h,d*.36,stone)
        for(let j=0;j<n;j++)box(-w/2-.41,fh*(j+.55),0,.094,fh*.44,d*.43,steelBlue)
      })
    })
  }
  function porch(x,z,title,a=0,w=12){
    frame(x,z,a,()=>{
      box(0,3.86,1.32,w,.45,4.6,chalk)
      box(0,3.29,3.54,w-.23,.94,.16,steel)
      label(0,3.28,3.635,Math.min(w-1,title.length*.82),.77,title,steel,'#fffaef')
      for(let s of sides)box(s*(w/2-.65),1.87,2.89,.42,3.74,.42,chalk)
      box(0,1.46,.66,4.51,2.84,.34,'#345364')
      for(let i=-2;i<=2;i++)box(i*1.09,1.51,.86,.075,2.96,.064,soffit)
    })
  }
  landmarks(api)
  // Balcony piers face outwards. The courtyard has continuous access galleries
  // and a glazed lift at the closed end of each U.
  function residence(w,closed,accent){
    const floor=3.32,h=6*floor,end=-closed*w/2
    paving(0,0,w+7,50)
    box(0,.063,0,w-8,.01,20,'#a7bf73')
    for(let s of sides){
      const z=s*15.3
      frame(0,z,0,()=>roof(w,11.7,h,false))
      box(0,h*.5,z,w-4.2,h,9.1,'#d5d3ce')
      box(0,h*.5,z+4.58*s,w-4.19,h,.14,'#4a555e')
      box(-end+closed*1.06,h/2,z,2.17,h,11.7,chalk)
      for(let j=0;j<6;j++){
        const y=j*floor
        box(0,y+.49,z+5.46*s,w-2,.995,.24,stone)
        box(0,y+1.07,z+5.54*s,w-2,.08,.06,steel)
        box(0,y+.18,z-5.16*s,w,.42,1.63,stone)
        box(0,y+.71,z-5.85*s,w,.87,.14,'#aaa8a4')
        box(0,y+1.18,z-5.85*s,w,.07,.09,steel)
        for(let k=0;k<Math.round(w/4)-1;k++){
          const x=4*(k+1-Math.round(w/4)*.5)
          box(x,y+1.39,z-s*4.55,1.06,2.56,.074,steelBlue)
        }
      }
      const count=Math.round((w-4)/6.44)
      for(let i=0;i<count;i++){
        const x=(w-4.2)*((i+.5)/count-.5)
        box(x,h/2,z+5.21*s,3.11,h,1.57,'#878381')
        box(x,h/2,z-5.14*s,.36,h,1.67,chalk)
        for(let j=0;j<6;j++)for(let t of sides)box(x+t*.71,j*floor+1.87,z+6.03*s,.39,1.42,.1,'#374e59')
      }
      // The north gable has only a narrow vertical accent. The stair is
      // recessed behind a full-height white frame on the south gable.
      box(end+closed*1.69,h*.5,z,.83,h,11.6,chalk)
      box(end+closed*.83,h*.5,z+4.94*s,1.71,h,1.88,chalk)
      box(end+closed*.83,h*.5,z-4.94*s,1.71,h,1.88,chalk)
      if(s<0){
        box(end,h*.5,z,.26,h,11.59,chalk)
        box(end-closed*.16,h*.5,z+3.84,.11,h,.85,accent)
        continue
      }
      box(end+closed*1.19,h*.5,z,.23,h,8.22,accent)
      const x=end+closed*.32
      for(let k=0;k<12;k++){
        const t=k%2?1:-1,y=k*floor*.5
        const a=z-2.15*t,b=z+2.15*t
        box(x,y+.19,z-3.11*t,1.74,.44,1.94,'#b0aba3')
        for(let j=0;j<9;j++)box(x,y+.34+j*floor/18,a+t*(j+.5)*4.3/9,1.74,.28,.5,'#c5bfb3')
        const X=x-closed*.88
        quad([X,y-.05,a],[X,y+1.61,b],[X,y+2.07,b],[X,y+.41,a],soffit)
        beam([X,y+1.31,a],[X,y+2.97,b],.044,steel)
        beam([X,y+1.31,z-4*t],[X,y+1.31,a],.044,steel)
        for(let j=0;j<=7;j++)rod(X,y+.84+j*1.66/7,a+t*j*4.3/7,.026,.99,steel,5)
      }
      box(x,h-.17,z+3.11,1.74,.44,1.94,'#b0aba3')
    }
    const base=-end-closed*4.91
    box(base,h/2,0,9.8,h,19.24,stone)
    box(base-closed*5,h/2,0,.46,h,4.65,'#476272')
    for(let t of sides)box(base-closed*5.35,h/2,t*2.54,1.08,h,.59,accent)
    for(let j=0;j<6;j++){
      box(base-closed*5.24,j*floor+.27,0,.13,.56,4.62,steel)
      for(let s of sides)box(base-closed*4.91,j*floor+1.83,s*5.92,.12,1.43,4.62,steelBlue)
    }
    frame(base,0,0,()=>roof(9.8,19.24,h,false))
    for(let j of sides)tree(...local(0,j*5.21),2.25)
  }
  group('学生宿舍 · 西区五组与东区两组')
  for(const [u,v,w,closed,color] of [
    [541,270,58,-1,'#3585c4'],[520,366,58,-1,'#bdcd55'],[501,458,58,-1,'#70ac4e'],
    [421,287,58,1,'#d74d42'],[392,381,58,1,'#a53e63'],
    [1493,482,45,1,'#e88632'],[1409,462,45,1,'#a2b749']
  ])site(u,v,()=>residence(w,closed,color))
  site(374,426,()=>wing(0,0,58,10,2))
  group('教师公寓 · 东区双楼')
  for(const [i,v] of [[1,466],[2,534]])site(1593,v,()=>{
    paving(0,0,41,34)
    wing(0,0,29,20,9,0,3.38)
    for(let s of sides){
      box(s*7.69,15.25,0,3.22,30.5,22.5,dark)
      for(let j=0;j<9;j++)box(s*7.69,1.8+j*3.38,0,1.43,1.61,22.7,steelBlue)
    }
    porch(0,10,'教师公寓'+i+'号楼')
  })
  group('东区食堂与西区食堂')
  for(let [u,v,w,d,title,a] of [[206,337,66,48,'西区食堂',.34],[1322,415,49,38,'东区食堂',.06]]){
    site(u,v,()=>{
      paving(0,0,w+15,d+16)
      for(let s of sides){
        wing(0,s*(d-13)*.5,w,13,3)
        wing(s*(w-14)*.5,0,d-26,14,3,pi/2)
      }
      box(0,.062,0,w-28,.011,d-26,'#a9c270')
      porch(0,d*.5,title,0,16)
      for(let i=0;i<5;i++)box(0,.097+i*.083,d/2+5.64-i*.54,12,.125+.164*i,.57,'#c6c1b9')
      for(let s of sides)for(let i=0;i<4;i++)tree(...local(s*w*.5+s*4,i*9-14),2.22)
    },a)
  }
  group('创新中心 · 西侧院落')
  site(264,232,()=>{
    paving(0,0,103,100)
    wing(0,-35,94,14,4)
    wing(0,-16,90,12,4)
    for(let k of [-36,0,36])wing(k,-25,9,12,4,pi/2)
    for(let k of [-41,41])box(k,6.8,-42.27,4.61,13.6,.83,'#b76346')
    wing(-38,16,49,14,3,pi/2)
    wing(28,16,49,32,2,pi/2)
    box(11.62,4.15,21,.64,8.3,26,'#476373')
    box(11.42,4.15,31,.58,8.3,5.8,'#b9674c')
    for(let i=0;i<8;i++)box(11.21,4.15,8.45+i*2.81,.26,8.3,.184,steel)
    box(-34.67,7.32,40.86,4.7,14.64,2.38,chalk)
    box(-34.14,7.2,42.1,3.49,14.33,.31,'#b66850')
    porch(28,40,'创新中心')
    for(let k of [-1,1])box(28+k*11,3.79,40.81,4.1,7.58,.35,'#b66850')
    // Two spans cross the grass. Keep the stair opening in the south rail.
    box(-9,.066,16,41,.018,42,'#adc176')
    function span(a,b,open=false){
      const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz)
      frame(a[0],a[1],Math.atan2(dz,dx),()=>{
        box(length/2,3.54,0,length+.25,.74,3.71,'#bb6646')
        box(length/2,3.929,0,length+.23,.064,3.49,'#9d9693')
        for(let s of sides){
          const x=open&&s===1?2.03:.24
          const end=length-(open?0:1.61)
          box((end+x)/2,4.99,1.79*s,end-x,.076,.073,steel)
          for(let i=x;i<end;i+=.32)rod(i,4.45,1.79*s,.022,1.06,steel,5)
        }
        for(let j=5;j<length;j+=8.1)rod(j,1.62,0,.428,3.23,stone)
      })
    }
    span([-31,24],[-5,14])
    span([-5,14],[12,20],true)
    box(-5,3.57,14,4.47,.79,3.79,'#bd694d')
    for(let i=0;i<23;i++)box(-5,.14+i*.169,24.995-i*.406,3.51,.227,.424,soffit)
    for(let s of sides){
      beam([-5+s*1.73,1.23,25.21],[-5+s*1.73,5.03,15.91],.046,steel)
      for(let i=0;i<23;i++)rod(-5+s*1.73,.741+i*.169,24.995-i*.406,.029,1.03,steel,6)
      tree(...local(-16+s*8,5),2.34)
    }
  },.338)
}
