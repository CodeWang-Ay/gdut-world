const ivory=0xfff5df,oak=0xc99763,walnut=0x754837,brass=0xe0b672,ink=0x26383e,steel=0x54696e
const sides=[-1,1],spines=[0x487f7c,0xc88e52,0x913f36,0xe4cf9e,0x3b586c]

// Local +Z points into the room. Keep the door-to-interaction aisle clear,
// including in the shallow bays where the far wall is only 3.32 m away.
export function furnishOfficeBay(k,{width,depth,kind,level=1,wing,code,title,stop=depth*.48}){
  const {box,cyl,ell,sign}=k
  const edge=width/2-.19,back=depth-.23,front=stop+.69
  const north=level>=2&&wing==='north'
  const trim=[0x216664,0x365970,0x83503e][(level-1)%3]
  function footprint(x,z,w,d){
    k.solid(x,z,w,d)
    // Keep the contact shadows inside the shallow north bays.
    const span=north?Math.min(w+.51,width-.16-2*Math.abs(x)):w+.51
    const reach=north?Math.min(d+.48,2*(z-.08),2*(depth-.14-z)):d+.48
    k.shadow(x,.032,z,span,reach)
  }
  function chair(x,z,dir=1,side=false){
    const yaw=side?Math.PI/2:0,u=side?x-.232*dir:x,v=side?z:z-.232*dir
    footprint(x,z,side?.58:.54,side?.54:.58)
    cyl(steel,x,.045,z,.45,.09,.45)
    cyl(ink,x,.25,z,.075,.34,.075)
    box(trim,x,.45,z,.53,.103,.48,yaw)
    box(trim,u,.695,v,.49,.55,.092,yaw)
    box(oak,u,.948,v,.49,.041,.098,yaw)
  }
  function desk(x,z,w,d,y=.78){
    footprint(x,z,w,d)
    box(walnut,x,y-.067,z,w-.04,.07,d-.04)
    box(oak,x,y-.02,z,w,.04,d)
    for(const s of sides)box(steel,x+s*(w/2-.124),(y-.09)/2,z,.064,y-.09,d-.12)
  }
  function notebook(x,y,z,color){
    box(color,x,y+.016,z,.263,.032,.297)
    box(ivory,x,y+.041,z,.238,.018,.27)
    for(let i=0;i<3;i++)box(steel,x-.018,y+.052,z+.076-.037*i,.139,.004,.007)
  }
  function monitor(x,y,z){
    box(steel,x,y+.018,z,.27,.036,.169)
    box(steel,x,y+.136,z,.06,.25,.052)
    box(ink,x,y+.358,z,.606,.373,.051)
    box(0x396e86,x,y+.358,z-.028,.559,.326,.01)
    box(0xcee4df,x-.042,y+.358,z-.034,.366,.238,.005)
    for(let i=0;i<3;i++)box(0x55909a,x-.075,y+.423-.043*i,z-.038,.199,.015,.004)
    box(steel,x,y+.013,z-.294,.406,.026,.139)
  }
  function plant(x,z){
    footprint(x,z,.434,.434)
    cyl(ivory,x,.235,z,.392,.47,.392)
    cyl(brass,x,.444,z,.434,.058,.434)
    cyl(walnut,x,.478,z,.364,.015,.364)
    cyl(0x395846,x,.709,z,.047,.47,.047)
    for(let i=0;i<8;i++){
      const a=i*2.4
      ell([0x457451,0x728f49,0x345c4c][i%3],x+.126*Math.sin(a),.768+i*.041,
        z+.126*Math.cos(a),.164,.526,.079,a,.54+i%3*.18)
    }
  }
  function lamp(x,z){
    footprint(x,z,.417,.417)
    cyl(ink,x,.03,z,.405,.06,.405)
    cyl(brass,x,.832,z,.033,1.596,.033)
    cyl(0xffeac0,x,1.75,z,.416,.337,.416)
    for(const y of [1.591,1.91])cyl(brass,x,y,z,.421,.023,.421)
    ell(ivory,x,1.573,z,.322,.081,.322)
  }
  function bookcase(x,z,w,rows){
    footprint(x,z,w,.386)
    box(walnut,x,.234,z,w,.468,.362)
    for(const s of sides){
      box(oak,x+s*w*.245,.25,z-.182,w*.48,.394,.028)
      box(brass,x+s*.108,.31,z-.201,.092,.021,.021)
      box(oak,x+s*(w/2-.022),.468+.201*rows,z,.044,.402*rows,.362)
    }
    box(0x473329,x,.468+.201*rows,z+.163,w-.088,.402*rows,.036)
    for(let j=0;j<rows;j++){
      const y=.468+j*.402
      for(let i=0;i<8;i++){
        const h=.266+(i+j)%3*.036
        box(spines[(i+j*2)%5],x+(i-3.5)*(w-.11)/8,y+h/2,z-.024,(w-.11)/8-.013,h,.264)
      }
      box(oak,x,y+.382,z,w-.088,.04,.362)
    }
  }

  if(code==='702')return conference(k,width,depth,footprint)
  if(code==='707')return reception(k,width,depth,footprint)

  // A framed noticeboard and a small abstract lake print, mounted on
  // opposite walls. Leave the short rooms' reading lamps unobstructed.
  if(depth>4.2){
    const z=depth*.59
    for(const s of sides){
      const x=s*(edge+.083)
      box(walnut,x,1.78,z,.056,1.18,2.08)
      box(ivory,x-s*.033,1.78,z,.018,1.108,2.01)
      if(s<0){
        box(0x4a7373,x+.05,1.78,z,.012,1.026,1.92)
        for(let j=-1;j<=1;j++){
          const v=z+.584*j
          box(ivory,x+.062,1.78,v,.017,.746,.488)
          box(j?trim:0xcb884d,x+.077,2.026,v,.012,.092,.395)
          for(let i=0;i<4;i++)box(steel,x+.077,1.862-.09*i,v,.013,.024,.364-i*.035)
        }
      }else{
        box(0xbcd6d3,x-.05,1.78,z,.012,1.026,1.92)
        ell(0xf0ab68,x-.063,1.975,z+.46,.012,.351,.351)
        for(let j=-1;j<=1;j++)ell(j===0?0x427569:0x86a899,x-.075,1.597,z+.554*j,.018,.51+.127*j,.776)
        box(0x416779,x-.096,1.418,z,.019,.299,1.92)
        for(let j=0;j<5;j++)box(0xa8cecf,x-.114,1.318+.047*j,z+.38*Math.cos(j*3),.014,.013,.58)
      }
    }
  }
  if(width>7.8&&depth>6){
    // Visitor seating along the sides leaves a clear central approach.
    if(kind==='service'||kind==='office'){
      for(const s of sides){
        const x=s*(edge-.753),z=depth*.782
        for(const t of sides)chair(x+t*.357,z)
      }
    }
    if(code==='2A'){
      // Compare the mechanical arm with two student engineering models.
      for(const s of sides){
        const x=s*2.734,z=front+.925
        footprint(x,z,2.3,.736)
        box(trim,x,.411,z,2.16,.822,.629)
        box(ivory,x,.85,z,2.32,.064,.736)
        const offset=fn=>(color,u,...args)=>fn(color,x+u,...args)
        display({box:offset(box),ell:offset(ell),cyl:offset(cyl)},s>0?'4G':'5D',z)
        sign(x,.494,z-.32,1.05,.21,Math.PI,s>0?'风力发电':'桥梁结构')
      }
    }
  }

  if(kind==='office'||kind==='study'){
    const study=kind==='study',w=Math.min(edge-.78,1.86),z=stop+.254
    for(const s of sides){
      const x=s*(.78+w/2)
      desk(x,z,w,.748)
      chair(x,z-.714)
      if(study){
        // Brass reading lamp with a green glass shade and an open book.
        cyl(brass,x,.808,z+.244,.19,.056,.19)
        cyl(brass,x,1.028,z+.244,.024,.433,.024)
        ell(0x176356,x,1.244,z+.192,.419,.174,.216)
        ell(ivory,x,1.195,z+.186,.356,.111,.19)
        box(trim,x,.804,z-.101,.516,.048,.324)
        for(const t of sides)box(ivory,x+t*.124,.845,z-.101,.237,.034,.297)
      }else monitor(x,.78,z+.123)
      notebook(x+s*(w/2-.182),.78,z-.136,spines[s+1])
    }
    bookcase(0,back-.211,study?2.38:1.93,study?3:1)
    if(!study)lamp(edge-.25,back-.28)
    plant(-edge+.381,back-.384)
  }else if(kind==='meeting'){
    const w=Math.min(4.4,2*edge-1.42),d=Math.min(1.13,back-front-.19),z=front+d/2
    desk(0,z,w,d)
    for(const s of sides){
      chair(s*(w/2+.354),z,-s,true)
      for(const dir of sides){
        if(dir<0&&front+d+1>back)continue
        const x=s*(w/2-.276)
        chair(x,z-dir*(d/2+.36),dir)
        notebook(x,.78,z-dir*(d/2-.205),trim)
      }
      box(steel,s*.692,1.084,back-.065,.044,2.168,.085)
      lamp(s*(edge-.265),.52)
    }
    footprint(0,back-.081,2.42,.162)
    box(ink,0,1.66,back-.106,2.42,1.266,.081)
    box(0x153b4d,0,1.66,back-.151,2.32,1.166,.015)
    sign(0,1.72,back-.163,1.97,.39,Math.PI,'广东工业大学','GUANGDONG UNIVERSITY OF TECHNOLOGY','#153b4d')
    box(brass,0,1.423,back-.164,1.47,.017,.012)
    cyl(ink,0,.816,z,.25,.072,.25)
    cyl(0x73b7a1,0,.854,z,.153,.01,.153)
  }else if(kind==='archive'){
    const w=Math.min(2.05,edge-.03)
    for(const s of sides)bookcase(s*(w/2+.025),back-.212,w,4)
    const x=-edge+.42
    footprint(x,stop,.78,.496)
    for(const t of sides)for(const s of sides){
      cyl(steel,x+s*.32,.42,stop+t*.19,.042,.77,.042)
      ell(ink,x+s*.32,.058,stop+t*.19,.094,.116,.094)
    }
    for(const y of [.21,.78])box(steel,x,y,stop,.78,.04,.496)
    notebook(x,.8,stop,trim)
    lamp(edge-.283,stop)
  }else if(kind==='exhibit'){
    const z=front+.365
    footprint(0,z,2.34,.73)
    box(walnut,0,.083,z,2.12,.166,.59)
    box(trim,0,.464,z,2.25,.62,.662)
    box(brass,0,.788,z,2.34,.036,.73)
    box(ivory,0,.842,z,2.34,.072,.73)
    sign(0,.487,z-.337,1.43,.282,Math.PI,title||'工大湖畔','GUANGDONG UNIVERSITY OF TECHNOLOGY')
    display(k,code,z)
    for(const s of sides){
      lamp(s*(edge-.28),stop-.112)
      plant(s*(edge-.383),back-.387)
    }
  }else if(kind==='lounge'){
    const x=Math.min(edge-.415,2.32),length=Math.min(2.38,stop*2-1.68)
    for(const s of sides){
      footprint(s*x,stop,.827,length)
      box(walnut,s*x,.17,stop,.712,.296,length-.084)
      box(trim,s*(x+.31),.636,stop,.189,.706,length)
      for(const t of sides){
        box(trim,s*x,.456,stop+t*(length/2-.068),.798,.451,.136)
        box(trim,s*(x-.083),.416,stop+t*(length/4-.064),.646,.204,length/2-.148)
        box(0x749690,s*(x+.154),.718,stop+t*(length/4-.064),.192,.442,length/2-.155)
      }
      ell(s===1?brass:ivory,s*x,.682,stop+.39,.241,.343,.351)
    }
    const z=front+.326
    desk(0,z,1.56,.652,.48)
    notebook(-.361,.48,z,trim)
    for(const s of sides){
      cyl(oak,.37,.499,z+s*.143,.21,.038,.21)
      cyl(ivory,.37,.576,z+s*.143,.134,.118,.134)
      cyl(walnut,.37,.636,z+s*.143,.107,.007,.107)
    }
    lamp(x,back-.268)
    plant(-x+.077,back-.383)
  }else if(kind==='service'||kind==='mail'){
    const mail=kind==='mail',w=Math.min(3.71,width-.92),z=front+.272
    footprint(0,z,w,.544)
    box(trim,0,.48,z,w-.087,.96,.487)
    for(let i=-7;i<=7;i++)box(oak,i*w*.061,.478,z-.249,.049,.789,.026)
    box(brass,0,.888,z-.25,w-.077,.036,.035)
    box(ivory,0,.972,z,w,.084,.544)
    box(trim,0,.504,z-.269,1.73,.376,.021)
    sign(0,.504,z-.284,1.687,.333,Math.PI,title||(mail?'邮件收发':'咨询服务'),mail?'CAMPUS MAIL':'INFORMATION')
    if(mail){
      footprint(0,back-.116,w-.18,.232)
      box(walnut,0,1.089,back-.085,w-.18,2.178,.144)
      for(let i=-3;i<=3;i++)for(let j=0;j<3;j++){
        const x=i*(w-.23)/7,y=1.224+j*.369
        box((i+j)%2?oak:0xd8b588,x,y,back-.191,(w-.23)/7-.022,.347,.068)
        box(ink,x,y+.065,back-.229,.238,.036,.009)
      }
      for(const s of sides){
        box(oak,s*.89,1.143,z,.489,.258,.381)
        box(0xebc587,s*.89,1.145,z,.061,.266,.39)
        box(ivory,s*.89-.122,1.277,z,.147,.012,.104)
      }
    }else{
      monitor(-.716,1.014,z+.121)
      notebook(.77,1.014,z,trim)
      cyl(ink,0,1.039,z,.167,.05,.167)
      ell(brass,0,1.071,z,.139,.096,.139)
      cyl(brass,0,1.132,z,.041,.034,.041)
      plant(-edge+.394,stop-.14)
    }
    lamp(edge-.281,stop-.128)
  }
}

