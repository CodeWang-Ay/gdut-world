import {pi,sin,cos} from './mesh.mjs'
import letters from './letters.json' with {type:'json'}

const coral='#cd8267', brick='#bd7357',terra='#ac664e',white='#f7f3e8',shadow='#8e4e3e',dark='#343c43',
      glass=['#536772','#69808d','#4a616e','#60747c','#819599'],roof='#ccc4b5',rail='#e0e3dd'
function towerLetters({tri,beam}) {
  const z=5.737
  Array.from('广东工业大学').forEach((c,i)=>{
    for(const [x,y,u,v,s,t] of letters[c]){
      const pt=(u,v,d)=>[-1.22+(u-.5)*1.885,21.3-2.19*i+(v-.5)*1.885,z+d]
      tri(pt(x,y,0),pt(u,v,0),pt(s,t,0),'#624637')
      tri(pt(x,y,.102),pt(u,v,.102),pt(s,t,.102),'#fcfbf2')
    }
  })
  // Smaller inscription beside the calligraphic name, arranged top to bottom.
  const signs=[
    [[0,2,4,1],[2.4,1.6,2.4,10],[0,4,4.5,4],[2.4,4,0,8],[2.4,4,4.5,6.5],[5,1.8,6.5,3],[5,4.3,6.5,5.5],[4,7.8,10,6.4],[8.4,.3,8.4,10]],
    [[.3,3,4.2,3],[2,.3,2,9.7,.5,9.7],[0,7,4,5.1],[4.2,2.5,10,2.5],[7,0,7,5],[4.6,5,9.2,5,8,7.2,6.2,8.8,4,10],[5,5,6.7,7.6,8.4,9,10,9.8]],
    [[.3,.5,9.7,.5,9.7,9.7,.3,9.7,.3,.5],[2.6,2.4,7.4,2.4],[1.7,4.5,8.3,4.5],[4,4.5,3.6,6.9,2,8.2],[6,4.5,6,7.7,7.9,7.7,8,6.2]]
  ]
  signs.forEach((ch,i)=>ch.forEach(path=>{
    const p=k=>[.97+path[k]*.139,15.37-i*2.19-path[k+1]*.146,z+.095]
    for(let k=0;k<path.length-2;k+=2)beam(p(k),p(k+2),.084,white,8)
  }))
}
export function mainBuilding(api){
  const {group,box,prism,block,quad,frame,rod,label,beam,pick,poly}=api
  // Concave street facade. Offset the rear from the same circle so it stays
  // continuous through both steps in the roofline.
  const n=24,R=126,a=t=>.15+.716*t/n
  const at=(t,d=0)=>[43+(R-d)*sin(a(t))-R*sin(.15),13+R*cos(.15)-(R-d)*cos(a(t))]
  const pos=(t,d,y)=>{const [x,z]=at(t,d);return [x,y,z]}
  const strip=(k,j,d,y,h,c)=>quad(pos(k,d,y),pos(j,d,y),pos(j,d,y+h),pos(k,d,y+h),c)
  const slab=(k,j,d,f,y,h,c)=>prism([at(k,d),at(j,d),at(j,f),at(k,f)],y,y+h,c)
  group('沙河科技园 A 栋 · 弧形主楼')
  const footprint=[...Array.from({length:n+1},(_,i)=>at(i)),...Array.from({length:n+1},(_,i)=>at(n-i,-13.4))]
  api.keep(footprint)
  const step=3.68
  for(let i=0;i<n;i++){
    const floors=i<5?4:i<9?5:6,H=step*floors+1.18
    slab(i,i+1,-13.4,0,.036,H,coral)
    slab(i,i+1,-13.4,0,H+.036,.012,roof)
    for(const d of [-13.38,0]){
      const side=d===0?1:-1
      slab(i,i+1,d,d+.243*side,H-.23,.24,white)
      slab(i,i+1,d,d-.16*side,H,.76,brick)
      slab(i,i+1,d-.18*side,d+.027*side,H+.76,.078,rail)
      for(let f=0;f<floors;f++){
        const y=f*step+1.08
        if(f===0&&d===0&&i>=9&&i<12)continue
        strip(i,i+1,d+.052*side,y,1.94,pick(glass))
        slab(i,i+1,d,d+.37*side,y-.119,.137,white)
        slab(i,i+1,d,d+.43*side,y+1.91,.16,white)
        strip(i,i+1,d+.078*side,y+1.51,.051,dark)
        for(let k=0;k<6;k++){
          const t=i+k/6,[x,z]=at(t,d+side*.152)
          const fin=d===0&&i%3!==1
          box(x,y+.958,z,fin?.085:.054,1.932,fin?.437:.233,fin?rail:dark,a(t))
        }
        if(d<0&&i%4===0){
          let [x,z]=at(i+.5,-13.84)
          box(x,y+.05,z,.968,.69,.42,rail,a(i+.5))
          const [u,v]=at(i+.5,-14.07)
          box(u,y+.05,v,.87,.53,.024,'#787f81',a(i+.5))
        }
      }
    }
    if(i===4||i===8){
      const [x,z]=at(i+1,-6.65)
      box(x,H+.465,z,.21,.812,13.57,white,a(i+1))
    }
  }
  group('沙河科技园 A 栋 · 东西端塔')
  frame(41,5,.16,()=>{
    block(0,0,7.3,16)
    box(0,9.55,0,7.3,19.1,16,brick)
    box(0,19.26,0,7.8,.68,16.43,white)
    for(let f=0;f<5;f++)for(let u of [-1.51,1.51])box(u,f*3.68+2,-8.04,1.83,1.68,.14,dark)
  })
  frame(121.68,50.60,.73,()=>{
    block(0,0,9.45,13.85)
    box(0,12.73,-1.22,9.45,25.46,13.85,coral)
    box(3.79,12.75,.09,2.44,25.5,13.52,brick)
    box(0,25.67,-1.21,9.94,.81,14.37,white)
    box(3.79,25.67,.11,2.87,.81,13.94,white)
    for(let u of [-2.97,.58])box(u,12.61,5.717,.021,24.66,.025,terra)
    for(let i=0;i<7;i++){
      box(-1.1,2+i*3.68,5.72,7.3,.023,.025,terra)
      for(const z of [-5.68,.14])box(5.028,2.07+i*3.68,z,.079,1.82,2.4,pick(glass))
    }
    box(-1.07,2.04,5.82,7.29,.153,.318,shadow)
    towerLetters(api)
  })
  group('科技园主入口 · 白色雨篷')
  frame(...at(10.5),a(10.5),()=>{
    box(0,2.11,.12,10.98,3.88,.45,shadow)
    box(0,2.12,.393,6.67,3.24,.18,dark)
    for(let i=-3;i<=3;i++){
      box(i*.89,2.11,.497,.813,2.66,.043,i%2?'#47616a':'#263d42')
      box(i*.89,3.54,.521,.83,.32,.057,'#657e83')
    }
    for(const u of [-.22,.22])box(u,1.97,.581,.053,.76,.069,rail)
    for(const s of [-1,1]){
      box(4.21*s,2.32,1.02,1.64,4.44,2.68,brick)
      box(4.25*s,2.28,5.12,.783,4.48,.805,brick)
      box(4.25*s,4.44,2.7,.728,.373,5.48,white)
      beam([s*2.32,1.57,5.23],[s*2.32,.961,9.7],.046,rail,8)
      for(let j=0;j<4;j++)rod(s*2.32,1.1-.19*j,5.36+1.39*j,.042,.93,rail,7)
    }
    box(0,4.77,3.27,11.51,.65,7.01,white)
    box(0,5.33,6.74,11.54,1.04,.19,white)
    for(let s of [-1,1])box(5.684*s,5.23,3.3,.178,1.23,7.08,rail)
    box(0,.365,2.59,11.54,.64,5.33,'#d3c6ae')
    for(let i=0;i<5;i++)box(0,.355-.052*i,5.57+i*.61,9.9,.598-.104*i,.642,i%2?'#d8d1c6':'#cbc2b4')
    label(4.11,2.76,2.391,1.46,.64,'A 栋',white,brick)
    for(const side of [-1,1])for(let j=0;j<7;j++){
      const x=side*(6.25+j*1.84)
      box(x,.303,5.49,1.827,.55,1.22,side>0?'#729341':'#93a844')
      for(let t=-1;t<=1;t++)rod(x+.539*t,.64,5.48,.51,.26+.1*cos(j*t),'#abbc45',8,.41)
    }
  })
  // Cropped lawn, paving and the rows of parking bays along the front.
  for(let i=1;i<23;i++){
    const d=i>=9&&i<12?14:8.6
    slab(i,i+1,.06,d,.012,.063,i>=9&&i<12?'#dad2bc':'#94b264')
    if(i===6||i===14||i===19)api.tree(...at(i,4),3.19)
    if(i<8||i>13){
      for(let k=0;k<2;k++){
        const start=i+k*.5
        slab(start,start+.021,8.98,13.91,.078,.01,'#ece2c9')
      }
    }
  }
  for(let j=0;j<28;j++){
    const [x,z]=at(1+j*.774,15)
    if(j%3===0&&(j<8||j>16))api.rod(x,.205,z,.088,.196,'#ada69c',8)
  }
}
