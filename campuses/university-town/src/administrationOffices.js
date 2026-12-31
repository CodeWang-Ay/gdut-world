import * as T from 'three'
import {paint,grain,randomSource} from './materials.js'
import {northHall} from './administrationPlan.js'

// Fictional room assignments and activities for the campus game.
export const officeTitles=['校史展厅','综合服务台','教务办公室','财务报销大厅',
  '科研办公室','校长办公室','档案阅览室','监控室']
const english=['CAMPUS EXHIBITION','INFORMATION DESK','ACADEMIC AFFAIRS','REIMBURSEMENTS',
  'RESEARCH AFFAIRS',"PRESIDENT’S OFFICE",'UNIVERSITY ARCHIVES','MONITORING ROOM']
const ivory=0xfaf3e6,oak=0xc79663,walnut=0x7b4731,wood=0x9e6241,brass=0xe0b77c
const steel=0x566369,ink=0x223338,teal=0x186763,leaf=0x578353,red=0xa83e2d
const blue='#144e54',chestnut='#653627',pale='#fff3d4'

// The president's office has a framed panorama of the lake and portico.
function panorama(c,w,h){
  const rand=randomSource(82)
  c.fillStyle='#ede3c9';c.fillRect(0,0,w,h)
  c.fillStyle='#dc6744';c.beginPath();c.arc(806,84,49,0,Math.PI*2);c.fill()
  for(let j=0;j<4;j++){
    c.beginPath();c.moveTo(0,h)
    for(let i=0;i<=w;i+=2)c.lineTo(i,123+35*j+Math.sin(i/72-j*3)*31+Math.sin(i/20+j)*7+rand()*5)
    c.lineTo(w,h);c.fillStyle=['#d5d6bd','#b8c1a8','#829f90','#467971'][j];c.fill()
  }
  c.fillStyle='#c8d4bd';c.fillRect(0,251,w,h-251)
  for(let i=0;i<350;i++){
    c.fillStyle=i%2?'#79998b5c':'#fff4cb8a'
    c.fillRect(rand()*w,253+rand()*(h-253),rand()*105,rand()*3)
  }
  for(const x of [164,590]){
    c.fillStyle='#325859';c.fillRect(x+17,159,207,89)
    c.fillStyle='#f4edd7'
    for(let i=0;i<6;i++)c.fillRect(x+4,160+i*16,227,5)
    for(let i=0;i<10;i++)c.fillRect(x+7+i*25,136,5,114)
  }
  c.fillRect(156,133,682,8);c.fillRect(173,239,652,10)
  for(let i=0;i<5;i++)c.fillRect(440+i*28,140,4,105)
  c.fillStyle='#b04632';c.fillRect(435,222,122,6)
  for(const x of [33,118,901,995]){
    for(let i=0;i<48;i++){
      c.fillStyle=['#1c5352','#3f7470','#3c6b58','#6a8c68'][i%4]
      c.beginPath();c.arc(x+rand()*83-42,252-rand()*74,12+rand()*25,0,Math.PI*2);c.fill()
    }
  }
  c.fillStyle='#294440';c.font='bold 40px "STKaiti",serif';c.fillText('工 大 湖 畔',54,70)
  c.fillStyle='#b34937';c.fillRect(280,43,26,26)
  grain(c,w,h,rand,18)
}

