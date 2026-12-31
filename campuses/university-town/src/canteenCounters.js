import {randomSource} from './materials.js'
import {first} from './canteenPlan.js'

// The order dialog, tray and illuminated menus share the same dish names.
// Leave the three existing interaction points clear of the nearest columns.
export const stalls=[
  {x:-7.2,z:-15.8,name:'广式烧味',food:'蜜汁叉烧饭',price:13,color:'#174a89',dish:0},
  {x:0,z:-15.8,name:'湘小悦',food:'番茄炒蛋饭',price:9,color:'#bd3117',dish:1},
  {x:7.2,z:-15.8,name:'重庆鸡公煲',food:'鸡公煲饭',price:15,color:'#aa1317',dish:4},
  {x:-14.4,z:-16.1,name:'土耳其烤肉饭',food:'烤肉拌饭',price:13,color:'#cc3020',dish:0},
  {x:14.4,z:-16.1,name:'汤粉面档',food:'鲜肉云吞面',price:10,color:'#d73e29',dish:2},
]
export const specialties=[
  {x:-7.2,z:-15.8,name:'广式煲仔饭',food:'腊味煲仔饭',price:15,dish:3},
  {x:0,z:-15.8,name:'小炒皇',food:'黑椒鸡扒饭',price:14,dish:4},
  {x:7.2,z:-15.8,name:'粤式汤粉',food:'牛腩河粉',price:12,dish:5},
  {x:-14.4,z:-16.1,name:'铁板烧',food:'蜜汁叉烧饭',price:13,dish:0},
  {x:14.4,z:-16.1,name:'自选餐',food:'番茄炒蛋饭',price:9,dish:1},
]

export function plate(c,x,y,r,index) {
  const rand=randomSource(82+index)
  const special=index>=3
  index%=3
  const oval=(u,v,s,t,color,a=0)=>{
    c.fillStyle=color;c.beginPath();c.ellipse(u,v,s,t,a,0,2*Math.PI);c.fill()
  }
  c.save();c.translate(x,y);c.scale(r,r)
  oval(.02,.08,1,1,'#47211855');oval(0,0,1,1,'#fff9df');oval(0,0,.91,.91,'#ddbb8a')
  oval(0,0,.88,.88,index===2?'#cd762f':'#f5deb0')
  if(index===2){
    for(let i=0;i<75;i++)oval(rand()-.5,rand()-.5,.23,.035,'#ffe295',rand()*Math.PI)
    for(let i=0;i<5;i++)oval(Math.cos(i*1.35)*.53,Math.sin(i*1.35)*.5,.2,.15,special?'#8e4221':'#ffebbf',i*.8)
  }else{
    for(let i=0;i<145;i++){
      const t=rand()*Math.PI*2,s=rand()*.74;oval(s*Math.sin(t),s*Math.cos(t),.062,.026,'#fff6de',t)
    }
    if(!index)for(let i=0;i<7;i++){
      oval(-.44+i*.123,-.06,.165,.44,'#892f20',-.34)
      oval(-.43+i*.123,-.06,.132,.4,special?'#aa3c2b':'#e58255',-.34)
    }
    else for(let i=0;i<32;i++)oval(.96*rand()-.48,.98*rand()-.5,.125,.095,special?(i%3?'#a14e23':'#da963f'):(i%3?'#ee5030':'#ffcc42'),rand()*2)
  }
  for(let i=0;i<9;i++)oval(-.48+rand()*.42,-.67+rand()*.33,.23,.11,i%2?'#38703e':'#75aa42',-.48+rand()*2)
  for(let i=0;i<18;i++)oval(rand()-.5,rand()-.5,.03,.018,'#45762e',rand()*3)
  c.restore()
}

