// Main entrance on Dongfeng Dong Lu. Local +Z looks out to the street.
// The gate axis runs through (0,0). The fascia and roof sign are offset east.
// References and the assumptions behind the proportions are in references/gate.
import {roofName} from './gate-lettering.mjs'
import {gatePlate} from './gate-plate.mjs'
import {gateSecurity} from './gate-security.mjs'
const stone='#753d34',ivory='#ede8dc',limestone='#c8bbae',iron='#373a38',road=.118

function portico(api){
  const {box,rod,block}=api
  // Red granite lintel, cream soffit and the deep return above each pier.
  box(2,5.74,-.92,19.8,.84,4.36,stone)
  box(2,6.173,-.92,19.86,.044,4.4,'#935b51')
  box(2,5.309,-.92,19.67,.056,4.25,ivory)
  for(let j=0;j<20;j++){
    const x=2+(j-9.5)*.99
    box(x,5.74,1.269,.979,.835,.023,['#83483e','#82463c','#864a41','#80463c'][j%4])
  }
  for(const x of [-3.27,0,3.27]){
    rod(x,5.278,-.9,.316,.043,iron,24)
    rod(x,5.256,-.9,.26,.032,'#f4dfb9',20)
  }
  for(const [x,w] of [[-4.75,1],[6.59,4.28]]){
    block(x,-.78,w,2.63)
    box(x,2.22,-.78,w,4.28,2.63,stone)
    box(x,4.84,-.78,w,.97,2.63,ivory)
    box(x,.245,-.78,w+.03,.31,2.67,'#70493e')
    const cols=Math.round(w)
    for(let i=0;i<cols;i++){
      const cx=x+w*((i+.5)/cols-.5)
      for(let j=0;j<5;j++){
        box(cx,.801+.79*j,.546,w/cols-.012,.781,.036,
          ['#773f37','#80443b','#794139','#7d433b'][(i*3+j)%4])
      }
    }
  }
  gatePlate(api,5.16,3.503,.565)
  api.group('东风东路正门 · 架空校名与旗杆')
  roofName(api)
  api.group('东风东路正门 · 门楼与校名')
}

// White rendered walls, glazed tile eaves and high barred openings.
function wall({box,beam,rod,quad,block},left,right){
  const x=(left+right)/2,w=right-left
  block(x,-.36,w,.42)
  box(x,1.45,-.36,w,2.74,.42,ivory)
  box(x,.31,-.36,w,.45,.5,'#ac9c89')
  box(x,3.592,-.36,w,.24,.48,ivory)
  box(x,2.81,-.36,w,.084,.53,limestone)
  for(const side of [-1,1])box(x+side*(w/2-.33),3.15,-.36,.66,.81,.46,ivory)
  const holes=Math.round((w-1.32)/.21)
  const glaze='#254236'
  for(let j=0;j<=holes;j++){
    const u=left+.66+j*(w-1.32)/holes
    rod(u,3.15,-.31,.047,.675,glaze,8,.037)
    for(const y of [2.93,3.37]){
      rod(u,y,-.31,.068,.111,glaze,8,.05)
      rod(u,y-.06,-.31,.079,.035,'#385543',8)
    }
    rod(u,3.163,-.31,.061,.097,glaze,8,.053)
  }
  box(x,3.737,-.36,w,.098,.99,'#c8863c')
  for(const d of [1,-1]){
    const lip=-.36+d*.56
    quad([left,3.786,lip],[right,3.786,lip],[right,4.08,-.36],[left,4.08,-.36],'#ce8034')
    const count=Math.round(w/.175)
    for(let j=0;j<count;j++){
      const a=left+(j+.5)*w/count
      const amber=j%4?'#e6a34c':'#d99541'
      beam([a,3.802,lip],[a,4.092,-.36],.074,amber,9)
      beam([a,3.793,lip],[a,3.785,lip+.04*d],.075,'#b26e34',10)
      beam([a,3.789,lip+.04*d],[a,3.785,lip+.052*d],.055,amber,10)
    }
  }
  box(x,4.118,-.36,w,.12,.15,'#d99034')
}

