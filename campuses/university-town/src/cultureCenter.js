import {landmarkLights} from './landmarkLights.js'
import * as T from 'three'
import {paint,grain,randomSource} from './materials.js'
import {hallKit} from './campusHallKit.js'
import {inside} from './campusPlan.js'
import {surface} from './cultureSurface.js'
import {buildRoof} from './cultureRoof.js'
import {baseAt,buildSteps,approachBlocked,onApproach,stairAt,porch,square} from './cultureSteps.js'

export {stairAt}

const white=0xf2f4f2,pearl=0xd8dddf,trim=0xb7bfc2,ink=0x354953
const {clamp,smoothstep}=T.MathUtils
const pi=Math.PI
const texture=(w,h,draw)=>typeof document==='undefined'?null:paint(w,h,draw)

// The east wall is a sequence of bowed bays. Keep the two entrance bays
// tangent to the front steps, and wrap the galleries around both corners.
function outline(){
  const p=new T.Path()
  p.moveTo(905,511)
  p.lineTo(905,521)
  p.bezierCurveTo(905,528,908.5,531,908.5,541)
  p.lineTo(908.5,551)
  p.bezierCurveTo(908.5,562,904,566,895,566)
  p.bezierCurveTo(886,566,884,563,877,563)
  p.bezierCurveTo(869,563,867,566,860,566)
  p.bezierCurveTo(853,566,851,562,851,554)
  p.lineTo(851,504)
  p.quadraticCurveTo(851,496,860,496)
  p.lineTo(890,496)
  p.bezierCurveTo(902,496,905,501,905,511)
  return p.getSpacedPoints(240).slice(0,-1).map(v=>v.toArray())
}

// A single atlas holds translucent blinds, reflected trees and the darker
// ceiling at the top of each window, repeated along the curved elevations.
function curtain(c,w,h){
  const rnd=randomSource(665)
  const g=c.createLinearGradient(0,0,0,h)
  for(const [u,v] of [[0,'#1c2b38'],[.11,'#293f4d'],[.4,'#65869b'],[.7,'#334f60'],[.92,'#233c49'],[1,'#39484b']])g.addColorStop(u,v)
  c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let i=0;i<82;i++){
    const x=rnd()*w,y=(.5+rnd()*.34)*h
    c.fillStyle='#0d242855';c.fillRect(x-2,y,4,h-y)
    for(let j=0;j<25;j++){
      c.fillStyle=['#223d3880','#29473a6b','#202e3661','#52746d59'][j%4]
      c.beginPath();c.arc(x+100*rnd()-50,y+80*rnd()-40,8+17*rnd(),0,2*pi);c.fill()
    }
  }
  const n=12,b=w/n
  for(let i=0;i<n;i++){
    const x=b*i
    if(i===4||i===8||i===9){
      c.fillStyle='#bfcace36';c.fillRect(x,0,b,h)
      for(let k=0;k<h;k+=6){
        c.fillStyle='#1e283228';c.fillRect(x,k,b,2)
      }
    }
    c.fillStyle='rgba(214,239,253,'+(.03+.17*rnd())+')';c.fillRect(x,0,b,h)
    c.fillStyle='#0c182555';c.fillRect(x,0,4,h)
    c.fillStyle='#e4f6ff18';c.fillRect(x+9,0,6,h)
    c.fillStyle='#c4e0ee1a';c.fillRect(x+27,0,1,h)
  }
  grain(c,w,h,rnd,8)
}