// A continuous run of white light boxes at either end gives way to the
// individually lettered stalls and picture menus in 一饭内部01.
function downstairs(c,s,text){
  const {x,name,color,food,price,dish}=s
  c.fillStyle='#f8fbff';c.fillRect(0,0,1280,300)
  if(Math.abs(x)>11){
    c.fillStyle='#31bcbc';c.fillRect(0,10,1280,12)
    c.fillStyle=color;c.fillRect(0,26,1280,6);c.fillRect(0,279,1280,7)
    c.beginPath();c.roundRect(168,54,944,201,40);c.fill()
    c.lineWidth=4;c.strokeStyle='#ffd98a'
    c.beginPath();c.roundRect(180,66,920,177,30);c.stroke()
    text(c,name,640,155,115,'#fffef6',900)
    plate(c,90,158,79,dish)
    plate(c,1190,158,79,dish)
    return
  }
  const gold='#ffdf69',blue=x<0
  c.fillStyle=blue?'#b9e7ff':color;c.fillRect(0,0,1280,139)
  if(blue){
    c.lineWidth=2;c.strokeStyle='#4790cb'
    c.beginPath()
    for(let j=0;j<4;j++)for(let i=0;i<19;i++)for(let r=7;r<39;r+=7){
      const u=i*72-(j%2)*36,v=39+j*34
      c.moveTo(u-r,v);c.arc(u,v,r,Math.PI,2*Math.PI)
    }
    c.stroke()
  }
  if(x===0){
    c.strokeStyle=gold;c.lineWidth=4;c.strokeRect(10,8,1260,123)
    for(const side of [-1,1]){
      for(const r of [42,51]){
        c.beginPath();c.arc(640+side*347,70,r,0,2*Math.PI);c.stroke()
      }
      text(c,side<0?'湘':'炒',640+side*347,73,64,gold)
    }
  }
  c.save()
  c.shadowBlur=6;c.shadowColor=blue?'#ffffff':'#661416'
  text(c,[...name].join(' '),640,73,109,blue?'#082965':x===0?gold:'#fffdf2',900)
  c.restore()
  // Menu photos and the selectable lunch are legible from the queue.
  for(let i=0;i<4;i++){
    const u=85+i*177
    c.strokeStyle=color;c.lineWidth=2;c.strokeRect(u-78,149,156,139)
    plate(c,u,218,64,(dish+[0,2,5,3][i])%6)
  }
  c.fillStyle=color;c.fillRect(730,149,537,36);c.fillRect(730,275,537,13)
  text(c,x===0?'湘 菜  ·  现 炒':blue?'烧 味  ·  双 拼':'招 牌 现 煲',996,169,28,'#fff7dd')
  text(c,food+'   ¥'+price,998,233,58,color)
}

function upstairs(c,s,text){
  // Frosted transom divided by dark mullions, red wave emblems, fluted
  // timber fascia and the two green roller shutters below the paired signs.
  c.fillStyle='#dceff9';c.fillRect(0,0,1280,100)
  for(const u of [320,960]){
    c.fillStyle='#c22e2a';c.beginPath();c.arc(u,37,30,0,2*Math.PI);c.fill()
    c.fillStyle='#dceff9';c.beginPath();c.arc(u+11,26,25,0,2*Math.PI);c.fill()
    c.fillStyle='#c22e2a';c.beginPath()
    c.moveTo(u-18,40);c.quadraticCurveTo(u,27,u+10,37);c.lineTo(u-13,51);c.fill()
    text(c,'餐饮服务',u,81,19,'#363a46')
  }
  c.fillStyle='#724f39';c.fillRect(0,100,1280,232)
  for(let i=0;i<1280;i+=18){
    c.fillStyle='#906950';c.fillRect(i,100,3,232)
    c.fillStyle='#543726';c.fillRect(i+14,100,4,232)
  }
  for(const u of [275,1005]){
    c.save();c.shadowBlur=13;c.shadowColor='#fff6ca'
    text(c,[...s.name].join(' '),u,181,s.name.length>3?70:91,'#fffdf4',900)
    c.restore()
    c.fillStyle='#1d5139';c.fillRect(u-190,245,380,87)
    c.fillStyle='#163b2c'
    for(let i=0;i<8;i++)c.fillRect(u-190,246+i*11,380,2)
  }
  c.fillStyle='#f4f5f4';c.fillRect(540,105,200,139)
  c.fillStyle='#543726';c.fillRect(638,105,4,139)
  if(s.name==='小炒皇'){
    for(const [i,a] of ['中西式','自选餐'].entries())
      for(const [j,ch] of [...a].entries())text(c,ch,590+i*100,132+j*43,42,'#ad2336',900)
  }else{
    c.fillStyle='#f4f5f4';c.fillRect(541,108,198,134)
    text(c,s.food,640,151,34,'#493529')
    text(c,'¥ '+s.price,640,209,49,'#af2932')
  }
  plate(c,590,287,42,s.dish);plate(c,690,287,42,(s.dish+2)%6)
}

