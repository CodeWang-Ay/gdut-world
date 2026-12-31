import {MathUtils} from 'three'

// W214 saloon, one unit per metre. Coordinates along the car start at the
// middle of the bumpers. All four tyre contact points use the same datum.
export const carLength=4.949,carWidth=1.880,carHeight=1.48,wheelbase=2.961
export const end=carLength/2,front=.848-end,rear=front+wheelbase,radius=.348
const {abs,sin,PI,exp}=Math
const {smoothstep:step,lerp}=MathUtils
const bell=x=>exp(-x*x)
export const black=0x11151b,bright=0xbecad4,chrome=0xe6edf5,trim=0x090d13

// Sections from the leading edge, through the high points of the wings,
// to the short boot lip. z, shoulder half-width, shoulder and spine height.
const sections=[
  [-end,.842,.728,.803],[-2.433,.865,.748,.822],[-2.28,.904,.778,.85],
  [-2.04,.927,.809,.885],[front,.94,.842,.921],[-1.28,.933,.855,.94],
  [-1.04,.928,.866,.949],[-.4,.922,.877,.956],[.3,.922,.89,.972],
  [.86,.93,.915,.995],[rear,.94,.934,1.016],[1.76,.932,.945,1.03],
  [1.98,.919,.946,1.025],[2.252,.901,.94,1.008],[2.389,.888,.935,1.004],
  [2.445,.874,.931,1.005],[end,.851,.925,.986]
]
// Cubic interpolation avoids breaks in the reflected light bands along the doors.
export function section(z){
  let i=1
  while(i<sections.length-1&&z>sections[i][0])i++
  const a=sections[i-1],b=sections[i],p=sections[Math.max(0,i-2)],q=sections[Math.min(i+1,sections.length-1)]
  const d=b[0]-a[0],t=(z-a[0])/d
  const at=k=>lerp(a[k],b[k],t*t*(3-2*t))+d*t*(1-t)*
    ((1-t)*(b[k]-p[k])/(b[0]-p[0])-t*(q[k]-a[k])/(q[0]-a[0]))
  return [Math.min(carWidth/2,at(1)),at(2),at(3)]
}
// The boot lid meets the lamp surround here, at the trailing edge of the deck.
export const bootEdge=.623
export function tailZ(x,y){
  return end-.166*(x/.851)**4-.068*step(y,.446,.675)-.031*step(y,.78,.98)
    -.105*(1-step(y,.16,.442))
}
export function noseZ(x,y){
  // The flanks of the bumper sweep inwards around the two side intakes.
  const u=abs(x)
  const pocket=step(u,.32,.68)*(1-step(u,.735,.842))*bell((y-.385)/.081)
  return -end+.044+.022*pocket+.136*(x/.842)**4+.04*step(y,.491,.796)+.052*(1-step(y,.161,.365))
}
function surface(x,y,z){
  // Ease into the corner without folding the fender back on itself.
  const t=Math.max(0,(-z-2.018)/(end-2.018))
  return [x,y,z+(noseZ(x,y)+end)*t*t*(2-t)+(tailZ(x,y)-end)*step(z,1.865,end)]
}
export const foot=(x,z)=>.163+.042*(x/.851)**2*step(abs(z),2.01,end)
export function deck(x,z){
  const [width,h,mid]=section(z),u=abs(x)/width
  const hood=step(-z,.97,1.33)*step(z,-end,-2.28),d=z+end
  const crease=.013*bell((u-.27-.144*d)/.048)+.01*bell((u-.64-.112*d)/.05)
  const roll=.42*u**4+.58*(1-Math.sqrt(Math.max(0,1-u**10)))
  const y=lerp(mid,h,roll)+(1-u**16)*(hood*crease+.006*step(z,-end,-2.05)*(1-step(z,1.98,2.43))*bell((u-.786)/.071))
  return surface(x,y,z)
}
export const archRadius=.386
export const wheelGap=z=>Math.min(abs(z-front),abs(z-rear))
export function opening(z){
  const d=wheelGap(z)
  return d<archRadius?radius+Math.sqrt(archRadius**2-d*d):.163
}
export function side(s,z,y,out=0){
  const [w,h]=section(z),t=MathUtils.clamp((y-.163)/(h-.163),0,1)
  const door=step(wheelGap(z),.385,.68),ends=1-step(abs(z),2.015,end)
  const line=.797+.032*z
  const cut=.013*bell((y-line+.068)/.072)+.004*bell((y-line-.048)/.051)
  const sill=.023*bell((t-.235-.04*z)/.124)
  const inset=(.029+.048*door)*(1-t)**3+sin(PI*t)*(.017*door+cut+sill*door)
  return surface(s*(w-inset*ends+out),y,z)
}
