import * as T from 'three'
import {paint,grain,randomSource} from './materials.js'
import {hallKit} from './campusHallKit.js'

// Bearings are measured from local +Z towards +X. Keep the oval road at
// r=90 clear. The grandstand and service wing occupy separate short arcs.
const tau=2*Math.PI,field=67.4,rim=82.5
// The high canopy is on the northwest arc. The shorter southeast wing
// includes an extra white bay at its south end, offset from its roof axis.
const main=-2.215,wing=.865
const point=(a,r,y)=>[Math.sin(a)*r,y,Math.cos(a)*r]
const white=0xf5f3e9,stone=0xc1bfb5,slate=0x435456,glass=0x28606a,teal=0x167762

function turf(){
  const rand=randomSource(901)
  return paint(1536,1536,(c,w,h)=>{
    c.save()
    c.translate(w/2,h/2)
    c.scale(w/166,h/166)
    function circle(r,fill){
      c.beginPath();c.arc(0,0,r,0,tau)
      if(fill){c.fillStyle=fill;c.fill()}
    }
    function ring(r,width,color){
      circle(r);c.strokeStyle=color;c.lineWidth=width;c.stroke()
    }
    function patch(x,z,r,color){
      const g=c.createRadialGradient(x,z,0,x,z,r)
      g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
      c.fillStyle=g;c.fillRect(x-r,z-r,r*2,r*2)
    }
    // Weathered perimeter paving, expansion joints and drainage channels.
    // Correlated stains and worn high spots instead of repeated paving tiles.
    // Bake into the same map as the turf so the apron costs no extra draw.
    const image=c.createImageData(w,h),data=image.data
    const noise=Float32Array.from({length:256*256},()=>rand()-.5)
    function sample(x,y){
      const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j
      const a=(i&255),b=(i+1)&255,m=(j&255)*256,n=((j+1)&255)*256
      return ((1-u)*noise[m+a]+u*noise[m+b])*(1-v)+((1-u)*noise[n+a]+u*noise[n+b])*v
    }
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const dx=(i-w*.5)*166/w,dz=(j-h*.5)*166/h,r2=dx*dx+dz*dz
      if(r2>rim*rim||r2<(field-.1)**2)continue
      const f=sample(i/66,j/66)+.47*sample(i/28,j/28)+.31*sample(i/13,j/13)+.18*sample(i/6,j/6)
      const v=83+f*51+(f>.24?18:0)+rand()*7
      const k=4*(i+w*j)
      data[k]=v+4;data[k+1]=v+1;data[k+2]=v-3;data[k+3]=255
    }
    c.putImageData(image,0,0)
    circle(rim);c.clip()
    for(let i=0;i<96;i++){
      c.rotate(tau/96);c.fillStyle='#39373270';c.fillRect(-.036,68,.072,15)
    }
    ring(81.9,.32,'#d9d4bd');ring(80.9,.17,'#494944')
    ring(69.8,.19,'#40443e');ring(68.4,1.55,'#cdccc1')
    // The aerial shows a continuous outfield with circular mower passes
    // and a lighter worn belt. No athletics lanes or football markings.
    const lawn=c.createRadialGradient(0,0,0,0,0,field)
    for(const [r,col] of [[0,'#63a82b'],[.43,'#6bae2e'],[.69,'#7bb034'],[.89,'#92af40'],[1,'#91a449']])
      lawn.addColorStop(r,col)
    circle(field,lawn);c.clip()
    for(let i=0;i<680;i++){
      const x=rand()*140-70,z=rand()*140-70
      patch(x,z,rand()*10+1.5,['#e8cf721e','#417f2621','#bee46323'][i%3])
    }
    for(let i=0;i<110;i++){
      const a=rand()*tau,r=field-2-rand()*13
      patch(r*Math.sin(a),r*Math.cos(a),2+rand()*6,i%3?'#ddbe8049':'#34762e41')
    }
    for(let i=1;i<109;i++){
      const r=i*.62,alpha=.008+.032*(i/108)**2
      ring(r,.62,i%2?'rgba(232,233,153,'+alpha+')':'rgba(43,93,30,'+alpha+')')
    }
    // The prepared square runs north-south, independently of the stands.
    c.fillStyle='#c5ad71b8';c.fillRect(-5.6,-11,11.2,22)
    c.fillStyle='#809443ac';c.fillRect(-3.8,-9.9,7.6,19.8)
    for(let i=0;i<270;i++)patch(rand()*11-5.5,rand()*22-11,rand()*.8+.4,i%2?'#eacf832c':'#708c4022')
    for(const end of [-1,1]){
      c.fillStyle='#f3e8ccc2'
      c.fillRect(-1.3,end*10.06,2.6,.09)
      c.fillRect(-1.83,end*8.84,3.66,.09)
      for(const side of [-1,1])c.fillRect(side*1.31,end*8.84,.08,end*1.8)
    }
    ring(field-.2,.22,'#e9e3c6a8')
    c.restore()
    grain(c,w,h,rand,15)
  })
}