// The service partition occupies the existing blocked strip. Only the
// central three bays have a deeper counter. No props project into the aisle.
export function serviceLine(upper,{box,tube,card,people,ink,text,contact}){
  const rnd=randomSource(upper?657:809),steel=0xa3afad,black=0x25292b
  const backsplash=ink('后厨瓷砖',672,160,(c,w,h)=>{
    c.fillStyle=upper?'#575e5d':'#afc3c6';c.fillRect(0,0,w,h)
    c.fillStyle=upper?'#717b78':'#c9dce0'
    for(let i=0;i<w;i+=32)for(let j=0;j<h;j+=32)c.fillRect(i,j,31,31)
    const g=c.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#2e343775');g.addColorStop(.43,'#f4fff607');g.addColorStop(1,'#1c1a1830')
    c.fillStyle=g;c.fillRect(0,0,w,h)
  })
  const seal=!upper&&ink('湘小悦 · 湘字印',224,224,c=>{
    c.strokeStyle='#ffd267';c.lineWidth=5
    for(const r of [92,105]){
      c.beginPath();c.arc(112,112,r,0,2*Math.PI);c.stroke()
    }
    text(c,'湘',110,114,131,'#ffd267',500)
  },{alphaTest:.4})
  const glass=upper&&ink('挡餐玻璃',128,64,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,h)
    for(const [stop,col] of [[0,'#b4e0e84a'],[.43,'#ffffff16'],[.46,'#ffffff6a'],[.64,'#f5fcff24'],[1,'#89bdcc50']])
      g.addColorStop(stop,col)
    c.fillStyle=g;c.fillRect(0,0,w,h)
  },{transparent:true,depthWrite:false})
  box(0xdad7cc,-1.5,3.41,-19.1,56.95,4.42,.12)
  box(upper?0x463627:0x493f38,0,5.26,-18.64,36,.56,1.12)
  for(const stall of upper?specialties:stalls){
    const {x,name,food,price}=stall,outer=Math.abs(x)>11
    const front=outer?-18.01:-17.29
    const board=ink(name,1280,upper?332:300,c=>(upper?upstairs:downstairs)(c,stall,text))
    const warm=upper?0xffe4ad:0xfff4dc
    // Fascia and window reveals.
    box(black,x,4.46,front-.54,7.2,1.89,1)
    card(board,x,upper?4.46:4.38,front-.033,7.11,upper?1.84:1.67)
    if(upper)for(let i=-3;i<=3;i++)
      box(black,x+i*7.11/6,5.102,front-.01,.041,.55,.043)
    for(const side of [-1,1]){
      box(upper?0xd6bfaa:0xeeeadd,x+3.53*side,2.82,(front-19)/2,.14,1.46,19+front)
      box(black,x+3.41*side,2.86,front-.11,.046,1.42,.075)
    }
    box(steel,x,3.512,front-.32,6.94,.068,.55)
    box(warm,x,3.468,front-.32,6.83,.029,.15)
    // Backsplash, twin stainless cupboards and vent hood behind the cooks.
    card(backsplash,x,2.86,-18.973,6.93,1.64)
    for(const side of [-1,1]){
      const u=x+side*2.74
      box(steel,u,2.73,-18.84,1.05,1.23,.29)
      box(0x404948,u,2.72,-18.68,.94,.87,.055)
      for(let i=0;i<3;i++){
        box(0xb6c3c1,u,2.31+i*.274,-18.639,.9,.025,.07)
        for(let k=-1;k<=1;k++)tube(i===2?0xdee2df:0xf3efdc,u+k*.23,2.389+i*.274,-18.64,.179,.122,.176)
      }
      box(0x343c40,u+.113*side,3.21,-18.686,.56,.069,.044)
      box(0xee603a,u+.438*side,3.21,-18.682,.042,.046,.042)
    }
    box(0x636f70,x,3.358,-18.844,4.41,.352,.39)
    for(let i=-11;i<=11;i++)box(0x394344,x+i*.18,3.36,-18.641,.097,.224,.018)
    box(0xbdc7c8,x,3.198,-18.816,4.49,.065,.534)
    box(0x8f9898,x,2.149,-18.902,4.59,.095,.32)
    // Hanging ladles, order tickets and lidded stock pots.
    box(steel,x,3.016,-18.91,4.33,.035,.047)
    for(let i=0;i<5;i++){
      const u=x-1.98+i*.199,v=2.78-i%2*.088
      tube(0x495456,u,(v+3.03)/2,-18.869,.023,3.03-v,.023)
      people.ell(steel,u,v,-18.858,.136,.149,.056)
      box(i%3?0xfffbea:0xf5c486,x+.26+i*.167,2.897+i%2*.028,-18.877,.148,.236,.015)
    }
    for(let i=-1;i<=1;i++){
      tube(steel,x+i*.501,2.293,-18.808,.375,.213,.372)
      tube(0x464d4d,x+i*.501,2.407,-18.808,.34,.018,.34)
      if(i!==1){
        tube(0xe6e7df,x+i*.501,2.428,-18.808,.371,.03,.371)
        tube(black,x+i*.501,2.464,-18.808,.092,.046,.092)
      }
    }
    function cook(u,z,yaw,color,mask){
      people.person(u,first,z,yaw,color,'cook')
      if(mask)box(0xd2eaea,u+.166*Math.sin(yaw),first+1.524,z+.166*Math.cos(yaw),.223,.101,.035,yaw)
    }
    cook(x-.65+rnd()*.29,outer?-18.56:-18.49,.09+rnd()*.31,upper?0xbc2825:0xef8432,!outer)
    if(!outer)cook(x+1.46+rnd()*.31,-18.54,-.29-rnd()*.32,upper?0xb62729:0x46514e,x!==0)
    // Continuous worktop, warm strip lighting, slatted oak and lime-green plinths.
    const body=upper?0xd2a169:outer?0xffedc8:x===0?0xb82b16:x>0?0x9e141b:0xdde6e4
    const depth=outer?.213:.454
    box(0x3a312b,x,1.665,front-.028-depth/2,7.19,.917,depth)
    box(body,x,1.691,front-.072,7.18,.777,.116)
    if(upper){
      for(let i=-21;i<=21;i++)if(Math.abs(i)<6||Math.abs(i)>15)
        box(0x99603c,x+i*.162,1.695,front-.005,.092,.773,.053)
      for(const side of [-1,1])box(0xfeebce,x+side*1.718,1.695,front-.01,1.48,.77,.04)
    }else if(outer){
      box(0x92b32d,x,1.37,front,7.19,.227,.069)
      box(0xffd736,x,1.242,front,7.19,.043,.07)
    }else{
      for(const side of [-1,1])for(let i=0;i<3;i++)
        box(x<0?0x164a86:0xe4ad58,x+side*(2.83+i*.104),1.68,front,.029,.77,.032)
    }
    box(0xffdf91,x,2.046,front+.006,7.18,.058,.06)
    box(0xf7f2e7,x,2.14,(front-18.166)/2,7.19,.135,18.28+front)
    contact(x,front,4.2,.72)
    // The dish shown on the checkout panel is the one collected with E.
    if(!upper&&x===0)card(seal,x,1.68,front+.008,.615,.615)
    else if(upper&&x===0||!upper&&outer)
      people.sign(x,1.69,front+.037,1.83,.414,0,food+'   ¥'+price,'',upper?'#653c2a':stall.color,'#fff3d1')
    const trayZ=front-(outer?.085:.523)
    for(let i=-2;i<=2;i++){
      const u=x+i*.863
      box(steel,u,2.238,trayZ,.805,.067,outer?.295:.512)
      box(0x535b58,u,2.266,trayZ,.747,.034,outer?.244:.443)
      const color=[0xa54b25,0xf6c74a,0x7ea047,0xe75129,0xe8d19d][(i+2+stall.dish)%5]
      for(let k=0;k<15;k++)
        box(k%6?color:0x6a8a24,u+rnd()*.618-.31,2.302+rnd()*.031,trayZ+(rnd()-.5)*(outer?.11:.294),.11,.061,.085,rnd()*3)
      for(let k=0;k<4;k++)
        people.ell(k%2?0x68a53e:0xdb4923,u+rnd()*.53-.265,2.363,trayZ+rnd()*.14-.07,.082,.027,.039,rnd()*3)
      if(!outer){
        people.ell(steel,u+.187,2.309,trayZ+.086,.131,.035,.155)
        box(steel,u+.187,2.354,trayZ+.233,.027,.017,.245,0,-.26)
      }
    }
    for(const side of [-1,1]){
      const u=x+2.57*side
      box(black,u,2.238,front-.069,.359,.061,.202)
      box(black,u,2.367,front-.069,.055,.231,.065)
      box(black,u,2.478,front-.063,.399,.271,.075,0,-.17)
      box(0xa6e1ed,u,2.48,front-.02,.353,.212,.021,0,-.17)
      box(0x158698,u,2.543,front-.021,.326,.051,.017,0,-.17)
      people.sign(u,2.447,front+.009,.27,.091,0,'¥ '+price+'.00','','#244345','#affee0')
      tube(steel,u+side*.476,2.334,front-.123,.191,.254,.191)
      for(let k=-2;k<=2;k++)tube(0x845332,u+side*.476+k*.026,2.501,front-.123,.014,.228,.014,0,0,-k*.108)
    }
    if(upper){
      // Black-framed glazed transoms and the low amber pendant shades.
      card(glass,x,3.224,front-.161,6.82,.478)
      box(black,x,2.99,front-.153,6.83,.039,.042)
      for(let i=-1;i<=1;i++)box(black,x+i*1.713,3.229,front-.155,.039,.495,.042)
      for(const dx of [-2.55,-.87,.87,2.55]){
        tube(black,x+dx,3.324,front-.256,.018,.316,.018)
        for(let k=0;k<5;k++){
          const d=.086+k*.064
          tube(0xe8a125,x+dx,3.162-k*.029,front-.256,d,.032,d)
        }
        tube(0xfff6b4,x+dx,3.027,front-.256,.327,.03,.327)
      }
    }else{
      for(const side of [-1,1]){
        const u=x+1.72*side
        box(black,u,3.32,front-.115,1.578,.313,.102)
        people.sign(u,3.32,front-.058,1.504,.259,0,side<0?'点 餐 区   ORDER':'取 餐 区   PICK UP','','#261921',x<0?'#68bdff':'#ff6756')
      }
    }
  }
  // End bays keep the return trays separate from drinking water taps.
  for(const side of [-1,1]){
    const x=side*22.5
    box(0xb78960,x,1.68,-18.58,8.87,.92,.83)
    box(0xddddce,x,2.16,-18.54,8.93,.085,.96)
    box(0xcee2df,x,3.2,-18.94,8.87,1.92,.1)
    people.sign(x,4.37,-18.845,3.2,.61,0,side<0?'餐具回收':'自助饮水')
    for(let i=-3;i<=3;i++){
      const u=x+i*1.12
      if(side<0){
        for(let n=0;n<6;n++)box(n%2?0x9ba59b:0xc1c6bb,u,2.227+n*.04,-18.54,.54,.031,.39)
      }else{
        box(0xb0b8b3,u,2.63,-18.54,.63,.86,.44)
        box(0x535e5f,u,2.59,-18.313,.45,.6,.04)
        tube(0xefebe2,u,2.79,-18.22,.061,.18,.064)
      }
    }
  }
}