// Furniture references for the two photographed rooms in the campus
// classroom centre's directory. Fit the groups to the in-game bay widths.
function conference({box,cyl},w,d,footprint){
  const wood=0x5b3328,top=0x80503a,leather=0x28272a,mid=2.19
  // Wood end wall, recessed screen, and the curtains on the lake side.
  box(0xc49d70,w/2-.113,1.72,d/2,.059,3.41,d-.23)
  for(let j=1;j<6;j++)box(0x94714f,w/2-.148,1.72,j*d/6,.015,3.41,.011)
  box(ink,w/2-.162,1.943,d/2,.047,1.54,2.57)
  box(0xf8f7e9,w/2-.19,1.943,d/2,.027,1.48,2.51)
  for(const s of sides)for(let j=0;j<8;j++)
    box(j%2?0x93877c:0x776e66,s*(w/2-.31-.092*j),1.65,d-.27,.102,3.22,j%2?.17:.093)
  // Four table sections with an open centre and a pair of microphone rails.
  footprint(0,mid,5.04,1.62)
  for(const s of sides){
    const z=mid+s*.534
    box(wood,0,.36,z,4.86,.713,.376)
    box(wood,0,.714,z,5.04,.098,.553)
    box(top,0,.775,z,5.04,.036,.553)
    box(wood,s*2.225,.392,mid,.451,.785,.522)
    box(top,s*2.232,.775,mid,.576,.036,.518)
    for(let j=0;j<6;j++){
      const x=(j-2.5)*.787+(j<3?-.241:.241),v=mid+s*1.132
      box(ink,x,.818,z-s*.091,.188,.052,.13)
      cyl(ink,x,.956,z-s*.065,.016,.279,.016,0,s*.171)
      box(leather,x,1.088,z-s*.012,.044,.038,.106)
      footprint(x,v,.552,.539)
      box(leather,x,.437,v,.485,.109,.459)
      box(leather,x,.778,v+s*.214,.477,.692,.087)
      for(const t of sides){
        const u=x+t*.254
        box(wood,u,.632,v,.045,.044,.46)
        for(const k of sides)box(wood,u,.315,v+k*.194,.04,.63,.04)
      }
    }
  }
}