function facade(k,wall,panels,lights){
  const {out,column,box,shadow,line,solid}=k
  const map=texture(1536,384,curtain)
  if(map)map.wrapS=T.RepeatWrapping
  const glass=surface(k.group,'环形玻璃幕墙',{map,shininess:82,specular:0x6d8189,userData:{campusWindows:'culture'}})
  const N=wall.length
  const stations=wall.map(([x,z],i)=>{
    const [a,b]=wall[(i+N-1)%N],[u,v]=wall[(i+1)%N],l=Math.hypot(u-a,v-b)
    return (y,d=0)=>[x+d*(v-b)/l,y,z-d*(u-a)/l]
  })
  // The balcony projects over the small flight, draws back at the second
  // lobby and sweeps out again beside the high, uninterrupted theatre glass.
  const reach=(x,z)=>1.84+smoothstep(x,898,904)*(
    5.33*Math.exp(-(((z-511.4)/7.4)**2))+2.67*Math.exp(-(((z-532)/7.1)**2)))
  const tall=wall.map(([x,z])=>x>901&&z>537&&z<556)
  for(let i=0;i<N;i++){
    const a=stations[i],b=stations[(i+1)%N]
    const [x,,z]=a(0),[u,,v]=b(0)
    const front=x>901,entry=front&&[516,546].some(t=>Math.abs(t-(z+v)*.5)<4.6)
    const angle=Math.atan2(u-x,v-z)
    if(front&&i%4===0){
      const [lx,,lz]=a(0,2.28)
      box(white,lx,13.39,lz,.39,.12,.39)
      lights.head(lx,13.29,lz,1.42,0xd6f4ff)
    }
    // Vertical piers and transoms sit just outside the glass, even at corners.
    function band(y,h,d,w,color){
      const p=a(y,d),q=b(y,d)
      out(color,(p[0]+q[0])/2,y,(p[2]+q[2])/2,w,h,Math.hypot(q[0]-p[0],q[2]-p[2])+.018,angle)
    }
    function shelf(y,d,thick,e=d){
      const bottom=y-thick
      panels.quad(a(y,-.16),b(y,-.16),b(y,e),a(y,d),0xc6cbcc)
      panels.quad(a(bottom,d),b(bottom,e),b(bottom,-.16),a(bottom,-.16),0x8e959b)
      panels.quad(a(bottom,d),b(bottom,e),b(y,e),a(y,d),white)
      line(white,a(y,d),b(y,e),.07)
    }
    panels.quad(a(-.3),b(-.3),b(porch),a(porch),0x988f83)
    for(const [low,high] of [[porch,8.76],[8.79,13.92]]){
      glass.quad(a(low),b(low),b(high),a(high),entry?0x92adc3:0xfdffff,i/12,0,1/12,1)
    }
    out(0x314754,x,8.91,z,.129,10.07,.08,angle)
    for(const y of [4.08,7.11,8.62,11.97,13.77])band(y,.085,.04,.115,ink)
    if(!tall[i]){
      const d=reach(x,z),e=reach(u,v)
      shelf(8.94,d,.49,e)
      for(const h of [9.07,9.91,10.02])line(white,a(h,d-.06),b(h,e-.06),h>10?.058:.034)
      const p=a(9.48,d-.06),q=b(9.48,e-.06)
      const count=front?4:2
      for(let j=0;j<count;j++){
        box(white,p[0]+(q[0]-p[0])*j/count,9.48,p[2]+(q[2]-p[2])*j/count,.052,1.08,.052)
      }
      if(tall[(i+1)%N]||tall[(i+N-1)%N]){
        const [end,w]=tall[(i+1)%N]?[b,e]:[a,d]
        panels.quad(end(8.45),end(8.45,w),end(8.94,w),end(8.94),white)
        for(const h of [9.07,10.02])line(white,end(h),end(h,w),.052)
        for(let t=0;t<w;t+=.32)line(white,end(8.94,t),end(10.02,t),.029)
      }
    }else band(8.66,.31,.066,.156,ink)
    shelf(13.91,3.39,.44)
    if(i%2===0){
      const [px,,pz]=a(0,1.56)
      out(trim,px,13.51,pz,3.47,.38,.171,angle)
    }
    if(i%6===2&&!front){
      const [cx,,cz]=a(0,2.99)
      column(white,cx,7,cz,.693,13.94,.693)
      column(trim,cx,3.96,cz,.82,.27,.82)
      solid(cx,cz,.77,.77)
    }
    // At the north corner the fan landing takes over from the side
    // gallery. A continuous lower rail here would fence off the return.
    const lowerGallery=!front&&!(z<502&&x>894)
    if(i%5===0&&lowerGallery){
      const [bx,,bz]=a(0,1.54)
      column(pearl,bx,6.28,bz,.318,4.66,.318)
      solid(bx,bz,.348,.348)
    }
    if(lowerGallery){
      shelf(3.9,2.12,.42)
      for(const h of [.18,.51,.99])line(white,a(3.9+h,2.03),b(3.9+h,2.03),.038)
      const [hx,,hz]=a(4.4,2.03)
      box(white,hx,4.4,hz,.056,1,.056)
      if(z<502&&u>894){
        panels.quad(b(3.9,-.16),b(3.9,2.12),[895,porch,495],[895,porch,497],0xc6cbcc)
        for(const h of [.18,.51,.99])line(white,b(3.9+h,2.03),[895,porch+h,495],.038)
        line(white,b(3.9,2.03),b(4.89,2.03),.035)
      }
    }
  }
  glass.finish()
  // A crescent of open, spoke-like roof beams projects past the straight
  // eave. Its four round supports stand on the top landing of the fan.
  const arc=z=>916.64-.046*(z-548)**2
  function pier(x,z,top){
    const y=stairAt(x,z)
    column(white,x,(y+top)/2,z,.67,top-y,.67)
    column(trim,x,y+.087,z,.79,.175,.79)
    solid(x,z,.71,.71);shadow(x,y+.015,z,1.89,1.89)
  }
  for(let i=0;i<40;i++){
    const z=537+i*.55,v=z+.55,x=arc(z),u=arc(v)
    out(white,(x+u)/2,12.79,(z+v)/2,.45,.64,Math.hypot(x-u,.55)+.028,Math.atan2(u-x,.55))
    if(i%5===0){
      const a=z+.275,b=arc(a),inner=907
      out(white,(inner+b)/2,12.83,a,b-inner,.39,.27)
    }
  }
  for(const z of [537.9,542.1,550.9,557.2])pier(arc(z)-.34,z,12.75)
  for(const [x,z] of [[902.42,497.4],[908.3,503],[911.24,510.8],[908.35,521.4],[909.05,528.2],[911.68,535.1]]){
    pier(x,z,13.94)
  }
  // A narrow red banner is fixed to the front fascia above the theatre.
  out(0xa51c19,913.19,14.3,553,.09,.94,28.6)
  for(const [z,w,words] of [[559.2,15.6,'广 东 工 业 大 学  文 化 活 动 中 心'],[544.8,12.16,'以 美 育 人　 以 文 化 人']]){
    k.sign(913.25,14.3,z,w,.86,pi/2,words,'','#ab1b1b','#ffcf63')
  }
  // Two broad glazed lobbies open off the curved steps.
  for(const [x,z] of [[908.5,546],[905,516]]){
    out(ink,x+.18,5.55,z,.31,3.31,7.17)
    out(0x76909c,x+1.01,7.36,z,2.06,.154,8.19)
    out(white,x+2.04,7.366,z,.125,.198,8.3)
    for(let j=-3;j<=3;j++){
      out(0x9aa4a6,x+.408,5.51,z+j*1.12,.102,3.17,.063)
      if(j===3)continue
      const t=z+(j+.5)*1.12
      box(j%2?0x2a424e:0x324856,x+.355,5.47,t,.037,2.98,1.074)
      lights.bar(z===516?0xe69755:0x4b7885,x+.379,5.48,t,.007,2.84,1.016)
      box(0xb4d3cf,x+.382,5.25,t,.02,.109,1.07)
      box(0x879497,x+.39,4.04,t,.064,.17,1.1)
      const h=t+(j%2?.417:-.417)
      line(white,[x+.55,4.83,h],[x+.55,5.62,h],.022)
      for(const y of [4.87,5.59])line(trim,[x+.4,y,h],[x+.56,y,h],.022)
    }
    box(0x35454b,x+1.06,3.939,z,1.25,.028,6.82)
    out(ink,x+2.1,7.66,z,.15,.947,6.56)
    k.sign(x+2.19,7.66,z,6.34,.89,pi/2,'文化活动中心','CULTURAL ACTIVITY CENTER','#244755','#fff3d3')
    solid(x+.25,z,.49,7.17)
  }
}

