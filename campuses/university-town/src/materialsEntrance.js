import * as T from 'three'
import {hallKit} from './campusHallKit.js'
import {paint} from './materials.js'

// Four rows as seen from the 工三 lobby. The bottom row ends two bays early.
const plaques=[
  '一级学科博士学位授权点/材料科学与工程','博士后科研流动站/材料科学与工程',
  '一级学科博士学位授权点/动力工程及工程热物理','国家级一流本科专业建设点/材料成型及控制工程',
  '一级学科硕士学位授权点/动力工程及工程热物理','国家级一流本科专业建设点/金属材料工程',
  '国家级一流本科专业建设点/高分子材料与工程','国家级一流本科专业建设点/能源与动力工程',
  '国家级特色专业/材料成型及控制工程','国家卓越工程师教育培养计划专业/材料成型及控制工程',
  '广东省重点学科之攀峰重点学科/材料科学与工程','广东省重点学科之特色重点学科/热能工程',
  '广东省高水平大学建设重点学科/材料科学与工程','广东省高等教育 “冲补强”/提升计划重点建设学科/材料科学与工程',
  '广东省一流本科专业建设点/微电子科学与工程','广东省名牌专业/材料成型及控制工程',
  '广东省 211 工程重点学科/先进工程材料的制备与加工关键技术','广东省功能软凝聚态物质/重点实验室',
  '广东省教育厅功能材料的制备/与应用技术重点实验室','广东省储能材料与器件/重点实验室',
  '广东省金属成形加工与锻压/装备技术企业重点实验室','广州市低维材料与储能器件/重点实验室',
  '广东省先进金属材料及成形/加工工程技术研究中心','广东省高分子绿色制造与/功能膜材料工程技术研究中心',
  '广东省电化学储能电池和太阳能/转换与储存材料工程技术研究中心','广东省电磁波材料和器件检测/及应用技术联合研究中心',
  '广东省材料成形制造与先进/模具技术实验教学示范中心','广东省材料工程/实验教学示范中心',
  '广东省面向大湾区微流控技术/及其应用国际合作基地','国家级工程实践教育中心/广东志高空调有限公司',
  '广东省联合培养研究生示范基地/广东省工业技术研究院','广东省联合培养研究生示范基地/香港科技大学霍英东研究院',
  '广东省联合培养研究生示范基地/深圳市星源材质科技股份有限公司','广东省联合培养研究生示范基地/广东高而美制冷设备有限公司',
  '广东省联合培养研究生示范基地/广东省信力科技股份有限公司','海信科龙电器股份有限公司/大学生实践教学基地',
  '高精轻质化汽车轮毂工程/实践教学基地','高端电子元器件/工程教学基地'
]
const song='"Songti SC","SimSun","Noto Serif CJK SC",serif'
const hei='"PingFang SC","Microsoft YaHei",sans-serif'
const tau=2*Math.PI
function crest(c,x,y,r,ink){
  c.save()
  c.translate(x,y)
  c.scale(r/100,r/100)
  c.fillStyle=ink
  for(let i=0;i<16;i++){
    c.fillRect(-9,-99,18,16)
    c.rotate(tau/16)
  }
  c.beginPath();c.arc(0,0,88,0,tau);c.fill()
  c.strokeStyle='#f1f0e3';c.lineWidth=1.2
  c.beginPath();c.arc(0,0,76,0,tau);c.stroke()
  c.fillStyle='#eef0e7'
  for(const [title,direction] of [['材料与能源学院',1],['SCHOOL OF MATERIALS AND ENERGY',-1]]){
    c.font=direction>0?'bold 11px '+song:'bold 7px Arial'
    for(let i=0;i<title.length;i++){
      c.save()
      c.rotate(direction*(i-(title.length-1)/2)*(direction>0?.35:.102))
      c.fillText(title[i],0,-direction*66)
      c.restore()
    }
  }
  c.font='bold 9px Arial';c.fillText('1976',0,-42)
  c.font='10px '+song;c.fillText('广东工业大学',0,48)
  for(let j=0;j<3;j++)for(let i=0;i<4;i++)if(i!==3||j!==2)c.fillRect(-31+i*16,-24+j*15,14,13)
  c.fillRect(-38,25,76,10)
  c.restore()
}

