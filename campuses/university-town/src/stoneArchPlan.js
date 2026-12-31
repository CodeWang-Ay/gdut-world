// Metres along the centre line, measured from midspan. Rendering, foot
// placement and boat clearance all use the same two parabolic profiles.
export const archHalfWidth=1.6
export function stoneArch(name,[a,b,first],[u,v,last],rise){
  const x=(a+u)/2,z=(b+v)/2,half=Math.hypot(u-a,v-b)/2
  const dx=(u-a)/(2*half),dz=(v-b)/(2*half)
  const deck=t=>first+(last-first)*(.5+t/(2*half))+rise*(1-(t/half)**2)
  const opening=half*.82
  const soffit=t=>Math.max(-.32,(deck(0)-.43)*(1-(t/opening)**2)-.32)
  return {name,x,z,dx,dz,half,deck,soffit,
    along:(a,b)=>(a-x)*dx+(b-z)*dz,side:(a,b)=>(b-z)*dx-(a-x)*dz}
}
