import {randomSource,grain} from './materials.js'
import {arcade,stair,supports,first} from './canteenPlan.js'
import {plate,stalls,specialties} from './canteenCounters.js'

// Both rooms share the shell UVs, in metres from the south door. Bake the
// floor borders, light pools and furniture shadows into each room separately.
export function diningFloor(ink,upper){
  const rnd=randomSource(upper?343:144),scale=32
  let floor
  const material=ink(upper?'二楼 · 木纹地板':'一楼 · 瓷砖与排队线',57*scale,33*scale,(c,w,h)=>{
    floor=c;c.scale(scale,scale);c.translate(30,33)
    c.fillStyle=upper?'#99724a':'#b5aaa0';c.fillRect(-30,-33,57,33)
    if(upper){
      const colors=['#d6aa76','#dcaf78','#d0a26b','#d7a970','#dcad72','#e1b581']
      for(let i=0;i<228;i++)for(let j=-1;j<12;j++){
        const x=-30+i*.25,z=-33+j*3+(i%4)*.75
        c.fillStyle=colors[Math.floor(rnd()*6)];c.fillRect(x,z,.244,2.987)
        for(let k=0;k<8;k++){
          c.fillStyle=k%2?'#7f4e2118':'#fff9c42c'
          c.fillRect(x+rnd()*.22,z+rnd()*.3,.014,1+rnd()*1.68)
        }
      }
      c.fillStyle='#64452f'
      for(const z of [-7.32,-14.63])c.fillRect(-30,z,57,.2)
      for(const x of [-24,-16,-8,8,16,24])c.fillRect(x-.1,-14.5,.2,7.35)
    }else{
      for(let x=-30;x<27;x++)for(let z=-33;z<0;z++){
        c.fillStyle=['#e6dacf','#eaded0','#e8ddd2','#e1d7cc'][Math.floor(rnd()*4)]
        c.fillRect(x,z,.985,.985)
      }
      // Contrasting stone inlay along the service aisle and the main entrance.
      c.fillStyle='#403e40'
      c.fillRect(-30,-14.76,57,.19)
      for(const x of [-2.57,2.38])c.fillRect(x,-14.7,.19,14.7)
      for(let x=-29;x<26;x+=1.8){
        c.fillStyle='#d4a038';c.fillRect(x,-16.68,1.12,.062);c.fillRect(x,-15.41,1.12,.062)
        c.fillStyle='#387b81';c.fillRect(x+.1,-16.22,.46,.31)
        c.fillStyle='white';c.font='bold .27px sans-serif';c.fillText('←',x+.21,-15.98)
      }
    }
    const light=c.createLinearGradient(0,0,0,-19)
    for(const [p,col] of [[0,'#fffde986'],[.46,'#fffaff00'],[.77,'#25150e15'],[.94,'#ffdd8091'],[1,'#3d231591']])light.addColorStop(p,col)
    c.fillStyle=light;c.fillRect(-30,-33,57,33)
    grain(c,w,h,rnd,9)
  })
  function contact(x,z,w,d,shade='#261a1678'){
    floor.save();floor.translate(x,z);floor.scale(w,d)
    const g=floor.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0,shade);g.addColorStop(1,'#2a1a1100')
    floor.fillStyle=g;floor.fillRect(-1,-1,2,2);floor.restore()
  }
  return {material,contact}
}

