import {balcony,plinth} from './secondDiningLayout.js'

// Each opening replaces exactly two façade bays. Coordinates are local
// to the same ground-floor origin as the dining hall and the yellow stairs.
export const upperDoors=[
  {x:16.9,z:-23,angle:Math.PI,width:4.6,label:'北门'},
  {x:33,z:-11,angle:Math.PI/2,width:4,label:'东门'},
  {x:1.3,z:31,angle:0,width:3.8,label:'南门'}
]
export function upperOpening(x,z){
  return upperDoors.some(door=>Math.hypot(x-door.x,z-door.z)<door.width/2)
}

const frame=0x293637,amber=0xf4b633,stone=0xd4cdc0,lamp=0xfff5ce
// The existing pane graphics face outside only. On the inside keep the
// view of the trees and the gallery through the actual window frames.
export function upperWindow({box},x,z,w,a){
  const sn=Math.sin(a),cs=Math.cos(a)
  const bar=(tint,h,depth,width,height,thickness)=>
    box(tint,x-depth*sn,balcony-plinth+h,z-depth*cs,width,height,thickness,a)
  bar(stone,.33,.044,w,.66,.21)
  bar(frame,.69,.094,w,.072,.239)
  bar(0xd3e3df,1.118,.048,w-.066,.081,.015)
  bar(0xd3e3df,1.2,.048,w-.066,.03,.015)
  bar(frame,5.27,.042,w,.26,.241)
}

export function buildUpperPortals({box,sign}){
  const base=balcony-plinth
  for(const {x,z,angle:a,width:w,label} of upperDoors){
    const sn=Math.sin(a),cs=Math.cos(a)
    const point=(t,h,d)=>[x+t*cs+d*sn,base+h,z-t*sn+d*cs]
    const panel=(tint,t,h,d,width,height,depth)=>box(tint,...point(t,h,d),width,height,depth,a)
    const strip=w/2-1.5
    // Open sliding leaves park behind the jambs. The clear span is
    // three metres with no centre post or raised door track.
    for(const s of [-1,1]){
      const t=s*(1.5+strip/2)
      panel(0x47616b,t,1.48,0,strip,2.96,.124)
      panel(frame,s*(w/2-.038),1.48,0,.076,2.96,.23)
      panel(frame,s*1.567,1.48,0,.134,2.96,.32)
      panel(amber,t,1.118,0,strip,.083,.15)
      panel(0xbbc8c5,s*1.659,1.35,.108,.035,.552,.061)
      panel(lamp,s*1.56,1.48,.171,.022,2.83,.027)
    }
    panel(frame,0,2.934,0,w,.152,.4)
    panel(lamp,0,2.848,0,2.91,.026,.21)
    panel(0x254946,0,3.393,0,w,.782,.348)
    sign(...point(0,3.394,.181),w-.104,.732,a,'东二食堂 · 二楼　'+label,'','#254946','#fff4dd')
    sign(...point(0,3.394,-.181),3.27,.694,a+Math.PI,label+'　安全出口','','#126451','#f8fff4')
    panel(amber,0,3.787,0,w,.048,.363)
    panel(0x394d54,0,4.604,0,w,1.596,.167)
    for(const t of [-w/2+.04,0,w/2-.04])panel(frame,t,4.604,0,.081,1.596,.218)
    panel(frame,0,5.314,0,w,.172,.214)
  }
}
