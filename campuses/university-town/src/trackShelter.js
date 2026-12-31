import * as T from 'three'
import {hillGates,SPORTS_Y,trackRoof} from './sportsPlan.js'
import {hallKit} from './campusHallKit.js'

const [x,gate]=hillGates.south,z=gate+7.3
const front=-2.6,spacing=1.45
const drinks=[
  ['矿泉水',2,0x2377ae,'#196399'],
  ['运动饮料',4,0xe87924,'#b84617'],
  ['冰红茶',3,0xb53638,'#93233b']
]
export const trackKiosk={area:'campus',label:'南田径场 · 红棚售货机',x:x-.45,z,ground:SPORTS_Y,yaw:Math.PI/2,pitch:.08}
export function underTrackRoof(u,v){
  const {west,north,width,depth}=trackRoof
  return u>=west&&u<=west+width&&v>=north&&v<=north+depth
}

function canopy(k,steel){
  const {out,box,solid,line}=k
  const {west,north,width,depth,eave,rise}=trackRoof
  const cx=west+width/2-x,cz=north+depth/2-z,half=depth/2
  const slope=Math.atan2(rise,half),length=Math.hypot(rise,half)
  const end=width/2-.64,span=half-.65
  // The two long eaves are parallel to the fence. Open trusses keep the
  // full passage from the court gate to the track free of centre columns.
  for(const s of [-1,1]){
    const v=cz+s*half/2,tilt=s*slope
    out(0x87383a,cx,eave+rise/2,v,width,.12,length,0,tilt)
    for(let u=.5;u<width;u+=.5)
      out(0xa64b49,cx-width/2+u,eave+rise/2+.072,v,.034,.045,length,0,tilt)
    out(0x512a30,cx,eave-.08,cz+s*half,width+.08,.22,.14)
    for(const u of [cx-end,cx,cx+end])
      out(steel,u,eave+rise/2-.16,v,.15,.19,length,0,tilt)
    for(let i=1;i<=4;i++){
      const d=span*i/4
      out(steel,cx,eave+rise*(1-d/half)-.31,cz+s*d,2*end,.13,.1)
    }
    const u=cx+s*end
    for(const side of [-1,0,1]){
      const t=cz+side*span
      out(steel,u,(eave-.25)/2,t,.2,eave-.25,.2)
      out(0x92928b,u,.17,t,.39,.34,.39)
      solid(u,t,.39,.39)
      line(steel,[u,eave-1.38,t],[u-s*1.18,eave-.36,t],.069)
    }
    out(steel,cx,eave-.32,cz+s*span,2*end,.18,.18)
    for(const dx of [-4.8,4.8])box(0xfff6cb,cx+dx,eave-.44,cz+s*span,2.5,.059,.16)
  }
  for(const u of [cx-end,cx,cx+end]){
    out(steel,u,eave-.38,cz,.15,.16,2*span)
    for(let i=-4;i<4;i++){
      const d=(i+.5)*span/4
      line(steel,[u,eave-.38,cz+i*span/4],[u,eave+rise*(1-Math.abs(d)/half)-.17,cz+d],.045)
      line(steel,[u,eave-.38,cz+(i+1)*span/4],[u,eave+rise*(1-Math.abs(d)/half)-.17,cz+d],.045)
    }
  }
  out(0x592930,cx,eave+rise+.085,cz,width+.1,.12,.28)
  out(steel,cx,eave+rise-.31,cz,2*end,.17,.15)
}

export function trackShelter(scene){
  const k=hallKit(scene,'南田径场 · 红棚售货机',x,z)
  k.group.position.y=SPORTS_Y
  const {box,out,solid,sign,cyl}=k
  const steel=0x3c494d,cream=0xeceadf
  canopy(k,steel)
  // The three bays share one hood and one collection state.
  sign(front,2.49,0,4.35,.51,Math.PI/2,'自 助 饮 料 站','COLD DRINKS  ·  校园卡支付','#16394a','#fff4c7')
  out(steel,front-.36,2.49,0,.7,.55,4.4)
  drinks.forEach(([name,price,color,bg],i)=>{
    const v=(i-1)*spacing
    const panel=(c,y,d,w,h,depth,offset=0)=>box(c,front+d,y,v+offset,depth,h,w)
    out(color,front-.49,1.13,v,.98,2.22,1.433)
    panel(steel,.1,0,1.39,.2,.06)
    panel(0x102734,1.34,.012,1.02,1.26,.04,.145)
    sign(front+.04,2.08,v,1.38,.255,Math.PI/2,name+'   ¥'+price,'',bg,'#ffffff')
    for(let j=0;j<4;j++){
      const y=.77+j*.29
      panel(cream,y,.099,.995,.038,.15,.145)
      for(let n=-2;n<=2;n++){
        const u=front+.088,t=v+.145+n*.182
        cyl(i===0?0x9ddcf0:i===1?0xffb545:0x984325,u,y+.124,t,.115,.2,.115)
        cyl(j%2?cream:color,u,y+.125,t,.12,.085,.12)
        cyl(color,u,y+.242,t,.063,.043,.063)
      }
    }
    panel(0x102734,1.32,.026,.287,.76,.068,-.53)
    panel(0x89e8f0,1.51,.065,.228,.22,.02,-.53)
    panel(0xe7ede8,1.18,.065,.208,.13,.02,-.53)
    panel(0x15212c,.425,.03,1.04,.32,.09)
    panel(0x839296,.585,.091,1.09,.044,.13)
    panel(0x58ebc8,.8,.05,.13,.044,.034,-.53)
    k.shadow(front-.36,.015,v,2.2,2.2)
  })
  solid(front-.43,0,1.14,4.4)
  k.finish()

  const bottle=new T.Mesh(new T.CylinderGeometry(.078,.078,.34,12),new T.MeshLambertMaterial())
  bottle.rotation.x=Math.PI/2
  bottle.visible=false
  k.group.add(bottle)
  let pending=null
  function reset(){pending=null;bottle.visible=false}
  function action(p,show,message){
    const dx=p.x-x-front,dz=p.z-z
    if(dx<.16||dx>2.65||Math.abs(dz)>=spacing*1.5||Math.abs(p.ground-SPORTS_Y)>.4)return false
    const index=pending??Math.round(dz/spacing)+1
    const [name,price,color]=drinks[index],offset=(index-1)*spacing
    if(pending!==null){
      show('取出'+name,()=>{
        if(pending!==index)return
        reset()
        message('已取出'+name+'，喝完继续运动吧！')
      })
    }else{
      show('购买'+name+' · ¥'+price,()=>{
        if(pending!==null)return
        pending=index
        bottle.material.color.setHex(color)
        bottle.position.set(front+.11,.4,offset)
        bottle.visible=true
        message('校园卡支付 ¥'+price+'，请取走'+name)
      })
    }
    return true
  }
  return {action,reset,blocked:(u,v,r)=>k.blocked(u-x,v-z,r)}
}