export function diningCeiling(ink,upper){
  const rnd=randomSource(upper?993:442)
  return ink(upper?'二楼 · 木格吊顶':'一楼 · 拼色吊顶',1824,1056,(c,w,h)=>{
    c.scale(32,32);c.translate(30,33)
    c.fillStyle='#292629';c.fillRect(-30,-33,57,33)
    if(upper){
      for(const z of [-14.55,-6.68]){
        const d=z< -10?6.6:5.9
        c.fillStyle='#664431';c.fillRect(-30,z,57,d)
        for(let i=0;i<380;i++){
          c.fillStyle=['#ac7345','#a16940','#b67f50','#aa7041'][i%4]
          c.fillRect(-30+i*.15,z,.122,d)
        }
      }
      c.fillStyle='#f4e4c9';c.fillRect(-30,-18.54,57,2.25)
      for(let x=-29.9;x<27;x+=1.2){
        c.fillStyle='#a5b5b5';c.fillRect(x,-18.48,1.16,2.1)
        c.fillStyle='#eefaff';c.fillRect(x+.043,-18.43,1.07,2)
      }
    }else{
      for(let i=-30;i<27;i++)for(let j=-14;j<0;j++){
        const bay=j>=-7||j>=-11&&i< -7,corner=i>=16&&j>=-12
        if(!bay&&!corner)continue
        c.fillStyle=corner?'#ece4d8':(i+j)%2&&rnd()<.74?'#c28069':'#f1e9e1'
        c.fillRect(i+.023,j+.023,.954,.954)
      }
      // Bronze lattice above the booth seating, open services over the queue.
      for(let i=-3;i<=16;i+=.16){
        c.fillStyle='#63442b';c.fillRect(i,-14.8,.022,3.6)
      }
      for(let j=-14.8;j< -11.17;j+=.16)c.fillRect(-3,j,19,.022)
    }
    for(let x=-29;x<27;x+=3)for(const z of [-2.8,-6.7,-8.1,-14.2,-16.6]){
      const light=c.createRadialGradient(x,z,0,x,z,1.45)
      light.addColorStop(0,'#fff5cf60');light.addColorStop(1,'#fff3ce00')
      c.fillStyle=light;c.fillRect(x-1.45,z-1.45,2.9,2.9)
    }
    grain(c,w,h,rnd,6)
  })
}

