import {bankHeight} from './pinkGrovePlan.js'

// The west parapet continues the west edge of 教六. Leave the stair
// landing at x=1031 clear on the other side of the east parapet.
const west=1025,east=1030.3,x=(west+east)/2,y=8
const south=467,head=434.7
export const crossingBridge={x,y,west,east,south,head}
export const crossingStreet={area:'campus',x:1015.2,z:441.2,ground:0,yaw:-2.24,pitch:.24,label:'世界的十字路口 · 望向教六天桥'}
export const crossingDeck={area:'campus',x,z:441.7,ground:y,yaw:Math.PI,pitch:-.09,label:'教六 · 路口天桥'}
export const nearCrossingBridge=(u,z,r=0)=>u>=west-r&&u<=east+r&&z>=head-r&&z<=south+r
export const onCrossingBridge=(u,z,h)=>nearCrossingBridge(u,z)&&Math.abs(h-y)<.24

export function crossingBridgeHeight(u,z,h=0,r=.235){
  // The pavement, traffic and sloping path keep their own ground levels.
  if(h<3)return
  const margin=r+.13
  if(!onCrossingBridge(u,z,h)||u<west+margin||u>east-margin||z<head+margin)return null
  return y
}

export function buildCrossingBridge(k){
  const {out,box,solid,shadow,line}=k
  const cream=0xf3e6c5,beam=0xddbc7a,edge=0xf9e5ae,stone=0xc8bfae,metal=0xbfc7c8
  const width=east-west,len=south-head,center=(head+south)/2
  function rail(a,b,c,d){
    const n=Math.ceil(Math.hypot(a-c,b-d)/1.84)
    for(let i=0;i<=n;i++){
      const t=i/n
      box(0x9ba5a5,a+(c-a)*t,y+.56,b+(d-b)*t,.078,1.12,.078)
    }
    for(const v of [.28,.53,.8,1.095])
      line(v>1?0xf3f3eb:metal,[a,y+v,b],[c,y+v,d],v>1?.054:.035)
  }
  function pier(z,top){
    const base=bankHeight(x,z)
    for(const u of [west+.47,east-.47]){
      const ground=bankHeight(u,z)
      out(cream,u,(top+ground)/2,z,.65,top-ground,.73)
      out(0xb1a798,u,ground+.23,z,.72,.46,.8)
      out(0xe2d3b4,u,top-.79,z,.89,.31,.91)
      solid(u,z,.73,.82)
      shadow(u,ground+.13,z,2.45,2.13)
    }
    out(cream,x,top-.61,z,width-.38,.44,.83)
    shadow(x,base+.104,z,width+2,4)
  }

  // Transverse beams sit on paired square piers outside both kerbs.
  for(const z of [436.2,441.5,460.4,466.32])pier(z,y)
  out(stone,x,y-.235,center,width,.43,len)
  const tiles=k.floor([[west,head],[east,head],[east,south],[west,south]],y,'#bcb7b1')
  tiles.name='教六 · 路口天桥桥面'
  tiles.material.map?.repeat.set(2.5,2.5)
  for(const z of [head+.24,441.5,460.4,south-.17])
    box(0x797671,x,y+.006,z,width-.24,.012,.059)
  for(const u of [west,east]){
    out(beam,u,y-.34,center,.25,.73,len)
    box(edge,u,y-.053,center,.28,.13,len)
    box(cream,u,y+.063,center,.21,.126,len)
    out(0xc4b294,u+(u<x?.62:-.62),y-.528,center,.46,.36,len)
    rail(u,head,u,south)
  }
  rail(west,head,east,head)
  out(beam,x,y-.31,head,width+.23,.68,.24)
  box(edge,x,y-.05,head,width+.26,.138,.26)
  for(let z=440;z<466;z+=3.2)shadow(x,bankHeight(x,z)+.131,z,10.4,8.65)

  // Continue the existing junction paving east of the stair tower.
  k.floor([[1036,458],[1050,458],[1050,467],[1036,467]],.042,'#c7c0b1')
}
