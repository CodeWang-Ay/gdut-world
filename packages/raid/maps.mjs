import {distance,newRound} from './rules.js'

// Use the campus's real walking stops. Offsets below are metres along the
// stop's view direction, or along the optional local heading, in degrees.
// Each first start has an uninterrupted route to a nearby extraction circle.
export const maps={
  longdong:{
    souvenir:'龙洞芒果树校章',
    entries:['avenue','sport','lobby'],
    caches:[
      ['avenue','芒果树大道',2.8],['avenue','大道西段',96,null,true],
      ['sport','一期田径场',2.8],['sport','北看台',76,null,true],
      ['lobby','教学楼门厅',1.9,null,false,'classroom'],['room210','210 教室',2,null,true,'classroom'],
      ['atrium','图书馆中庭',4,300,false,'library'],['study','信息共享空间',3,null,true,'library'],
      ['plaza','圆形广场'],['lake','洞平湖栈道',4,60,true],['garden','山顶公园',4,165,true],
      ['dining','学生食堂'],['lab','实验楼',8,null,true],['hall','礼堂']
    ],
    exits:[['avenue','大道接驳车',34],['sport','田径场专线',34],['teach','教学楼前'],['sgate','南门校巴']],
    // stop, metres from stop, heading, director
    patrols:[['avenue',76],['sport',56,null,true],['dining',15],['admin',6],['lab',15,null,true],['qin',8]]
  },
  'dongfeng-road':{
    souvenir:'东风路七号楼纪念画册',
    entries:['avenue','dorm','hall'],
    caches:[
      ['avenue','林荫校道',2.8],['square','中央花坛'],['teach','七号楼前',5,75,true],
      ['dorm','北苑宿舍',2.8],['westdorm','西侧宿舍',3],['canteen','北苑食堂',3,null,true],
      ['hall','七号楼门厅',1.9,null,false,'classroom'],['class305','305 教室',2,null,true,'classroom'],
      ['class808','808 智慧教室',2,null,true,'classroom'],['libcourt','图书馆中庭',3,null,false,'library'],
      ['libstudy','五楼共享空间',3,105,true,'library'],['bridge','环市东路天桥',14,null,true],
      ['arch','建筑学院庭院'],['museum','设计博物馆',4],['sport','南苑田径场',22]
    ],
    exits:[['avenue','花坛接驳车',28],['dorm','北苑东线',35],['library','图书馆前'],['basket','球场专线']],
    patrols:[['teach',0,255,true],['sport',15],['northgate',20,0,true],['arch',7,270],['southfood',30,90],['dorm',67]]
  },
  shahe:{
    souvenir:'沙河科技园老门牌',
    entries:['lane','north','garden'],
    caches:[
      ['lane','林荫校道',2.8],['lab','科技园主楼',4,null,true],['tower','主楼东塔',3],
      ['north','北端长楼',2.8,180],['court','双楼庭院',4,null,true],['east','东侧楼群',9,180],
      ['garden','前庭花园',2.8],['garden','东街转角',49,null,true],
      ['office','西区办公楼',4,null,true],['sport','篮球场',5],['west','西区住宅',4]
    ],
    exits:[['lane','校道接驳车',29],['north','北区专线',35,180],['gate','正门校巴',26],['office','西区专线',27,165]],
    patrols:[['tower',3,90,true],['office',4,165],['east',2,180,true],['garden',53],['west',12,210]]
  },
  panyu:{
    souvenir:'番禺红砖牌坊拓印',
    entries:['field','arch','dining'],
    caches:[
      ['field','田径场',2.8],['field','跑道西侧',68,null,true],['basket','篮球场',4],
      ['arch','学院牌坊',2.8,135],['teach','教学楼庭院',4,null,true],['garden','花海',12,15],
      ['dining','学生食堂',2.8],['dorm','学生宿舍',3],['library','图书馆前',5,null,true],
      ['lab','实验楼',12,165,true],['badminton','羽毛球场'],['tennis','网球场',6,180]
    ],
    exits:[['field','田径场专线',30],['arch','牌坊接驳车',35,135],['dining','生活区校巴',31,240],['gate','正门专线',27]],
    patrols:[['field',64],['library',9,180,true],['dorm',14,240],['garden',22,0,true],['basket',13],['tennis',12,180]]
  },
  jieyang:{
    souvenir:'揭阳锡坑洋弧桥模型',
    entries:['lawn','stadium','atrium'],
    caches:[
      ['lawn','中轴草坪',2.8],['lawn','中轴南段',86,null,true],['hall','礼堂',4],
      ['stadium','东区体育场',2.8],['eastfood','东区食堂',4],['public','公共实验楼',4,null,true],
      ['atrium','图书馆二层',1.9,null,false,'library'],['atrium','中庭西廊',17,90,true,'library'],
      ['tower','景观塔',5,null,true],['lake','锡坑洋弧桥',6,60],['conference','会议中心',4],
      ['gym','体育馆',5],['dorm','西区宿舍',8],['food','西区食堂',8,null,true],
      ['innovation','创新中心',7,null,true],['office','行政楼',10],['lab2','实验二号楼',12,null,true]
    ],
    exits:[['lawn','草坪接驳车',35],['stadium','体育场专线',37],['library','图书馆北阶'],['westgate','西门校巴',12,180],['teaching','教学楼前']],
    patrols:[['lawn',74,null,true],['stadium',83],['gym',13],['tower',12,30,true],['lab',35],['food',15],['public',15,90,true],['office',3]]
  }
}

