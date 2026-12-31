import {plinth,balcony} from './secondDiningLayout.js'
import {switchHeight,descendSwitchback,buildSwitchback} from './hallSwitchback.js'

// Rotate the shared switchback a quarter turn so both mouths face east.
// Its (u,v) basis becomes (-z,x) in the dining hall, in metres.
const west=-32.48,foot=-24,half=2,bend=west+1.92
export const stairHole=[[west,-half],[west,half],[foot,half],[foot,-half]]
const stair={
  x:0,z:west,w:half*2,foot,bend,turnZ:(west+bend)/2,run:foot-bend,
  get base(){return plinth},get top(){return balcony},get mid(){return (plinth+balcony)/2}
}

export function diningStairHeight(x,z,h,r=.235){
  const level=switchHeight(stair,-z,x,h,r)
  // The last descending step can leave the flight a few centimetres above the plinth.
  if(level===undefined&&x>foot&&x<foot+.5&&z<0&&z>-half&&h>plinth&&h-plinth<.22)return plinth
  return level
}

export function onDiningStair(x,z,h){
  return x<=foot&&diningStairHeight(x,z,h,0)!=null
}

export function descendDiningStair(x,z,h){
  const steps=descendSwitchback(stair,-z,x,h)
  steps.at(-1)[1]=foot+1.5
  return steps.map(([u,v,y])=>[v,-u,y])
}

export function buildDiningStair(k){
  const {line,box,sign}=k
  const east=Math.PI/2,steel=0x394847,silver=0xc3cac7,ochre=0xeca12b
  // The parent sits on the ground-floor plinth. Convert walk heights
  // only here; both the route and height queries use campus elevations.
  const block=(c,u,y,v,w,h,d,yaw=0,tilt=0)=>box(c,v,y-plinth,-u,w,h,d,east+yaw,tilt)
  function guard(u,v,a,b,from,to=from){
    const start=from-plinth,end=to-plinth
    const count=Math.ceil(Math.hypot(a-u,b-v)/1.36)
    for(let i=0;i<=count;i++){
      const t=i/count
      k.cyl(steel,v+(b-v)*t,start+(end-start)*t+.49,-u+(u-a)*t,.061,1.17,.061)
    }
    for(const h of [.32,.55,.78,1.065]){
      line(h>1?ochre:silver,[v,start+h,-u],[b,end+h,-a],h>1?.048:.025)
    }
  }
  buildSwitchback({box:block,out:block},{...stair,count:Math.ceil((balcony-plinth)/.36)},guard)
  guard(-half,west,-half,foot,balcony)
  guard(-half,west,half,west,balcony)
  // Close the non-walkable underside. The dark stringer along the
  // upper return is visible from the dining tables on the south side.
  const rise=stair.mid-plinth
  box(0xd7d2c7,stair.turnZ,(rise-.31)/2,0,bend-west,rise-.31,4)
  box(0xe6e2d9,(bend+foot)/2,rise/2,1,stair.run,rise,1.94)
  line(steel,[bend,rise-.13,1.99],[foot,rise*2-.13,1.99],.082)
  for(const dz of [-1.93,-.07])k.cyl(steel,foot+.035,4.11,dz,.038,1.03,.038)
  box(steel,foot+.03,3.31,-1,.12,.66,2.5)
  sign(foot+.096,3.31,-1,2.46,.62,east,'↑ 二楼餐厅','','#205248','#fff7dc')
  box(steel,foot+.048,rise*2+.71,-1,.1,.47,1.83)
  sign(foot+.104,rise*2+.71,-1,1.8,.44,east,'← 下至一楼','','#205248','#fff7dc')
  // The half-landing is approached from opposite sides in each direction.
  for(const dz of [-1,1]){
    box(steel,west-.245,rise+1.55,dz,.084,.524,1.78)
    sign(west-.196,rise+1.55,dz,1.72,.47,east,dz<0?'← 二楼餐厅':'一楼大厅 →','','#205248','#fff7dc')
    box(0xfffae0,west-.181,rise+1.88,dz,.068,.062,1.59)
  }
}