// Illustrated campus views for the game. All three share one screen texture.
const channels=['01　湖畔步道','02　图书馆外','03　运动场']
function campusViews(c,w,h){
  const rnd=randomSource(126)
  c.fillStyle='#102732';c.fillRect(0,0,w,h)
  for(const [i,label] of channels.entries()){
    c.save();c.translate(i*576,0)
    c.fillStyle='#edf7f4';c.font='bold 32px "PingFang SC","Microsoft YaHei",sans-serif'
    c.fillText(label,20,42)
    c.fillStyle='#8de8cd';c.font='24px "PingFang SC","Microsoft YaHei",sans-serif'
    c.fillText('画面示意',449,40)
    c.beginPath();c.rect(8,60,560,314);c.clip()
    c.fillStyle='#adccda';c.fillRect(8,60,560,314)
    c.fillStyle=['#357d8b','#a8b8b5','#639b7b'][i];c.fillRect(8,179,560,195)
    function tree(x,y,r){
      c.fillStyle='#314d55';c.fillRect(x-3,y-r,6,r)
      for(let j=0;j<9;j++){
        c.fillStyle=['#28595d','#38716d','#568971'][j%3]
        c.beginPath();c.arc(x+r*(rnd()-.5),y-r*(1+rnd()),r*.53,0,Math.PI*2);c.fill()
      }
    }
    for(let j=0;j<32;j++)tree(j*19,184,12+rnd()*12)
    if(i===0){
      for(let j=0;j<95;j++){
        c.fillStyle='#b0ebee66';c.fillRect(rnd()*570,185+rnd()*183,12+rnd()*46,2)
      }
      c.fillStyle='#dfd4ba';c.beginPath();c.moveTo(8,182);c.lineTo(153,182)
      c.lineTo(430,374);c.lineTo(8,374);c.fill()
      c.fillStyle='#416371'
      for(let j=0;j<9;j++)c.fillRect(145+j*33,172+j*20,4,14+j*3)
      c.strokeStyle='#edf4e8';c.lineWidth=4;c.beginPath();c.moveTo(145,172);c.lineTo(430,345);c.stroke()
      for(let j=0;j<5;j++)tree(30+j*34,211+j*38,26+j*9)
    }else if(i===1){
      c.fillStyle='#345f70';c.fillRect(62,92,452,167)
      c.fillStyle='#ece5cf'
      for(let j=0;j<6;j++)c.fillRect(53,89+j*28,470,8)
      for(let j=0;j<16;j++)c.fillRect(60+j*30,88,7,175)
      for(let j=0;j<5;j++)c.fillRect(144-j*13,261+j*10,288+j*26,6)
      tree(68,298,67);tree(488,292,59)
    }else{
      for(let j=0;j<7;j++){
        c.strokeStyle=j?'#efddbc':'#ac5845';c.lineWidth=j?2:83
        c.beginPath();c.ellipse(282,282,j?233+j*12:275,j?50+j*12:92,-.12,0,Math.PI*2);c.stroke()
      }
      c.strokeStyle='#f1ead9';c.strokeRect(185,261,190,40)
    }
    c.fillStyle='#16375326'
    for(let row=60;row<374;row+=4)c.fillRect(8,row,560,1)
    c.restore()
  }
}