// Lightboxes, air-conditioning cassettes, fittings and signs are batched
// with the room they belong to and use the same local height on both levels.
export function diningFitOut({upper,box,tube,card,people,ink,text,contact}){
  const bronze=0x69432c,dark=0x33292a,metal=0xab8252
  const ceiling=upper?5.51:5.66
  const {ell,line}=people
  const open=(x,z,r)=>!upper&&(
    (z+r>stair.end&&z-r<stair.start&&Math.abs(x-stair.x)<stair.width/2+r)||
    (z+r>arcade.top&&x-r<arcade.east&&x+r>arcade.west)||
    (x+r>16&&z+r> -12))
  const spot=(x,z,y)=>{
    tube(0xa68d76,x,y,z,.171,.048,.171)
    tube(0xffffff,x,y-.028,z,.128,.027,.128)
  }
  for(const z of [-2.4,-7.32,-11.12,-15.1]){
    const max=z< -12?26.86:z< -8?25:z< -5?23:19.5
    const cut=!upper&&z<stair.start&&z>stair.end
    const spans=upper&&z===-7.32?[[-29.9,-23.64],[-16.36,max]]:
      cut?[[-29.9,stair.x-stair.width/2],[stair.x+stair.width/2,15.95]]:
      !upper&&z>arcade.top?[[-29.9,arcade.west],[arcade.east,15.95]]:[[-29.9,max]]
    for(const [a,b] of spans){
      const x=(a+b)/2,w=b-a,t=upper?.72:.46
      box(dark,x,5.36,z,w,.42,t+.12)
      box(upper?0xffebcf:0xfff3ec,x,5.17,z,w,.39,t)
      for(const side of [-1,1])box(0xfff9da,x,5.32,z+side*(t+.13)/2,w,.04,.032)
      const n=Math.floor(w/1.14)
      for(let i=0;i<n;i++)spot(a+w*(i+.5)/n,z,4.974)
    }
  }
  // Counter aisle and exposed fire services.
  for(const [y,z,w,h,col] of [[5.39,-15.86,.34,.32,0x666363],[5.31,-16.46,.065,.065,0x94382a],[5.38,-17.13,.18,.15,0x3b3332]]){
    if(!upper)box(col,-1.5,y,z,56.9,h,w)
  }
  if(!upper){
    for(let x=-2.85;x<16;x+=1)box(0xb77549,x,5.555,-12.98,.071,.143,3.66)
    for(let z=-14.63;z< -11.2;z+=.83)box(0xc18a5c,6.42,5.512,z,18.6,.094,.082)
  }
  for(const x of [-26.5,-19.8,-12,-4,4,12,20])for(const z of [-4.72,-9,-12.72]){
    if(open(x,z,1.04)||x>19&&z> -6)continue
    const fan=upper?z===-12.72:z===-4.72||z===-9&&x<0
    if(fan){
      const tint=upper?0x50493d:0x188c91
      tube(0x554744,x,5.1,z,.046,.94,.046)
      tube(tint,x,4.62,z,.31,.22,.31)
      tube(0xfff5df,x,4.506,z,.19,.042,.19)
      for(let i=0;i<3;i++){
        const a=x*.31+i*Math.PI*2/3
        box(tint,x+.48*Math.cos(a),4.63,z-.48*Math.sin(a),.789,.042,.147,a,.13)
      }
    }else{
      const cy=ceiling-.135
      box(0xb9b1a8,x,cy+.048,z,1.27,.17,1.27)
      box(0xfffdf6,x,cy-.05,z,1.34,.068,1.34)
      for(let i=-4;i<=4;i++)box(0x998f83,x,cy-.09,z+i*.073,.645,.024,.04)
      for(const s of [-1,1]){
        box(0x514b47,x,cy-.09,z+s*.51,.96,.024,.094)
        box(0x514b47,x+s*.51,cy-.09,z,.094,.024,.96)
      }
    }
  }
  // Branched milk-glass chandeliers on 1F, grouped warm shades on 2F.
  function pendant(x,z){
    const y=4.36
    tube(bronze,x,(ceiling+y)/2,z,.036,ceiling-y,.036)
    tube(bronze,x,ceiling-.04,z,.205,.08,.205)
    tube(metal,x,y,z,.156,.13,.156)
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3+.34,dx=Math.cos(a),dz=Math.sin(a)
      const cy=y+(i%2?-.13:.09),cx=x+dx*.51,cz=z+dz*.51
      line(metal,[x,y,z],[cx,cy,cz],.017)
      if(upper){
        tube(bronze,cx,cy-.067,cz,.057,.134,.057)
        for(let k=0;k<4;k++)tube(0xffe6a4,cx,cy-.122-k*.058,cz,.155+k*.052,.061,.155+k*.052)
        tube(0xffffed,cx,cy-.33,cz,.257,.025,.257)
      }else ell(0xfff9cf,cx,cy,cz,.203,.203,.203)
    }
    contact(x,z,2.64,2.63,'#fff4ab35')
  }
  for(const z of [-2.97,-9.35])for(let x=-26;x<26;x+=6.5){
    if(open(x,z,.85)||x>=19&&z> -5||upper&&z===-9.35&&x===-19.5)continue
    pendant(x,z)
  }
  // Leave the centre of each illuminated sign clear when viewed from the queue.
  for(const x of [-25.2,-18,-10.8,3.6,10.8,18,25.2])pendant(x,-15.84)
  if(!upper)for(let x=-1.8;x<15;x+=2.45){
    tube(0x46302a,x,4.91,-12.56,.02,1.29,.02)
    for(let i=0;i<5;i++)tube(0xd95822,x,4.25-i*.062,-12.56,.112+.076*i,.064,.112+.076*i)
    tube(0xffeaad,x,3.958,-12.56,.378,.032,.378)
  }
  const poster=ink('柱贴 · 惜粮',192,480,(c,w,h)=>{
    c.fillStyle='#fffaec';c.fillRect(0,0,w,h)
    c.strokeStyle='#c05146';c.lineWidth=5;c.beginPath();c.arc(96,70,52,0,Math.PI*2);c.stroke()
    text(c,'食',96,69,68,'#b24035')
    c.fillStyle=upper?'#d5ddae':'#8ed3ec';c.fillRect(10,154,172,248)
    text(c,'光盘行动',96,203,35,'#1c5a5e')
    text(c,'珍惜粮食',96,247,26,'#1c5a5e')
    c.fillStyle='#faf6e0';c.beginPath();c.arc(96,307,62,0,Math.PI);c.fill()
    c.fillStyle='#976136';c.fillRect(68,369,56,8)
    text(c,'文明用餐',96,440,23,'#98312a')
  })
  for(const [x,z] of supports){
    if(!upper&&x>=16&&z> -12)continue
    box(upper?0xbf9367:0xefe1d5,x,3.38,z,.765,4.36,.765)
    box(0x64534b,x,1.31,z,.8,.22,.8)
    box(upper?bronze:0x6e5650,x,4.89,z,.8,.16,.8)
    for(const side of [-1,1]){
      for(const t of [-1,1])box(upper?bronze:metal,x+side*.38,3.14,z+t*.38,.029,3.6,.029)
      card(poster,x,3.34,z+side*.391,.5,1.25,side>0?0:Math.PI)
    }
    contact(x,z,1.16,1.16)
  }
  // Menu displays on the timber piers upstairs and on the stair enclosure
  // at eye level downstairs. Keep dishes and prices tied to the order dialog.
  const menu=ink('今日供应',880,480,(c,w,h)=>{
    c.fillStyle='#212626';c.fillRect(0,0,w,h)
    text(c,upper?'二楼  ·  风味餐厅':'一楼  ·  今日供应',w/2,65,53,'#ffdf9f')
    for(const [i,s] of (upper?specialties:stalls).slice(0,3).entries()){
      const u=143+296*i
      plate(c,u,233,110,s.dish)
      text(c,s.food,u,386,37,'#fffdf3')
      text(c,'¥ '+s.price,u,442,39,'#ffcb62')
    }
  })
  for(const s of [-1,1]){
    if(upper){
      const x=8*s-s*.427
      box(dark,x,3.85,-7.32,.08,.711,1.25)
      card(menu,x-s*.041,3.85,-7.32,1.188,.648,-s*Math.PI/2)
    }else{
      const x=stair.x+s*(stair.width/2+.02)
      for(let i=0;i<20;i++){
        const height=Math.min(3.69,2.4+Math.max(0,i-5)*.139)
        box(i%2?0xa57350:0xab7751,x,first+height/2,-8.44-.29*i,.036,height,.282)
      }
      box(bronze,x+s*.01,1.29,-11.39,.05,.18,5.91)
      box(dark,x+s*.036,2.76,-11.57,.052,1.419,2.53)
      card(menu,x+s*.065,2.76,-11.57,2.46,1.342,s*Math.PI/2)
    }
  }
}

