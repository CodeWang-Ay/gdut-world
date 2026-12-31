import * as T from 'three'
import {plate,stalls} from './canteenCounters.js'

// All distances are from the doorway. Park the folding leaves by the jambs
// to keep the walkable centre clear on both the inward and outward routes.
export function entryPortico({kit,ink,text,block,sheer}){
  const {box,out,pole,card}=kit
  const frame=0x292526,brass=0xd7ad75
  const panel=ink('一饭 · 入口灯箱',1536,208,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,0)
    g.addColorStop(0,'#f8edda');g.addColorStop(.53,'#fffef2');g.addColorStop(1,'#94c4d4')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    // Miniature of the long, stepped college buildings on the east of the header.
    for(let i=0;i<3;i++){
      const x=895+i*191,y=85-i*23
      c.fillStyle='#d2c8b4';c.fillRect(x,y,259,180)
      c.fillStyle='#fbf6e5';c.fillRect(x-16,y-7,285,12)
      for(let j=0;j<4;j++){
        c.fillStyle='#647c80';c.fillRect(x,y+13+j*34,236,18)
        c.fillStyle='#fffdf3';c.fillRect(x-8,y+31+j*34,255,5)
      }
      for(let j=0;j<8;j++)c.fillRect(x+j*33,y,5,153)
    }
    for(let i=0;i<25;i++){
      c.fillStyle=['#697849','#4b744c','#93a250'][i%3]
      c.beginPath();c.arc(836+i*31,197,22+13*Math.sin(i*4),0,2*Math.PI);c.fill()
    }
    text(c,'广工东一（1）楼食堂',461,109,73,'#5b332c',900)
  })
  const entrance=ink('一饭 · 入口',448,128,(c,w,h)=>{
    c.clearRect(0,0,w,h)
    c.shadowColor='#3e0906';c.shadowBlur=5;c.shadowOffsetY=4
    text(c,'入　口',w/2,65,96,'#f42618',900)
  },{alphaTest:.3})
  out(0x823726,0,5.12,0,6.94,1.17,.38)
  card(panel,0,5.12,.2,6.22,.887)
  card(sheer,0,4.218,0,5.99,.627)
  card(entrance,0,4.21,.11,1.93,.55)
  for(const y of [3.89,4.54])out(frame,0,y,0,6.06,.087,.16)
  for(const x of [-2.98,-1.1,1.1,2.98])out(frame,x,4.218,0,.063,.614,.15)
  const poster=ink('一饭 · 门前菜品海报',384,704,(c,w,h)=>{
    c.fillStyle='#f8e7ca';c.fillRect(0,0,w,h)
    c.fillStyle='#a53126';c.fillRect(0,0,w,98)
    text(c,'一楼美食',w/2,50,52,'#fff4df')
    stalls.slice(0,3).forEach(({food,price,dish},i)=>{
      const y=196+i*197
      plate(c,94,y,81,dish)
      text(c,food,267,y-23,33,'#5d2e26')
      text(c,'¥ '+price,266,y+32,49,'#b82718')
    })
  })
  for(const s of [-1,1]){
    out(0x973b2b,s*3.345,3.42,0,.693,4.44,.216)
    out(frame,s*2.997,2.55,0,.125,2.7,.2)
    // The paired glass doors fold out at a right angle, with full-height pulls.
    for(const dx of [2.928,3.072]){
      const x=s*dx
      card(sheer,x,2.527,.664,1.29,2.64,Math.PI/2)
      for(const y of [1.241,3.824])out(frame,x,y,.664,.075,.089,1.33)
      for(const z of [.028,1.296])out(frame,x,2.53,z,.075,2.64,.064)
    }
    pole(brass,s*2.79,2.456,1.172,.052,1.58,.052)
    for(const y of [1.79,3.12])out(brass,s*2.86,y,1.172,.158,.043,.05)
    block(s*3,.653,.384,1.31)
    out(frame,s*4.22,2.49,.157,1.002,1.797,.076)
    card(poster,s*4.22,2.49,.2,.941,1.719)
    // The waiting seats face the street, against the black window grid.
    for(let i=0;i<5;i++){
      const x=s*(5.36+i*.666),col=[0xe09a3b,0xb95b34,0xab9980,0x986045,0xd27939][i]
      out(col,x,1.661,.591,.54,.069,.494)
      out(col,x,1.925,.342,.526,.48,.064,0,-.137)
      for(const dx of [-.197,.197])for(const z of [.404,.78])pole(frame,x+dx,1.411,z,.032,.449,.032)
    }
    block(s*6.692,.557,3.227,.598)
    const x=s*6.692
    pole(frame,x,5.322,1.57,.039,.787,.039)
    pole(brass,x,4.945,1.57,.18,.144,.18)
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,u=Math.cos(a),v=-Math.sin(a),y=4.94+(i%2-.5)*.134
      out(brass,x+.237*u,y,1.57+.237*v,.474,.029,.029,a)
      box(0xffde90,x+.477*u,y,1.57+.477*v,.138,.136,.136,a,.53,.65)
    }
  }
}

