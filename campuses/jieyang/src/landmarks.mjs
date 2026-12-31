import {at} from './plan.mjs'
import {pi,arc} from './mesh.mjs'

const white='#f4f3ed',trim='#e6e4dc',ash='#bebfbb',metal='#485865',glass='#405969',brick='#b7694f',sides=[-1,1]

export function landmarks(api){
  const {group,frame,box,block,tree,local,prism,beam,rod,path}=api
  function site(u,v,w,d,fn,a=.057){
    frame(...at(u,v),a,()=>{
      block(0,0,w,d)
      box(0,.028,0,w,.056,d,'#dedbd1')
      fn()
    })
  }
  function glazing(x,y,z,w,h,d,pitch=1.55){
    box(x,y,z,w,h,d,glass)
    for(const s of sides){
      const n=Math.max(1,Math.round(w/pitch)),m=Math.max(1,Math.round(d/pitch))
      for(let j=0;j<=n;j++)box(x+w*(j/n-.5),y,z+s*d/2,.103,h,.14,metal)
      for(let j=0;j<=m;j++)box(x+s*w/2,y,z+d*(j/m-.5),.14,h,.103,metal)
      for(let j=1;j<h/1.94;j++)box(x,y-h/2+j*1.94,z+s*d/2,w,.092,.15,metal)
    }
  }
  function parapet(x,y,z,w,d,c=trim){
    box(x,y,z,w,.38,d,c)
    box(x,y+.21,z,w-.23,.08,d-.23,'#d4d4ce')
    for(const s of sides){
      box(x+s*(w/2-.113),y+.45,z,.23,.91,d,c)
      box(x,y+.45,z+s*(d/2-.113),w-.46,.91,.23,c)
    }
  }

  group('学术交流中心 · 东端退台与架空柱廊')
  site(174,607,117,43,()=>{
    box(-15,.063,-10,87,.011,22.9,'#a3b974')
    path([[-4,1],[6,-7],[7,-12],[14,-18],[14,-24]],5.9,.087,trim)
    path([[-28,0],[-48,-16],[-47,-21]],1.4,.079,'#e4d6b9')
    glazing(-19,4.3,8,36,8.54,16)
    for(const s of sides)for(let i=0;i<14;i++)box(-51+i*7.98,4.26,8+8.75*s,.85,8.49,.85,white)
    // Two glazed storeys of the projecting east wing sit below the terraces.
    for(let i=0;i<2;i++){
      glazing(41,2.16+i*4.27,2+i*2,28-i*3,4.24,36-4*i)
      box(41,4.26+4.27*i,2+i*2,32-3*i,.72,40-i*4,white)
    }
    for(let j=0;j<4;j++){
      const y=8.53+j*3.92,end=53-j*3.77,w=end+54,c=end-w/2
      box(c,y,8,w,.5,22,white)
      box(c,y+1.98,8,w-7,3.93,18.4,trim)
      for(const s of sides){
        box(c,y+.64,8+10.91*s,w,1.32,.21,white)
        const n=Math.round((w-9)/4.1),pitch=(w-9)/n
        for(let i=0;i<n;i++){
          const x=-49.5+pitch*(i+.5)
          box(x,y+2.37,8+9.24*s,pitch-.49,2.47,.18,glass)
          box(x,y+2.37,8+9.36*s,.074,2.46,.077,metal)
          box(x-pitch*.5,y+2.46,8+9.96*s,.37,2.94,1.85,white)
        }
        box(c+s*(w/2-.13),y+.65,8,.26,1.3,21.7,white)
        box(c+s*(w/2-3.43),y+2.42,6,.18,2.36,4.4,glass)
      }
    }
    parapet(-7.54,24.21,8,92.92,22,white)
    for(const x of [-25,32])box(x,25.92,8,8.56,3.15,6.4,white)
    for(let i=0;i<18;i++)for(const z of [3.8,12.2]){
      const x=i*2.39-17
      box(x,24.99,z,1.7,1.09,1.55,ash)
      rod(x,25.57,z,.57,.09,metal,8)
    }
  },.413)

  group('礼堂 · 红色方孔屏与白色柱廊')
  site(1134,177,59,73,()=>{
    // The five rows of openings occur only on the face towards the main road.
    box(0,5.44,0,35.6,10.88,53,'#918b82')
    box(0,5.35,-26.32,33,10.68,1.42,glass)
    box(0,.605,27,36,1.21,5.4,'#d6d2ca')
    for(let i=0;i<7;i++)box(0,.118+.081*i,32.33-.406*i,18,.21+.162*i,.422,trim)
    path([[0,32.5],[0,39.5]],18,.069,trim)
    path([[-28,38],[28,38]],3.45,.071,trim)
    path([[0,38.5],[0,57.5]],3.7,.069,'#e0daca')
    for(const s of sides){
      box(13.64*s,.15,32,8.47,.26,3.83,'#94b16d')
      for(let j=0;j<7;j++)rod(s*(10+j*.83),.29,32,.48,.54,'#719051',8,.34)
      box(13.58*s,2.19,29.49,8.98,.06,.06,metal)
      for(let j=0;j<25;j++)box(s*(9.2+j*.364),1.69,29.49,.047,1,.047,metal)
      beam([s*9.1,2.17,29.5],[s*9.1,1.03,32.75],.053,metal)
      for(let i=0;i<7;i++)rod(s*9.1,1.62-.148*i,29.59+.46*i,.04,1.26,metal,6)
    }
    for(let j=0;j<3;j++){
      const y=2.57+3.23*j
      for(let i=-5;i<=5;i++){
        box(i*2.53,y,26.53,1.9,j?1.56:2.68,.19,glass)
        box(i*2.53,y,26.66,.092,j?1.56:2.68,.086,metal)
      }
    }
    glazing(0,2.55,26.88,6.74,2.64,.45,1.12)
    for(let i=-6;i<=6;i++){
      if(i!==0&&Math.abs(i)!==1)box(i*2.53,5.7,27.6,.77,10.8,1.83,white)
      box(i*2.78,5.37,-27.6,.63,10.74,.72,white)
    }
    for(let s of sides){
      for(let y of [4.32,7.41])box(s*10.11,y,28.53,2.1,1.19,.19,metal)
      box(s*21.55,10.64,0,10,1.47,54.8,white)
      for(let i=0;i<14;i++)box(s*26.15,5.06,(i-6.5)*4.14,.87,10.1,.83,white)
      for(let i=-3;i<=3;i++)box(s*17.83,4.5,i*6.04,.19,6.51,3.6,ash)
    }
    box(0,14.99,0,38.6,8.28,57,brick)
    for(let j=0;j<5;j++)for(let i=0;i<24;i++){
      const x=(i-11.5)*1.289,y=12.86+j*1.28
      box(x,y,28.522,.611,.61,.07,'#473e3d')
      box(x,y-.051,28.566,.53,.507,.048,'#52606a')
    }
    for(let i=-5;i<=5;i++){
      box(i*3.12,13.58,-28.52,2.41,3.35,.16,glass)
      for(let s of sides)box(i*3.12+s*.42,13.58,-28.65,.083,3.35,.14,metal)
    }
    for(let s of sides)for(let z of [-24,-19,16,22])box(s*19.34,13.19,z,.141,1.86,z===22?.76:2.62,glass)
    box(0,19.155,0,38.02,.081,56.44,'#d1cfc8')
    for(let z of [-22,22])box(0,19.56,z,29,.88,6.92,white)
  })

  group('体育馆 · 白色悬挑与西面外梯')
  site(1269,188,87,67,()=>{
    glazing(2,3,0,68,5.9,51,2.35)
    for(let i=0;i<=8;i++)for(const s of sides){
      box(-37+i*9.46,2.84,s*28.9,.51,5.67,.51,white)
      box(s*40,2.84,(i-4)*6.15,.51,5.67,.51,white)
    }
    box(0,5.67,0,84,1.06,60,trim)
    glazing(0,7.61,0,76,3.19,56,1.18)
    box(0,16.23,0,76.4,14.36,56.23,white)
    for(const s of sides){
      for(let i=-4;i<=4;i++)box(i*8.4,16.23,s*28.57,.44,14.36,1.45,trim)
      box(s*38.28,11.48,0,.27,5.18,42,metal)
      box(s*38.44,11.98,0,.146,2.46,40,'#678089')
      for(let i=-14;i<=14;i++)box(s*38.55,11.98,i*1.393,.18,2.53,.084,metal)
      box(s*38.81,14.49,0,1.39,.88,42.86,'#985347')
      for(let t of sides)box(s*38.8,11.23,t*21.13,1.4,6.4,.64,'#975449')
    }
    parapet(0,23.32,0,76.4,56.2,white)
    for(let i=-18;i<=18;i++)box(2*i,23.562,0,.085,.09,54,white)
    // Two runs, a level landing, and another branch of the balcony at the top.
    path([[-44.8,-28.73],[-44.8,-37.1],[0,-37.1]],4.6,.067,trim)
    block(-44.8,-20,7,26)
    for(let i=0;i<34;i++){
      const depth=i>=17?2.32:0
      box(-44.8,.13+i*.18,-28.5+i*.39+depth,5.8,.26,.405,trim)
    }
    box(-44.8,2.99,-20.905,5.8,.3,2.34,trim)
    box(-44.8,5.94,-11.36,5.8,.52,3.7,trim)
    for(let s of sides){
      for(let [y,z] of [[1.19,-28.7],[4.25,-19.75]]){
        const x=-44.8+s*2.8
        api.quad([x,y-1.49,z],[x,y+1.57,z+6.63],[x,y+2.22,z+6.63],[x,y-.84,z],white)
        beam([-44.8+s*2.8,y,z],[-44.8+s*2.8,y+3.06,z+6.63],.057,metal)
        for(let i=0;i<=6;i++)rod(-44.8+s*2.8,y-.49+i*.51,z+i*1.105,.04,1,metal,6)
      }
      box(-44.8+s*2.8,3.08,-20.91,.12,.65,2.35,white)
      for(let j=0;j<3;j++)rod(-44.8+s*2.8,3.79,-21.76+j*.8,.04,.96,metal,6)
      beam([-44.8+s*2.8,4.25,-22.07],[-44.8+s*2.8,4.25,-19.75],.057,metal)
      rod(-44.8+s*2.34,2.85,-10.05,.25,5.7,trim)
    }
    box(-47.6,7.19,-11.36,.066,.066,3.71,metal)
    box(-44.8,7.19,-9.53,5.66,.066,.066,metal)
    for(let i=0;i<=5;i++)rod(-47.6+i*1.11,6.67,-9.53,.038,1.05,metal,6)
    for(let s of sides){
      for(let i=-21;i<=21;i++)box(i*1.98,6.69,s*29.91,.052,.99,.052,metal)
      box(0,7.19,s*29.91,84,.066,.066,metal)
      for(const [z,d] of s>0?[[0,60]]:[[-21.6,16.8],[10.25,39.5]]){
        for(let i=0;i<d;i+=1.6)box(s*41.88,6.69,z-d/2+i,.052,.99,.052,metal)
        box(s*41.88,7.19,z,.066,.066,d,metal)
      }
    }
  })
  group('训练馆 · 北馆天窗与南馆长屋面')
  site(1372,233,48,100,()=>{
    glazing(0,3.04,-31,38,5.99,27)
    box(0,5.82,-31,44,.87,31,white)
    box(0,10.15,-31,42,7.96,30,'#934d42')
    parapet(0,14.11,-31,42,30,'#a06352')
    for(let i=0;i<4;i++){
      box(i*8.5-12.75,14.69,-31,2.86,.53,8.42,'#4d81a3')
      for(let j=-2;j<=2;j++)box(i*8.5-12.75,14.99,-31+1.46*j,2.92,.072,.071,ash)
    }
    glazing(0,4.7,15,35,9.34,61,2.46)
    for(let s of sides)for(let i=0;i<11;i++)box(s*18,4.73,6*i-15,1,9.45,.76,white)
    for(let y of [4.75,9.3])box(0,y,15,39,.91,62,white)
    parapet(0,9.76,15,39,62)
    for(let i=-8;i<=8;i++)box(i*2.14,10.06,15,.08,.1,60,white)
  })

  group('行政综合楼 · 办公主楼与庭院环廊')
  site(803,157,112,79,()=>{
    // North and south wings are joined along the east side. The western
    // opening and the through-bays in the street wing lead into the court.
    box(-5,.068,-.32,66,.019,23,'#96b369')
    for(const [x,z,w,d] of [[-32,19,35,16],[-26,-23,39,17],[22,-23,49,17],[42,-1,9,28]]){
      glazing(x,4.41,z,w,8.8,d,2.73)
      for(const s of sides){
        for(let i=0;i<=Math.round(w/5);i++)box(x+w*(i/Math.round(w/5)-.5),4.35,z+s*d*.5,.69,8.7,1.44,white)
        for(let h of [.57,4.69,8.41])box(x,h,z+s*d*.5,w+.19,1.07,.73,trim)
        box(x+s*w/2,4.38,z,.55,8.76,d,white)
      }
      parapet(x,8.9,z,w+1.3,d+1.5)
    }
    for(const [x,z,w,d] of [[-4.5,-23,4.59,18.5],[-8.6,19,12.26,10.55]]){
      box(x,8.49,z,w,.84,d,white)
      for(const s of sides)box(x+s*(w/2-.5),4.19,z,.68,8.32,.82,trim)
    }
    box(-39,4.21,-31.97,14.14,8.41,.92,trim)
    for(let i=0;i<4;i++)box(-39.81+i*2.32,2.17,-32.49,1.08,3.3,.21,metal)
    const ring=(r,w,h,H,c)=>prism(arc(-5,-.5,r,0,pi*2,64).slice(0,-1),h,H,c,[arc(-5,-.5,r-w,0,pi*2,64).slice(0,-1)])
    ring(14.45,3,.08,.14,trim)
    ring(14.45,3,4.18,4.65,white)
    for(let i=0;i<18;i++)rod(-5+13*Math.cos(i*pi/9),2.11,-.5+13*Math.sin(i*pi/9),.199,4.22,white)
    tree(...local(-5,-.5),3.65)

    path([[-32,28],[-32,39],[22,39],[22,27.5]],3.4,.078,trim)
    path([[22,39],[22,53]],5.4,.077,trim)
    frame(22,19,0,()=>{
      const w=46,h=30.51
      glazing(0,h/2,0,w,h,16,1.49)
      for(let s of sides){
        box(22.65*s,h/2,0,1,h,16.4,white)
        for(let j=0;j<8;j++){
          const y=j*3.79
          box(0,y+.57,s*8,w,1.17,.42,trim)
          box(23.18*s,y+2.27,1,.09,1.85,1.04,metal)
          for(let i=-2;i<=2;i++)box(23.17*s,y+2.21,-5.8+i*.33,.088,1.61,.132,ash)
        }
        for(let j=-7;j<=7;j++){
          const deep=j%3===0
          box(j*3.15,h/2,s*8.52,deep?.95:.51,h,deep?1.36:.92,white)
          box(j*3.15,h+1.23,s*8.52,.52,2.64,.89,white)
        }
        box(17*s,h/2,-8.81,2.74,h,1.11,white)
        box(0,h+2.64,s*8.52,w,.67,.99,white)
        for(let i=0;i<6;i++)box(s*(7.5+i*2.68),h+2.64,0,.36,.44,16.66,white)
      }
      parapet(0,h,0,w,17.4,white)
    })
  })
}
