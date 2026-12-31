// Floor-local coordinates. The hall opens at (0, 8.1), the balcony faces -Z.
// All four studying positions lie directly beneath individual loft beds.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { grain, paint, randomSource, stone } from './materials.js'
import {prepareRoomSurface,setRoomLight} from './roomLighting.js'

const pi=Math.PI, sides=[-1,1]
const accents=[0x378c87,0x566f9d,0xd79856,0x69939e]
const sheets=[0xb9d9d3,0x99b7d2,0xe4bd98,0x98c1c9]
export const bunks=sides.flatMap(side=>[3.45,5.72].map((z,row)=>{
  const id=(side>0?2:0)+row
  return {id,number:'0'+(id+1),side,x:side*1.76,z,ladderZ:z+.783,quilt:accents[id],sheet:sheets[id]}
}))
const ivory=0xfffbeb, chrome=0xc3d0d2, aqua=0x629899
const graphite=0x29363d, steel=0x687b7f, gold=0xd3934f, brown=0x965f3c

// Bake gradients and the different exposure of the top, front and sides into
// vertices. Batching by surface keeps the whole room inexpensive to draw.
function surfaces(group) {
  const cube=new T.BoxGeometry(), cyl=new T.CylinderGeometry(.5,.5,1,12)
  const ball=new T.SphereGeometry(.5,14,9), rect=new T.PlaneGeometry()
  const rounded=new Map(), batches=new Map()
  const material=(name,map=null,extra={})=>{
    const m=new T.MeshBasicMaterial({vertexColors:true,map,...extra})
    m.name=name
    return m
  }
  let defaultMat=material('东八 · 家具和陈设')
  const lampMat=material('灯管与台灯')
  const v=new T.Vector3(), n=new T.Vector3(), clr=new T.Color(), rot=new T.Quaternion(), euler=new T.Euler()
  function part(geo,color,x,y,z,w,h,d,rotation=0,mat=defaultMat) {
    if(!batches.has(mat))batches.set(mat,{pos:[],norm:[],uv:[],index:[],rgb:[]})
    const {pos,norm,uv,index,rgb}=batches.get(mat)
    const offset=pos.length/3
    if(rotation?.isQuaternion)rot.copy(rotation)
    else if(Array.isArray(rotation))rot.setFromEuler(euler.set(...rotation,'YXZ'))
    else rot.setFromAxisAngle(up,rotation)
    const a=geo.attributes
    clr.set(color)
    for(let i=0;i<a.position.count;i++){
      v.fromBufferAttribute(a.position,i)
      v.set(v.x*w,v.y*h,v.z*d).applyQuaternion(rot)
      v.x+=x;v.y+=y;v.z+=z
      n.fromBufferAttribute(a.normal,i)
      n.set(n.x/w,n.y/h,n.z/d).normalize().applyQuaternion(rot)
      pos.push(v.x,v.y,v.z);norm.push(n.x,n.y,n.z)
      // Project ceramic tiles at the same scale on the wall, basin and edges.
      const repeat=mat.userData.tilePeriod
      if(repeat)uv.push((Math.abs(n.x)>.5?v.z:v.x)/repeat,(Math.abs(n.y)>.5?v.z:v.y)/repeat)
      else uv.push(a.uv.getX(i),a.uv.getY(i))
      const front=.78+.19*n.y-.08*n.z-.07*n.x
      const daylight=1.22-.32*T.MathUtils.smoothstep(v.z,1.8,6)
      const floorBounce=.68+.32*T.MathUtils.smoothstep(v.y,0,.42)
      const shadow=1-.22*T.MathUtils.smoothstep(Math.abs(v.x),1.62,2.3)
      const light=mat.userData.flat?1:front*daylight*floorBounce*shadow
      rgb.push(clr.r*light,clr.g*light,clr.b*light)
    }
    if(geo.index)for(const i of geo.index.array)index.push(offset+i)
    else for(let i=0;i<a.position.count;i++)index.push(offset+i)
  }
  const up=new T.Vector3(0,1,0)
  const b=(...args)=>part(cube,...args)
  const barrel=(...args)=>part(cyl,...args)
  const ell=(...args)=>part(ball,...args)
  const panel=(m,x,y,z,w,h,angle=0,c=0xffffff)=>part(rect,c,x,y,z,w,h,1,angle,m)
  const soft=(c,x,y,z,w,h,d,r,rotation=0,m)=>{
    const key=[w,h,d,r].join()
    if(!rounded.has(key))rounded.set(key,new RoundedBoxGeometry(w,h,d,2,r))
    part(rounded.get(key),c,x,y,z,1,1,1,rotation,m)
  }
  function pipe(c,a,b,r=.012,m) {
    const dir=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    const length=dir.length()
    const q=new T.Quaternion().setFromUnitVectors(up,dir.normalize())
    barrel(c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,2*r,length,2*r,q,m)
  }
  lampMat.userData.flat=true
  lampMat.userData.roomLight='lamp'
  function finish(){
    for(const [mat,data] of batches){
      const geo=new T.BufferGeometry()
      for(const [name,key,stride] of [['position','pos',3],['normal','norm',3],['color','rgb',3],['uv','uv',2]])
        geo.setAttribute(name,new T.Float32BufferAttribute(data[key],stride))
      geo.setIndex(data.index)
      prepareRoomSurface(geo,mat)
      const mesh=new T.Mesh(geo,mat)
      mesh.name=mat.name; group.add(mesh)
    }
    setLight(true)
  }
  const setLight=(on,night)=>setRoomLight(group,on,night)
  function batch(mat,draw){
    const previous=defaultMat
    defaultMat=mat
    draw()
    defaultMat=previous
  }
  return {b,barrel,ell,soft,pipe,panel,material,finish,setLight,lampMat,batch}
}

