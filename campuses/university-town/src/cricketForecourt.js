import {hallKit} from './campusHallKit.js'
import {palms} from './palms.js'
import {cricketCoaches,cricketPalms,cricketShed} from './westRoads.js'

const white=0xf4f4ed,glass=0x253f49,trim=0x39666c

// One coach in each lay-by, facing opposite directions along the island.
function coach(k,[x,z,w,d],dir){
  const edge=dir*w/2,end=dir*d/2
  k.box(0x828b8b,x-dir*.94,.066,z,5.25,.125,d+4)
  k.shadow(x,.136,z,w*2.1,d*1.48)
  k.out(white,x,1.97,z,w,2.75,d)
  k.box(white,x,3.38,z,w-.19,.14,d-.3)
  k.box(0xc3cbc9,x,3.53,z-dir*1.65,1.67,.22,2.31)
  for(const side of [-1,1]){
    const u=x+side*w/2
    k.box(trim,u,1.21,z,.05,.19,d-.12)
    k.box(glass,u,2.46,z,.035,1.21,d-.23)
    for(let j=1;j<=7;j++)k.box(0x81959a,u+side*.025,2.45,z-end+j*d/8*dir,.035,1.18,.044)
    for(const axle of [-.3,.31]){
      const v=z+d*axle
      k.line(0x24292d,[u-side*.24,.66,v],[u+side*.06,.66,v],.53)
      k.line(0xbfc4c2,[u,.66,v],[u+side*.08,.66,v],.285)
    }
    k.box(side===1?0xffeec1:0xbb3420,x-.89,.97,z+side*end,.44,.2,.06)
    k.box(side===1?0xffeec1:0xbb3420,x+.89,.97,z+side*end,.44,.2,.06)
  }
  k.box(glass,x,2.32,z+end,w-.13,1.54,.06)
  k.box(glass,x,2.42,z-end,w-.23,1.13,.06)
  k.box(glass,x+edge,1.73,z+end-dir*.86,.067,2.43,1.09)
  k.box(0xecc343,x,.87,z+end,.46,.16,.09)
}

export function cricketForecourt(scene){
  const k=hallKit(scene,'板球场 · 东侧停靠区',0,0)
  cricketCoaches.forEach((bay,i)=>coach(k,bay,i?-1:1))
  palms(k.group,'板球场 · 环路棕榈',cricketPalms)
  for(const [x,z] of cricketPalms){
    k.shadow(x,.04,z,4,3.8)
    for(let i=0;i<5;i++){
      const t=i*2.4+x
      k.ell(i%2?0x7caa35:0xb8c947,x+Math.sin(t),.58,z+Math.cos(t),1.53,1.38,1.62)
    }
  }
  // Blue sheet-metal roof and low hedge at the south entrance.
  const [x,z,w,d]=cricketShed
  k.out(0xe3e1d2,x,1.65,z,w,3.3,d)
  k.out(0x2787b6,x,3.38,z,w+.55,.19,d+.58)
  for(const side of [-1,1]){
    k.box(glass,x+side*w/2,1.95,z,.1,1.12,d-1.28)
    for(let i=-3;i<=3;i++)k.box(white,x+side*w/2,1.95,z+i*1.16,.16,1.15,.09)
  }
  for(let j=-10;j<=10;j++)k.box(0x529ec0,x+j*.32,3.5,z,.04,.06,d+.55)
  k.out(0x568130,390,.56,653,1.24,1.14,11)
  k.finish()
}
