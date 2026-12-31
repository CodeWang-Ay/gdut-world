import {training,stairAxis as sx,lobbyEast as right} from './techPlan.js'

const white=0xf5f6f4,metal=0x8a999f
const [,z,,d]=training
const front=z+d/2

// One flight runs to the 4 m lobby. Use the same limits for the rendered
// handrails, approaches at pavement level and the four walking lanes.
const foot=445.5,top=439.02,count=22,rise=4/count,tread=(foot-top)/count
const rails=[-2,-1,0,1,2].map(j=>sx+j*3.29)
export function trainingHeight(x,z,previous,r=.235){
  if(Math.abs(x-sx)>6.76+r||z<front||z>foot+r)return
  if(z>foot)return previous<.23?0:null
  if(Math.abs(x-sx)>=6.58-r-.05||z<front+.38+r)return null
  if(z>=top-r&&rails.some(u=>Math.abs(x-u)<r+.055))return null
  const y=Math.min(4,(foot-z)*rise/tread)
  return Math.abs(previous-y)<.23?y:null
}

export function trainingExit({x,z,ground}){
  if(!ground||Math.abs(x-sx)>6.58||z<front||z>foot)return
  const lane=rails.slice(0,-1).map(a=>a+1.645).sort((a,b)=>Math.abs(x-a)-Math.abs(x-b))[0]
  return [...(z<top?[[lane,z,4],[lane,top,4]]:[]),[z<top?lane:x,foot,0],[z<top?lane:x,451,0]]
}

export function trainingHall(k){
  const {out,box,line,solid}=k
  box(0x24323b,sx,5.48,front+.07,13.62,2.96,.19)
  for(let i=-2;i<=2;i++){
    const u=sx+i*2.66
    box(0x516574,u,5.21,front+.18,2.56,2.42,.08)
    box(0x9eaab1,u,5.21,front+.24,.062,2.42,.06)
    for(const t of [-1,1])box(white,u+t*.13,5.12,front+.28,.05,.65,.07)
  }
  for(const u of [sx-6.95,sx+6.95])out(white,u,5.48,front+.32,.5,2.96,.66)
  out(white,sx,7.08,front+1.13,14.48,.25,2.89)
  for(let i=0;i<count;i++){
    const h=(i+1)*rise,v=foot-i*tread
    box(0xc5ccd0,sx,h/2,v-tread/2,13.52,h,tread)
    box(0x969fa3,sx,h-.035,v,13.52,.07,.025)
  }
  out(0xc4cbd0,sx,2,(front+top)/2,13.52,4,top-front)
  solid(sx,(front+foot)/2,13.52,foot-front)
  for(const u of rails){
    line(metal,[u,1,foot],[u,5,top],.048)
    for(let i=0;i<=count;i+=2)k.cyl(metal,u,.51+i*rise,foot-i*tread,.062,.98,.062)
    if(Math.abs(u-sx)>6){
      line(metal,[u,5,top],[u,5,front],.048)
      k.cyl(metal,u,4.5,front+.24,.062,1,.062)
    }
  }
  for(const u of [sx-7.95,right+12.65]){
    k.cyl(0xdfe4e4,u,3.6,444,.14,7.2,.14)
    for(const t of [-1,1]){
      line(white,[u,6.86,444],[u+t*.91,7.32,444],.055)
      box(white,u+t*.94,7.34,444,.72,.13,.28)
    }
    solid(u,444,.22,.22)
  }
  for(const u of [right+4,right+10.5]){
    box(0xa8a598,u,.22,438.92,5.74,.35,1.18)
    solid(u,438.92,5.74,1.18)
    for(let j=-4;j<=4;j++)k.ell(j%2?0x5f8046:0x71934f,u+j*.61,.53,438.92,.84,.48,.9)
  }
  k.sign(right+7,3.67,front+.22,7.2,.96,0,'科创实训楼 A 栋','','#47525c','#ffffff')
}