// The illuminated campus panorama above the west entrance, drawn at the
// proportions of the real lightbox. No external photos are loaded in game.
export function upstairsEntry({box,tube,card,ink,text,heading,glazing}){
  const banner=ink('二楼入口 · 广东工业大学',1536,288,(c,w,h)=>{
    const sky=c.createLinearGradient(0,0,0,h)
    sky.addColorStop(0,'#c2d9f3');sky.addColorStop(.67,'#f6fafa');sky.addColorStop(1,'#a7b689')
    c.fillStyle=sky;c.fillRect(0,0,w,h)
    c.fillStyle='#8ba36e';c.fillRect(0,214,w,74)
    const rng=randomSource(38)
    for(let i=0;i<65;i++){
      const x=i*24,t=Math.abs(x-848)/860,roof=125-t*77
      c.fillStyle='#e7e9e6';c.fillRect(x,roof,25,220-roof)
      c.fillStyle='#91a0a6'
      for(let j=0;j<5;j++)c.fillRect(x+2,roof+7+(210-roof)*j/5,21,(210-roof)*.105)
      c.fillStyle='#fdfbfc';c.fillRect(x,roof-4,30,5)
      if(i%4===0)c.fillRect(x,roof-3,6,222-roof)
      c.fillStyle='#62764c';c.fillRect(x,218+rng()*4,24,13)
    }
    for(let i=0;i<13;i++){
      c.fillStyle=i%2?'#87969b':'#e5e7de';c.fillRect(510-25*i,220+5*i,340+38*i,5)
    }
    c.fillStyle='#ffe9ba';c.beginPath();c.moveTo(887,266);c.lineTo(951,81);c.lineTo(1010,58);c.lineTo(1107,244);c.lineTo(989,274);c.fill()
    for(const [i,ch] of [...'广东工业大学'].entries())text(c,ch,988,103+i*24,22,'#aa5547')
    const wash=c.createLinearGradient(0,0,0,245)
    wash.addColorStop(0,'#ffffff9e');wash.addColorStop(.63,'#ffffffb0');wash.addColorStop(1,'#ffffff00')
    c.fillStyle=wash;c.fillRect(0,0,w,h)
    const red='#a83242'
    c.strokeStyle=red;c.lineWidth=4;c.beginPath();c.arc(114,108,69,0,Math.PI*2);c.stroke()
    text(c,'工',114,100,79,red);text(c,'GDUT',114,148,20,red)
    text(c,'广东工业大学',473,92,87,red)
    text(c,'Guangdong University of Technology',471,159,26,'#7e4451',500)
    c.fillStyle='#d12d2e';c.beginPath();c.arc(1415,88,55,0,Math.PI*2);c.fill()
    c.fillStyle='#fff8ed';c.beginPath();c.arc(1437,68,46,0,Math.PI*2);c.fill()
    text(c,'餐饮服务',1415,172,33,'#352c2b')
  })
  const z=-7.32,x=-20,brass=0xd0a264,black=0x352c2b
  box(black,x,4.76,z,7.33,1.46,.32)
  card(banner,x,4.76,z+.164,7.23,1.355)
  card(heading('西侧出口　 · 　扶梯  ↓','#694532','#fff3d6'),x,4.73,z-.164,5.7,1.06,Math.PI)
  box(brass,x,3.94,z,7.26,.184,.28)
  const strip=heading('欢迎光临　　小心玻璃','#c52924','#ffebc9',89)
  for(const [a,b] of [[-23.63,-23.5],[-18.51,-16.36]]){
    const cx=(a+b)/2
    for(const u of [a,b])box(brass,u,2.53,z,.084,2.66,.17)
    card(glazing,cx,2.53,z,b-a,2.62)
    box(black,cx,1.25,z,b-a,.08,.085)
    if(b-a>1){
      card(strip,cx,2.3,z+.012,b-a,.118)
      tube(0xbfc3bd,a+.13,2.32,z+.08,.039,1.03,.039)
    }
  }
  for(const s of [-1,1]){
    const u=-21+s*2.5
    // The two leaves are folded back along the edges of the opening.
    card(glazing,u,2.53,z+.49,1.01,2.58,Math.PI/2)
    for(const h of [1.25,3.81])box(black,u,h,z+.49,.069,.043,1.025)
    box(black,u,2.53,z+.99,.046,2.61,.042)
    for(const v of [-1,1]){
      card(strip,u+v*.014,2.3,z+.49,1,.111,v*Math.PI/2)
      tube(0xc8c4b9,u+.067*v,2.32,z+.87,.035,1.06,.035)
    }
    for(const h of [1.9,2.74])box(0xd0cabb,u,h,z+.87,.159,.031,.031)
  }
  const entrance=ink('二楼入口',320,164,(c,w,h)=>{
    c.fillStyle='#ffba0c';c.fillRect(0,0,w,h)
    text(c,'入 口',w/2,h/2,106,'#ae241b')
  })
  card(entrance,-17.02,2.9,z+.14,.91,.46)
}

