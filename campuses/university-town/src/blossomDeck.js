// In the clear bay between the two columns of 教六's north gallery.
// The third-storey walk has no staircase into the flower grove.
const x=1072.08,north=438.8,south=467,y=8,half=2.2
const west=x-half,east=x+half
export const blossomDeck={x,north,south,y,west,east}
export function nearBlossomDeck(u,z,pad=0){
  return u>=west-pad&&u<=east+pad&&z>=north-pad&&z<=south+pad
}
export const onBlossomDeck=(u,z,h)=>Math.abs(h-y)<.24&&nearBlossomDeck(u,z)

// Each group leaves the central aisle open. The positions apply to the
// deck only, so students above do not obstruct the footpath underneath.
const visitors=[
  [x-1.57,north+.64,2.68,0xeeeade,true],
  [x-1.16,north+2.46,.86,0xeac2be],
  [x+1.41,north+.63,-.44,0xd64452],
  [x+1.05,north+3.17,3.02,0x333c4f,true],
  [x-1.58,north+4.89,-1.93,0xb0d6e7]
]
export function blossomDeckHeight(u,z,previous=0,r=.235){
  // Defer the meadow, steps and road to their individual ground surfaces.
  if(previous<3)return
  const margin=r+.108
  if(!onBlossomDeck(u,z,previous)||u<west+margin||u>east-margin||z<north+margin)return null
  if(visitors.some(([a,b])=>(a-u)**2+(b-z)**2<(r+.24)**2))return null
  return y
}

function photographer(k,u,z,angle,shirt){
  const c=Math.cos(angle),s=Math.sin(angle),skin=0xeeb898
  const at=(a,b,d)=>[u+a*c+d*s,y+b,z-a*s+d*c]
  k.shadow(u,y+.012,z,1.04,.76)
  for(const side of [-1,1]){
    k.line(0x313a47,at(side*.105,.93,0),at(side*.145,.1,side*.08),.086)
    k.ell(0xf2f2e8,...at(side*.145,.078,.055+side*.08),.18,.146,.311,angle)
    const elbow=at(side*.242,1.17,.223)
    k.line(shirt,at(side*.165,1.32,0),elbow,.073)
    k.line(skin,elbow,at(side*.071,1.5,.394),.054)
  }
  k.cyl(shirt,...at(0,1.12,0),.452,.495,.319,angle)
  k.ell(shirt,...at(0,1.28,0),.509,.302,.313,angle)
  k.cyl(skin,...at(0,1.425,0),.147,.15,.157)
  k.ell(skin,...at(0,1.6,.02),.316,.372,.294,angle)
  k.ell(0x292729,...at(0,1.675,-.025),.346,.277,.32,angle)
  k.box(0x262e35,...at(0,1.554,.404),.107,.189,.021,angle)
  k.box(0x95b8c6,...at(0,1.556,.39),.092,.165,.008,angle)
}

export function buildBlossomDeck(k){
  const {out,box,shadow}=k
  const mid=(north+south)/2,length=south-north,width=2*half
  const beam=0x486452,rail=0x73887d
  out(0xd2cbb8,x,y-.214,mid,width,.397,length)
  const floor=k.floor([[west,north],[east,north],[east,south],[west,south]],y,'#e0dbce')
  floor.name='教六 · 赏花观景台'
  for(const side of [-1,1]){
    out(beam,x+side*1.74,y-.521,mid,.353,.363,length)
    box(0x55765b,x+side*half,y-.268,mid,.13,.563,length)
    box(0xd3c399,x+side*half,y-.061,mid,.15,.113,length)
  }
  box(beam,x,y-.283,north,width+.14,.573,.147)
  // The supports straddle 环教北路 and leave the forest path clear.
  for(const z of [441.2,445.9,456.1,464.4]){
    out(beam,x,y-.547,z,width,.33,.6)
    for(const side of [-1,1]){
      const u=x+side*1.72
      out(0xe1dac6,u,3.655,z,.57,7.31,.62)
      box(0xb3b0a3,u,.313,z,.603,.623,.66)
      k.solid(u,z,.603,.66)
      if(z!==441.2)shadow(u,.132,z,1.82,2.21)
    }
  }
  for(let z=446.1;z<south;z+=3)shadow(x,.126,z,8.35,7.7)

  // Only the south end opens onto the building. A continuous rail turns
  // both corners of the lookout, with four horizontal tubes on each side.
  for(const u of [west+.056,east-.056]){
    for(let i=0;i<=11;i++){
      const z=north+.06+i*(length-.06)/11
      box(0x52695c,u,y+.559,z,.069,1.118,.069)
      box(0x869083,u,y+.05,z,.134,.1,.121)
    }
  }
  box(0x52695c,x,y+.559,north+.06,.069,1.118,.069)
  for(const h of [.297,.548,.8,1.072]){
    const r=h>1?.042:.029
    for(const u of [west+.056,east-.056])k.line(rail,[u,y+h,north+.06],[u,y+h,south],r)
    k.line(rail,[west+.056,y+h,north+.06],[east-.056,y+h,north+.06],r)
  }
  for(const [u,z,angle,shirt,camera] of visitors){
    if(camera)photographer(k,u,z,angle,shirt)
    else k.person(u,y,z,angle,shirt)
  }
}