// Variable elevations form the vaulted roof. A variable radius lets the
// straight chord of the service building meet the curved outside wall.
function curvedSurfaces(group){
  const xyz=[],rgb=[],indices=[],color=new T.Color()
  const at=(value,t)=>typeof value==='function'?value(t):value
  function strip(a,b,r0,y0,r1,y1,c){
    const n=Math.ceil((b-a)/.022)
    color.set(c)
    for(let i=0;i<=n;i++){
      const u=a+(b-a)*i/n,j=xyz.length/3
      xyz.push(...point(u,at(r0,u),at(y0,u)),...point(u,at(r1,u),at(y1,u)))
      rgb.push(color.r,color.g,color.b,color.r,color.g,color.b)
      if(i<n)indices.push(j,j+1,j+2,j+2,j+1,j+3)
    }
  }
  function finish(){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    geo.setIndex(indices);geo.computeVertexNormals()
    const shell=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
    shell.name='板球场 · 弧形看台与环场围墙'
    shell.userData.flightSurface=true
    shell.castShadow=shell.receiveShadow=true
    group.add(shell)
  }
  return {strip,finish}
}

function grandstand(k,strip){
  const a=main-.72,b=main+.72
  const rows=9,step=.81,rise=.408,front=68.9,back=front+rows*step
  const top=.6+rise*rows
  strip(a,b,field+.4,.19,front,.19,0x657d75)
  strip(a,b,front,.14,front,.6,white)
  strip(a,b,back,top,78.5,top,0xbcb7aa)
  strip(a,b,back,top,back,.14,stone)
  // Six ochre banks, two pale central sections and half-height aisle steps.
  const bay=(b-a)/8
  for(let j=0;j<8;j++){
    const lo=a+j*bay,hi=lo+bay,centre=j===3||j===4
    for(let i=0;i<rows;i++){
      const r=front+i*step,h=.6+i*rise
      strip(lo+.012,hi-.012,r,h,r,h+rise,0x9a897b)
      strip(lo+.012,hi-.012,r,h+rise,r+step,h+rise,centre?0xe9e4d6:0xeac5a0)
      const count=21
      for(let n=0;n<count;n++){
        const t=lo+.014+(bay-.028)*(n+.5)/count
        const end=j===0||j===7
        const tint=centre?0xe4dcd0:i===0||end&&i===2?0xe7ba31:end&&i<4?white:(n+j+i)%5?0xe39a59:0xeeb47d
        k.box(tint,...point(t,r+.45,h+rise+.16),.51,.15,.45,t)
        k.box(tint,...point(t,r+.66,h+rise+.27),.51,.33,.11,t,-.095)
      }
    }
    for(const t of [lo+.013,hi-.013]){
      k.line(0xd6d6ca,point(t,front,1.72),point(t,back,top+1),.045)
      for(let n=0;n<=3;n++)k.cyl(white,...point(t,front+n*step*3,1.14+3*n*rise),.08,1.03,.08)
    }
    if(!centre)strip(lo+.015,hi-.015,front-.11,.36,front-.11,.85,0xf5d044)
  }
  for(let j=0;j<=8;j++){
    const t=a+j*bay
    for(let n=0;n<2*rows;n++){
      const u=front+n*step/2,y=.6+n*rise/2
      strip(t-.012,t+.012,u,y,u,y+rise/2,0x676b66)
      strip(t-.012,t+.012,u,y+rise/2,u+step/2,y+rise/2,0xb0afa7)
    }
  }
  // Enclosed central pavilion. Keep the two side galleries open.
  const left=main-.248,right=main+.248
  strip(left,right,77.6,top,77.6,8.1,0xbdbcb5)
  strip(left,right,76.4,8.1,76.4,8.67,white)
  strip(left,right,76.4,8.1,78.3,8.1,0x909791)
  strip(left,right,77.4,8.67,77.4,11.65,glass)
  for(let i=0;i<26;i++){
    const t=left+(i+.5)*(right-left)/26
    k.box(i%4===1?0x599a9c:0x397885,...point(t,77.3,10.12),1.29,2.72,.08,t)
    k.box(0xc1d5d1,...point(t,77.19,10.13),.07,2.94,.1,t)
  }
  for(const d of [-.186,-.089,-.026,.026,.089,.186]){
    k.box(0xe9e4d8,...point(main+d,77.49,top+1.26),1.84,2.52,.1,main+d)
    k.box(0x374340,...point(main+d,77.4,top+1.15),1.54,2.3,.13,main+d)
  }
  // Splayed white eaves rise over the press box and descend at both ends.
  const roof=(t,r)=>5.58+8.9*Math.cos(1.97*(t-main))-.142*(r-75)
  const roofY=(r,dy=0)=>t=>roof(t,r)+dy
  const start=main-.805,end=main+.805
  const eave=72.8
  strip(start,end,eave,roofY(eave),82.35,roofY(82.35),0xbfc4c2)
  strip(start,end,eave,roofY(eave,-1.02),82.35,roofY(82.35,-1.02),0xd5dad4)
  for(const r of [eave,82.35]){
    strip(start,end,r,roofY(r,-1.06),r,roofY(r,.22),white)
    strip(start,end,r-.33,roofY(r,.22),r+.54,roofY(r,.22),white)
  }
  strip(start,end,81.75,.14,81.75,roofY(81.75,-.65),white)
  strip(start,end,81.55,.14,81.55,roofY(81.55,-.89),0x969892)
  strip(left,right,76.38,11.37,76.38,roofY(76.38,-.68),white)
  strip(left,right,76.38,11.37,77.5,11.37,0x8a918d)
  strip(start,end,81.78,1.44,81.78,3.14,0x4b6567)
  for(let i=0;i<=56;i++){
    const t=start+i*(end-start)/56
    k.line(i%4?0xaeb5b3:white,point(t,eave,roof(t,eave)+.04),point(t,82.35,roof(t,82.35)+.04),i%4?.037:.094)
    if(i%4)continue
    const h=roof(t,77.9)-.67
    k.column(white,...point(t,77.9,h*.5),.69,h,.69)
    k.line(white,point(t,77.9,h-1.4),point(t,eave+.1,h+.42),.22)
    k.out(white,...point(t,81.86,1.88),.4,3.55,.52,t)
  }
  for(const r of [74.8,76.6,78.4,80.2])strip(start,end,r,roofY(r,.04),r+.09,roofY(r+.09,.04),0x909a9b)
  // Alternating raised cover panels on the two outer roof bays.
  for(const side of [-1,1])for(let i=0;i<4;i++){
    const t=main+side*(.38+i*.087),r=i%2?77.1:74.1
    strip(t-.03,t+.03,r,roofY(r,.12),r+1.42,roofY(r+1.42,.12),0xe2e4df)
  }
  for(const side of [-1,1]){
    const t=main+side*.72
    k.line(white,point(t,68.4,1.2),point(t,76.8,top+.8),.24)
    const u=main+side*.805
    k.line(white,point(u,68.2,.68),point(u,eave,roof(u,eave)),.35)
    k.line(white,point(u,eave,roof(u,eave)),point(u,82.35,roof(u,82.35)),.36)
    const lo=Math.min(t,u),hi=Math.max(t,u)
    strip(lo,hi,68.2,.64,eave,roofY(eave),white)
    strip(lo,hi,68.2,.17,68.2,.64,stone)
    for(let i=0;i<6;i++){
      const r=69+i*1.22
      k.out(white,...point(t,r,.17+(r-68.2)*.31),.42,(r-68.2)*.62,1.22,t)
    }
  }
}