function label(text,bg,fg,sub='',aspect=3){
  return paint(512,Math.round(512/aspect),(c,w,h)=>{
    c.fillStyle=bg;c.fillRect(0,0,w,h)
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=fg
    c.font='bold '+Math.min(h*(sub ? .57 : .73),w*.84/text.length)+'px "PingFang SC",sans-serif'
    c.fillText(text,w/2,h*(sub ? .4 : .52))
    if(sub){
      c.font='600 '+h*.16+'px sans-serif'
      c.fillText(sub,w/2,h*.81)
    }
  })
}

function desktop(index) {
  const hues=['#458997','#312e57','#34536b','#31636c']
  return paint(512,288,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    g.addColorStop(0,hues[index]);g.addColorStop(.83,index%2?'#e1af98':'#b5dcd1')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    c.fillStyle='#ffecb9';c.beginPath();c.arc(321,112,35,0,2*pi);c.fill()
    for(let k=0;k<4;k++){
      c.beginPath();c.moveTo(0,h)
      for(let x=0;x<=w;x+=2)c.lineTo(x,136+k*32+22*Math.sin(.016*x+1.6*k)+9*Math.sin(x*.047+k))
      c.lineTo(w,h);c.fillStyle=['#527d88','#3f6676','#28456a','#193652'][k];c.fill()
    }
    if(index===1||index===2){
      c.fillStyle='#112034dc';c.fillRect(74,26,367,221)
      c.fillStyle='#334c69';c.fillRect(74,26,367,20)
      for(let j=0;j<3;j++){
        c.fillStyle=['#e77b56','#e7c956','#63ce9c'][j];c.beginPath();c.arc(86+14*j,36,4,0,pi*2);c.fill()
      }
      const lines=['#include <iostream>','','int main() {','    int beds = 4;','    std::cout << "Hello GDUT";','    return 0;','}']
      c.font='14px monospace'
      lines.forEach((line,j)=>{c.fillStyle=j%2?'#eed4a3':'#9fd5d8';c.fillText(line,94,70+22*j)})
    }
    c.fillStyle='#191d31aa';c.fillRect(0,266,w,22)
    for(let i=0;i<11;i++){
      c.fillStyle=['#ebf2fb','#5c9cea','#ffcb75','#c9675a','#5cd7bd'][i%5]
      c.fillRect(135+i*23,270,13,13)
    }
  })
}

function wallArt() {
  return paint(512,686,(c,w,h)=>{
    c.fillStyle='#efe8d1';c.fillRect(0,0,w,h)
    c.fillStyle='#6599a1';c.fillRect(25,25,w-50,518)
    c.fillStyle='#f4cb71';c.beginPath();c.arc(323,177,106,0,2*pi);c.fill()
    c.fillStyle='#173b4b';c.fillRect(56,246,398,188)
    for(let j=0;j<8;j++)for(let i=0;i<15;i++){
      c.fillStyle=(i+j)%4?'#426674':'#507985';c.fillRect(59+i*26,249+j*23,24,21)
    }
    for(const [x,y,k] of [[99,373,'#e5905e'],[141,288,'#86bcdf'],[223,334,'#69ae8f'],[223,370,'#ffbc63'],[327,318,'#e5905e'],[356,382,'#70ae91']]){
      c.fillStyle='#203840';c.fillRect(x,y-14,46,14)
      c.fillStyle=k;c.fillRect(x-3,y,52,10)
    }
    for(let i=0;i<9;i++){
      c.fillStyle='#eee4cb';c.fillRect(58+i*48,434,8,90)
    }
    c.fillStyle='#d8ccaa';c.fillRect(25,514,w-50,30)
    c.fillStyle='#294c58';c.font='bold 38px sans-serif';c.fillText('广 工  ·  图 书 馆',40,615)
    c.font='bold 16px sans-serif';c.fillText('GUANGDONG UNIVERSITY OF TECHNOLOGY',42,650)
  })
}