function plate(c,title,i){
  // A reflected band of daylight runs from left to right across the brass.
  const light=[.47,.51,.59,.68,.71,.64,.67,.78,.85,.95][i%10]
  const g=c.createLinearGradient(0,0,252,(i%4-2)*19)
  const beam=[.22,.63,.82,.15,.56,.49,.12,.86,.24,.79][i%10]
  for(const [t,a] of [[0,.99],[beam-.1,.89],[beam,1.13],[beam+.12,.97],[.99,.84],[1,1]]){
    const v=Math.round(240*light*a)
    g.addColorStop(t,'rgb('+[v+2,v,v-23+i%10]+')')
  }
  c.fillStyle=g;c.fillRect(0,0,256,168)
  c.strokeStyle='#fff8ce8c';c.lineWidth=2;c.strokeRect(1,1,254,166)
  c.strokeStyle='#42331d';c.lineWidth=1.4;c.strokeRect(11,10,234,148)
  if(i>=30){
    for(const x of [11,245])for(const y of [10,158]){
      c.save();c.translate(x,y);c.scale(x===11?1:-1,y===10?1:-1)
      for(const n of [4,14,24]){c.strokeRect(n,3,5,5);c.strokeRect(3,n,5,5)}
      c.restore()
    }
  }
  const lines=title.split('/')
  c.font='500 18px '+song
  lines.forEach((s,j)=>{
    c.fillStyle=(i<17||i>=30&&i<35?j===lines.length-1:i>=35&&j===0)?'#792f25':'#211b14'
    c.fillText(s,128,84+(j-(lines.length-1)/2)*34,226)
  })
}

function artwork(c){
  c.textAlign='center';c.textBaseline='middle'
  plaques.forEach((title,i)=>{
    c.save();c.translate(i%10*256,Math.floor(i/10)*168)
    plate(c,title,i)
    c.restore()
  })
  crest(c,124,809,112,'#211b13')
  c.fillStyle='#1c1611'
  c.save();c.translate(747,780);c.scale(1.48,.96)
  c.font='900 104px "STKaiti","KaiTi",'+song
  c.fillText('材料与能源学院',0,0,648)
  c.restore()
  c.font='bold 41px Arial';c.fillText('SCHOOL OF MATERIALS AND ENERGY GDUT',747,867,952)
  // Gold quadrant and the five fan-shaped petals, mirrored at each corner.
  c.save();c.translate(1350,698)
  const gold=c.createLinearGradient(0,0,224,155)
  gold.addColorStop(0,'#aa813f');gold.addColorStop(.46,'#f6dd8d');gold.addColorStop(1,'#b79146')
  c.strokeStyle=gold;c.lineWidth=11
  c.beginPath();c.moveTo(10,220);c.lineTo(10,92);c.arc(10,10,82,Math.PI/2,0,true);c.lineTo(220,10);c.stroke()
  c.translate(56,56)
  for(let j=-2;j<=2;j++){
    c.save();c.rotate(j*.47-Math.PI/4)
    const len=j?47:67,metal=c.createLinearGradient(-7,0,7,0)
    metal.addColorStop(0,'#8f6829');metal.addColorStop(.38,'#ffeb9f');metal.addColorStop(1,'#bd9751')
    c.fillStyle=metal
    c.beginPath();c.moveTo(0,-4);c.bezierCurveTo(-1,-len*.56,-13,-len,0,-len)
    c.bezierCurveTo(13,-len,1,-len*.56,0,-4);c.fill();c.restore()
  }
  c.restore()
  // Stand-alone lettering on the plinth.
  c.fillStyle='#d6e3fa'
  c.fillRect(31,981,48,182);c.fillRect(12,977,86,11);c.fillRect(12,1157,86,11)
  c.font='bold 191px '+song
  Array.from('材料与能源学院').forEach((s,i)=>c.fillText(s,443+221*i,1071,207))
  crest(c,1973,1070,95,'#4564a7')
  c.save();c.transform(1,0,-.16,1,201,0);c.font='1000 82px '+hei
  c.fillStyle=c.strokeStyle='#c8d9f1';c.lineWidth=4
  Array.from('明德砺行　材聚有成').forEach((s,i)=>{
    c.strokeText(s,302+i*225,1258,87);c.fillText(s,302+i*225,1258,87)
  })
  c.restore()
}

// One atlas for the individual plates and the raised silhouette layers.
function lettering(group){
  const positions=[],uv=[],indices=[],colors=[]
  function face(x,y,z,w,h,u,v,du,dv,shade=1){
    const index=positions.length/3
    for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
      positions.push(x+(a-.5)*w,y+(b-.5)*h,z)
      uv.push((u+du*a)/2560,1-(v+dv*(1-b))/1320)
      colors.push(shade,shade,shade)
    }
    indices.push(index,index+1,index+2,index,index+2,index+3)
  }
  function finish(){
    if(typeof document==='undefined')return
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.setIndex(indices)
    const map=paint(2560,1320,artwork)
    map.wrapS=map.wrapT=T.ClampToEdgeWrapping
    const mesh=new T.Mesh(g,new T.MeshBasicMaterial({map,alphaTest:.35,alphaToCoverage:true,vertexColors:true}))
    mesh.name='材料与能源学院 · 院徽、铭牌与立体字'
    group.add(mesh)
  }
  return {face,finish}
}
const plateCenter=i=>[-2.34+i%10*.52,2.49-Math.floor(i/10)*.39]