function serviceBuildings(k,strip){
  const lo=wing-.39,hi=wing+.365,start=lo-.166,axis=(start+hi)/2
  const chord=t=>62.4/Math.cos(t-axis)
  function block(a,b,r,h,roof,frontYaw){
    strip(a,b,r,.14,r,h,0xe6e5db)
    strip(a,b,r,h,81.85,h,roof)
    strip(a,b,81.85,h,81.85,.14,white)
    // Only the taller bay needs an end wall along the shared roof seam.
    for(const t of a===lo?[b]:[a,b]){
      k.out(white,...point(t,(r(t)+81.85)/2,(h+.14)/2),.25,h-.14,81.85-r(t),t)
      if(t!==lo)k.box(0x40565b,...point(t+(t===a?-.002:.002),75,2.23),.084,1.32,3.05,t)
    }
    const n=Math.ceil((b-a)*81/5)
    for(let i=0;i<n;i++){
      const t=a+(i+.5)*(b-a)/n
      function opening(radius,yaw){
        k.box(i%4?glass:slate,...point(t,radius,i%4?2.37:1.55),i%4?2.61:1.74,i%4?1.31:2.8,.12,yaw)
        k.box(white,...point(t,radius,2.38),.09,1.37,.16,yaw)
      }
      opening(r(t)-.04,frontYaw??t)
      if(frontYaw===undefined)opening(81.9,t)
    }
    for(const radius of [r,()=>81.85]){
      strip(a,b,radius,h-.23,radius,h+.32,white)
      strip(a,b,t=>radius(t)-.14,h+.32,t=>radius(t)+.14,h+.32,white)
    }
  }
  // The pale corrugated extension meets the low end of the grandstand.
  const a=main-1.12,b=main-.73
  block(a,b,()=>69.1,4.91,0xd9ca9f)
  for(let i=0;i<=32;i++){
    const t=a+i*(b-a)/32
    k.box(i%4?0xcabe99:white,...point(t,75.5,4.99),i%4?.08:.21,.13,12.6,t)
  }
  for(const r of [73,78])strip(a,b,r,5.06,r+.14,5.06,white)
  // Opposite low service block with a weathered roof and staggered lights.
  block(lo,hi,chord,4.18,0xb4b8b6,axis)
  block(start,lo,chord,4.55,0xf2f1e8,axis)
  // The road side has a long low glazed band below the white fascia.
  strip(lo+.05,hi-.07,81.91,.15,81.91,1.71,0x304850)
  strip(lo+.05,hi-.07,81.91,1.71,82.24,1.71,0xd8e0df)
  strip(lo+.19,hi-.21,81.93,3.18,81.93,3.66,0x486771)
  for(let j=0;j<=18;j++){
    const t=lo+.05+(hi-lo-.12)*j/18
    k.box(j%3?0x879a9d:white,...point(t,81.94,.94),j%3?.085:.25,1.6,.13,t)
  }
  const rand=randomSource(341)
  for(let j=0;j<25;j++){
    const t=lo+(j+.5)*(hi-lo)/25
    const inner=chord(t)+.62,depth=81.6-inner
    k.box(0x8d9696,...point(t,inner+depth/2,4.21),.081,.065,depth,t)
    for(let i=0;i<5;i++){
      const paint=[0xb7b8b3,0xa3a8a6,0xc4c8c6,0xcfd0c7,0xbebfbb][Math.floor(rand()*5)]
      k.box(paint,...point(t,inner+(i+.5)*depth/5,4.19),2.1,.026,depth/5-.08,t)
    }
  }
  for(const side of [-1,1])for(let i=0;i<8;i++){
    const t=(side===1?lo:hi)+side*(.058+(i%3)*.062+(Math.floor(i/3)%2)*.03),r=71.6+4*Math.floor(i/3)
    k.out(0x344349,...point(t,r,4.35),1.52,.34,3.79,t)
    k.box(0x92c1d0,...point(t,r,4.55),1.06,.09,3.33,t)
  }
}

