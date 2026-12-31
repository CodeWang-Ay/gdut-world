import {edge,offset,cos,sin,pi,arc,howFar} from './mesh.mjs'
const asphalt='#87847e',walk='#d3c5b4',line='#ede3cb',iron='#495655',base='#b59a85'
export function grounds(api){
  const {frame,group,box,beam,rod,prism,poly,path,disc,lanes,block,tree,palm}=api
  group('街道 · 先烈东路与先烈东横街')
  const street=[[-146,134],[-92,138],[-53,133],[25,119],[67,109],[119,96.5],[140,88],[149,76],[161,58],[162,-83],[151,-133]]
  path(street,19,.082,walk)
  path(street,13.3,.097,'#73787a')
  lanes.push([street,10])
  for(const side of [-1,1]){
    path(offset(street,side*6.13),.11,.108,line)
    path(offset(street,side*.13),.11,.106,'#dbc07d')
    path(offset(street,side*6.73),.24,.102,'#989a99')
    const tracks=offset(street,side*3.18)
    for(let i=0;i<tracks.length-1;i++)edge(tracks,i,(x,z,l,a)=>{
      for(let k=-l/2+3;k<l/2-1;k+=6){
        if(Math.abs(x+k*cos(a)-70)<9)continue
        box(x+k*cos(a),.106,z+k*sin(a),2.66,.01,.1,line,a)
      }
    })
  }
  // Outer pavement opposite the entrance and the two short stretches
  // of white median railing visible at either edge of the crossing.
  path([[33,129.58],[70,120.75],[112,110.6]],7.18,.083,'#c7bba8')
  frame(69,101,-.235,()=>{
    for(const side of [-1,1]){
      const rail='#e7e7dc'
      for(let j=0;j<4;j++){
        const x=side*(10.98+j*2.48)
        box(x,.24,7.33,.193,.255,.43,'#636866')
        rod(x,.668,7.33,.046,1.119,rail,8)
        for(const y of [.376,.94])box(x+side*1.24,y,7.33,2.49,.043,.036,rail)
        for(let k=0;k<9;k++){
          const u=x+side*(.5+k)*2.48/9
          const top=i=>[u+.105*cos(pi*i/5),1.042+.095*sin(pi*i/5),7.33]
          for(let i=0;i<5;i++)beam(top(i),top(i+1),.019,rail,5)
          for(const d of [-1,1])rod(u+d*.105,.665,7.33,.017,.76,rail,5)
        }
      }
    }
  })
  // Follow the bend of the campus frontage. The road in front of the gate is level.
  poly([[51,108],[89,99],[89,107],[51,116]],.1,'#73787a')
  for(const s of [-1,1])path([[52,112+s*.13],[86,103.9+s*.13]],.11,.113,'#dbc07d')
  for(let x=-128;x<126;x+=10){
    const z=x< -92?125+.07*(x+146):x< -53?129-.13*(x+92):x<25?124-.179*(x+53):110-.238*(x-25)
    if(x>44&&x<91)continue
    tree(x,z,4.15)
  }
  for(let z=-107;z<65;z+=11.3)tree(151.3,z,3.8)
  // Masonry piers and inset iron sections surrounding the garden and street.
  group('沿街围墙')
  function fence(p,open=false){
    for(let i=0;i<p.length-1;i++)edge(p,i,(x,z,L,a)=>frame(x,z,a,()=>{
      const count=Math.ceil(L/5.5),span=L/count
      for(let j=0;j<=count;j++){
        const u=-L/2+j*span
        box(u,1.12,0,.41,2.25,.41,base)
        box(u,2.27,0,.50,.088,.5,line)
      }
      if(open){
        box(0,.34,0,L,.68,.31,'#cbb4a0')
        for(const y of [.76,1.93])box(0,y,0,L,.067,.067,iron)
        for(let t=-L/2+.12;t<L/2;t+=.265)box(t,1.362,0,.038,1.314,.04,iron)
      }else box(0,1,0,L,2,.23,'#d7cbba')
    }))
  }
  fence([[-143,121],[-104,125]])
  fence([[-91,125],[-54,120],[23,106],[49.49,105.665]],true)
  fence([[86,96.9],[116,89.7],[133,80],[143,65],[144,13],[144,-56],[140,-102],[131,-133]],true)
  fence([[-143,121],[-123,27],[-105,-65],[-76,-71],[-72,-84],[30,-84],[32,-61],[89,-61],[89,-109],[65,-109],[65,-133],[131,-133]])
  group('校道 · 正门前场')
  // The central threshold connects the carriageway and the garden. Keep its axis clear.
  frame(69,101,-.235,()=>{
    box(0,.042,-6.8,19.5,.116,24.8,'#99958c')
    for(let side of [-1,1])box(side*9.16,.108,-6,.187,.018,20,'#e3dcca')
  })
  const apron=[[43,87],[43,50],[47,38],[71,28],[119,55],[122,64],[99,66],[77,66],[76,90],[52,97]]
  poly(apron,.074,'#bcb4a9')
  api.keep(apron,.4)
  // Pass the east end of the staff residence before turning back to the west gate.
  const main=[[65,92],[65,69],[62,55],[57,49],[28,43],[-32,32],[-70,35],[-75,41],[-76,55],[-78,68],[-85,78],[-88,89],[-100,122]]
  const back=[[-32,32],[-35,27],[-34,14],[-29,-9],[-24,-16],[21,-14],[46,-12],[81,-6],[92,-8],[96,-17],[96,-84],[96,-107]]
  let level=.057
  function road(p,width,c=asphalt){
    level+=.002
    // Keep every verge below the narrowest side road at junctions.
    path(p,width+2,.053,walk)
    path(p,width,level,c)
    for(const s of [-1,1])path(offset(p,s*(width*.5-.15)),.11,level+.001,line)
    lanes.push([p,width/2+1])
  }
  road([[-34,14],[-42,-39],[-59,-48],[-72,-49],[-81,3],[-90,37],[-99,42],[-107,79],[-119,117]],5)
  road([[-59,-48],[-32,-51],[-31,-72],[10,-72],[12,-22],[14,-15]],3.8)
  road([[-31,-59],[-10,-59],[-5,-47],[-9,-18]],3.2)
  road([[21,-14],[29,-17],[31,-58]],3)
  road([[95,-16],[116,-18],[136,-19],[137,36],[143,36]],4.3)
  road([[96,-61],[98,-103],[128,-103],[138,-100]],5.6)
  road([[97,-40],[37,-40]],3.1,walk)
  road([[-81,3],[-100,-3],[-110,-15],[-116,17],[-111,38],[-85,48],[-76,47]],4.3)
  road([[-76,47],[-36,41],[-25,35]],4.1)
  road(back,7.15)
  road(main,7.9)
  // Add a matching paved strip over the parking apron through the turn.
  path(main.slice(0,6),7.9,.089,asphalt)
  for(const s of [-1,1])path(offset(main.slice(0,6),3.79*s),.11,.093,line)
  group('路灯与花园步道')
  const garden=[[67,83],[79,81],[90,74],[103,79],[112,74],[122,66],[133,57],[136.5,38.45]]
  const link=[[82,80],[87,70],[94,65],[97,54]]
  for(const lane of [garden,link,[[87,70],[105,66],[123,66]]]){
    path(lane,2.46,.081,'#cab79b')
    for(const side of [-1,1])path(offset(lane,1.13*side),.123,.084,'#a88a6d')
    lanes.push([lane,1.27])
  }
  for(const [x,z] of [[104,78],[87,70]]){
    disc(x,z,3.06,.097,'#e4ccaa',24)
    api.ring(x,z,2.53,.14,.1,'#b58264',24)
    block(x,z,6,6)
  }
  for(const [x,z,a] of [[84,74,-1.2],[107,80,-.59],[117,71,-.7],[-8,43,.14],[20,48,.16],[41,51,.215]]){
    frame(x,z,a,()=>{
      for(const u of [-.74,.74]){box(u,.32,0,.115,.536,.49,iron);box(u,.672,.23,.085,.7,.064,iron)}
      for(let i=-2;i<=2;i++)box(0,.59,i*.103,1.93,.056,.088,'#a9764a')
      for(let i=0;i<3;i++)box(0,.727+.14*i,.203,1.93,.111,.064,'#a9764a')
    })
  }
  for(const [x,z] of [[44,81],[87,84],[94,90],[109,83],[128,62],[134,53],[128,67],[54,85],[32,49],[19,48],[4,45],[-13,43],[-27,39],[-57,41],[-40,17]])tree(x,z,4.18)
  for(const [x,z] of [[126,83],[129,78],[50,78],[52,73]])palm(x,z,7.4)
  for(const p of [main,back])for(let i=1;i<p.length-1;i+=2){
    const [x,z]=offset(p,5.02)[i]
    if(lanes.some(([lane,w])=>lane!==p&&howFar([x,z],lane)<w))continue
    rod(x,2.54,z,.072,4.99,iron,8,.045)
    rod(x,5.177,z,.22,.35,'#f8e3ba',8,.31)
    rod(x,5.43,z,.369,.16,iron,8,.027)
  }
}
