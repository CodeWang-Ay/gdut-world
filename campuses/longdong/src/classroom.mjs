// The front teaching wall is z=0. Windows, doors, ceiling and the shell
// belong to the containing floor. Dimensions and row counts are estimates.
// Details reference the management school's photographs of 101, 109/110
// and 210. Both levels of detail use the same aisles and seat footprints.
import {TAU,cos,sin} from './mesh.mjs'

export function classroom(api,base,num,rich=true){
  const {group,frame}=api
  const box=(x,y,z,w,h,d,c,a=0)=>api.box(x,base+y,z,w,h,d,c,a)
  const rod=(x,y,z,r,h,c,n=7,R=r)=>api.rod(x,base+y,z,r,h,c,n,R)
  const lift=([x,y,z])=>[x,y+base,z]
  const beam=(a,b,r,c,n=6,R=r)=>api.beam(lift(a),lift(b),r,c,n,R)
  const quad=(a,b,c,d,col)=>api.quad(lift(a),lift(b),lift(c),lift(d),col)
  const face=(x,y,z,w,h,col)=>quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],col)
  const flat=(x,y,z,w,d,col)=>quad([x-w/2,y,z-d/2],[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],col)
  const label=(x,y,z,w,h,t,bg,fg)=>api.label?.(x,y+base,z,w,h,t,bg,fg)
  const sides=[-1,1],steel='#a9b4b4',steelLight='#d0d6d4',steelDark='#727d7f'
  const dark='#272d32',white='#f4f3e9',ivory='#dcded6',warm='#fffcee'
  const room=Number.parseInt(num,10)||101
  const timber=room>=200
  const wood=timber?'#81412b':'#9b492e',edge=timber?'#592d24':'#723b2b'
  const finish=timber?['#88452a','#87442d','#84402b']:['#ad5134','#ae5639','#a54f36']
  const seatWidth=.58, bankWidth=6*seatWidth, bankCentre=2.55
  const riser=.145, level=i=>riser*(1+Math.floor(i/3))

  group('教内·地面·'+num)
  for(let j=0;j<3;j++){
    const front=2.30+2.85*j,back=j===2?12.79:front+2.85
    box(0,(j+1)*riser/2,(front+back)/2,10.29,(j+1)*riser,back-front,'#ac8880')
  }

  group('教内·装饰·'+num)
  // Red terrazzo, divider strips and yellow tread markings at each change of level.
  for(let j=0;j<4;j++){
    const front=j?2.3+2.85*(j-1):.01,back=j===3?12.79:2.3+2.85*j
    const h=j*riser+.007
    flat(0,h,(front+back)/2,10.28,back-front,j===0?'#b49087':'#b7968d')
    if(rich){
      for(let k=-5;k<=5;k++)flat(k*.91,h+.002,(front+back)/2,.009,back-front,'#906f68')
      for(let k=front+.95;k<back-.01;k+=.95)flat(0,h+.002,k,10.26,.008,'#90726c')
    }
    if(!j)continue
    face(0,h-.023,front-.003,10.27,.036,'#805f57')
    for(let x of [-4.72,0,4.72]){
      const w=x===0?1.46:.79
      flat(x,h+.005,front+.06,w,.115,'#ead069')
      if(rich)for(let s of sides)for(let a=0;a<3;a++){
        let u=x+s*(w/2-.069-.076*a)
        quad([u-.01,h+.008,front+.01],[u-.05,h+.008,front+.11],
          [u-.019,h+.008,front+.11],[u+.021,h+.008,front+.01],dark)
      }
    }
  }
  // Contact patches below the banks. Leave the centre and side aisles open.
  for(let i=0;i<9;i++)for(let s of sides){
    const x=bankCentre*s,z=2.54+i*.95,h=level(i)
    flat(x,h+.011,z+.22,3.445,.76,'#98766d')
    flat(x,h+.013,z+.16,3.405,.53,'#896961')
  }

  group('教内·陈设·'+num)
  for(let i=0;i<9;i++)for(let side of sides){
    frame(side*bankCentre,2.54+.95*i,0,()=>{
      const y=level(i)
      // Continuous desktop, modesty panel and a folded-metal book shelf.
      box(0,y+.766,0,bankWidth,.048,.362,wood)
      box(0,y+.575,-.153,bankWidth,.335,.031,steel)
      face(0,y+.576,-.171,bankWidth-.035,.29,wood)
      box(0,y+.451,.389,bankWidth-.038,.052,.328,edge)
      if(rich){
        flat(0,y+.587,.01,bankWidth-.052,.24,steelDark)
        face(0,y+.586,.127,bankWidth-.045,.04,steel)
        box(0,y+.415,.44,bankWidth-.044,.051,.056,steelDark)
        face(0,y+.755,.182,bankWidth,.01,'#ce855e')
        for(let j=1;j<6;j++)face((j-3)*seatWidth,y+.577,-.173,.034,.329,steel)
      }
      // Shaped plywood backs lean away from the teaching wall. Narrow strips
      // on the upper rooms reproduce the slatted timber seats visible in 210.
      const panel=(l,r,col,depth=0)=>{
        quad([l,y+.494,.551+depth],[r,y+.494,.551+depth],
          [r,y+.865,.624+depth],[l,y+.865,.624+depth],col)
      }
      for(let j=0;j<6;j++){
        const x=(j-2.5)*seatWidth, c=finish[(i+j+room)%3]
        panel(x-.272,x+.272,c)
        if(rich){
          flat(x,y+.48,.389,.534,.319,c)
          flat(x,y+.791,0,.575,.355,j%2?wood:finish[(j+2)%3])
          if(timber)for(let t=-2;t<=2;t++)panel(x+t*.091-.006,x+t*.091+.006,edge,.004)
          else panel(x-.27,x+.27,'#9c4530',-.018)
        }
      }
      box(0,y+.87,.623,bankWidth,.037,.05,timber?edge:steelLight)
      box(0,y+.491,.545,bankWidth,.04,.049,timber?edge:steel)
      for(let j=0;j<=6;j++){
        const x=(j-3)*seatWidth*.984
        if(!rich&&j%2)continue
        // Joined side frames, floor brackets and armrests.
        box(x,y+.383,-.072,.049,.732,.084,steel)
        box(x,y+.23,.415,.045,.436,.072,steelDark)
        if(rich){
          box(x,y+.036,.208,.079,.044,.677,steelDark)
          box(x,y+.668,.345,.04,.041,.448,steelLight)
          box(x,y+.572,.135,.042,.19,.043,steel)
          panel(x-.016,x+.016,timber?edge:steelLight,.005)
          panel(x-.016,x+.016,timber?edge:steelLight,-.023)
        }
      }
    })
  }
  // A metal multimedia console offset to the right, as in the 109/110 photos.
  const px=1.78,pz=1.035
  frame(px,pz,0,()=>{
    box(0,.462,0,1.145,.907,.61,'#c5c6bd')
    box(0,.1,0,1.18,.16,.62,'#b5b9b2')
    box(0,.962,0,1.49,.281,.744,ivory)
    box(0,1.119,0,1.47,.036,.738,'#ad673a')
  })

  group('教内·装饰·'+num)
  frame(px,pz,0,()=>{
    face(0,.575,.307,1.078,.406,'#d5d8cd')
    face(0,.942,.374,1.405,.185,'#eff0e6')
    label(0,.95,.378,.99,.15,'广东工业大学','#eff0e6','#943f38')
    flat(0,1.14,0,1.342,.717,'#dedfd9')
    flat(-.17,1.146,.156,.665,.206,'#6a7275')
    if(!rich)return
    for(let j=0;j<6;j++)face(0,.222+j*.017,.31,.986,.007,'#707978')
    face(0,.575,.31,.009,.406,'#a0a49d')
    for(let s of sides){
      box(s*.052,.657,.319,.016,.097,.015,steelDark)
      box(s*.691,1.159,0,.066,.062,.73,'#b76a38')
    }
    box(-.14,1.172,-.114,.586,.057,.31,dark)
    flat(-.14,1.204,-.114,.542,.283,'#557482')
    for(let i=0;i<4;i++)flat(-.17,1.15,.099+i*.04,.602,.008,dark)
    box(.332,1.16,.161,.067,.034,.108,dark)
    rod(.488,1.162,-.18,.089,.04,dark,10)
    beam([.488,1.18,-.18],[.47,1.426,-.235],.009,dark)
    beam([.47,1.426,-.235],[.325,1.492,-.269],.009,dark)
    beam([.325,1.492,-.269],[.265,1.507,-.28],.023,dark)
  })

  teachingWall()
  fixtures()
  function teachingWall(){
    const green='#254e44',alum='#a19f91'
    box(0,1.764,.056,6.38,1.54,.099,alum)
    face(0,1.765,.108,6.282,1.427,green)
    box(0,.99,.114,6.39,.054,.134,steel)
    for(let i of [-1,1])box(1.05*i,1.766,.123,.028,1.48,.036,alum)
    // Sliding screen housing, canvas, bottom bar and pull loop.
    const x=-1.058
    box(x,3.095,.154,3.34,.118,.138,white)
    box(x,2.067,.196,3.205,1.959,.035,'#313339')
    face(x,2.054,.218,3.127,1.858,'#f3f4e9')
    box(x,1.076,.218,3.247,.044,.047,dark)
    box(2.338,2.875,.081,.793,.27,.146,dark)
    label(2.338,2.875,.159,.728,.198,'08:30:00','#1b2225','#ff5148')
    const title=timber?'供给与需求':'导数的几何意义'
    const subject=timber?'微观经济学':'高等数学'
    const ink='#19535f',slide='#f3f4e9',aqua='#15757a'
    face(x,2.831,.222,3.09,.243,ink)
    label(-1.906,2.834,.23,1.264,.164,subject+'    /    '+'课堂讲义',ink,'#f5ffff')
    label(-1.808,2.432,.224,1.398,.271,title,slide,ink)
    label(-1.812,1.963,.224,1.365,.231,timber?'Qd = a − b P':'y = f(x)',slide,ink)
    label(-1.812,1.649,.224,1.36,.217,timber?'Qs = c + d P':'k = f ′(x₀)',slide,ink)
    face(x,1.213,.224,3.06,.026,aqua)
    // Matching chalk and projection diagrams are geometric, independent of fonts.
    function plot(cx,cy,w,h,z,board){
      const ink=board?'#e4e6cc':'#335966',accent=board?'#f2d58a':'#cd6746'
      function line(x1,y1,x2,y2,width,color){
        let dx=w*(x2-x1),dy=h*(y2-y1),len=Math.hypot(dx,dy)
        const u=dy*width/(2*len),v=-dx*width/(2*len)
        const point=(x,y,s)=>[cx+x*w+u*s,cy+y*h+v*s,z]
        quad(point(x1,y1,1),point(x1,y1,-1),point(x2,y2,-1),point(x2,y2,1),color)
      }
      line(0,0,0,1,.014,ink);line(0,0,1,0,.014,ink)
      for(let i=1;i<5;i++)line(i*.19,0,i*.19,.04,.012,ink)
      if(timber){
        line(.04,.94,.93,.12,.021,ink)
        line(.04,.12,.93,.94,.021,accent)
      }else{
        const curve=t=>.147+.73*t*t
        for(let j=0;j<15;j++)line(j/15,curve(j/15),(j+1)/15,curve((j+1)/15),.021,ink)
        line(.134,.002,.97,.735,.016,accent)
      }
    }
    plot(-.844,1.475,1.16,1.066,.23,false)
    plot(1.425,1.273,1.27,.809,.132,true)
    label(2,2.301,.131,1.61,.179,timber?'Qd = Qs':'f(x) = x²','#254e44','#ececd9')
    if(rich){
      box(2.09,1.061,.14,.21,.071,.084,'#325776')
      for(let j=0;j<3;j++)box(2.51-.106*j,1.032,.14,.082,.013,.013,j===2?'#f2c474':white)
      for(let s of sides){
        box(2.979*s,3.053,.142,.236,.408,.242,ivory)
        face(2.979*s,3.053,.268,.192,.328,'#747d7c')
        for(let j=0;j<10;j++)face(2.979*s,2.914+j*.03,.271,.18,.009,steelLight)
      }
    }
  }
  function fixtures(){
    for(let z of [1.25,4.71,8.17,11.63])box(0,3.507,z,10.28,.245,.256,'#e6e6dc')
    for(let x of [-3.89,-.71,.71,3.89]){
      for(let j=0;j<7;j++){
        const z=.783+j*1.737
        box(x,3.347,z,.194,.077,1.31,ivory)
        flat(x,3.305,z,.161,1.243,warm)
        if(rich){
          flat(x,3.302,z,.014,1.25,steelLight)
          for(let s of sides){
            let t=z+s*.49
            face(x,3.51,t,.014,.25,steel)
            quad([x,3.385,t-.007],[x,3.635,t-.007],[x,3.635,t+.007],[x,3.385,t+.007],steel)
          }
        }
      }
    }
    const fanColor=room===101?'#39584a':'#e3e7de'
    for(let s of sides)for(let j=0;j<3;j++){
      const x=s*2.328,z=2.98+j*3.46
      rod(x,3.311,z,.024,.617,fanColor,5)
      rod(x,2.974,z,.12,.119,fanColor,rich?10:6,.142)
      if(rich)rod(x,2.893,z,.068,.05,'#afb6ab',8,.104)
      for(let i=0;i<3;i++)frame(x,z,TAU*i/3+.64*j+.3*s,()=>{
        quad([.086,2.956,-.042],[.086,2.969,.054],[.716,2.975,.099],[.716,2.947,-.077],fanColor)
        if(rich)box(.173,2.965,0,.151,.018,.051,'#979e99')
      })
    }
    // Ceiling-mounted projector facing the roll-down screen.
    frame(-1.06,4.71,0,()=>{
      rod(0,3.173,0,.03,.419,steel,6)
      box(0,2.998,0,.255,.059,.245,steelDark)
      box(0,2.903,0,.422,.152,.317,ivory)
      beam([-.101,2.905,-.161],[-.101,2.905,-.189],.057,dark,rich?12:6)
      beam([-.101,2.905,-.19],[-.101,2.905,-.192],.04,warm,8)
      face(.126,2.927,.163,.028,.015,'#5fb496')
      if(rich){
        for(let i=0;i<7;i++)face(-.054,2.864+i*.012,.16,.231,.006,steelDark)
        beam([.09,3.39,0],[.09,3.042,.093],.012,'#545b5f')
        beam([.09,3.042,.093],[.097,2.947,.17],.012,'#545b5f')
      }
    })
  }
}
