// The low link meets the north gallery just west of 教四's east stair.
// The technology building supplies the platform and glass doors at north.
const x=1213,y=4,half=2.2,north=429.5,south=467
const west=x-half,east=x+half
export const techBridge={x,y,north,south,west,east}
export const techBridgeStart={area:'campus',label:'教四 ↔ 科技楼 · 二楼天桥',
  x,z:south-3,ground:y,yaw:0,pitch:.29}
export function nearTechBridge(u,z,pad=0){
  return u>=west-pad&&u<=east+pad&&z>=north-pad&&z<=south+pad
}
export function onTechBridge(u,z,h){
  return Math.abs(h-y)<.23&&nearTechBridge(u,z)
}
export function techBridgeHeight(u,z,prev=0,r=.235){
  if(!prev||z>=south||!nearTechBridge(u,z,r+.13))return
  if(!onTechBridge(u,z,prev)||Math.abs(u-x)>half-r-.13||z<north+r+.1)return null
  return y
}

// Follow the gallery into the adjoining stair and descend both flights
// before joining 环教北路. The lower landing opens straight to the north.
export function techBridgeExit({x:u,z,ground}){
  if(!onTechBridge(u,z,ground))return
  const gate=1216.95,turn=1224,outer=south-2.58,inner=south-.86
  return [[x,south+1.48,y],[gate,south+1.48,y],[gate,outer,y],
    [turn,outer,y/2],[turn,inner,y/2],[gate,inner,0],[gate,451,0]]
}

export function buildTechBridge(k){
  const {out,box,line,solid,shadow}=k
  const ivory=0xefe9d8,cream=0xefd89a,silver=0xe1e6e2
  const mid=(north+south)/2,length=south-north,width=half*2
  out(0xd9d2c3,x,y-.18,mid,width-.24,.34,length)
  const tile=k.floor([[west,north],[east,north],[east,south],[west,south]],y,'#d5d0c5')
  tile.name='教四 ↔ 科技楼 · 二楼天桥'
  for(const sign of [-1,1]){
    const edge=x+sign*(half-.08)
    out(cream,edge,y-.245,mid,.16,.61,length)
    out(0xfcf1d2,edge,y+.067,mid,.2,.088,length)
    box(0xbda779,edge,y-.54,mid,.19,.043,length)
    out(0xd2c7b0,x+sign*1.59,y-.435,mid,.3,.23,length)
    for(let i=0;i<=25;i++){
      const z=north+.06+(length-.12)*i/25
      box(0xb6bdb7,edge,y+.59,z,.069,1.02,.069)
      box(silver,edge,y+.136,z,.12,.073,.12)
    }
    for(const h of [.32,.57,.82,1.08])
      line(h>1?0xf8faf3:silver,[edge,y+h,north],[edge,y+h,south],h>1?.048:.032)
  }
  // The middle span clears the full carriageway and both kerbs.
  for(const z of [436.5,444.6,457.4,464.5]){
    out(ivory,x,y-.52,z,width-.26,.38,.58)
    for(const side of [-1,1]){
      const u=x+side*1.59,h=y-.7
      out(ivory,u,h/2,z,.54,h,.54)
      box(0xbab6a8,u,.15,z,.57,.3,.57)
      solid(u,z,.57,.57)
      shadow(u,.074,z,1.9,1.9)
    }
  }
  for(let z=north+3;z<south;z+=5)shadow(x,.071,z,8,11)
}