function equipment(k,strip){
  function screen(x,z,yaw,height,tint){
    k.out(tint,x,.28+height/2,z,2.24,height,.16,yaw)
    for(const sign of [-1,1]){
      const u=x+sign*1.08*Math.cos(yaw),v=z-sign*1.08*Math.sin(yaw)
      k.box(0x93b4a7,u,.27+height/2,v,.08,height+.22,.21,yaw)
      k.box(slate,u,.24,v,.14,.19,1.24,yaw)
    }
  }
  // Straight line on the southern outfield, separate from the stored
  // screens that follow the apron beside the service building.
  const yaw=-.255
  for(let i=-6;i<=6;i++)
    screen(-6+i*2.36*Math.cos(yaw),46-i*2.36*Math.sin(yaw),yaw,2.16,i%2?0x116858:0x128571)
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){
    const r=72.3+i*1.57,t=wing+.392+j*2.32/r
    screen(Math.sin(t)*r,Math.cos(t)*r,t,2.78,j%2?0x0b7564:0x19896d)
  }
  for(let i=0;i<5;i++){
    const t=wing+.439+i*.021
    k.box(i%2?0x74858a:0x879a9c,...point(t,78.12,.64),1.46,.98,2.91,t)
    k.box(0xc6c5b8,...point(t,78.12,1.2),1.52,.15,2.98,t)
  }
  // Green service booths and blue water drums on the dark apron.
  for(const t of [.04,wing-.69,main+.91,main-1.19]){
    k.out(0x216c56,...point(t,78.2,1.38),4.28,2.52,2.84,t)
    k.out(0x338467,...point(t,78.2,2.75),4.67,.25,3.14,t)
    k.box(0x93c1bd,...point(t,76.74,1.72),2.57,.94,.08,t)
  }
  for(const [t,r] of [[main-1.19,73],[main-1.29,79],[main-1.32,79],[main-1.35,79],[main-1.44,74],[wing-.66,74]]){
    k.column(0x1573c8,...point(t,r,1.22),1.87,2.12,1.87)
    for(const h of [.56,1.83,2.28])k.cyl(0x3594dc,...point(t,r,h),1.93,.09,1.93)
    k.column(0x245da3,...point(t,r,2.36),.64,.12,.64)
  }
  // The field edge is lower than the outside parapet.
  strip(0,tau,field,.14,field,.51,0xe7e3cd)
  strip(0,tau,field,.51,field+.82,.51,white)
  strip(0,tau,field+.82,.51,field+.82,.14,0x888c81)
  for(const [a,b] of [[main-1.13,main+.806],[wing-.56,wing+.365]]){
    strip(a,b,field-.12,.14,field-.12,.95,0x24544f)
    strip(a,b,field-.12,.95,field+.43,.95,0xd7dace)
    strip(a,b,field+.43,.95,field+.43,.14,0x345754)
  }
  for(const [a,b] of [[main+.81,wing-.56],[wing+.37,main-1.13+tau]]){
    strip(a,b,82.1,.14,82.1,.93,stone)
    strip(a,b,82.1,.93,rim,.93,white)
    strip(a,b,rim,.93,rim,.14,0xd1ccbb)
    for(let t=a+.022;t<b-.019;t+=.048){
      k.cyl(0x7f714b,...point(t,82.95,.49),.16,.96,.16)
      k.ell(0x88a445,...point(t,82.95,1.09),2.05,1.53,1.67,t)
      k.ell(0xb0c450,...point(t,82.95,1.41),1.63,1.18,1.32,t)
    }
  }
}
export function westStadium(scene,x,z){
  const k=hallKit(scene,'西区 · 圆形体育场',x,z)
  const lawn=new T.Mesh(new T.PlaneGeometry(166,166).rotateX(-Math.PI/2),
    new T.MeshLambertMaterial({map:typeof document==='undefined'?null:turf(),alphaTest:.45}))
  lawn.name='板球场 · 天然草坪与环场铺地'
  lawn.position.y=.14;lawn.receiveShadow=true
  k.group.add(lawn)
  const {strip,finish}=curvedSurfaces(k.group)
  grandstand(k,strip)
  serviceBuildings(k,strip)
  equipment(k,strip)
  finish()
  k.finish()
}
