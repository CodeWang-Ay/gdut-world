import {boatNumber} from '../../../packages/vehicles/rowboatStyle.js'
export {boatNumber}
export const dockHeight=.79
export const landings=[
  {side:-1,edge:1073,west:1128,east:1136,slips:[1129.25,1132,1134.75]},
  {side:1,edge:1084,west:1130,east:1134,slips:[1132]}
]
// The stern faces the steps on both sides of the level boardwalk.
export const berths=landings.flatMap(({side,edge,slips})=>
  slips.map(x=>({x,z:edge+side*2.3,yaw:side<0?0:Math.PI,landZ:edge-side*1.03})))

export function onLanding(x,z,r){
  return landings.some(({west,east,side,edge})=>x>=west+r&&x<=east-r&&
    (z-1079)*side>=2-r&&(edge-z)*side>r)
}

export function boardingPlace(p){
  if(Math.abs((p.ground??0)-dockHeight)>.12||!onLanding(p.x,p.z,0))return -1
  return berths.findIndex(({x,landZ})=>Math.abs(p.z-landZ)<=1.32&&Math.abs(x-p.x)<=1.375)
}

export function jettyBlocksBoat(x,z,r){
  if(Math.abs(z-1079)>6.33+r)return false
  if(Math.abs(z-1079)<2.55+r&&x>1106-r&&x<1165+r)return true
  // Include the lower steps and the mooring posts beyond each deck.
  return landings.some(({west,east,side,edge})=>
    x>west-.06-r&&x<east+.06+r&&(z-1079)*side>0&&(z-edge)*side<.33+r)
}

export function buildLandings(k,rail){
  let i=0
  for(const {west,east,side,edge,slips} of landings){
    const join=1079+side*1.95,depth=Math.abs(edge-join)
    rail(1112,join,west,join,dockHeight)
    rail(east,join,1165,join,dockHeight)
    for(const x of [west,east]){
      rail(x,join,x,edge,dockHeight)
      k.column(0xb3aca2,x,.26,edge-side*.2,.32,.65,.32)
    }
    for(let x=west+.25;x<east;x+=.5)
      k.out(0xbca58c,x,dockHeight-.125,(edge+join)/2,.494,.25,depth)
    let start=west
    for(const x of slips){
      rail(start,edge,x-.55,edge,dockHeight)
      start=x+.55
      buildSlip(k,x,edge,side,i++)
    }
    rail(start,edge,east,edge,dockHeight)
  }
}

export function buildSlip(k,x,edge,side,i){
  const yaw=side<0?0:Math.PI
  // Short teak steps down to the transoms, with rubber buffers.
  for(let j=0;j<2;j++){
    const z=edge+side*(.08+j*.165)
    k.out(0x976139,x,.655-j*.137,z,1.08,.094,.16)
    k.box(0xffd57a,x,.706-j*.137,z+side*.04,1.08,.009,.032)
  }
  for(const u of [x-.52,x+.52]){
    const z=edge+side*.13
    k.column(0x543d32,u,.4,z,.094,.79,.094)
    k.cyl(0x374449,u,.43,z+side*.1,.109,.29,.109)
    k.cyl(0xd0cab9,u,.799,z,.116,.05,.116)
    k.line(0x49545a,[u-.085,.845,z],[u+.085,.845,z],.021)
  }
  const board=x-side*.891
  k.box(0x835539,board,1.42,edge-side*.024,.65,.19,.055)
  k.sign(board,1.42,edge-side*.055,.61,.157,yaw,boatNumber(i)+'  登船','',
    ['#126558','#a94335','#98661b','#24598e'][i%4],'#fffae9')
}