// Sample the straight segment at less than one walker's diameter. A nearby
// box on a different floor or across a wall must never be searchable.
function clear(nav,a,b){
  const count=Math.ceil(distance(a,b)/.32)
  let y=a.ground
  for(let i=1;i<=count;i++){
    const t=i/count
    y=nav.level(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,y)
    if(y===null)return false
  }
  return Math.abs(y-b.ground)<.45
}
export function nearby(run,p){
  function within(obj,radius){
    return distance(obj,p)<radius&&Math.abs(obj.ground-p.ground)<.54&&clear(run.nav,p,obj)
  }
  return run.boxes.find(b=>!b.open&&within(b,b.kind?2.15:3.8))??run.exits.find(e=>within(e,5))
}

function patrol(run,guard,p,dt,_,bike){
  const d=distance(guard,p),{director,home}=guard
  const radius=(director?17:13)+(bike?7:0)+(run.alarm>0?13:0)
  const close=d<radius&&Math.abs(guard.ground-p.ground)<1.4
  if(!run.pass&&!guard.chasing&&close&&clear(run.nav,guard,p))guard.chasing=true
  if(guard.chasing){
    if(d>39||distance(guard,home)>65||Math.abs(guard.ground-p.ground)>2.5)guard.chasing=false
    else if(d<1.5&&clear(run.nav,guard,p))return director?'教导主任：同学，你哪个班的？':'保安：同学，留步登记一下！'
  }
  const t=11*Math.sin(run.elapsed*.15+guard.phase)
  const dx=guard.chasing?p.x-guard.x:home.x-t*Math.sin(home.yaw)-guard.x
  const dz=guard.chasing?p.z-guard.z:home.z-t*Math.cos(home.yaw)-guard.z
  const step=Math.min(1,dt*(guard.chasing?(director?5.6:4.9):2.5)/Math.max(.001,Math.hypot(dx,dz)))
  if(Math.hypot(dx,dz)>.04)guard.yaw=Math.atan2(-dx,-dz)
  run.nav.move(guard,dx*step,dz*step)
  guard.ground=guard.y
}

export function campusRound(campusId,nav,stops,entry,random=Math.random){
  const map=maps[campusId]
  function anchor(id,metres=0,degrees){
    const p=nav.spawn(stops[id])
    if(degrees!=null)p.yaw=degrees*Math.PI/180
    nav.move(p,-metres*Math.sin(p.yaw),-metres*Math.cos(p.yaw))
    return {...p,ground:p.y}
  }
  const boxes=map.caches.map(([id,place,d,degrees,hot=false,kind])=>({
    ...anchor(id,d,degrees),place,hot,kind,open:false
  }))
  const exits=map.exits.map(([id,exit,d,degrees])=>({...anchor(id,d,degrees),exit}))
  const guards=map.patrols.map(([id,d,degrees,director=false],i)=>{
    const home=anchor(id,d,degrees)
    return {...home,home,director,phase:i*1.21,chasing:false}
  })
  const start=map.entries.includes(entry)?entry:map.entries[Math.floor(random()*map.entries.length)]
  const degrees=map.caches.find(([id])=>id===start)[3]
  const spawn={...anchor(start,0,degrees),pitch:-.16}
  // Give orange caches a campus-specific collectible without changing the
  // original item rarity, credit values or the double-credit time window.
  function souvenir(item,target){
    if(target.hot&&item.tier>=2)item.name=map.souvenir
    else if(item.name==='东八风扇遥控器')item.name='便携小风扇'
    else if(item.name==='一饭加鸡腿券')item.name='食堂加鸡腿券'
  }
  return newRound({spawn,boxes,guards,exits,nav,nearby,patrol,random,souvenir})
}