function approach(k,panels,lights){
  const map=texture(512,512,(c,w,h)=>{
    const rnd=randomSource(968)
    c.fillStyle='#a99f95';c.fillRect(0,0,w,h)
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      c.fillStyle=['#d9d8d3','#dddcd8','#d2d1cf','#d7d7d4'][Math.floor(rnd()*4)]
      c.fillRect(i*64+1,j*64+1,63,63)
    }
    grain(c,w,h,rnd,15)
  })
  const lawn=texture(256,256,(c,w,h)=>{
    const rnd=randomSource(5323)
    c.fillStyle='#799d3e';c.fillRect(0,0,w,h);grain(c,w,h,rnd,37)
    for(let i=0;i<11000;i++){
      c.fillStyle=i%2?'#7086326a':'#b7c87578';c.fillRect(w*rnd(),h*rnd(),.9,2)
    }
  })
  const tile=surface(k.group,'扇形铺地',{map},true),grass=surface(k.group,'坡地草坪',{map:lawn},true)
  // Keep the paving edge continuous where the flared landing narrows to
  // the width of the two garden walks. Sample each side at its own grade.
  function groundPoint(x,z){
    const f=Math.max(0,x-921)/6
    const shift=z<=495?9*smoothstep(z,477,495):z>=561?-3*(1-smoothstep(z,561,580)):9-(z-495)*12/66
    const v=z+f*shift
    return [x,baseAt(x,v),v]
  }
  const xx=[838,842,846,851,...Array.from({length:31},(_,i)=>865+i),903,908,914,921,922,923,924,925,926,927]
  for(let i=1;i<xx.length;i++){
    const a=xx[i-1],b=xx[i]
    for(let u=469;u<593;u++){
      const service=a>=851&&b<=896&&u>=568&&u<580
      const q=service||a>=895&&u>=495&&u<561?tile:grass
      q.quad(groundPoint(a,u),groundPoint(a,u+1),groundPoint(b,u+1),groundPoint(b,u),0xffffff)
    }
  }
  buildSteps(k,panels,tile,grass,lights)
  // Paths wrap the wings and return to the side of each entrance.
  for(const d of [-1,1]){
    const bend=new T.Path()
    bend.moveTo(838,531+27*d)
    bend.bezierCurveTo(850,531+27*d,845,531+44*d,857,531+44*d)
    bend.lineTo(894,531+44*d)
    if(d<0)bend.bezierCurveTo(904,487,914,490,918,496.5)
    else bend.bezierCurveTo(908,575,918,570,922,559.7)
    const points=bend.getSpacedPoints(186)
    let prev
    points.forEach((p,i)=>{
      const tangent=points[Math.min(i+1,points.length-1)].clone().sub(points[Math.max(i-1,0)]).normalize()
      const strip=[-1.65,-.825,0,.825,1.65].map(t=>{
        const x=p.x+t*tangent.y,z=p.y-t*tangent.x
        return [x,baseAt(x,z)+.053,z]
      })
      if(i%22===12&&p.x>849){
        const y=baseAt(p.x,p.y)
        lights.pool(p.x,y+.088,p.y,8,6,0xc1edff,.18)
        const x=p.x+1.97*d*tangent.y,z=p.y-1.97*d*tangent.x
        const h=baseAt(x,z)
        k.cyl(0x657376,x,h+.46,z,.17,.91,.17)
        k.cyl(white,x,h+.98,z,.2,.16,.2)
        lights.head(x,h+.98,z,1.71,0xe1f6ff)
      }
      if(prev)for(let j=0;j<strip.length-1;j++)
        tile.quad(prev[j],prev[j+1],strip[j+1],strip[j],0xf0ede9)
      prev=strip
    })
  }
  tile.finish();grass.finish()
  // The short freestanding display sits beside the second lawn, leaving
  // the lettering visible from both main paths.
  for(const [x,z,y,w] of [[920.4,505.25,square,5.6],[911.65,556.1,porch,3.9]]){
    for(const s of [-1,1]){
      k.box(0x7b2625,x,y+1.1,z+s*w*.41,.14,2.2,.14)
      k.out(0x85262a,x,y+.055,z+s*w*.41,.86,.11,.22)
    }
    k.out(0xa4191d,x,y+1.32,z,.19,2.3,w)
    k.sign(x+.107,y+1.63,z,w*.9,.86,pi/2,'广东工业大学','文化活动中心','#b5181d','#fff5d4')
    for(let j=0;j<4;j++)k.box(0xf58333,x+.102,y+.25+j*.09,z,.01,.024,w-.12)
    k.shadow(x,y+.01,z,1.8,w+1);k.solid(x,z,.42,w)
  }
  for(const [x,z,y,a,c] of [[923.48,554,square,-1.46,0xb65036],[921.86,502,square,1.15,0x207a8a],
    [922.6,502.2,square,-1.21,0xf8ebce],[910.5,550,porch,-.27,0x7798c5]]){
    k.person(x,y,z,a,c);k.solid(x,z,.48,.42)
  }
}

