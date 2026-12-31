// Positions in the middle court use the overhead photo's pixel coordinates.
const X=u=>1032+(u-35)*73/1080,Z=v=>534+(v-110)*30/455
const beds=[
  [[35,110],[1115,110],[1115,205],[940,205],[940,307],[880,281],[885,223],[879,162],[735,162],[702,201],[624,201],[566,146],[334,166],[304,223],[35,223]],
  [[355,221],[373,187],[485,179],[532,221]],
  [[715,221],[744,186],[860,186],[863,221]],
  [[707,233],[868,233],[856,291],[818,335]],
  [[35,253],[220,253],[241,361],[128,453],[35,454]],
  [[35,481],[129,479],[247,384],[302,397],[363,565],[35,565]],
  [[319,349],[364,278],[405,255],[542,256],[566,314],[598,387],[580,499],[495,531],[495,565],[385,565]],
  [[596,299],[618,256],[696,256],[785,355],[830,373],[896,316],[940,343],[940,379],[716,424],[634,386]],
  [[515,565],[515,544],[582,517],[650,544],[650,565]],
  [[670,565],[670,542],[716,463],[940,403],[940,565]]
]
const lamps=[[311,194],[351,151],[431,151],[502,139],[574,141],[646,195],[686,195],[761,158],[835,151],
  [485,197],[743,205],[855,242],[894,280],[770,254],[814,294],[402,279],[530,276],[540,305],[548,330],
  [694,274],[657,370],[784,361],[745,469],[621,550],[530,550],[292,429],[237,340],[941,217],[994,217],[1042,217],[1099,217]]
const groveLamps=[[1059,598],[1063,601],[1062,609],[1068,609],[1088,595],[1094,603],[1101,599],[1099,607]]
export function paintWestCourts(c){
  c.save()
  c.lineJoin='round'
  c.fillStyle='#85868b';c.fillRect(1032,534,73,30)
  function border(){
    c.strokeStyle='#aa8b67';c.lineWidth=.34;c.stroke()
    c.strokeStyle='#ffebc4';c.lineWidth=.16;c.stroke()
  }
  for(const [i,points] of beds.entries()){
    c.beginPath()
    for(const [u,v] of points)c.lineTo(X(u),Z(v))
    c.closePath();c.fillStyle=['#416b35','#718440','#69803d','#716539'][i]||'#497939'
    c.fill();border()
  }
  c.fillStyle='#b29c85';c.fillRect(X(940),Z(205),1105-X(940),564-Z(205))
  c.fillStyle='#785c3a';c.beginPath();c.ellipse(X(666),Z(284),2.45,1.36,.23,0,Math.PI*2);c.fill()
  // The southern court is predominantly gravel with curved green pockets.
  c.fillStyle='#adaea6';c.fillRect(1032,594,73,17)
  for(const d of [
    'M1032 594H1062C1058 598 1068 598 1073 596C1078 600 1063 601 1056 598S1041 600 1032 603Z',
    'M1032 607Q1048 598 1057 604Q1063 606 1061 611H1048Q1043 606 1032 609Z',
    'M1064 611Q1064 602 1075 603T1097 601L1105 598Q1100 603 1096 605Q1103 606 1105 610C1092 605 1084 613 1075 608Q1067 605 1064 611Z',
    'M1089 594Q1087 600 1080 600Q1096 603 1099 594Z'
  ]){
    c.fillStyle='#469148';c.fill(new Path2D(d))
  }
  c.beginPath();c.moveTo(1062.5,612);c.bezierCurveTo(1064,605,1059,602,1060,600)
  c.bezierCurveTo(1061,597,1074,597,1077,593)
  c.moveTo(1061,601);c.bezierCurveTo(1072,604,1086,602,1106,597)
  c.lineWidth=3.25;c.strokeStyle='#ffdda2';c.stroke()
  c.lineWidth=2.94;c.strokeStyle='#808383';c.stroke()
  for(const [x,z] of lightPositions()){
    const glow=c.createRadialGradient(x,z,0,x,z,1.6)
    glow.addColorStop(0,'#fff2b8cc');glow.addColorStop(1,'#ffc64700')
    c.fillStyle=glow;c.fillRect(x-1.6,z-1.6,3.2,3.2)
  }
  c.restore()
}
function lightPositions(){
  return lamps.map(([u,v])=>[X(u),Z(v)]).concat(groveLamps)
}
export function westCourts(k,grove){
  grove.push([X(636),Z(329),.65])
  for(const [x,z] of lightPositions()){
    k.cyl(0x524e40,x,.22,z,.29,.28,.29)
    k.cyl(0xfff3ce,x,.39,z,.31,.08,.31)
  }
  for(const [u,v,a] of [[282,302,-.39],[646,453,-.33]]){
    const x=X(u),z=Z(v)
    k.box(0xd4cbb8,x,.27,z,3.1,.38,4.1,a)
    k.box(0x645644,x,.49,z,2.45,.08,3.45,a)
    k.ell(0x36743b,x,.93,z,2.24,1.55,2.68,a)
    k.solid(x,z,3.35,4.15)
  }
  for(let i=0;i<10;i++)k.box(0xd9cdb7,X(463-i*i*.13),.115,Z(265+9*i),1,.07,.34,-.18+i*.05)
  for(const [u,v] of [[384,203],[438,202],[487,201],[767,205],[784,205],[834,203],[659,282],[671,270],[680,287],[784,260],[828,267],[820,285],[692,543],[709,536]]){
    const x=X(u),z=Z(v)
    k.ell(0x71963c,x,.59,z,1.04,1.12,1.04);k.solid(x,z,.85,.85)
    k.shadow(x,.1,z,1.7,1.7)
  }
  for(let i=0;i<31;i++)k.ell(i%3?0x396633:0x507940,X(319+19*i),.54,Z(123),1.33,1.13,1.15)
  k.box(0xb6966e,X(449),.14,Z(360),1.85,.12,1.65,-.28)
  for(const [u,v] of [[449,360],[253,489]]){
    k.box(0x94603d,X(u),.39,Z(v),1.53,.4,.62,-.28)
    k.solid(X(u),Z(v),1.56,.81)
  }
  // Two stepped seating banks separated by a level aisle.
  for(const x of [1093.4,1100]){
    for(let i=0;i<7;i++){
      const y=.24+i*.15
      k.box(0x997963,x+i*.69,y/2,550.8,.69,y,18.8)
      k.box(0xffe4ae,x+i*.69-.28,y+.02,550.8,.095,.04,18.8)
      if(i===2||i===5)for(const z of [543,549,556.8])k.box(0x664832,x+i*.69,y+.19,z,.67,.38,2.5)
    }
    k.solid(x+2.07,550.8,4.83,18.8)
  }
}