export function diningFurniture({upper,box,tube,card,people,ink,text,contact,backrest,seats,tables,ground,kfc}){
  const rnd=randomSource(upper?830:522),steel=0x989a99
  const oak=ink('餐桌木纹',384,192,(c,w,h)=>{
    c.fillStyle='#ddb37c';c.fillRect(0,0,w,h)
    for(let i=0;i<310;i++){
      c.strokeStyle=rnd()>.5?'#92533132':'#faecbe4a'
      c.beginPath();const y=rnd()*h
      c.moveTo(0,y);c.bezierCurveTo(90,y+rnd()*5,150,y-rnd()*6,w,y);c.stroke()
    }
    grain(c,w,h,rnd,10)
  })
  const mat=ink('餐桌公益海报',384,192,(c,w,h)=>{
    c.fillStyle='#e5f2ee';c.fillRect(0,0,w,h)
    c.fillStyle='#80c7da';c.fillRect(0,0,w,42)
    text(c,'文明餐桌    从我做起',w/2,21,26,'#164361')
    for(let i=0;i<3;i++){
      c.fillStyle=['#e9ad4e','#98ca90','#77abc3'][i]
      c.beginPath();c.arc(i*127+65,101,43,0,Math.PI*2);c.fill()
      text(c,['光盘','节约','健康'][i],i*127+65,102,32,'#ffffff')
    }
    c.fillStyle='#4f9599';c.fillRect(0,165,w,28)
  })
  function meal(x,z){
    box(0x8eb5af,x,1.98,z,.486,.033,.32)
    tube(0xfffcf4,x-.074,2.011,z,.195,.04,.195)
    tube(0xf7f2e3,x-.074,2.043,z,.139,.04,.139)
    for(let k=0;k<12;k++)box(k%2?0x6b983e:0xc16d23,x+.063+rnd()*.118,2.03,z-.07+rnd()*.129,.036,.043,.042,rnd()*3)
    tube(0xdca66b,x+.313,2.093,z,.091,.26,.091)
    tube(0xf3f3ea,x+.313,2.229,z,.1,.024,.1)
  }
  for(const [x,z] of tables){
    if(kfc&&kfc(x,z))continue
    const booth=!upper&&x>0&&x<15&&z===-13.45
    const wood=!upper&&!booth&&rnd()<.36
    const occupied=rnd()<(upper?.72:.49)||upper&&x===11&&z===-5.1
    contact(x,z,1.64,1.25)
    box(wood?0x905f37:0xb9aa92,x,1.927,z,1.84,.054,.82)
    if(wood)card(oak,x,1.956,z,1.839,.813,0,-Math.PI/2)
    else box(0xfffbf0,x,1.958,z,1.84,.01,.82)
    if(!upper&&!booth&&rnd()<.39)card(mat,x,1.965,z,1.18,.62,0,-Math.PI/2)
    for(const s of [-1,1]){
      const cx=x+s*.46
      box(steel,cx,1.55,z,.089,.71,.104)
      box(0x72726d,cx,1.221,z,.46,.042,.51)
      if(booth){
        box(0x855b39,x,1.403,z+s*.69,1.81,.38,.472)
        box(0x95b837,x,1.61,z+s*.679,1.81,.136,.435)
        box(0xd3a564,x,1.747,z+s*.935,1.832,1.08,.072)
        card(oak,x,1.747,z+s*.973,1.826,1.05,s>0?0:Math.PI)
        for(let i=-3;i<=3;i++)box(0x93af2a,x+i*.258,1.971,z+s*.85,.253,.58,.112,0,.084*s)
      }
      for(const t of [-1,1]){
        const cz=z+t*.679
        if(!booth){
          const colors=upper?[0xb2c544,0xd0de68,0xb4bf32,0xe5d493]:[0xff9323,0xf6b124,0xa9afa9,0xf67428,0xba442d]
          const tint=colors[Math.floor(rnd()*colors.length)]
          const legs=upper?0xe2bd88:0x403e42
          contact(cx,cz,.47,.47)
          box(tint,cx,1.636,cz,.449,.067,.418)
          backrest(tint,cx,1.849,cz+t*.201,t>0?0:Math.PI)
          for(const u of [-1,1])for(const v of [-1,1]){
            const r=upper?.04:.025
            box(legs,cx+u*.168,1.41,cz+v*.17,r,.43,r,0,-v*.16,u*.11)
          }
          if(upper)for(const u of [-1,1])box(legs,cx+u*.194,1.736,cz+t*.178,.039,.282,.039,0,t*.16)
        }
        if(occupied&&((s===1&&t===1)||s===-1&&t===-1&&rnd()<.72||upper&&s!==t&&rnd()<.23)){
          const shirts=[0x46808c,0xfde6bb,0xb83d29,0x7aa59b,0xffffff,0x272434]
          people.person(cx,first,cz,(t===1?Math.PI:0)+(rnd()-.5)*.57,shirts[Math.floor(rnd()*shirts.length)],'',true)
          meal(cx-.05,z+t*.173)
        }else seats.push({x:cx,z:cz,ground,y:ground+1.208,yaw:t>0?0:Math.PI,pitch:-.42})
      }
    }
    if(rnd()<.35){
      box(upper?0x855a37:0x648178,x,2.041,z,.237,.152,.159)
      box(0xfff9ef,x,2.148,z,.117,.084,.018,.2)
    }
  }
}