// The outdoor stage backs onto the west gallery. The six seating tiers
// taper into the approach paths, with a shallow grass bank at the back.
function theatreHeight(x,z){
  const d=Math.hypot(838-x,z-531)
  const weight=smoothstep(838-x,0,6)
  const steps=clamp((d-10)/2,0,6)
  return .055+weight*(d<22?.32*steps:1.92*clamp((29-d)/7,0,1))
}
function westStage(k,panels){
  const point=(r,a,y)=>[838-r*Math.cos(a),y,531+Math.sin(a)*r]
  const map=texture(256,256,(c,w,h)=>{
    const rnd=randomSource(5531)
    c.fillStyle='#ded9cf';c.fillRect(0,0,w,h);grain(c,w,h,rnd,22)
  })
  const stage=surface(k.group,'露天剧场',{map})
  const at=(r,a,y)=>{
    const [x,,z]=point(r,a,0)
    return [x,.055+y*smoothstep(838-x,0,6),z]
  }
  for(let i=0;i<54;i++){
    const a=(i/54-.5)*pi,b=((i+1)/54-.5)*pi
    stage.quad(at(0,a,0),at(0,b,0),at(10,b,0),at(10,a,0),0xcebdb3)
    for(let j=0;j<6;j++){
      const l=10+j*2,h=.32*(j+1)
      const tip=(i===13||i===40)
      const color=tip?0xb5b4af:0xf6f8ff
      panels.quad(at(l,a,h-.32),at(l,b,h-.32),at(l,b,h),at(l,a,h),0x8d8880)
      stage.quad(at(l,a,h),at(l,b,h),at(l+2,b,h),at(l+2,a,h),color)
    }
    panels.quad(at(22,a,1.92),at(22,b,1.92),at(29,b,0),at(29,a,0),0x74993f)
  }
  stage.finish()
}