function reception({box,cyl,ell},w,d,footprint){
  const cream=0xfff1d4,wood=0x63382e
  // Broad pale blinds with the black window divisions visible in front.
  for(let i=0;i<5;i++)
    box(0xf0e5d4,(i-2)*(w-.23)/5,1.954,d-.175,(w-.23)/5-.065,2.13,.01)
  for(const s of sides)for(let j=0;j<5;j++)
    box(j%2?0xaa9683:0x938575,s*(w/2-.18-.084*j),1.64,d-.313,.09,3.22,j%2?.14:.096)
  // Lotus painting above the principal pair of armchairs.
  const frame=-w/2+.112
  box(wood,frame,1.914,d/2,.058,1.02,2.03)
  box(0xfff8e6,frame+.038,1.914,d/2,.021,.951,1.958)
  for(let j=0;j<14;j++){
    const z=d/2+.72*Math.cos(j*1.84),u=frame+.062+.005*j
    const y=1.937+Math.sin(j*2.62)*.223
    ell(j%3?0x335749:0x78917a,u,y,z,.014,.259,.342)
    if(j%3===1)for(const t of [-1,0,1])
      ell(t?0xd58699:0xefb6bd,frame+.153,y+.04,z+t*.062,.018,t?.11:.17,.086)
  }
  function armchair(x,z,side=false,flip=1){
    footprint(x,z,side?.895:1.024,side?1.024:.895)
    function part(c,u,y,v,a,b,e){
      box(c,x+(side?-v:u),y,z+(side?u:v*flip),side?e:a,b,side?a:e)
    }
    part(wood,0,.134,0,1.02,.258,.865)
    part(cream,0,.31,0,.925,.268,.847)
    part(wood,0,.604,.334,.965,.857,.2)
    part(cream,0,.689,.256,.88,.711,.28)
    for(const s of sides){
      part(wood,s*.429,.465,0,.174,.452,.858)
      part(cream,s*.425,.491,-.012,.152,.409,.873)
    }
  }
  function tea(x,z){
    footprint(x,z,.562,.569)
    box(wood,x,.263,z,.461,.526,.462)
    box(wood,x,.548,z,.554,.055,.567)
    cyl(ivory,x,.659,z,.168,.179,.168)
    for(let i=0;i<9;i++)ell(i%2?0xa34e6d:0x467457,x+.124*Math.sin(i*2.4),
      .749+i*.012,z+.124*Math.cos(i*2.4),.109,.132,.111)
  }
  for(const s of sides){
    armchair(-w/2+.689,d/2+s*.882,true)
    armchair(s*.911+.328,d-.899)
    armchair(s*1.65,.73,false,-1)
  }
  tea(-w/2+.689,d/2)
  tea(.328,d-.887)
  // Flank the viewing aisle opposite the painting. The shorter north bay
  // no longer has space for planters beyond the two principal chairs.
  for(const s of sides){
    const x=w/2-.64,z=d/2+s*d*.24
    footprint(x,z,.465,.465)
    cyl(ink,x,.233,z,.461,.466,.461)
    cyl(wood,x,.979,z,.062,1.18,.062)
    for(let j=0;j<15;j++){
      const a=j*2.4
      ell(j%3?0x356140:0x68904c,x+.204*Math.cos(a),.783+.078*j,z+.204*Math.sin(a),
        .282,.56,.32,a,.75)
    }
  }
}