export function buildRoom532(group){
  const rnd=randomSource(532)
  const {b,barrel,ell,soft,pipe,panel,material,finish,setLight,lampMat,batch}=surfaces(group)
  const colliders=[],seats=[]
  const block=(x,z,w,d)=>colliders.push([x-w/2,x+w/2,z-d/2,z+d/2])
  const mat=(name,tex,flat=false,fixed=false)=>{
    const m=material(name,tex);m.userData.flat=flat;m.userData.fixed=fixed;return m
  }
  const floorMap=paint(1152,1984,(c,w,h)=>{
    c.setTransform(w/4.7,0,0,h/8.1,w/2,0)
    c.fillStyle='#99968c';c.fillRect(-2.35,0,4.7,8.1)
    for(let i=-6;i<=5;i++)for(let j=0;j<=20;j++){
      const x=i*.4,z=j*.4
      const warm=z>=2
      c.fillStyle=warm?'#eae4d5':'#cad9d5';c.fillRect(x,z,.395,.395)
      c.fillStyle='rgba(53,57,57,'+(rnd()*.085)+')';c.fillRect(x,z,.395,.395)
      c.fillStyle='#fff9';c.fillRect(x,z,.394,.003)
    }
    function shade(x,z,dx,dz,col) {
      c.save();c.translate(x,z);c.scale(dx,dz)
      const g=c.createRadialGradient(0,0,0,0,0,1)
      g.addColorStop(0,col);g.addColorStop(1,'transparent')
      c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
    }
    shade(0,3,2.8,5,'#fff6cfad')
    for(const s of sides){
      shade(s*2.25,4.9,1.65,6,'#181e2ec9')
      for(const z of [3.45,5.72]){
        shade(s*1.34,z,.63,.58,'#181b255d')
        for(const side of sides)for(const sign of sides)
          shade(s*1.34+side*.19,z+sign*.19,.09,.08,'#171525a9')
        shade(s*1.86,z,1.35,1.85,'#17112393')
        for(const offset of [.55,1.014]){
          shade(s*1.08,z+offset,.136,.107,'#141221b0')
          shade(s*1.246,z+offset,.26,.27,'#16213363')
        }
      }
      shade(s*1.76,7.55,.76,.61,'#211a19ab')
    }
    shade(-2,1,.77,1.66,'#2a354288')
    shade(1.68,.78,1.02,1.3,'#446e7988')
    c.save();c.transform(1,0,-.31,1,.55,0)
    const light=c.createLinearGradient(0,2,0,5.8)
    light.addColorStop(0,'#fffae9db');light.addColorStop(1,'#ffe4ac00')
    c.fillStyle=light
    for(let i=0;i<4;i++)c.fillRect(-1.5+.66*i,2.35,.593,3.23)
    c.restore()
    grain(c,w,h,rnd,13)
  })
  panel(mat('寝室地砖与采光',floorMap,true),0,.009,4.05,4.7,8.1,[-pi/2,0,0])
  b(0x99968c,0,-.039,4.05,4.7,.08,8.1)
  const oak=mat('浅橡木',paint(512,512,(c,w,h)=>{
    c.fillStyle='#efc093';c.fillRect(0,0,w,h)
    for(let i=0;i<400;i++){
      c.fillStyle=rnd()<.5?'#ad662219':'#ffffca22'
      c.fillRect(rnd()*w,rnd()*h,1+rnd()*2,35+rnd()*389)
    }
    grain(c,w,h,rnd,10)
  }))
  const wood=(x,y,z,w,h,d,c=0xffffff)=>b(c,x,y,z,w,h,d,0,oak)
  const wall=mat('墙面',paint(512,512,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#d3cfc1');g.addColorStop(.13,'#fffdef');g.addColorStop(.72,'#fffdf0');g.addColorStop(1,'#d7d6c6')
    c.fillStyle=g;c.fillRect(0,0,w,h);grain(c,w,h,rnd,8)
  }))
  const porcelain=mat('浴室墙砖',paint(512,512,(c,w,h)=>{
    c.fillStyle='#8ba7aa';c.fillRect(0,0,w,h)
    for(let i=0;i<6;i++)for(let j=0;j<8;j++){
      c.fillStyle=j===5?'#76b1ae':'#f3fcf8';c.fillRect(i*w/6,j*64,w/6-1.4,62.6)
    }
  }))
  const glass=material('阳台窗玻璃',null,{transparent:true,opacity:.14,depthWrite:false})
  const ceramic=mat('白瓷小方砖',stone('#fffcf4',8,.044))
  ceramic.userData.tilePeriod=.48
  const hallTiles=mat('东八过道奶油色面砖',stone('#ffefdc',8,.039),true,true)
  hallTiles.userData.tilePeriod=.64
  const blackFrame=0x23252a
  for(const s of sides) {
    b(0xffffff,s*2.32,1.65,4.05,.06,3.3,8.1,0,wall)
    b(0xffffff,s*1.5,1.65,8.1,1.7,3.3,.12,0,wall)
    b(0x99a7a5,s*1.5,.082,8.02,1.7,.15,.046)
    panel(hallTiles,s*1.5,1.65,8.163,1.7,3.3,0,0xe6dfd6)
    b(0x7e7467,s*1.514,.057,8.166,1.673,.114,.019)
    b(0x99a7a5,s*2.276,.082,4,.043,.15,8)
    b(0xdeddd4,s*.663,1.22,8.097,.06,2.44,.157)
    b(ivory,s*1.505,.443,2.14,1.67,.886,.108)
    b(ivory,s*1.505,2.966,2.14,1.67,.668,.108)
    b(aqua,s*1.505,1.757,2.14,1.67,1.74,.036,0,glass)
    block(s*1.505,2.14,1.67,.12)
    for(const y of [.89,1.94,2.62])b(blackFrame,s*1.51,y,2.14,1.68,.052,.121)
    for(const k of [.68,1.48,2.27])b(blackFrame,s*k,1.75,2.14,.061,1.8,.13)
    b(blackFrame,s*.68,1.27,2.14,.061,2.54,.13)
    b(ivory,s*1.51,.868,2.237,1.71,.064,.185)
    // Stacked pleats on either side of the balcony opening.
    for(let i=0;i<9;i++){
      const x=.99+i*.12
      const bottom=.13+.15*Math.sin(i*.45)
      const top=(2.89+bottom)/2
      const tint=[0x38557d,0x6e8eb6,0x99b7cf][i%3]
      b(tint,x*s,top,2.306+Math.sin(i)*.019,.136,2.89-bottom,.039,(i%3-1)*.51)
    }
  }
  b(0xfffdf0,0,2.85,8.1,1.3,.9,.12)
  panel(hallTiles,0,2.85,8.163,1.3,.9,0,0xe6dfd6)
  b(0xdeddd4,0,2.417,8.1,1.39,.065,.16)
  b(0x388491,0,2.688,8.176,.66,.288,.048)
  panel(mat('东八门牌',label('532','#17616a','#fffde9','东 八 宿 舍',2.27),true,true),0,2.688,8.205,.639,.273)
  b(0xfff6dd,0,2.974,2.14,1.34,.654,.12)
  for(const y of [2.204,2.622])b(blackFrame,0,y,2.14,1.41,.054,.14)
  b(aqua,0,2.412,2.14,1.314,.372,.035,0,glass)
  b(blackFrame,0,.018,2.14,1.34,.029,.127)
  for(const s of sides)pipe(chrome,[s*.804,2.9,2.31],[s*2.2,2.9,2.31],.017)
  b(0xe4e5dc,0,3.27,4.04,4.68,.06,8.17)
  b(ivory,.87,1.37,8.024,.146,.126,.036)
  for(const x of [.842,.898])b(0xc2c9c3,x,1.37,7.998,.049,.09,.019)
  const indicator=material('寝室灯开关指示灯')
  indicator.userData.flat=true
  indicator.userData.roomLight='switch'
  b(0xffffff,.87,1.421,7.997,.039,.008,.006,0,indicator)
  for(const z of [3.18,6.18]){
    b(chrome,0,3.196,z,1.46,.073,.29)
    for(const k of [-.064,.064])b(0xfffadb,0,3.144,z+k,1.377,.04,.064,0,lampMat)
  }
  const fanZ=4.57
  barrel(ivory,0,3.12,fanZ,.062,.31,.062)
  barrel(aqua,0,2.937,fanZ,.28,.161,.28)
  barrel(chrome,0,2.916,fanZ,.286,.047,.286)
  for(let j=0;j<3;j++){
    const a=2*pi*j/3+.22
    b(ivory,Math.cos(a)*.415,2.91,fanZ-Math.sin(a)*.415,.62,.039,.145,[.09,a,0])
    b(0x91b6af,Math.cos(a)*.675,2.923,fanZ-Math.sin(a)*.675,.026,.04,.147,[.09,a,0])
  }

  const poster=mat('校园海报',wallArt(),true)
  const bookColors=[0xdb6942,0xd7d6bc,0xdebc68,0x287980,0x23445a,0x87b4bc,0x4e7279,0xf8f5e5,0x912f3a]
  const fabric=paint(384,512,(c,w,h)=>{
    c.fillStyle='#fff';c.fillRect(0,0,w,h)
    for(let i=0;i<16;i++){
      c.fillStyle=i%2?'#43677f30':'#43677f13'
      c.fillRect(0,32*i,w,4)
      c.fillRect(24*i,0,2,h)
    }
    grain(c,w,h,rnd,13)
  })
  function plant(x,y,z,size) {
    barrel(0xffe3b2,x,y+.077*size,z,.176*size,.16*size,.176*size)
    barrel(0x5a493e,x,y+.16*size,z,.162*size,.013*size,.162*size)
    for(let i=0;i<10;i++){
      const a=i*2.4,r=size*.072
      const h=(.096+.08*rnd())*size
      ell(i%3===1?0x6da05a:0x39715b,x+r*Math.sin(a),y+.15*size+h*.6,z+r*Math.cos(a),.08*size,h*1.57,.026*size,[.49+rnd()*.47,a,0])
    }
  }
  function mug(x,y,z,color){
    barrel(color,x,y+.058,z,.085,.115,.085)
    barrel(0x77543e,x,y+.117,z,.074,.002,.074)
    for(let i=0;i<8;i++){
      const loop=k=>[x,y+.055+.036*Math.sin(pi*(k/8-.5)),z+.037+.036*Math.cos(pi*(k/8-.5))]
      pipe(color,loop(i),loop(i+1),.007)
    }
  }
  const colors=['#297573','#355c91','#b0713e','#317080']
  const mattress=mat('条纹床垫',fabric)
  function loft({side:s,x,z,id,number:bedNumber,ladderZ}){
    const facing=-s*pi/2, blue=accents[id]
    const face=x-s*.658
    const metal=0xa6b6a7
    // Powder-coated frame, ladder, two guard rails, slotted end panel.
    block(s*1.69,z,1.204,2.154)
    for(const dz of [-1.038,1.038]){
      for(const xx of [1.246,2.243]){
        b(metal,xx*s,1.167,z+dz,.047,2.33,.055)
        b(chrome,xx*s,2.337,z+dz,.05,.028,.058)
        b(graphite,xx*s,.045,z+dz,.055,.089,.06)
      }
      for(const y of [1.86,2.12,2.308])b(metal,x,y,z+dz,1.01,.037,.047)
      for(let i=-2;i<=2;i++)b(metal,x+.16*i,2.11,z+dz,.02,.4,.026)
    }
    for(const sx of [1.245,2.24]) b(metal,s*sx,1.849,z,.06,.126,2.12)
    b(0xffefd8,x,1.79,z,.994,.062,2.088)
    b(0x2e414b,x,1.768,z,.7,.028,.6)
    b(0xffedbd,x,1.751,z,.632,.012,.472,0,lampMat)
    for(let j=0;j<2;j++)pipe(metal,[s*1.234,2.151+j*.142,z-1.01],[s*1.234,2.151+j*.142,z+.526],.019)
    for(let j=0;j<5;j++)pipe(metal,[s*1.234,1.91,z-1.01+j*.384],[s*1.234,2.29,z-1.01+j*.384],.015)
    for(const k of [.55,1.018]){
      pipe(metal,[s*1.08,.03,z+k],[s*1.232,1.99,z+k],.026)
      barrel(graphite,s*1.08,.045,z+k,.061,.084,.061)
    }
    for(let j=0;j<6;j++){
      const t=(j+.7)/6
      b(metal,s*(1.08+.15*t),t*1.92,ladderZ,.105,.039,.461)
      b(chrome,s*(1.08+.15*t),t*1.92+.022,ladderZ,.105,.008,.461)
    }
    const duvet=mat('棉质床品 '+id,fabric)
    soft(sheets[id],x,1.957,z,.975,.126,1.997,.037,0,mattress)
    for(let k=0;k<2;k++){
      b(ivory,x-s*.491,1.951+k*.038,z,.009,.009,1.917)
    }
    // Leave the mattress in place when the sleeper replaces the folded bedding.
    batch(duvet,()=>{
      soft(0xfffbed,x,2.101,z-.785,.737,.156,.386,.075,[.075,.06,0])
      soft(blue,x,2.072,z+.209,.978,.119,1.348,.049)
      soft(sheets[id],x,2.129,z-.362,.978,.088,.289,.041,.022)
      for(let i=0;i<2;i++)soft(sheets[(id+2)%4],x+.067*s,2.154+i*.07,z+.716,.78,.081,.302,.033,.038)
      for(let i=0;i<2;i++)b(i?ivory:blue,x+s*.065,2.267,z+.694+i*.05,.718,.008,.016,.035)
    })
    const number=mat('床位 '+(id+1),label(bedNumber,colors[id],'#fff9e6','',1.48),true)
    panel(number,s*1.191,1.855,z-.807,.14,.095,facing)
    // Desk, shoe shelf, storage tower, drawer stack and wall shelves.
    const cabinet=s<0?0xf7f6ec:0xfff2df
    b(cabinet,s*2.191,1.053,z,.104,1.336,2)
    b(cabinet,s*1.939,.883,z+1.002,.629,1.731,.044)
    b(chrome,s*1.931,.064,z+1.009,.54,.096,.048)
    wood(s*1.922,.759,z+.214,.679,.061,1.527)
    b(0xb67a4d,s*1.579,.752,z+.214,.013,.029,1.525)
    b(cabinet,s*1.891,.873,z-.788,.709,1.691,.473)
    b(ivory,s*1.521,.877,z-.789,.034,1.667,.466)
    for(const [y,h] of [[.397,.643],[1.226,.966]]){
      b(id%2?0x449ac5:0x3988bb,s*1.491,y,z-.789,.03,h,.43)
      b(chrome,s*1.471,y,z-.641,.013,.098,.062)
      b(steel,s*1.463,y,z-.641,.006,.078,.043)
      b(graphite,s*1.459,y,z-.63,.004,.071,.012)
    }
    wood(s*1.937,.378,z+.785,.617,.692,.373)
    for(let j=0;j<3;j++){
      const h=.15+j*.225
      wood(s*1.615,h,z+.785,.029,.218,.348,0xfff5e2)
      b(steel,s*1.591,h+.046,z+.785,.034,.023,.106)
    }
    for(const y of [1.384,1.723])b(cabinet,s*2.03,y,z+.214,.272,.042,1.527)
    for(const dz of [-.516,.44,.929])b(cabinet,s*2.029,1.551,z+dz,.28,.328,.025)
    let start=-.483
    while(start<.401) {
      const col=bookColors[Math.floor(rnd()*bookColors.length)],h=.173+rnd()*.107,w=.022+rnd()*.035
      b(col,s*2.002,1.406+h/2,z+start,.183,h,w)
      for(const t of [.043,h-.02])b(0xf2e5ca,s*1.909,1.407+t,z+start,.007,.009,w*.86)
      start+=w+.002
    }
    b(id%2?aqua:gold,s*2.01,1.49,z+.705,.211,.163,.354)
    b(ivory,s*1.902,1.503,z+.698,.01,.054,.122)
    const front=s*2.008
    b(0x172530,front,1.106,z+.042,.034,.343,.604)
    b(0x334650,s*2.045,.893,z+.044,.037,.213,.054)
    b(0x313f47,s*2.012,.796,z+.045,.154,.016,.216)
    b(0x72d6b2,s*1.989,.944,z+.253,.005,.005,.014,0,lampMat)
    // A curved cord follows the back of each display.
    for(let j=0;j<7;j++){
      function point(t){return [s*(2.048+t*.063),.844-.048*Math.sin(t*pi)+.132*t*t,z+.055+.251*t]}
      pipe(graphite,point(j/7),point((j+1)/7),.004)
    }
    const screen=mat('显示器 '+(id+1),desktop(id),true,true)
    screen.userData.roomLight='screen'
    panel(screen,s*1.988,1.109,z+.042,.577,.314,facing)
    b(graphite,s*1.758,.795,z+.151,.25,.008,.735)
    b(0x0c1920,s*1.756,.811,z+.03,.151,.029,.413)
    for(let i=0;i<5;i++)for(let j=0;j<14;j++) {
      const special=(i===4&&j===9)||((i+j)%19===0)
      b(special?blue:steel,s*(1.704+.027*i),.83,z-.154+.028*j,.022,.009,.024)
      b(0xc2cacf,s*(1.705+.027*i),.835,z-.154+.028*j,.004,.002,.007)
    }
    ell(0xced6d4,s*1.764,.818,z+.387,.104,.046,.06)
    ell(0x39494b,s*1.775,.838,z+.387,.022,.009,.007)
    // Small notes pinned to the wall distinguish the four study spaces.
    for(let j=0;j<3;j++){
      const sx=2.132*s, paperZ=z-.447+j*.065
      b([0xffdf7b,0x85c8b7,0xf4bd9d][j],sx,1.183+j*.055,paperZ,.008,.071,.063)
      for(let k=0;k<3;k++)b(0x867c6f,sx-.005*s,1.17+j*.055+.012*k,paperZ,.003,.002,.041-j*.005)
    }
    b(0xffefce,s*1.779,.801,z-.341,.249,.018,.222,.142)
    b(blue,s*1.779,.812,z-.341,.248,.009,.222,.142)
    b(0xfff7de,s*1.779,.818,z-.341,.075,.004,.133,.142)
    batch(material('桌面用品 '+id),()=>{
      mug(s*1.988,.79,z-.393,blue)
      if(id%2) plant(s*1.957,.789,z+.632,1.12)
      else{
        barrel(blue,s*1.966,.929,z+.623,.091,.282,.091)
        barrel(steel,s*1.966,1.082,z+.623,.093,.036,.093)
        for(let i=0;i<3;i++)b(bookColors[i*2+1],s*1.885,.806+i*.029,z+.81,.212,.027,.157,.04*i)
      }
    })
    // Adjustable desk light and school timetable.
    barrel(steel,s*2,.8,z+.444,.098,.021,.098)
    pipe(chrome,[s*2,.802,z+.444],[s*2,1.169,z+.477],.012)
    pipe(chrome,[s*2,1.169,z+.477],[s*1.875,1.287,z+.316],.012)
    b(ivory,s*1.846,1.287,z+.272,.069,.036,.167)
    b(0xfff7c4,s*1.846,1.266,z+.272,.062,.012,.15,0,lampMat)
    // Wooden chairs with two horizontal back slats, as in the East 8 rooms.
    const seatX=s*1.314
    seats.push({x:seatX,z,y:1.154,yaw:facing,pitch:-.155})
    block(seatX,z,.492,.514)
    for(const j of [-1,1])for(const k of [-1,1]) {
      b(brown,seatX+j*.182,.236,z+.18*k,.038,.432,.038)
      barrel(graphite,seatX+j*.19,.031,z+.19*k,.043,.05,.043)
    }
    for(const k of [-1,1]){
      b(brown,seatX-s*.196,.66,z+.18*k,.038,.444,.038,[0,0,s*.064])
      b(brown,seatX,.199,z+.18*k,.36,.03,.024)
    }
    soft(0xd6965e,seatX,.455,z,.426,.052,.421,.017)
    if(id%2)soft(blue,seatX,.496,z,.393,.049,.383,.024)
    for(const y of [.72,.833])soft(0xbc8053,seatX-s*.208,y,z,.054,.074,.421,.008)
    for(const y of [.72,.833])for(const k of [-1,1])b(steel,seatX-s*.239,y,z+.171*k,.01,.014,.014)
    batch(material('随身物品 '+id),()=>{
      if(id===1||id===2){
        soft(id===1?0x3f5f76:0xa35c3e,face-s*.166,.563,z,.167,.389,.336,.064)
        soft(0x536975,face-s*.245,.496,z,.068,.158,.257,.025)
        b(0xe6c187,face-s*.281,.517,z,.008,.043,.083)
        for(const k of [-1,1])pipe(0x273d4c,[face-s*.101,.666,z+k*.107],[face-s*.024,.858,z+k*.126],.016)
      }
      if(id===0||id===3){
        // A little towel draped over the safety rail.
        b(sheets[id],s*1.189,2.107,z-.101,.032,.399,.319)
        for(const j of [0,1])b(blue,s*1.169,1.943+j*.024,z-.101,.011,.009,.318)
      }
    })
  }
  for(const bed of bunks)loft(bed)
  // Personal touches at the door and alongside the two back ladders.
  for(const s of sides) {
    plant(s*1.76,.887,2.251,.71)
    b(0x507b7a,s*1.838,.243,7.583,.807,.469,.478)
    wood(s*1.838,.494,7.583,.839,.04,.503)
    b(ivory,s*1.838,.308,7.327,.293,.058,.02)
    block(s*1.838,7.583,.84,.52)
    for(const k of [-1,1]){
      soft(k<0?0xf6eedb:0x404d56,s*1.828+k*.132,.58,7.605,.143,.145,.275,.043)
      b(0xe4e5da,s*1.828+k*.132,.539,7.605,.149,.035,.279)
    }
  }
  panel(poster,-1.56,1.94,8.027,.704,.949,pi)
  const notice=mat('课表',paint(512,384,(c,w,h)=>{
    c.fillStyle='#faf1d3';c.fillRect(0,0,w,h)
    c.fillStyle='#20383e';c.font='bold 33px sans-serif';c.fillText('532   本周课表',24,53)
    for(let i=0;i<7;i++)for(let j=0;j<5;j++){
      c.fillStyle=(j+3*i)%5<=1?'#93b7b7':'#edddbc';c.fillRect(25+i*66,78+56*j,62,51)
      c.fillStyle='#30434c';c.font='bold 17px sans-serif'
      if(i<5&&(j+i)%3)c.fillText(['高数','物理','英语','实验','体育'][(i+j)%5],39+i*66,109+56*j)
    }
  }),true)
  panel(notice,1.63,1.74,8.022,.78,.581,pi)
  for(const s of sides)b(0x8d6248,s*1.916,1.303,6.75,.562,.59,.062)
  panel(poster,1.91,1.297,6.783,.398,.536)
  panel(notice,-1.908,1.304,6.783,.51,.397)
  const rug=paint(512,244,(c,w,h)=>{
    c.fillStyle='#316469';c.fillRect(0,0,w,h)
    c.strokeStyle='#90beaf';c.lineWidth=3;c.strokeRect(13,13,w-26,h-26)
    c.fillStyle='#c0d5b5';c.font='bold 45px sans-serif'
    c.textAlign='center';c.fillText('532',256,137)
    for(let j=0;j<6;j++){
      c.fillStyle='#90beaf';c.fillRect(47+j*13,42,5,160);c.fillRect(395+j*13,42,5,160)
    }
    grain(c,w,h,rnd,29)
  })
  panel(mat('阳台脚垫',rug,true),0,.015,2.52,1.146,.547,[-pi/2,0,0])
  // A wall-mounted split AC unit sits above the balcony transom.
  soft(ivory,0,2.91,2.261,1.022,.336,.237,.036)
  b(graphite,0,2.796,2.382,.889,.041,.016)
  b(chrome,0,2.783,2.403,.897,.023,.052,[.2,0,0])
  for(let j=0;j<3;j++)b(0xf7f4e2,0,2.995+j*.017,2.382,.879,.004,.005)
  b(0x6baea5,.389,2.879,2.382,.077,.028,.007)
  b(0xd8d7c9,1.401,2.936,2.218,1.782,.063,.046)
  b(ivory,1.401,2.936,2.245,1.782,.048,.012)
  const conduit=[[-.49,2.91,2.25],[-.681,2.89,2.25],[-.857,2.798,2.25],[-1.033,2.624,2.25],[-1.039,2.452,2.25]]
  for(let k=1;k<conduit.length;k++)pipe(steel,conduit[k-1],conduit[k],.028)
  for(let k=0;k<14;k++){
    const point=t=>[.457+.386*t,2.832-.254*Math.sin(t*pi)-.037*t,2.269]
    pipe(graphite,point(k/14),point((k+1)/14),.007)
  }
  b(ivory,.857,2.797,2.217,.089,.104,.047)
  b(steel,.851,2.796,2.258,.046,.052,.054)
  // Open balcony: parapet and rails across the view, washing area to the left,
  // individual shower accessed from the right-hand side of the central path.
  b(0xd6ded7,0,.093,.055,4.7,.186,.11)
  b(0xc1c8bb,0,.183,.06,4.666,.061,.17)
  for(const x of [-2.227,.839])b(0x9abbad,x,.68,.054,.062,1.017,.071)
  for(const y of [.328,.537,.746,.955,1.164])pipe(0xa0caba,[-2.3,y,.054],[.858,y,.054],y>1.1?.044:.032)
  block(-1.985,1.131,.654,1.47)
  // Shared open trough, with tile returns on all sides and a pair of taps.
  b(0xffffff,-2.282,1.396,1.079,.028,2.778,2.012,0,ceramic)
  for(const z of [.489,1.809])b(0xffffff,-1.986,.48,z,.659,.96,.12,0,ceramic)
  b(0xe8f1ef,-1.986,.686,1.15,.656,.084,1.21,0,ceramic)
  for(const x of [-2.219,-1.705])b(0xffffff,x,.804,1.15,.097,.312,1.21,0,ceramic)
  for(const z of [.824,1.453]){
    barrel(steel,-1.959,.729,z,.064,.008,.064)
    barrel(graphite,-1.959,.734,z,.036,.004,.036)
    pipe(0x4d9bc6,[-2.214,.95,z],[-2.214,1.198,z],.018)
    pipe(chrome,[-2.214,1.198,z],[-2.026,1.198,z],.021)
    pipe(chrome,[-2.026,1.198,z],[-2.026,1.148,z],.021)
    barrel(steel,-2.161,1.226,z,.042,.049,.042)
    b(chrome,-2.161,1.254,z,.028,.017,.091)
    barrel(0x448cbd,-2.161,1.264,z,.021,.009,.021)
  }
  pipe(ivory,[-2.134,.035,1.158],[-2.134,.657,1.158],.051)
  b(steel,-2.266,1.699,1.124,.042,.72,1.076)
  const reflected=paint(512,340,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,h)
    g.addColorStop(0,'#cbe1e8');g.addColorStop(.42,'#e7f5f3');g.addColorStop(.5,'#bfdce2');g.addColorStop(1,'#a3c2c4')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    c.fillStyle='#ffffff44'
    for(const x of [172,413]){
      c.beginPath();c.moveTo(x,0);c.lineTo(x+77,0);c.lineTo(x-70,h);c.lineTo(x-147,h);c.fill()
    }
  })
  panel(mat('洗手台镜面',reflected,true),-2.24,1.699,1.124,1.039,.68,pi/2)
  b(0xffffff,-2.22,1.943,1.124,.008,.027,1.01)
  for(const [j,color] of [0xefecd8,0x509b99,0xe4ad6c].entries()){
    const z=1.806
    const x=-2.105+j*.104
    barrel(color,x,1.019,z,.071,.117,.071)
    barrel(chrome,x,1.096,z,.05,.038,.05)
  }
  plant(-1.93,.965,.524,.87)
  // Hang items along the side, keeping a clear view from the beds.
  pipe(chrome,[-2.26,2.649,.554],[-.682,2.649,.554],.018)
  pipe(chrome,[-.682,2.649,.554],[-.682,3.25,.554],.014)
  for(let j=0;j<3;j++){
    const x=-1.855+j*.401, z=.554, col=[0x5c8390,0xfff3da,0xeca477][j]
    pipe(chrome,[x,2.662,z],[x,2.513,z],.008)
    for(const s of sides){
      pipe(chrome,[x,2.536,z],[x+s*.181,2.42,z],.009)
      b(col,x+s*.185,2.324,z,.138,.222,.14,[0,0,.46*s])
    }
    b(col,x,2.113,z,.29,.621,.137)
    for(let k=-2;k<3;k++){
      b(col,x+k*.057,2.135,z+.069,.054,.591,.02,Math.sin(k)*.3)
    }
    if(j!==1)for(let k=0;k<3;k++)b(ivory,x,1.952+k*.077,z+.087,.287,.016,.014)
  }
  b(0xc4d6cb,-1.144,.661,.17,1.053,.034,.212)
  for(const x of [-1.568,-.711])pipe(steel,[x,.54,.065],[x,.655,.247],.011)
  for(let i=0;i<3;i++)plant(-1.481+i*.34,.678,.173,.78+.13*i)
  // One tiled shower, no other sanitary fixtures in this room.
  b(0xffffff,1.575,1.429,.101,1.457,2.858,.108,0,porcelain)
  b(0xffffff,2.256,1.429,1.09,.058,2.858,1.917,0,porcelain)
  b(0xffffff,1.575,1.429,2.063,1.457,2.858,.068,0,porcelain)
  b(ivory,1.576,2.878,1.093,1.488,.064,2.021)
  b(0xfffbe1,1.568,2.832,1.09,.354,.029,.283,0,lampMat)
  for(const z of [.352,1.834]){
    b(0xffffff,.872,1.427,z,.102,2.856,.513,0,porcelain)
    block(.872,z,.102,.513)
  }
  block(1.56,2.063,1.46,.078)
  b(aqua,.872,2.554,1.1,.106,.605,1.23)
  b(chrome,.872,2.237,1.094,.121,.06,1.101)
  for(const z of [.603,1.586])b(chrome,.872,1.112,z,.12,2.224,.042)
  // Pleated shower curtain gathered against the rear jamb.
  for(let i=0;i<8;i++)b(i%2?0x80b9bd:0xadd6d5,.806+(i%2)*.039,1.172,1.56+i*.049,.041,2.074,.062,(i%2-.5)*.573)
  b(aqua,.798,1.234,1.732,.08,.105,.405)
  pipe(chrome,[2.18,.957,.94],[2.18,2.245,.94],.022)
  pipe(chrome,[2.18,2.245,.94],[1.612,2.245,.94],.02)
  pipe(chrome,[1.612,2.245,.94],[1.612,2.166,.94],.03)
  barrel(chrome,1.612,2.141,.94,.228,.065,.228)
  barrel(steel,1.612,2.105,.94,.202,.013,.202)
  pipe(steel,[2.138,.998,.797],[2.138,.998,1.094],.031)
  for(const s of sides)barrel(s>0?0xd6806d:0x4697bc,2.141,1.024,.945+s*.119,.05,.052,.05)
  for(let i=0;i<3;i++){
    const x=1.435+i*.142
    barrel([0x379c92,0xead092,0xe8e9df][i],x,1.375,.305,.089,.218,.089)
    barrel(chrome,x,1.513,.305,.042,.063,.042)
  }
  b(chrome,1.56,1.25,.256,.681,.035,.188)
  b(steel,1.784,.016,.628,.176,.019,.176)
  for(let j=0;j<6;j++)b(graphite,1.784,.028,.56+j*.026,.147,.006,.009)
  finish()

  // Mutable particles are kept separate from static geometry and cabinet UVs.
  const dropMat=new T.MeshBasicMaterial({color:0xa9e8ff,transparent:true,opacity:.72,depthWrite:false})
  const drops=new T.InstancedMesh(new T.CylinderGeometry(.003,.005,.104,5),dropMat,85)
  const matrix=new T.Matrix4()
  const paths=Array.from({length:drops.count},()=>{
    const a=rnd()*2*pi,r=Math.sqrt(rnd())*.098
    return [r*Math.cos(a),r*Math.sin(a),rnd()]
  })
  function update(time){
    for(const [i,[x,z,offset]] of paths.entries()){
      const t=(time*1.25+offset)%1
      drops.setMatrixAt(i,matrix.makeTranslation(1.612+x*(1+t*2.4),2.039-1.965*t*t,.94+z*(1+t*2.4)))
    }
    drops.instanceMatrix.needsUpdate=true
  }
  drops.frustumCulled=false;drops.visible=false;drops.name='淋浴水流'
  group.add(drops)
  const setShower=on=>{drops.visible=on;if(on)update(0)}
  return {colliders,seats,spawn:{x:0,z:7.74,yaw:0,pitch:-.042},shower:{x:1.43,z:1.12},
    switchPoint:{x:.87,z:7.96},setLight,setShower,update}
}