export function buildCultureCenter(scene){
  const k=hallKit(scene,'文化活动中心',0,0)
  const wall=outline(),panels=surface(k.group,'剧场外墙与廊檐')
  const lights=landmarkLights(k.group,'文化活动中心 · 门厅夜灯')
  facade(k,wall,panels,lights)
  buildRoof(k,panels,lights)
  for(const [x,z] of [[908.5,546],[905,516]]){
    lights.pool(x+2.9,3.97,z,4.6,7.2,z===516?0xffba76:0xd8f5ff,.15)
  }
  for(const z of [510,519,530,541,552])lights.pool(924,2.44,z,8,9,0xc1eaff,.17)
  approach(k,panels,lights)
  lights.finish()
  westStage(k,panels)
  panels.finish();k.finish()
  function height(x,z,prev=0,r=.235){
    if(x<838&&Math.hypot(838-x,z-531)<29)return theatreHeight(x,z)
    if(x<838||x>927||z<469||z>593)return 0
    if(k.blocked(x,z,r)||approachBlocked(x,z,r)||inside(x,z,wall))return null
    for(let i=0;i<wall.length;i++){
      const [u,v]=wall[i],[a,b]=wall[(i+1)%wall.length]
      const t=clamp(((x-u)*(a-u)+(z-v)*(b-v))/((a-u)**2+(b-v)**2),0,1)
      if(Math.hypot(x-u-(a-u)*t,z-v-(b-v)*t)<r)return null
    }
    return onApproach(x,z)?stairAt(x,z):baseAt(x,z)
  }
  return {height}
}
