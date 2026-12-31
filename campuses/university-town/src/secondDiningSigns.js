import * as T from 'three'
import {paint,randomSource} from './materials.js'

// One atlas for the entrance graphics, notice boards and the campus
// panorama repeated on the outdoor and dining room displays.
export function displayKit(group){
  const side=2048
  const map=typeof document==='undefined'?null:paint(side,side,c=>{
    const rand=randomSource(254)
    function rect(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
    function text(str,x,y,size,col,face='sans-serif',align='center'){
      c.fillStyle=col;c.font='bold '+size+'px '+face
      c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y)
    }
    function circle(x,y,r,color){
      c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()
    }
    const red='#98332c'
    rect('#f8f5e7',0,0,2048,324)
    for(let i=0;i<6;i++)rect('#e5deca',1670+i*57,24,18,274)
    for(let i=0;i<7;i++)rect('#d7cfb9',1655,27+i*43,393,6)
    for(const [r,color] of [[112,red],[107,'#fff9e7'],[94,red],[91,'#fff9e7']])circle(552,155,r,color)
    text('广工',552,155,59,red,'serif')
    text('1958',552,216,26,red)
    text('广东工业大学',1137,89,114,red,'STKaiti,KaiTi,serif')
    rect('#763b2a',740,154,794,2)
    text('GUANGDONG UNIVERSITY OF TECHNOLOGY',1137,183,31,'#603e37')
    text('东二（1）楼食堂（1号门）',1142,259,57,'#602c21')
    circle(175,116,76,'#df4320')
    for(let i=0;i<4;i++)rect('#ffb229',82,65+i*14,182,6)
    text('Z',175,126,154,'white','Arial')
    text('蒸好膳食',175,235,61,'#42423f')
    text('ZHENG HAO SHAN SHI',175,285,22,'#676358')
    rect('#5d4938',0,326,2048,198)
    circle(112,424,78,'#fcf1d6')
    text('广工',112,424,46,red,'serif')
    text('东二一楼食堂 ② 号门',1042,426,131,'#f7f8f4','STKaiti,KaiTi,serif')
    rect('#152631',0,528,2048,420)
    text('welcome',87,652,216,'white','monospace','left')
    text('YIYUANHUA  CANTEEN   东二二楼食堂欢迎你',92,861,84,'#f4f7ee','sans-serif','left')
    rect('#e9b92c',0,952,960,524)
    text('食 堂 信 息 公 示 栏',480,999,57,'#3d351d')
    rect('#f9ecbf',8,1040,944,426)
    for(let i=0;i<4;i++){
      const x=22+232*i
      rect('#fdf8ec',x,1060,217,352)
      rect(['#39705c','#9b3a2d','#375e7f','#bc8037'][i],x,1060,217,40)
      text(['食品安全','菜品价格','卫生管理','服务监督'][i],x+108,1082,23,'white')
      for(let j=0;j<17;j++)rect('#847467',x+14,1116+16*j,95+rand()*92,4)
      rect('#e7b358',x,1424,211,22)
    }
    // A stylised view of the colonnade at the south entrance.
    c.save();c.translate(972,960)
    const sky=c.createLinearGradient(0,0,0,465)
    sky.addColorStop(0,'#226aba');sky.addColorStop(1,'#d0e9f3')
    rect(sky,0,0,1076,516)
    for(let i=0;i<60;i++)circle(rand()*1070,120+rand()*65,rand()*52,'#ffffff18')
    for(let i=0;i<6;i++){
      const y=197+38*i
      rect('#37556e',90,y,899,33);rect('#f2ead6',88,y,899,8)
      rect('#839eb1',92,y+24,895,4)
    }
    for(let i=0;i<17;i++)rect('#ece1cd',100+i*54,191,10,220)
    rect('#9cb6c6',498,190,140,215)
    for(let i=0;i<6;i++)rect('#fff7e5',500+i*26,191,5,214)
    rect('#efefef',26,171,1018,15)
    for(let i=0;i<6;i++)rect('#dfddcb',48+i*193,185,13,237)
    rect('#668539',0,410,1076,110)
    for(let i=0;i<11;i++)rect(i%2?'#bcb8ac':'#ede4cb',160-i*16,408+i*10,756+i*32,10)
    for(let i=0;i<14;i++){
      const x=i*80
      if(x>430&&x<680)continue
      rect('#74644c',x,345,6,82)
      for(let j=0;j<7;j++)circle(x+rand()*42-20,338+rand()*24,11+rand()*12,j%2?'#668535':'#3e692f')
    }
    text('广东工业大学',538,83,69,'#fff','STKaiti,KaiTi,serif')
    c.restore()
    // A single strip of muted sky, treetops and opposite balconies, split
    // across adjoining panes so the reflection turns with the facade.
    c.save();c.translate(1040,1490)
    const reflection=c.createLinearGradient(0,0,0,552)
    reflection.addColorStop(0,'#506578');reflection.addColorStop(.6,'#283644');reflection.addColorStop(1,'#423634')
    rect(reflection,0,0,1008,552)
    for(let i=0;i<6;i++){
      rect('#bba58d25',0,175+i*46,1008,13)
      for(let x=0;x<1008;x+=81)rect('#141d2748',x,189+i*46,67,32)
    }
    for(let i=0;i<210;i++){
      const x=rand()*1008
      circle(x,284+Math.sin(x*.009)*93+rand()*97,26+rand()*59,'#131d20a0')
    }
    for(let i=0;i<18;i++)rect('#e5bea410',rand()*1008,0,rand()*17,552)
    c.restore()
    for(let i=0;i<3;i++){
      const x=i*342
      rect(['#b81e30','#eea72f','#0e645b'][i],x,1490,331,552)
      text(['光盘行动','每日推荐','营养膳食'][i],x+165,1566,59,'white')
      text(['按需取餐  杜绝浪费','岭南风味  新鲜出炉','荤素搭配  健康生活'][i],x+165,1630,25,'#fffbd0')
      circle(x+165,1810,144,'#fef7ee')
      circle(x+165,1810,117,'#ead5aa')
      for(let j=0;j<85;j++){
        const a=rand()*6.28,d=rand()*94
        circle(x+165+Math.cos(a)*d,1810+Math.sin(a)*d,9+rand()*15,['#62842a','#f59e27','#b73d20','#fbebd1'][j%4])
      }
      text('东 二 食 堂',x+165,1999,31,'#fff')
    }
  })
  const panels={one:[0,0,2048,323],two:[0,326,2048,198],welcome:[0,529,2048,416],
    notice:[0,952,960,523],screen:[972,960,1076,515],red:[0,1490,331,552],yellow:[342,1490,331,552],green:[684,1490,331,552]}
  for(let i=0;i<6;i++)panels['pane'+i]=[1040+i*168,1490,168,552]
  const xyz=[],uv=[],faces=[],roomBay=[],roomRow=[],panes=[0,0]
  function add(id,x,y,z,w,h,yaw=0){
    const [u,v,a,b]=panels[id],n=xyz.length/3
    const row=id.startsWith('pane')?(y>5?1:0):-1
    const start=row<0?0:panes[row]++
    for(const [i,j] of [[0,0],[1,0],[1,1],[0,1]]){
      xyz.push(x+(i-.5)*w*Math.cos(yaw),y+(j-.5)*h,z-(i-.5)*w*Math.sin(yaw))
      uv.push((u+3+(a-6)*i)/side,1-(v+3+(b-6)*(1-j))/side)
      roomRow.push(row)
      roomBay.push((start+i)/2)
    }
    faces.push(n,n+1,n+2,n,n+2,n+3)
  }
  function finish(){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setIndex(faces)
    geo.setAttribute('roomBay',new T.Float32BufferAttribute(roomBay,1))
    geo.setAttribute('roomRow',new T.Float32BufferAttribute(roomRow,1))
    const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map,userData:{campusWindows:'display'}}))
    mesh.name='二饭 · 门头、公示栏与校园屏幕'
    group.add(mesh)
  }
  return {add,finish}
}
