import * as T from 'three'
import {paint,grain,randomSource} from './materials.js'

// The reference lawn spans pixels (440,180) to (1520,910).
const X=u=>1149+(u-440)*33/1080,Z=v=>486+(v-180)*24/730
const shelters=[[1340,319],[1160,748]]
function paintHexGarden(c,w,h){
  c.save()
  c.translate(-440,-180)
  c.beginPath();c.rect(440,180,1080,730);c.clip()
  const rnd=randomSource(228)
  function polygon(points,fill,edge,width=4){
    c.beginPath()
    for(const [x,y] of points)c.lineTo(x,y)
    c.closePath();c.fillStyle=fill;c.fill()
    if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
  }
  function line(points,width,color){
    c.beginPath()
    for(const p of points)c.lineTo(...p)
    c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  function hex(x,y,r){
    polygon(Array.from({length:6},(_,i)=>[x+r*Math.cos(i*Math.PI/3),y+r*Math.sin(i*Math.PI/3)]),'#bfc2bd')
  }
  c.fillStyle='#307335';c.fillRect(440,180,1080,730)
  for(let i=0;i<1800;i++){
    c.fillStyle=i%2?'#0f3d210e':'#94bd540d'
    c.beginPath();c.arc(440+rnd()*1080,180+rnd()*730,5+rnd()*34,0,Math.PI*2);c.fill()
  }
  const beds=[
    [[440,180],[1046,180],[1066,224],[827,224],[763,348],[554,348],[542,370],[440,370]],
    [[1052,180],[1520,180],[1520,249],[1294,249],[1268,216],[1069,216]],
    [[438,850],[480,805],[631,805],[660,870],[1520,870],[1520,910],[438,910]]
  ]
  for(const bed of beds){
    polygon(bed,'#876b49','#dad4bf',8)
    c.save();c.clip()
    const top=bed[0][1]>700?805:180
    for(let i=0;i<10000;i++){
      c.fillStyle=['#62753caa','#483c2888','#9c985c99','#995c3b99'][i%4]
      c.beginPath();c.arc(440+rnd()*1080,top+rnd()*(top===805?105:190),1+rnd()*3,0,Math.PI*2);c.fill()
    }
    c.restore()
  }
  polygon([[440,308],[464,308],[464,595],[567,762],[640,762],[677,849],[1520,849],[1520,870],[661,870],[631,806],[440,806]],'#d5d6cf')
  polygon([[635,762],[720,762],[730,782],[1084,782],[1112,849],[675,849]],'#a36c47','#69442c')
  c.save();c.clip()
  for(let z=764;z<850;z+=7)line([[634,z],[1112,z]],2,'#805233')
  c.restore()
  for(const points of [
    [[464,394],[562,394],[574,371],[792,371],[915,251],[1230,251],[1254,281],[1520,281]],
    [[556,745],[771,745],[784,782],[1120,782],[1149,849]]
  ])line(points,5,'#d7dfcb')
  const paths=[
    [[464,485],[549,485],[618,613],[940,613],[1041,424]],
    [[551,485],[605,400]],[[724,613],[826,431]],[[640,613],[673,690]],
    [[943,613],[1000,712],[1086,712],[1117,748],[1160,748]],
    [[985,530],[1249,530]],[[1125,530],[1239,322],[1340,322]],
    [[1184,424],[1520,424]],[[1360,424],[1401,494],[1520,494]]
  ]
  for(const path of paths)line(path,42,'#afb4b3')
  for(const [x,y] of [[605,406],[812,495],[824,431],[673,690],[1041,424],[1001,697],[1239,322],[1249,533],[1067,727]])hex(x,y,33)
  for(const [x,y] of [[513,644],[541,619],[574,610],[574,579],[706,721],[706,752],[1065,770],
    [1004,400],[994,368],[976,351],[976,318],[1004,301],[1004,268],[976,251]])hex(x,y,19)
  c.restore()
  grain(c,w,h,rnd,18)
}

// Both approach paths enter from the west. The section describes one
// side of the folded timber shell from the floor to the ridge, using
// (half-width, height, front overhang) in metres.
function readingPod(k,x,z){
  const section=[[1.03,.155,1.3],[1.52,1.61,1.65],[.95,2.54,1.49],[0,2.96,1.38]]
  const timber=[0x664234,0x754e3b,0x725041,0x604435,0x75513e]
  const rear=1.37
  const {box,line,solid}=k
  for(let j=1;j<section.length;j++){
    const [w0,h0,f0]=section[j-1],[w1,h1,f1]=section[j]
    const dy=h1-h0,dw=w1-w0,l=Math.hypot(dy,dw),count=Math.round(l/.104)
    for(const side of [-1,1]){
      const tilt=Math.atan2(side*dw,dy)
      // Deep inner lining recessed under the striped outer planks.
      for(let i=0;i<count;i++){
        const t=(i+.5)/count,f=f0+(f1-f0)*t
        const y=h0+dy*t,v=z+side*(w0+dw*t)
        box(0x493128,x+(rear-f)/2,y,v,rear+f,l/count+.002,.089,0,tilt)
        box(timber[(i+2*j)%5],x+(rear-f)/2,y-.063*dw/l,
          v+side*.063*dy/l,rear+f,l/count-.005,.045,0,tilt)
        if(side>0){
          const width=2*(w0+dw*t)
          box(0x372723,x+rear-.041,y,z,.091,dy/count+.006,width)
          box(timber[(i+j)%5],x+rear+.029,y,z,.062,dy/count-.004,width)
        }
      }
      line(0x4a3028,[x-f0,h0,z+side*w0],[x-f1,h1,z+side*w1],.062)
      line(0x58372a,[x-f1,h1,z+side*w1],[x+rear,h1,z+side*w1],.045)
    }
  }
  for(let i=0;i<16;i++)box(timber[(i+1)%5],x,.115,z+(i-7.5)*.13,2.68,.087,.125)
  for(let i=0;i<5;i++)box(0x906344,x-1.42-i*.165,.096,z,.161,.044,1.48)
  solid(x+rear,z,.15,2.97)
  for(const s of [-1,1]){
    // Inset bench facing across the pod. The central aisle remains open.
    box(0x3d2a22,x+.11,.322,z+s*.896,2.36,.325,.33)
    for(let i=0;i<4;i++)box(0xa16c49,x+.11,.516,z+s*(.716+.116*i),2.4,.075,.112)
    for(let j=0;j<3;j++)box(0x714931,x+.11,.689+j*.108,z+s*(1.16+j*.034),2.4,.1,.064,0,s*.31)
    solid(x+.11,z+s*1.085,2.4,.8)
    solid(x-1.32,z+s*1.26,.56,.46)
  }
  box(0x3d2a22,x+.39,2.795,z,.43,.172,.108)
  box(0xd2c7ac,x+.39,2.687,z,.71,.054,.35)
  box(0xffedbd,x+.39,2.648,z,.68,.032,.305)
  k.shadow(x,.097,z,4.9,4.9)
}

function gardenEdges(k){
  // Slender open-frame path lights at the outer shoulders of the paths.
  for(const [u,v] of [[514,535],[601,465],[676,656],[749,566],[887,657],[962,495],[1062,571],
    [1060,672],[1151,410],[1202,369],[1246,474],[1327,381],[1399,548],[1463,384]]){
    const x=X(u),z=Z(v)
    for(const h of [.129,.761])k.box(0x242d2b,x,h,z,.145,.064,.145)
    for(const s of [-1,1])for(const d of [-1,1])k.box(0x2b302d,x+s*.061,.449,z+d*.061,.019,.618,.019)
    k.box(0xfff3cc,x,.668,z,.092,.121,.092)
    k.solid(x,z,.14,.14)
  }
  const random=randomSource(833)
  for(const [u,v,b] of [[489,332,527],[583,323,741],[1063,200,1254],[1309,225,1498],[488,833,617],[696,888,1488]]){
    const x=X((u+b)/2),w=X(b)-X(u),z=Z(v)
    k.box(0x99988d,x,.271,z,w,.39,.68)
    k.box(0x615444,x,.478,z,w-.12,.04,.55)
    k.solid(x,z,w,.68)
    for(let i=0;i<w-.16;i+=.285){
      const tone=v===888&&i<7?[0x8a3534,0x703b37]:[0x5c853e,0x3f6c37]
      k.ell(tone[random()<.48?0:1],x-w/2+i+.15,.566+.06*random(),z+(random()-.5)*.196,.52,.33+random()*.18,.57)
    }
  }
}
export function hexGarden(k,tree){
  const map=typeof document==='undefined'?null:paint(1080,730,paintHexGarden)
  const lawn=new T.Mesh(new T.PlaneGeometry(33,24).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({map,color:map?0xffffff:0x307335}))
  lawn.position.set(1165.5,.08,498)
  lawn.name='创谷第二庭院 · 六角园路'
  k.group.add(lawn)
  for(const [u,v] of shelters)readingPod(k,X(u),Z(v))
  gardenEdges(k)
  for(const [u,v,h] of [[722,460,8],[897,342,7],[1153,619,7],[1425,756,11],[1491,837,7]]){
    const x=X(u),z=Z(v)
    tree(x,z,h);k.solid(x,z,.68,.68)
  }
  for(const v of [208,278,352,424,498,572,646,898]){
    const z=Z(v)
    k.box(0x975935,1182.36,.34,z,.58,.51,1.33)
    k.solid(1182.36,z,.58,1.33)
    if(v!==424&&v!==898)for(let i=-1;i<=1;i++)k.ell(i?0xbd4938:0x618039,1182.36,.72,z+i*.39,.51,.43,.49)
  }
}
