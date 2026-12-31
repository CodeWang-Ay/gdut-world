// South entrance, viewed from Xianlie East Road. The right half of the
// opening is occupied by the folded-up sliding gate, the centre stays open.
import {name,small,fence,bush} from './gate-detail.mjs'
const stone='#77787a',trim='#89523b',metal='#c3c2be',lintel='#904f36',ivory='#e2d5bf',dark='#343838'

function tower({rod,quad,block},x,z,r,roof=3.73){
  // Curved corner clad in four courses of dark grey slabs.
  block(x,z,2*r,2*r)
  rod(x,.424,z,r+.03,.716,'#c6bfb2',48)
  rod(x,(roof+.78)/2,z,r-.053,roof-.78,'#434745',48)
  const at=(a,y)=>[x+r*Math.sin(a),y,z+r*Math.cos(a)]
  for(let i=0;i<20;i++)for(let j=0;j<4;j++){
    const a=i*Math.PI/10+.003,b=(i+1)*Math.PI/10-.003
    const v=.78+(roof-.78)*j/4,V=v+(roof-.78)/4-.014
    quad(at(a,v),at(b,v),at(b,V),at(a,V),['#747477','#78797b','#777879'][(i+j)%3])
  }
  rod(x,roof+.136,z,r+.145,.272,trim,52)
  rod(x,roof+.289,z,r+.168,.034,'#ab7251',52)
}

function parkSign(api){
  const {block,box,rod}=api
  tower(api,6.62,-1.63,1.884)
  block(11.54,-1.8,11.96,3.78)
  box(11.67,1.91,-1.87,11.68,3.66,3.64,stone)
  box(11.67,.415,-1.8,11.76,.725,3.86,'#bbb5ab')
  box(11.67,3.872,-1.74,11.94,.275,4.05,trim)
  box(11.67,4.024,-1.74,11.98,.033,4.07,'#ac7658')
  // Recessed warm stone tablet with a raised lip and bronze lettering.
  box(12.40,2.42,.146,10.11,2.05,.416,'#743f30')
  box(12.40,2.42,.365,9.83,1.79,.057,lintel)
  for(const d of [-1,1]){
    box(12.4,2.42+.97*d,.392,10.16,.123,.135,'#bd8060')
    box(12.4+5.01*d,2.42,.392,.143,1.918,.135,'#af7657')
  }
  name(api,10.86,2.422,.396,1.056)
  small(api,15.515,2.151,.441,'科技园',.918,'#ede5d9')
  for(let i=0;i<11;i++)box(6.75+i, .44,.138,.011,.632,.009,'#9c978c')
  for(const x of [5.41,6.96,8.51]){
    rod(x,.597,1.28,.101,.903,metal,14)
    for(const y of [.874,.953])rod(x,y,1.28,.105,.023,'#686464',14)
  }
}

function ward(api){
  const {block,box,rod,frame,beam,label}=api
  box(-15.6,1.81,-3.19,8.8,3.58,6.38,ivory)
  block(-15.6,-3.19,8.8,6.38)
  box(-15.6,3.641,-3.19,8.96,.132,6.55,'#766d62')
  box(-15.6,.364,-3.19,8.83,.63,6.43,'#b1a896')
  for(let i=0;i<5;i++){
    const x=-19.52+i*1.72
    rod(x,3.973,-.1,.027,.702,metal)
    for(const h of [3.81,4.22])beam([x,h,-.1],[x+1.72,h,-.1],.023,metal)
    bush(api,x,.45,.51,.64,.67)
  }
  // Slim rust-red surround turning the corner above the windows.
  block(-7.78,-3.61,7.35,6.98)
  box(-7.78,1.92,-3.61,7.35,3.73,6.98,stone)
  box(-7.78,.40,-3.57,7.45,.69,7.07,'#c0beb6')
  box(-7.78,3.87,-3.62,7.78,.278,7.36,trim)
  box(-7.78,4.024,-3.62,7.83,.032,7.39,'#a07153')
  box(-11.4,1.928,-.225,.38,3.78,.564,trim)
  tower(api,-5.35,-1.428,1.324)
  name(api,-9.445,2.384,-.116,.507)
  small(api,-8.794,1.762,-.089,'沙河校区',.373,'#fff4e3')
  function window(x,z,a,w,n){
    frame(x,z,a,()=>{
      box(0,1.885,.018,w,1.60,.084,dark)
      for(let j=0;j<n;j++){
        const u=(j+.5-n/2)*w/n
        box(u,1.736,.066,w/n-.059,1.244,.032,j%2?'#2b4045':'#394c51')
        box(u,2.531,.066,w/n-.06,.226,.032,'#607379')
      }
      box(0,1.098,.182,w+.044,.092,.441,'#afa18d')
      box(0,2.714,.238,w+.209,.116,.756,'#e5d7c9')
    })
  }
  window(-6.035,-.113,0,2.745,3)
  window(-4.078,-4.74,-Math.PI/2,3.53,4)
  for(let i=0;i<8;i++){
    const t=Math.PI/2*(i+.5)/8
    window(-5.35+1.332*Math.sin(t),-1.428+1.332*Math.cos(t),-t,.268,1)
  }
  label(-6.53,.715,-.006,1.021,.65,'校内车辆\n减速慢行','#186693','#f6f3da')
  for(const x of [-7.59,-3.621]){
    rod(x,.36,.423,.253,.515,'#77513c',12,.337)
    rod(x,.601,.423,.355,.076,'#985b49',12)
    bush(api,x,.839,.423,.462,.414)
  }
  // Kerbside warning posts leave the central lane open.
  for(const x of [-11.5,-10.1,-8.7]){
    rod(x,.553,1.11,.115,.923,'#2a2d2d',10,.084)
    for(const y of [.441,.713,.946])rod(x,y,1.11,.116,.093,'#f9c856',10,.105)
  }
}

export function gate(api){
  api.group('先烈东路正门 · 科技园题字墙')
  parkSign(api)
  api.group('先烈东路正门 · 门卫')
  ward(api)
  api.group('先烈东路正门 · 伸缩门与过街线')
  fence(api,1.39,4.84,-1.71)
  for(const z of [-1.917,-1.499])api.box(.184,.114,z,9.32,.015,.038,'#635c50')
  for(let i=-5;i<=5;i++)api.box(i*.822,.115,2.31,.383,.015,3.16,'#e7e1cf')
}