// Coordinates in the canteen frame, measured from the main doorway.
// Each row specifies the columns reached by one strip of the roof grid.
export function canteenRoof({out,box,tube}){
  const rim=0xddd1b2,beam=0x514e43
  const spans=[[6,8],[6,8],[6,8],[6,12],[6,12],[0,12],[0,12],[2,16],[2,16]]
  const X=i=>-24+i*3,Z=j=>-36+j*3.35
  for(let j=0;j<spans.length;j++){
    const [l,r]=spans[j],z=Z(j)
    for(let i=l;i<=r;i++){
      out(beam,X(i),11.93,z+1.675,.19,.34,3.37)
      if(i===l||i===r||j%3===0&&i%2===0)
        out(beam,X(i),11.42,z,.23,.88,.23)
    }
    out(beam,(X(l)+X(r))/2,12.13,z,X(r)-X(l)+.25,.25,.21)
  }
  out(beam,X(9),12.13,Z(9),42.25,.25,.21)
  for(const i of [2,6,10,14,16])out(beam,X(i),11.45,Z(9),.23,.88,.23)
  // Kitchen roof, enclosed plant court and louvred mechanical housings.
  out(0xc7b991,-19.6,11.43,-36,21.4,.22,15.8)
  for(const x of [-30,-9.2])out(rim,x,11.83,-36,.38,.73,15.8)
  for(const z of [-43.77,-28.25])out(rim,-19.6,11.83,z,21.4,.72,.39)
  for(let j=0;j<6;j++)box(0xb8aa8c,-19.6,11.55,-42+j*2.5,20.4,.021,.045)
  out(0x958b73,-16.3,11.28,-23.88,14.7,.4,7.6)
  for(const x of [-14,-11])for(const z of [-25.8,-22.5]){
    out(0xbbb7a6,x,11.96,z,2.74,.94,2.81)
    tube(0x514f49,x,12.47,z,2.15,.12,2.15)
    tube(0xbeb6a1,x,12.55,z,.5,.09,.5)
    for(let i=0;i<4;i++)box(0x88857c,x,12.54,z,2.04,.04,.12,i*Math.PI/4)
  }
  for(const [x,z,w,d,y] of [[-4.6,-40,7,6,11.38],[-28,-16.35,6.4,8,11.06],[-26,-5.7,10,10.6,11.06],[21,-2.8,6.5,5.6,11.06]]){
    out(0xaba592,x,y+.66,z,w,1.33,d)
    out(0x515457,x,y+1.39,z,w+.34,.17,d+.31)
    for(let j=1;j<10;j++)box(0x727675,x,y+1.5,z+d*(j/10-.5),w,.055,.071)
  }
  for(const [x,z,w,d] of [[5,-31,10,3],[15,-24,4.9,4.8],[20,-20,4.6,4.1],[24,-16,3,3]]){
    out(0xbbae93,x,11.28,z,w,.46,d)
    out(rim,x,11.57,z-d/2,w,.53,.31)
    out(rim,x+w/2,11.57,z,.32,.53,d)
  }
}