// Tabletop exhibits correspond to the activities in administrationDirectory.
function display({box,ell,cyl},code,z){
  const quarter=Math.PI/2
  function bar(color,x,y,u,v,t,offset=0){
    box(color,(x+u)/2,(y+v)/2,z+offset,t,Math.hypot(u-x,v-y),t,quarter,Math.atan2(u-x,v-y))
  }
  box(0x87a8a6,0,.896,z,2.21,.036,.64)
  if(code==='2A'){
    const yellow=0xf2a72d
    cyl(ink,-.58,.969,z,.443,.11,.443)
    cyl(yellow,-.58,1.103,z,.353,.17,.353)
    const arm=[[-.58,1.18],[-.27,1.94],[.486,1.632],[.486,1.429]]
    for(const [i,[x,y]] of arm.entries()){
      if(i)bar(yellow,...arm[i-1],x,y,.137)
      cyl(ink,x,y,z,.196,.196,.196,0,quarter)
      cyl(brass,x,y,z-.11,.093,.029,.093,0,quarter)
    }
    for(const s of sides)bar(steel,.486+s*.125,1.42,.486+s*.092,1.236,.043)
    box(ink,.486,1.433,z,.294,.063,.12)
    cyl(brass,.486,1.213,z,.156,.076,.156,0,quarter)
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4
      box(brass,.486+.085*Math.sin(a),1.213+.085*Math.cos(a),z,.07,.038,.033,quarter,a)
    }
    cyl(ink,.486,1.213,z-.041,.071,.011,.071,0,quarter)
  }else if(code==='4G'){
    for(const s of sides){
      const x=s*.536
      cyl(steel,x,.947,z,.368,.066,.368)
      cyl(ivory,x,1.352,z,.061,.757,.061)
      cyl(ink,x,1.725,z,.126,.316,.126,0,quarter)
      for(let i=0;i<3;i++){
        const a=i*2*Math.PI/3+s*.32
        ell(s>0?ivory:0x298993,x+.218*Math.sin(a),1.725+.218*Math.cos(a),z-.17,
          .048,.461,s>0?.073:.119,quarter,a)
      }
      ell(brass,x,1.725,z-.2,.127,.127,.119)
    }
  }else if(code==='5B'||code==='8C'){
    const lens=code==='8C'
    for(let i=-2;i<=2;i++){
      const x=i*.402,h=.614-Math.abs(i)*.061
      box(steel,x,1.083,z,.044,.338,.044)
      if(lens){
        ell(i%2?0x7eb7c3:0xb6d4da,x,1.46,z,.135+.034*i,h,h)
        cyl(ink,x,1.46,z,h,.031,h,quarter,quarter)
      }else{
        box(i%2?0xb7cdd5:0x72848b,x,1.477,z,.336,.612,.095)
        for(let j=0;j<6;j++)box(i%2?ivory:0x92a8ad,x,1.27+j*.081,z-.05,.304,i%2?.008:.021,.007)
      }
    }
  }else if(code==='5D'){
    for(const s of sides){
      const x=s*.545
      box(steel,x,1.07,z,1.012,.047,.384)
      for(const t of sides){
        box(ivory,x+t*.441,.988,z,.075,.148,.346)
        const v=t*.168
        for(let i=0;i<6;i++){
          const arch=j=>1.104+(s>0?.312*(j%2):.364*Math.sin(j*Math.PI/6))
          const u=x+(i-3)*.161
          bar(s>0?0xb04c36:ivory,u,arch(i),u+.161,arch(i+1),.028,v)
          if(s<0&&i>0)bar(ivory,u,1.091,u,arch(i),.019,v)
        }
      }
    }
  }else if(code==='7D'){
    for(const s of sides){
      const x=s*.539
      box(ink,x,1.067,z+.033,.111,.306,.074)
      box(s<0?oak:ink,x,1.439,z,.951,.671,.069)
      box(s<0?ivory:0xc9dfde,x,1.439,z-.037,.877,.584,.01)
      for(const [u,v,a,b] of [[-.28,0,.28,0],[-.28,0,-.28,.396],[-.28,.396,.28,0]])
        bar(s<0?oak:steel,x+u,1.225+v,x+a,1.225+b,s<0?.063:.013,-.079)
      if(s>0)bar(ink,.328,.935,.77,.935,.042,-.185)
    }
  }else if(['2C','5H','8A'].includes(code)){
    for(const s of sides){
      const x=s*.539,night=s>0&&code==='2C',sky=night?0x243e60:s>0&&code!=='5H'?0xf2ae75:0xb9d9df
      box(ink,x,1.12,z+.103,.077,.41,.071)
      box(walnut,x,1.612,z,1.052,.832,.152)
      box(sky,x,1.612,z-.081,.962,.743,.016)
      if(code==='5H'){
        for(let i=0;i<12;i++)
          box([0x4788a9,0x346081,0x62b4ce][i%3],x+.13*Math.cos(i*s+i*.63),1.314+i*.052,z-.098,
            .491+.173*Math.sin(i*.58),.037,.012)
        continue
      }
      ell(ivory,x+.254,1.846,z-.092,.148,.148,.014)
      box(night?0x17354a:0x418796,x,1.407,z-.093,.962,.331,.01)
      box(steel,x-.11,1.632,z-.096,.641,.157,.013)
      for(let i=0;i<7;i++){
        box(night?brass:ivory,x-.41+i*.098,1.632,z-.11,.025,.169,.012)
        box(i%2?0x91ced4:0x5ea5b5,x+.19*Math.cos(i),1.297+i*.04,z-.108,.379,.009,.012)
      }
    }
  }else{
    // Lake, footbridge, portico and neighbouring academic block.
    box(0x487f90,0,.926,z,2.15,.023,.58)
    for(const s of sides){
      const x=.704*s
      box(0x365769,x,1.194,z,.603,.524,.294)
      for(let i=0;i<8;i++)box(ivory,x,.951+i*.066,z,.637,.017,.338)
      for(let i=-2;i<=2;i++){
        box(ivory,x+.145*i,1.226,z-.185,.022,.592,.042)
        ell(0x558561,x+.145*i,.987,z-.254,.081,.133,.081)
      }
      box(ivory,x,1.521,z,.706,.045,.436)
      box(ivory,0,1.069,z+s*.054,.825,.042,.019)
    }
    box(ivory,0,1.036,z,.813,.037,.137)
  }
}