function wall(c,w,h){
  const g=c.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#746046');g.addColorStop(.12,'#d0ccb9')
  g.addColorStop(.31,'#dad8ca');g.addColorStop(.9,'#d0d9df');g.addColorStop(1,'#adb6ba')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  const light=c.createLinearGradient(0,0,w,0)
  light.addColorStop(0,'#30281278');light.addColorStop(.42,'#41351f33');light.addColorStop(1,'#eef6ff2b')
  c.fillStyle=light;c.fillRect(0,0,w,h)
  c.shadowBlur=5;c.shadowOffsetX=-2;c.shadowOffsetY=2;c.shadowColor='#211902aa'
  c.fillStyle='#736345'
  for(let i=0;i<plaques.length;i++){
    const [x,y]=plateCenter(i)
    c.fillRect((x+3.25-.229)*w/6.5,(3.8-y-.158)*h/3.8,.458*w/6.5,.316*h/3.8)
  }
  for(let i=0;i<81;i++)c.fillRect(w/2+(i-40)*.078*w/6.5-3,0,6,(.14+i%3*.145)*h/3.8)
}

export function buildMaterialsEntrance(parent){
  const k=hallKit(parent,'工三 · 材料与能源学院荣誉墙',0,0)
  const {group,box}=k,{face,finish}=lettering(group)
  box(0xe3e0d4,0,1.9,0,6.5,3.8,.046)
  if(typeof document!=='undefined'){
    const panel=new T.Mesh(new T.PlaneGeometry(6.5,3.8),new T.MeshBasicMaterial({map:paint(1024,600,wall)}))
    panel.position.set(0,1.9,.026)
    group.add(panel)
  }
  box(0xa19e92,0,.047,.035,6.48,.094,.028)
  box(0x342c21,0,3.787,.906,6.5,.022,1.78)
  for(let i=0;i<81;i++){
    const x=(i-40)*.078,h=.14+i%3*.145
    // The narrow honey-coloured face stays lit while the deep reveals are dark.
    const wood=[0xbba27a,0xb29970,0xb8a17a,0xbca67d,0xb5996f][i%5]
    box(0x59482f,x,3.746,.916,.041,.076,1.758)
    box(wood,x,3.705,.944,.042,.008,1.702)
    box(0x796345,x,3.8-h/2,.065,.043,h,.068)
    box(wood,x,3.8-h/2,.102,.042,h,.008)
  }
  for(const s of [-1,1]){
    for(const x of [3.07,3.148,3.226]){
      box(0x725e43,x*s,1.9,.069,.047,3.8,.085)
      box(0xbba27a,x*s,1.9,.115,.047,3.8,.008)
    }
    for(const v of [-1,1])for(let i=0;i<3;i++)
      face(2.505*s,1.703+v*.886,.029+i*.004,.558,.605,s>0?1577:1350,v<0?926:698,-s*227,v*228,i===2?(s>0?1:.51):.19)
  }
  for(let i=0;i<plaques.length;i++){
    const [x,y]=plateCenter(i)
    box(0x827959,x,y,.043,.476,.341,.033)
    face(x,y,.061,.47,.335,i%10*256+1,Math.floor(i/10)*168+1,254,166)
  }
  for(let i=0;i<6;i++)face(0,2.99,.029+i*.005,2.34,.489,0,687,1244,244,i===5?1:.36)
  for(const side of [-1,1]){
    box(side<0?0x511f29:0x62303a,-.097+side*1.06,.116,.239,2.113,.232,.39)
    box(0x645256,-.097+side*1.06,.234,.239,2.113,.004,.389)
  }
  box(0x2d1620,-.097,.116,.239,.007,.232,.388)
  face(-.097,.118,.438,4.225,.215,0,1201,2410,115)
  for(let i=0;i<=8;i++)face(-.143,.405,.302+i*.004,3.715,.375,0,966,2078,208,i===8?1:.55)
  const heart=new T.Shape()
  heart.moveTo(0,.123)
  heart.bezierCurveTo(-.138,.231,-.319,.032,0,-.174)
  heart.bezierCurveTo(.319,.032,.138,.231,0,.123)
  const love=new T.Mesh(new T.ExtrudeGeometry(heart,{depth:.064,bevelSegments:2,bevelSize:.005,bevelThickness:.005}),
    new T.MeshLambertMaterial({color:0xcf2938}))
  love.position.set(-1.58,.417,.277)
  love.name='红心'
  group.add(love)
  finish()
  k.finish()
  return group
}