// Continuous lettering across the curved fascia, with UVs along the arc.
export function cornerShop(group,kit,ink,text){
  const {card,out}=kit
  const gold=ink('一饭 · 弧形店招',1792,128,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#efc084');g.addColorStop(1,'#c99261')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    c.shadowColor='#612c23';c.shadowBlur=5;c.shadowOffsetY=4
    const label='广  工  东  一（1）楼  食  堂'
    text(c,label,w/2+2,h*.55,103,'#791826',900)
    c.shadowColor='transparent'
    text(c,label,w/2,h*.51,103,'#d52339',900)
  })
  const start=.444,arc=.86
  const geometry=new T.CylinderGeometry(15,15,.85,40,1,true,start,arc)
  const band=new T.Mesh(geometry,gold)
  band.position.set(15,5.99,-12)
  band.name='一饭 · 弧形店招'
  group.add(band)
  const logo=ink('肯德基 · KFC',512,512,(c,w,h)=>{
    c.fillStyle='#fffaf2';c.fillRect(0,0,w,h)
    c.fillStyle='#bb1028'
    for(const x of [12,426])c.fillRect(x,10,74,490)
    c.strokeStyle=c.fillStyle='#251f22';c.lineWidth=12;c.lineCap='round';c.lineJoin='round'
    const stroke=d=>c.stroke(new Path2D(d))
    stroke('M148 166 Q122 100 181 67 Q252 11 334 64 Q388 92 362 174 L345 132 Q333 131 318 94 Q273 121 212 99 L183 130 Z')
    stroke('M158 168 Q120 149 142 215 L168 232 Q191 309 233 315 M354 168 Q392 149 370 215 L344 232 Q321 309 279 315')
    for(const x of [169,268]){
      c.strokeRect(x,153,77,48)
      c.fillRect(x+28,170,24,10)
    }
    stroke('M248 168 L266 168 M245 201 Q227 232 264 220 M198 251 Q220 223 256 235 Q286 223 314 251 M218 256 Q257 286 294 256 M232 282 L256 331 L280 282')
    c.fill(new Path2D('M171 314 L255 337 L342 314 L342 367 L268 350 L300 399 L270 399 L254 359 L238 399 L211 399 L241 350 L171 367Z'))
    c.font='italic 900 107px Georgia,serif';c.textAlign='center';c.fillText('KFC',256,488)
  })
  const a=.382,point=(a,r)=>[15+Math.sin(a)*r,-12+Math.cos(a)*r]
  const [x,z]=point(a,15.2)
  out(0x46272b,x,5.81,z,1.99,2.03,.34,a)
  const [u,v]=point(a,15.39)
  card(logo,u,5.81,v,1.93,1.97,a)
  // One window graphic spans several glass panels behind the mullions.
  const decal=ink('肯德基 · 橱窗贴画',1024,384,(c,w,h)=>{
    c.clearRect(0,0,w,h)
    const oval=(x,y,r,s,color)=>{
      c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,s,0,0,2*Math.PI);c.fill()
    }
    c.save();c.translate(344,202);c.rotate(-.19)
    oval(0,0,183,171,'#a50e2c')
    for(let i=0;i<9;i++){
      const x=i*23-92,y=-42-47*Math.sin(i*.39)
      oval(x,y,29,36,'#ad5220');oval(x-2,y-7,26,30,'#ffbb4d')
    }
    c.fillStyle='#fff6db'
    c.fill(new Path2D('M-127 -48 H127 L92 132 H-92Z'))
    c.fillStyle='#b1142a'
    c.fill(new Path2D('M-124 -48 H-84 L-62 132 H-90Z M124 -48 H84 L62 132 H90Z'))
    text(c,'KFC',0,40,61,'#281b1b',900)
    c.restore()
    c.save();c.translate(750,221);c.rotate(.12)
    c.fillStyle='#bb1730';c.fillRect(45,-112,120,204)
    c.fillStyle='#fff1df';c.fillRect(34,-126,143,23);c.fillRect(113,-188,14,69)
    text(c,'KFC',105,-58,49,'#fff1df',900)
    for(let i=0;i<13;i++){
      c.fillStyle=i%2?'#ffd36a':'#f9ac32'
      c.fillRect(i*13-140,-96-40*Math.cos(i*2),12,153)
    }
    c.fillStyle='#d61c32'
    c.fill(new Path2D('M-152 -28 Q-65 9 25 -28 L4 112 H-128Z'))
    text(c,'KFC',-62,51,52,'white',900)
    c.restore()
    for(const [x,y] of [[70,184],[102,121],[561,64],[942,250],[532,295]]){
      c.fillStyle='#ffce5e';c.fillRect(x,y,33,7);c.fillRect(x+13,y-13,7,33)
    }
  },{alphaTest:.37})
  const mural=new T.Mesh(new T.CylinderGeometry(12.027,12.027,3.02,36,1,true,3*Math.PI/32,9*Math.PI/32),decal)
  mural.position.set(15,3.57,-12);group.add(mural)
  // Two rows of printed offers below the yellow breakfast strip. Keeping
  // them on a single curved sheet lets the vertical bars separate the menus.
  const offers=ink('肯德基 · 早餐橱窗',768,672,(c,w,h)=>{
    c.fillStyle='#751e23';c.fillRect(0,0,w,h)
    c.fillStyle='#fad77a';c.fillRect(0,0,w,157)
    text(c,'KFC',125,76,84,'#ae1f26',900)
    text(c,'早餐',381,77,87,'#613425',900)
    text(c,'5',604,80,137,'#c21a22',900)
    text(c,'元起',700,94,38,'#8c2921')
    for(let n=0;n<6;n++){
      c.save();c.translate(256*(n%3)+128,Math.floor(n/3)*270+286)
      c.fillStyle='#fff6dd';c.fillRect(-119,-119,238,236)
      c.fillStyle='#d1223e';c.fillRect(28,-79,58,101)
      c.fillStyle='#fff';c.fillRect(22,-88,69,14);c.fillRect(60,-109,7,21)
      text(c,'KFC',57,-43,21,'#fff')
      if(n%3===1){
        for(let i=0;i<5;i++){
          c.beginPath();c.ellipse(-52+(i%3)*39,-42+31*Math.floor(i/3),29,26,i,0,Math.PI*2)
          c.fillStyle=i%2?'#b55317':'#ee9b38';c.fill()
        }
      }else{
        const layers=['#ec9e37','#86a139','#893b26','#ffc344',n%2?'#9d351e':'#d97931','#f4ac46']
        for(const [i,color] of layers.entries()){
          c.fillStyle=color;c.beginPath()
          c.roundRect(-91,-69+17*i,126,i===0?32:19,i===0?[30,30,2,2]:9);c.fill()
        }
      }
      text(c,n<3?'¥ 10':'¥ 15',0,75,43,'#a71d25',900)
      c.restore()
    }
  })
  const menu=new T.Mesh(new T.CylinderGeometry(12.031,12.031,3.28,12,1,true,0,3*Math.PI/32),offers)
  menu.position.set(15,3.3,-12);group.add(menu)
}
