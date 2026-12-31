// The park meets the level north end of the bridge. Only the roadside
// bank drops steeply. The inland paths share a much longer, gentler grade.
export const gymBridge={x:626,half:3,top:7.2,head:350}
const {x,half,top,head}=gymBridge
export const landing=[x,344]
export const plaza={west:x-8,east:x+8,north:338,south:head}
export const parkBank={west:560,east:692,north:250,south:357}
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
export function parkHeight(u,z){
  const {north,south,west,east}=parkBank
  if(z<=north||z>=south||u<=west||u>=east)return 0
  const dx=u-x
  const flank=ease(Math.min(u-west,east-u)/52)
  const rise=ease((z-north)/(plaza.north-north))
  // Run the toe parallel to 中环西路 and keep it outside both carriageways.
  const toe=south+Math.min(0,dx*.055)
  return top*rise*flank*ease((toe-z)/(toe-head))
}
export function onGymBridge(u,z,h){
  return Math.abs(u-x)<=half&&z>=head&&z<462&&Math.abs(h-top)<.25
}
export function buildParkLanding(k){
  const {west,east,north,south}=plaza
  k.floor([[west,north],[east,north],[east,south],[west,south]],top+.025,'#bec2c1')
  for(const u of [west+.16,east-.16]){
    k.box(0x8b928f,u,top+.027,landing[1],.32,.018,south-north)
    for(const z of [north+.45,south-.45]){
      k.cyl(0x4d5349,u,top+.43,z,.16,.86,.16)
      k.cyl(0xffe6ac,u,top+.79,z,.17,.13,.17)
      k.cyl(0x3e4644,u,top+.89,z,.21,.07,.21)
    }
  }
  // Retain the embankment at the abutment, leaving the road clear below.
  k.out(0xaaa89c,x,3.28,354,6,6.56,.54)
  for(const u of [x-2.35,x+2.35]){
    k.out(0xaaa592,u,6.29,374,.48,.52,40)
    k.out(0xa69b84,u,7.21,(head+394)/2,.15,.026,394-head)
  }
  k.out(0xb9b3a5,x,6.29,389,5.87,.61,1.15)
  k.sign(x,6.29,388.4,4.08,.57,Math.PI,'体育馆  ·  北连廊','','#36524a','#fff8db')
}
