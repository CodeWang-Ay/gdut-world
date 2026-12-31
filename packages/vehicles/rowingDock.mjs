import {boatColour,boatNumber} from './rowboatStyle.js'

// Seven overlapping discs cover the 3.8 × 1.44 m rowboat through turns.
const end=1.9-.72,radius=Math.hypot(.72,end/6)
export function fitsHull(x,z,yaw,allowsPoint){
  if(!Number.isFinite(yaw))return false
  const dx=Math.sin(yaw)*end/3,dz=Math.cos(yaw)*end/3
  for(let i=-3;i<=3;i++)if(!allowsPoint([x+i*dx,z+i*dz],radius))return false
  return true
}

// The middle berth faces out from (x,z). Local +Z runs back to shore.
const span=5,depth=4,neck=1.65,spacing=3.15
const slips=[-spacing,0,spacing]
export function createDock({x:cx,z:edge,length=20,name,dockHeight=.29,waterLevel=.031,
  yaw=0,firstNumber=1,sign=name+'划船码头'}){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const world=(u,v)=>[cx+u*c+v*s,edge-u*s+v*c]
  const berths=slips.map(u=>{
    const [x,z]=world(u,-2.4),[landX,landZ]=world(u,1.15)
    return {x,z,yaw,landX,landZ,ground:dockHeight}
  })
  const dockStop=[berths[1].landX,berths[1].landZ,yaw,-.24]
  const [tx,tz]=world(0,-1.2)
  const dockTarget=[tx,1,tz]
  const high=dockHeight-waterLevel>.55
  function boardingPlace(p){
    const dx=p.x-cx,dz=p.z-edge,across=dx*c-dz*s,along=dx*s+dz*c
    if(Math.abs((p.ground??p.y??0)-dockHeight)>.08||along<0||along>2.4)return -1
    return slips.findIndex(u=>Math.abs(across-u)<=spacing/2)
  }
  function blocksDock(x,z,r=0){
    const dx=x-cx,dz=z-edge,across=Math.abs(dx*c-dz*s),along=dx*s+dz*c
    if(across<span+r&&along>-(high?.4:.3)-r&&along<depth+r)return true
    return across<neck+r&&along>=depth&&along<length+r
  }
  function buildDock(api){
    api.group(name+' · 划船码头')
    // Mesh frames rotate in the XZ plane, opposite the boat's Y-axis yaw.
    api.frame(cx,edge,-yaw,()=>landing(api,{sign,name,firstNumber,length,high,h:dockHeight,waterLevel}))
  }
  return {name,yaw,buildDock,berths,dockHeight,dockStop,dockTarget,boardingPlace,blocksDock}
}

// Fleet slots follow dock order. Keep the original stop and camera target
// for callers that only need the lake's primary destination.
export function combineDocks(docks){
  const berths=docks.flatMap(d=>d.berths)
  const stations=docks.flatMap(d=>d.berths.map(()=>d.name))
  function boardingPlace(p){
    let offset=0
    for(const dock of docks){
      const index=dock.boardingPlace(p)
      if(index>=0)return offset+index
      offset+=dock.berths.length
    }
    return -1
  }
  function blocksDock(x,z,r){return docks.some(d=>d.blocksDock(x,z,r))}
  function buildDock(api){for(const dock of docks)dock.buildDock(api)}
  return {...docks[0],berths,stations,boardingPlace,blocksDock,buildDock}
}

function landing({block,box,rod,beam,label},{sign,name,firstNumber,length,high,h,waterLevel}){
  const teak='#885531',iron='#374946',silver='#c9d1c7',ivory='#fff6d8',orange='#eb6030'
  const railEnd=Math.min(13,length-1),bottom=waterLevel-.2
  function deck(half,from,to){
    const z=(from+to)/2,d=to-from,n=Math.ceil(d*4)
    block(0,z,half*2,d)
    // Continuous backing keeps the seams between the planks walkable.
    box(0,h-.116,z,half*2,.22,d,teak)
    for(let i=0;i<n;i++)box(0,h-.024,from+(i+.5)*d/n,half*2,.048,d/n-.009,
      ['#c58d5c','#cc9766','#bd8555','#cc9361'][i%4])
  }
  deck(span,0,depth)
  deck(neck,depth,length)
  function rail(x,z,u,v){
    const count=Math.ceil(Math.hypot(x-u,z-v)/1.8)
    for(let i=0;i<=count;i++){
      const a=x+(u-x)*i/count,b=z+(v-z)*i/count
      rod(a,(h+1.03+bottom)/2,b,.066,h+1.03-bottom,iron,8)
      rod(a,h+1.05,b,.084,.072,silver,8)
    }
    for(const y of [.23,.51,.76,.99])beam([x,h+y,z],[u,h+y,v],y===.99?.048:.013,y===.99?teak:silver,8)
  }
  for(const s of [-1,1]){
    rail(s*span,0,s*span,depth)
    rail(s*span,depth,s*neck,depth)
    rail(s*neck,depth,s*neck,railEnd)
    // Life rings face the shore on either side of the entrance.
    const pt=j=>[s*3.5+.33*Math.cos(j*Math.PI/12),h+.59+.33*Math.sin(j*Math.PI/12),depth+.09]
    for(let i=0;i<24;i++)beam(pt(i),pt(i+1),.071,i%6<2?ivory:orange,9)
  }
  box(-neck,h+1.36,railEnd,1.56,.42,.09,teak)
  label(-neck,h+1.36,railEnd+.046,1.47,.35,sign,'#126558',ivory)
  label(-neck,h+1.36,railEnd-.046,1.47,.35,name,'#126558',ivory,Math.PI)
  rod(-neck,h+1.2,railEnd,.044,.46,iron)
  for(const [i,x] of slips.entries()){
    for(let j=0;j<(high?3:1);j++){
      const y=h-j*.18,z=-(j+.5)*.13
      box(x,y-.06,z,1.08,.12,.13,teak)
      box(x,y+.003,z-.04,1.08,.006,.043,'#ffe089')
    }
    for(const s of [-1,1]){
      const u=x+s*.8
      rod(u,(h+.55+bottom)/2,-.08,.082,h+.55-bottom,teak)
      rod(u,waterLevel+.28,-.13,.15,.35,iron)
      rod(u,h+.55,-.08,.109,.059,silver)
      beam([u-.13,h+.616,-.08],[u+.13,h+.616,-.08],.033,iron)
    }
    const post=x-1.04,slot=firstNumber+i-1,number=boatNumber(slot)
    const paint='#'+boatColour(slot).toString(16).padStart(6,'0')
    rod(post,h+.53,.08,.041,1.08,iron)
    box(post,h+1.03,.08,.85,.31,.07,teak)
    label(post,h+1.03,.116,.8,.26,number+' 登船',paint,ivory)
    label(post,h+1.03,.044,.8,.26,number+' 泊位',paint,ivory,Math.PI)
  }
}