function greenBed({prism,beam,quad,rod,tri,block,local,crowns},a,b,positions){
  const x=(a+b)/2,w=b-a
  const shape=[[a,-.04],[b,-.04],[b,1.23],[b-.3,1.62],[b-1.03,1.96],
    [a+1.03,1.96],[a+.3,1.62],[a,1.23]]
  block(x,1,w,1.92)
  prism(shape,.098,.567,'#938374')
  // Split stone edging. Leave narrow open joints between the blocks.
  const tones=['#c6bbab','#afa18e','#c6b6a6','#b7a997','#bca994']
  for(let i=1;i<shape.length;i++){
    const [u,v]=shape[i],[U,V]=shape[(i+1)%shape.length]
    const dx=U-u,dz=V-v,L=Math.hypot(dx,dz),n=Math.ceil(L/.52)
    const at=(t,d)=>[u+dx*t+dz*d/L,v+dz*t-dx*d/L]
    for(let j=0;j<n;j++){
      const l=j/n+.006/L,r=(j+1)/n-.006/L
      const d=.028+.014*Math.cos(8*j+i)
      prism([at(l,d),at((l+r)/2,d+.014),at(r,d),at(r,-.116),at(l,-.116)],
        .173,.572+.008*Math.sin(3*j+i),tones[(j+3*i)%tones.length])
    }
  }
  prism(shape.map(([u,v])=>[x+(u-x)*(1-.34/w),1+(v-1)*.83]),.57,.592,'#67503b')
  function crown(cx,y,z,r,h){
    const [u,v]=local(cx,z)
    crowns?.push([u,y,v,r*.86,h*.68,'#466434',true])
    const p=(i,t)=>[cx+r*Math.cos(i*Math.PI/5)*Math.cos(t),y+h*Math.sin(t),z+r*Math.sin(i*Math.PI/5)*Math.cos(t)]
    for(let i=0;i<10;i++){
      tri([cx,y-h,z],p(i,-.38),p(i+1,-.38),'#32472a')
      quad(p(i,-.38),p(i,.54),p(i+1,.54),p(i+1,-.38),i%3?'#466739':'#526c33')
      tri(p(i,.54),[cx,y+h,z],p(i+1,.54),i%2?'#7d9641':'#658339')
    }
  }
  for(const [cx,H] of positions){
    const z=1.13
    const skew=.069*Math.sin(cx*5.23)
    beam([cx,.59,z],[cx+skew,.59+H*.57,z-.05],.081,'#655138',7,.056)
    beam([cx+skew,.59+H*.57,z-.05],[cx,.59+H,z],.061,'#655138',7,.037)
    for(let j=1;j<=3;j++){
      const dx=(j%2?1:-1)*(.56-.05*j),y=.59+H*(.145+j*.184)+.068*Math.sin(5*cx+j*4)
      beam([cx,y-.21,z],[cx+dx,y,z+.054],.037,'#665236',6,.023)
      crown(cx+dx,y+.1,z,.418+.058*Math.sin(cx+j),.237)
    }
    crown(cx,.59+H,z,.598,.376)
  }
  for(let i=0;i<Math.floor(w/.29);i++)crown(a+.36+i*.275,.69,1.38,.339,.136+.048*Math.cos(i*4.12))
}

function approach({box,path,prism,rod,tri}){
  // Flared kerbs meet the cross street just before the pedestrian crossing.
  box(0,road/2,9,28,road,18,'#6e6c6a')
  for(const s of [-1,1]){
    const curb=[[4.5,0],[4.5,1.75],[4.69,2.33],[5.01,2.86],[5.52,3.35],
      [6.14,3.74],[6.93,4.02],[7.92,4.17],[14,4.17]].map(([x,z])=>[x*s,z])
    prism([...curb,[14*s,0]],.101,.203,'#c1b5a3')
    path(curb,.15,.206,'#afa799')
    box(8.99*s,.125,4.451,.772,.014,.36,'#474743')
    for(let i=-6;i<=6;i++)box((8.99+.056*i)*s,.136,4.451,.023,.016,.323,'#747168')
    for(const [u,z] of [[8.21,2.44],[9.03,3.21]]){
      const x=s*u
      rod(x,.284,z,.167,.164,iron,12,.143)
      rod(x,.744,z,.123,.794,iron,12,.079)
      for(const y of [.376,1.015,1.097])rod(x,y,z,.132,.036,'#474642',12)
      rod(x,1.165,z,.106,.106,iron,12,.059)
    }
  }
  const w=4.4,paint='#d0a058'
  path([[-w,.154],[w,.154],[w,3.97],[-w,3.97],[-w,.154]],.104,road+.014,paint)
  for(const side of [-1,1]){
    for(let x=-7.6;x<w;x+=1.87){
      const a=Math.max(0,-w-x),b=Math.min(3.8,w-x)
      path([[side*(x+a),.16+a],[side*(x+b),.16+b]],.096,road+.011,paint)
    }
  }
  for(let i=-8;i<=8;i++)box(i*.808,road+.008,5.934,.395,.008,3.14,'#dcd7c8')
  box(4.92,road+.008,8.47,6.02,.007,.108,'#dcd7c8')
  // Dry leaves gather at the curb and along the edges of the crossing.
  for(let i=0;i<95;i++){
    const x=Math.sin(i*39.71)*8.1,z=4.32+2.93*(1+Math.sin(i*17.76))
    const dx=.069*Math.cos(7*i),dz=.076*Math.sin(7*i)
    const y=road+.016
    tri([x-dx,y,z-dz],[x+dz*.4,y+.008,z-dx*.4],[x+dx,y,z+dz],i%3?'#947042':'#aa8a43')
  }
}

export function gate(api){
  api.group('东风东路正门 · 门楼与校名')
  portico(api)
  wall(api,-22.8,-14)
  wall(api,-14,-5.22)
  wall(api,8.72,14)
  wall(api,14,22.8)
  for(const u of [-14,14]){
    api.box(u,2,-.36,.61,3.85,.71,stone)
    api.box(u,3.96,-.36,.69,.113,.78,limestone)
  }
  api.group('门卫与伸缩门')
  gateSecurity(api)
  api.group('东风东路正门 · 绿化与过街线')
  greenBed(api,-10.02,-4.51,[[-8.89,2.28],[-6.71,2.43],[-5.23,1.97]])
  greenBed(api,4.55,12.3,[[5.97,1.99],[8.55,2.52],[10.94,1.83]])
  approach(api)
}