export function buildAdministrationOffice(k,level,y,h){
  const title=officeTitles[level-1],formal=level===6
  const {solid}=k
  const box=(c,x,t,z,...args)=>k.box(c,x,y+t,z,...args)
  const cyl=(c,x,t,z,...args)=>k.cyl(c,x,y+t,z,...args)
  const sign=(x,t,z,w,height,text,sub='',bg=formal?chestnut:blue,fg=pale,a=0)=>
    k.sign(x,y+t,z,w,height,a,text,sub,bg,fg)
  function footprint(x,z,w,d){
    solid(x,z,w,d)
    k.shadow(x,y+.033,z,w+.64,d+.62)
  }
  function picture(x,t,z,w,height,draw){
    if(typeof document==='undefined')return
    const map=paint(1024,360,draw)
    const art=new T.Mesh(new T.PlaneGeometry(w,height),new T.MeshBasicMaterial({map}))
    art.position.set(x,y+t,z)
    art.name=title+' · 工大湖畔'
    k.group.add(art)
  }
  const trim=formal?walnut:teal
  function wall(x,z,w,d){
    box(0xe9e3d8,x,h/2,z,w,h,d)
    box(0x907663,x,.08,z,w+.026,.16,d+.026)
    solid(x,z,w,d)
  }
  // Keep a straight aisle between the lift lobby and north hall. Desks
  // and their interaction points sit to either side of the two doors.
  const back=northHall.south+.14
  const deskRow=back+2.5,serviceX=[20.1,22.75,28.25],serviceZ=deskRow+1.26
  const studyX=21.44,consoleX=21.44,consoleZ=back+1.78
  // Upstairs the fifth room's partition already closes the recess beyond the hall.
  const start=level===1?-14.58:northHall.south,end=-3.35,mid=(start+end)/2
  wall(18.5,mid,.18,end-start)
  box(wood,18.62,.43,mid,.065,.82,end-start-.36)
  box(brass,18.665,.86,mid,.032,.046,end-start-.38)
  function doorway(z){
    for(const side of [-1,1]){
      wall(25.5+side*4.18,z,5.64,.18)
      box(trim,25.5+side*1.36,1.165,z,.12,2.33,.26)
      solid(25.5+side*1.36,z,.12,.26)
    }
    box(0xe9e3d8,25.5,(h+2.32)/2,z,2.72,h-2.32,.18)
    box(trim,25.5,2.31,z,2.89,.12,.26)
  }
  if(level>=2){
    doorway(back)
    sign(25.5,2.61,back-.1,2.42,.42,title,english[level-1],blue,pale,Math.PI)
    sign(25.5,2.61,back+.1,2.42,.42,'北廊　↑','NORTH HALL')
  }
  doorway(-3.35)
  for(const side of [-1,1]){
    // Paired sliding panels parked on either side of the opening.
    const leaf=25.5+side*2.12
    box(trim,leaf,1.15,-3.227,1.35,2.3,.064)
    box(0xb4cacc,leaf,1.42,-3.185,1.19,1.53,.026)
    for(const t of [1.12,1.19])box(ivory,leaf,t,-3.165,1.18,.038,.018)
    box(brass,leaf-side*.54,1.18,-3.112,.043,.58,.047)
  }
  box(brass,25.5,2.62,-3.215,3.13,.536,.11)
  sign(25.5,2.62,-3.152,3.04,.482,level+'F　'+title,english[level-1])
  sign(25.5,2.61,-3.45,2.42,.42,'电梯厅　↑','LOBBY',blue,pale,Math.PI)
  for(const x of [21,25.5,30])for(const z of level===1?[-6.1,-10.2,-13]:[-5.47,-9.48]){
    box(0xb8afa0,x,h-.064,z,2.26,.11,.39)
    box(0xfff9e3,x,h-.126,z,2.12,.03,.312)
  }
  // Timber slats on the north part of the west return.
  const slats=level===1?-12.84:back+.42
  for(let i=0;i<15;i++)box(wood,18.64,h/2,slats+i*.12,.11,h,.063)
  function plant(x,z){
    footprint(x,z,.59,.59)
    cyl(0xd4bc96,x,.26,z,.56,.52,.56)
    cyl(ivory,x,.51,z,.62,.08,.62)
    cyl(walnut,x,.558,z,.55,.018,.55)
    for(let i=0;i<10;i++){
      const a=i*2.4,r=.22+.084*(i%3),height=1.15+.39*Math.sin(2*a)
      const u=x+Math.sin(a)*r,v=z+Math.cos(a)*r
      k.line(0x325335,[x,y+.52,z],[u,y+height,v],.014)
      k.ell([0x437246,leaf,0x7c9b41][i%3],u,y+height,v,.21,.69,.092,a,.87)
    }
  }
  function desk(x,z,w,d){
    footprint(x,z,w,d)
    box(wood,x,.73,z,w,.074,d)
    box(0xe7c18d,x,.778,z,w+.02,.03,d+.02)
    for(const side of [-1,1])box(steel,x+side*(w/2-.18),.36,z,.08,.72,d-.12)
  }
  function chair(x,z,dir=1,color=teal,raise=0){
    footprint(x,z,.56,.59)
    cyl(steel,x,.083,z,.45,.055,.45)
    cyl(steel,x,.267+raise/2,z,.072,.36+raise,.072)
    box(color,x,.46+raise,z,.54,.093,.49)
    box(color,x,.761+raise,z-dir*.239,.51,.566,.097)
  }
  function screen(x,z,t=.8){
    box(steel,x,t+.018,z,.38,.036,.21)
    box(ink,x,t+.17,z,.088,.34,.06)
    box(ink,x,t+.386,z,.746,.44,.056)
    box(0x426678,x,t+.387,z-.033,.687,.385,.018)
    box(0x87999a,x,t+.35,z+.029,.109,.044,.012)
    box(steel,x,t+.018,z-.243,.448,.032,.161)
  }
  function file(x,z,t,c=teal){
    box(c,x,t+.032,z,.278,.056,.35)
    box(ivory,x,t+.066,z,.226,.014,.31)
    for(let j=0;j<3;j++)box(steel,x-.018,t+.076,z-.095+j*.035,.135,.006,.008)
  }
  function shelves(x,z,w=2.45){
    footprint(x,z,w,.49)
    box(walnut,x,1.198,z,w,2.396,.46)
    box(0x482e26,x,1.414,z+.231,w-.108,1.865,.02)
    for(let j=0;j<4;j++){
      const top=.542+.455*j
      box(oak,x,top-.025,z+.246,w,.05,.12)
      for(let i=0;i<10;i++){
        if(i===5&&(j%2))continue
        const ht=.254+((i+j)%3)*.043
        box([0xc78b48,0x9b4132,0x548379,0xf0d5ac,0x355267][(i+j*2)%5],
          x+(i-4.5)*w*.088,top+ht/2,z+.243,w*.079,ht,.113)
      }
    }
    for(const s of [-1,1])box(brass,x+s*.091,.31,z+.239,.098,.034,.035)
  }
  function carpet(x,z,w,d){
    box(0xaba081,x,.011,z,w,.012,d)
    box(formal?0x597471:0x8caaa4,x,.02,z,w-.086,.01,d-.086)
    for(const s of [-1,1]){
      box(0xe0cc9d,x,.028,z+s*(d/2-.17),w-.32,.006,.026)
      box(0xe0cc9d,x+s*(w/2-.17),.028,z,.026,.006,d-.32)
    }
  }
  function settee(x,z,dir,color){
    footprint(x,z,2.4,.907)
    box(ink,x,.176,z,2.18,.286,.756)
    box(color,x,.568,z-dir*.362,2.36,.8,.184)
    for(const s of [-1,1]){
      box(color,x+s*1.11,.4,z,.192,.57,.9)
      box(color,x+s*.505,.39,z+.057*dir,.986,.216,.69)
      box(color,x+s*.505,.72,z-dir*.237,.99,.457,.205,0,-.16*dir)
    }
  }
  function coffee(x,z){
    footprint(x,z,1.47,.756)
    box(walnut,x,.21,z,1.24,.38,.58)
    box(oak,x,.416,z,1.47,.087,.756)
    file(x-.34,z,.46,red)
    for(const s of [-1,1]){
      cyl(ivory,x+.34,.527,z+s*.172,.118,.132,.118)
      cyl(0x9e6031,x+.34,.596,z+s*.172,.089,.009,.089)
    }
  }
  let phase=0,refreshQueue
  function queueDisplay(){
    const x=(serviceX[0]+serviceX[1])/2
    for(const s of [-1,1])box(steel,x+s*1.91,1.612,back+.254,.15,.478,.326)
    box(ink,x,1.612,back+.46,5.23,.645,.11)
    if(typeof document==='undefined')return
    const map=paint(1024,128,()=>{})
    refreshQueue=()=>{
      const c=map.image.getContext('2d')
      c.fillStyle='#113139';c.fillRect(0,0,1024,128)
      c.fillStyle='#ffdb88';c.textAlign='center';c.textBaseline='middle'
      c.font='bold 71px "PingFang SC","Microsoft YaHei",sans-serif'
      c.fillText(['请在入口左侧取号','A017　请到 02 号窗口','A017　请领取回执','A017　已办结'][phase],512,65)
      map.needsUpdate=true
    }
    refreshQueue()
    const board=new T.Mesh(new T.PlaneGeometry(5.16,.597),new T.MeshBasicMaterial({map}))
    board.position.set(x,y+1.612,back+.524)
    board.name='财务报销大厅 · 叫号屏'
    k.group.add(board)
  }
  function service(finance){
    const z=deskRow
    // Window 03 stands across the centre aisle from windows 01 and 02.
    const pitch=serviceX[1]-serviceX[0]
    for(const [x,count] of [[(serviceX[0]+serviceX[1])/2,2],[serviceX[2],1]]){
      const w=count*pitch
      footprint(x,z,w,1.14)
      box(trim,x,.44,z,w,.876,.99)
      box(0xefe5d0,x,.913,z,w+.06,.104,1.14)
      box(brass,x,.774,z+.504,w,.044,.04)
      box(ink,x,.071,z+.503,w,.135,.036)
      const n=Math.round(w/.22)
      for(let i=0;i<n;i++)box(0x32857c,x+w*((i+.5)/n-.5),.449,z+.507,.038,.558,.021)
      for(let j=0;j<=count;j++){
        const u=x-w/2+j*pitch
        box(steel,u,1.456,z+.098,.063,.991,.071)
        box(0xa9c8c6,u,1.25,z,.034,.536,.927)
      }
    }
    const names=finance?['票据咨询','报销受理','回执查询']:['访客登记','校园问询','失物招领']
    for(let i=0;i<3;i++){
      const x=serviceX[i]
      chair(x,z-.976,1,ink,.145)
      k.person(x,y+.145,z-.97,0,i===1?0x315e80:0x899e9b,'',true)
      const side=i===2?1:-1
      screen(x+side*.77,z+.042,.974)
      file(x-side*.66,z+.198,.97,i===1?red:blueFolder)
      box(ink,x,2.25,z+.129,2.51,.561,.142)
      sign(x,2.25,z+.209,2.44,.51,'0'+(i+1)+'　'+names[i],'',i===1?'#07504e':'#163841','#ffdf92')
      box(brass,x,1.952,z+.129,2.49,.03,.15)
      for(const s of [-1,1])box(steel,x+s*.985,(2.51+h)/2,z+.119,.028,h-2.51,.028)
    }
    for(const x of [21,30])settee(x,-5.65,-1,0x719396)
    for(const z of [back+1,back+2.5])plant(31.55,z)
    if(!finance)return
    queueDisplay()
    const x=23,v=-6.4
    footprint(x,v,.78,.59)
    box(ink,x,.082,v,.78,.147,.58)
    box(0xe6dfcf,x,.842,v,.703,1.45,.46)
    box(teal,x,.732,v+.232,.65,.56,.023)
    box(ink,x,1.34,v+.237,.63,.403,.038)
    sign(x,1.34,v+.261,.596,.292,'取　号','TICKET',blue)
    box(ink,x,1.034,v+.247,.35,.047,.042)
    box(ivory,x,1.019,v+.292,.195,.012,.094)
    box(teal,x,1.895,v,.082,.728,.071)
    box(teal,x,2.13,v,1.535,.451,.103)
    sign(x,2.13,v+.056,1.48,.397,'自助取号','TAKE A NUMBER')
    for(const u of [20.83,30.17]){
      box(0x49575b,u,.047,-6.72,.34,.094,.34)
      cyl(steel,u,.498,-6.72,.063,.89,.063)
      footprint(u,-6.72,.34,.34)
      box(steel,u,1.244,-6.72,1.11,.633,.074)
      sign(u,1.244,-6.676,1.048,.379,u<25?'请先取号':'等候区 ↓','',blue)
    }
  }
  function study(){
    const x=studyX,z=deskRow
    carpet(x,z,5.2,3.43)
    for(const u of [28.18,30.78])shelves(u,back+.56,2.5)
    footprint(x,back+.4,5.18,.34)
    box(walnut,x,1.385,back+.4,5.18,2.77,.32)
    box(brass,x,1.484,back+.59,4.98,1.767,.05)
    box(0xeee5cf,x,1.484,back+.628,4.91,1.7,.029)
    picture(x,1.484,back+.648,4.8,1.65,panorama)
    sign(x,2.565,back+.585,2.35,.325,'广 东 工 业 大 学','',chestnut)
    for(const u of [19.25,31.65])plant(u,z-.97)
    footprint(x,z,3.827,1.349)
    box(walnut,x,.432,z+.292,3.559,.699,.5)
    box(wood,x,.444,z+.549,3.35,.577,.066)
    box(walnut,x,.455,z+.59,3.218,.454,.03)
    for(const side of [-1,1]){
      box(walnut,x+side*1.418,.401,z,.732,.787,1.214)
      for(let j=0;j<3;j++)box(brass,x+side*1.418,.23+.21*j,z-.616,.27,.024,.038)
    }
    box(wood,x,.782,z,3.827,.104,1.349)
    box(brass,x,.746,z+.675,3.818,.019,.019)
    box(0x24473e,x,.846,z,1.368,.022,.707)
    file(x-.276,z,.862,red)
    file(x+.376,z,.862,0x36505a)
    screen(x-1.196,z+.128,.835)
    // A green glass desk lamp on a brass stem and a small correspondence tray.
    cyl(brass,x+1.45,.874,z-.269,.349,.073,.349)
    cyl(brass,x+1.45,1.084,z-.269,.042,.457,.042)
    k.ell(0x226859,x+1.45,y+1.32,z-.269,.478,.181,.291)
    box(brass,x+1,.947,z+.496,.696,.229,.104)
    sign(x+1,.947,z+.554,.658,.19,'校 长 信 箱','',chestnut)
    chair(x,z-1.123,1,0x392821)
    box(0x483026,x,.959,z-1.432,.671,.882,.135)
    for(const side of [-1,1])box(walnut,x+side*.344,.687,z-1.137,.068,.064,.541)
    carpet(20.875,-5.28,3.568,3.54)
    for(const s of [-1,1])settee(20.875,-5.28+s*1.265,-s,0x755648)
    coffee(20.875,-5.28)
    // A quieter table by the east windows.
    desk(30.272,-5.28,2.222,1.223)
    for(const side of [-1,1])for(const u of [29.753,30.791]){
      chair(u,-5.28-side*.967,side,0x37625a)
      file(u,-5.28-side*.297,.798,side<0?teal:wood)
    }
    plant(31.63,-4.287)
  }
  function gallery(){
    for(const [i,x] of [21.79,25.5,29.21].entries()){
      const z=-11.517
      footprint(x,z,3.362,1.536)
      box(oak,x,.389,z,3.362,.779,1.536)
      box(0x31565a,x,.805,z,3.393,.089,1.553)
      // Three scale models of familiar campus landmarks.
      for(let j=-2;j<=2;j++){
        const t=.36+Math.abs(i-1)*.15+(j%2===0?.12:0)
        box(ivory,x+j*.535,.853+t/2,z,.505,t,.862)
        for(let n=0;n<3;n++)box(0x779a9e,x+j*.535,.924+n*.109,z+.432,.411,.05,.022)
        box(teal,x+j*.535,.88+t,z,.541,.055,.939)
      }
      sign(x,.504,z+.778,2.148,.424,['图书馆','行政楼','教学楼群'][i])
    }
    settee(21.025,-5.717,-1,teal);settee(29.975,-5.717,-1,teal)
    plant(19.414,-12.966);plant(31.59,-12.966)
  }
  const blueFolder=0x276587
  if(level===1)gallery()
  if(level===2||level===4)service(level===4)
  if(level===6)study()
  if(level===3||level===5){
    for(const [x,z,w] of [[21.525,-5.38,3.814],[29.475,-5.38,3.814],
      [20.06,deskRow,2.48],[29.475,deskRow,3.814]]){
      desk(x,z,w,1.11)
      for(const dx of [-w/4,w/4]){
        chair(x+dx,z-.922)
        screen(x+dx,z+.117)
        file(x+dx+Math.min(.591,w*.165),z,.796,level===3?teal:red)
      }
    }
    const x=serviceX[1]
    desk(x,deskRow,2.6,1.12)
    chair(x,deskRow-.922)
    k.person(x,y,deskRow-.922,0,0x57778c,'',true)
    screen(x-.625,deskRow-.028)
    file(x+.365,deskRow+.103,.796)
    plant(19.42,-4.558);plant(31.597,-4.558)
  }
  if(level===7){
    for(const x of [21.167,29.833])for(const z of [back+.55,-5.5])shelves(x,z,3.84)
    shelves(29.833,deskRow,3.84)
    shelves(19.96,deskRow,1.9)
    const x=serviceX[1]
    desk(x,deskRow,2.7,1.14)
    screen(x-.625,deskRow+.071)
    file(x+.315,deskRow+.10,.799)
    chair(x,deskRow-.922)
    plant(19.584,-4.465);plant(31.416,-4.465)
  }
  const channelWidth=1.68
  let selected=-1,indicator
  if(level===8){
    const mid=Math.min(2.09,h-1.22)
    const panel=back+.38
    footprint(consoleX,panel,5.22,.38)
    box(steel,consoleX,mid/2,panel,5.12,mid,.35)
    box(ink,consoleX,mid,panel,5.22,1.39,.38)
    const map=typeof document==='undefined'?null:paint(1728,384,campusViews)
    const display=new T.Mesh(new T.PlaneGeometry(3*channelWidth,1.12),
      new T.MeshBasicMaterial({map,color:map?0xffffff:0x356775}))
    display.name='监控室 · 校园画面示意'
    display.position.set(consoleX,y+mid,panel+.2)
    indicator=new T.Mesh(new T.PlaneGeometry(channelWidth-.05,.063),new T.MeshBasicMaterial({color:0x56f3cf}))
    indicator.name='监控室 · 当前通道'
    indicator.position.set(0,.606,0)
    indicator.visible=false
    display.add(indicator)
    k.group.add(display)
    // Keep the display and console together on the west side, with the
    // equipment racks accessible from the east side of the central aisle.
    for(const x of [28.1,30.55]){
      const z=back+.82
      footprint(x,z,.89,.85)
      box(ink,x,1.19,z,.89,2.38,.85)
      for(let j=0;j<9;j++){
        const t=.24+j*.233
        box(steel,x,t,z+.435,.78,.194,.03)
        box(ink,x-.072,t,z+.456,.49,.11,.021)
        box(j%3?0x67e6be:brass,x+.279,t,z+.46,.067,.045,.024)
      }
    }
    const z=consoleZ
    carpet(consoleX,z+.57,5.32,3.06)
    footprint(consoleX,z,5.08,1.2)
    box(steel,consoleX,.37,z-.11,4.94,.74,.94)
    box(ink,consoleX,.773,z,5.08,.096,1.2)
    box(0x60d7bd,consoleX,.758,z+.606,5.01,.021,.016)
    for(const [i,label] of channels.entries()){
      const x=consoleX+(i-1)*channelWidth
      if(i!==1)chair(x,z+1.04,-1,ink)
      box(steel,x,.94,z-.21,.13,.24,.13)
      box(ink,x,1.19,z-.21,1.03,.53,.085)
      box(0x194659,x,1.19,z-.16,.961,.455,.016)
      sign(x,1.255,z-.148,.95,.277,label,'设备在线','#194659','#b0f8e3')
      for(let j=0;j<12;j++)box(0x68dfc6,x-.396+j*.072,1.048,z-.146,.056,.054,.014)
      box(steel,x,.841,z+.284,.661,.04,.245)
      for(let j=0;j<4;j++)box(ink,x,.866,z+.204+j*.05,.62,.014,.03)
      cyl(steel,x+.573,.843,z+.24,.186,.05,.186)
      cyl(ink,x+.573,.912,z+.24,.051,.105,.051)
      k.ell(teal,x+.573,y+.98,z+.24,.118,.112,.118)
    }
    for(const x of [19.44,31.56])plant(x,-5.46)
  }
  const actions={
    1:['查看行政楼模型','湖面通向天井，二、三、四楼都有跨湖天桥通往综合楼。',25.5,-9.56],
    2:['询问办事地点','四楼财务报销，六楼校长办公室。',serviceX[1],serviceZ],
    3:['查看课程公告','本周开放课《校园建筑速写》在湖畔集合。',serviceX[1],serviceZ],
    5:['查阅科研项目','校园课题正在招募志愿者，记录湖畔鸟类。',serviceX[1],serviceZ],
    6:['翻阅校长信箱','同学来信　希望把湖边的长椅搬到树荫下。',studyX,deskRow+1.17],
    7:['翻看校园相册','你翻到了行政楼花廊盛开的春日照片。',serviceX[1],serviceZ]
  }
  function action(x,z,show,message){
    if(level>=2&&z>=northHall.north&&z<=northHall.south)return false
    const near=(u,v)=>Math.hypot(x-u,z-v)<1.48
    if(level===4){
      // Avoid triggering the ticket machine from the back of its queue.
      if(z> -6.4&&near(23,-6.4)){
        show(phase===0?'自助取号':'查看排号',()=>{
          if(phase===0)phase=1
          refreshQueue?.()
          message(phase===3?'A017 已办结，可在 02 号窗口查看回执。':'请 A017 到 02 号窗口办理报销。')
        })
      }else if(near(serviceX[1],serviceZ)){
        const steps=[
          ['询问报销流程','请先在入口左侧的自助机取号。'],
          ['提交模拟报销单','A017 已受理，请在本窗口领取回执。'],
          ['领取报销回执','办理完成，已领取 A017 游戏回执。'],
          ['查看报销回执','A017　校园调研材料费 · 已办结']
        ]
        const [label,text]=steps[phase]
        show(label,()=>{
          if(phase===1||phase===2)phase++
          refreshQueue?.()
          message(text)
        })
      }else if(near(serviceX[0],serviceZ))show('咨询票据',()=>message('模拟票据已备好，请在 02 号窗口提交。'))
      else if(near(serviceX[2],serviceZ))show('查询回执',()=>message(phase===3?'A017 · 已办结':'请在 02 号窗口完成办理。'))
      else return false
    }else if(level===8){
      if(!near(consoleX,consoleZ+1.65))return false
      show('查看设备状态',()=>{
        selected=(selected+1)%channels.length
        indicator.visible=true
        indicator.position.x=(selected-1)*channelWidth
        message('模拟巡检　'+channels[selected]+'　设备在线，信号正常。')
      })
    }else{
      const [label,text,u,v]=actions[level]
      if(!near(u,v))return false
      show(label,()=>message(text))
    }
    return true
  }
  const view=level===6||level===8?{x:24.5,z:-5.4,yaw:.61,pitch:-.065}:
    {x:25.5,z:-5.4,yaw:level===1?0:.36,pitch:-.045}
  return {title,action,view,
    get hint(){
      if(level===4)return ['入口左侧取号，再到 02 号窗口','A017 · 02 号窗口提交报销单','02 号窗口领取报销回执','报销已办结'][phase]
      if(level===8)return selected<0?'走到控制台前，查看设备状态':channels[selected]+' · 再次查看可切换通道'
      return '走到前方'+(level===1?'展台':level===2?'柜台':'桌边')+'，可'+actions[level][0]
    }}
}
