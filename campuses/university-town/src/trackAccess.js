import {Quaternion,Vector3} from 'three'
import {gymBridge} from './gymPark.js'

const roof=gymBridge.top,mid=roof/2,ground=.057
export const poolLevel=mid
const g={head:693,split:698.4,resume:700.1,foot:705.5,north:594,south:599}
const bend={west:760,turn:766.2,east:768,north:599,centre:601,south:603}
const poolFlight={head:566,foot:573,north:560,south:564}
export const returnBay=bend
export const trackDecks=[
  // Only the west flight interrupts the upper deck above the pool arcade.
  [557,573,551,560],[557,poolFlight.head,poolFlight.north,poolFlight.south],[630,686,546,552],[573,686,552,560],
  [657,686,560,603],[686,g.head,593,603],
  [657,782,603,609],[bend.west-2,bend.west,bend.centre,bend.south]
]
// A level circuit around both basins, including the covered passages.
export const poolDecks=[[564,573,564,568],[573,662,554,564],[573,578,564,603],[652,662,564,603],[573,669,603,609]]
function poolStairHeight(x,z,edge=0){
  const {head,foot,north,south}=poolFlight
  if(x<head||x>foot||z<north||z>south)return
  return z<north+edge||z>south-edge?null:grade(x,head,foot,roof,mid)
}
export const courtStair={left:657.55,divider:664,right:668.69,head:609,foot:614.6}
export function courtStairLevel(x,z,r=0){
  const {left,divider,right,head,foot}=courtStair
  if(z<head||z>foot||x<left||x>right)return
  const edge=r+.08
  if(x<left+edge||x>right-edge||Math.abs(x-divider)<edge)return null
  return mid*(foot-z)/(foot-head)
}
export function poolDeckHeight(x,z){
  if(x<564||x>669||z<554||z>609)return
  if(poolDecks.some(([a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d))return mid
  return poolStairHeight(x,z)
}
// Four broad flights with level rest bays along the west pool wall.
export function poolWestLevel(x,z){
  if(x<564||x>=573||z<568||z>596)return
  const i=Math.min(3,Math.floor((z-568)/7.5))
  return mid-(i+Math.min(1,(z-568-i*7.5)/5.5))*((mid-ground)/4)
}
export function trackOpening(x,z){
  if(z>poolFlight.north&&z<poolFlight.south&&Math.abs(x-poolFlight.head)<.5)return true
  return x>=g.head&&x<g.head+.5&&z>g.north&&z<g.south||
    x>=bend.west&&x<bend.west+.5&&z>bend.centre&&z<bend.south
}
const clamp=t=>Math.max(0,Math.min(1,t))
const grade=(x,a,b,y,h)=>y+(h-y)*clamp((x-a)/(b-a))
const bendHeight=(x,z)=>grade(x,bend.west,bend.turn,z<bend.centre?ground:roof,mid)
const gHeight=x=>x<g.resume?grade(x,g.head,g.split,roof,mid):grade(x,g.resume,g.foot,mid,ground)

// Select a level from the incoming height so the gallery never steals a
// walker from the flight above it. The field and the gate remain at grade.
export function trackStairHeight(x,z,prev,r){
  const edge=.105+r
  if(prev>.245){
    const level=poolStairHeight(x,z,edge)
    if(level!==undefined)return level!==null&&Math.abs(level-prev)<.245?level:null
  }
  if(x>=g.head&&x<=g.foot&&z>=g.north-r&&z<=g.south+r){
    if(z<g.north+edge||z>g.south-edge||Math.abs(z-(g.north+g.south)/2)<r+.04)return null
    const h=gHeight(x)
    return Math.abs(h-prev)<.245?h:null
  }
  const {west,turn,east,north,centre,south}=bend
  if(x<west||x>east||z<north-r||z>605+r)return
  // Beyond the top edge the regular deck handles the roof and its border.
  if(z>=south&&prev>mid+.25)return
  // Second-storey opening from the half landing into the gallery.
  if(z>=south){
    if(prev<.245)return
    return x>=turn+edge&&x<=east-edge&&Math.abs(prev-mid)<.245?mid:null
  }
  if(z<north+edge||x>east-edge)return null
  if(z>south-edge&&x<turn+edge)return null
  if(x<turn+edge&&Math.abs(z-centre)<edge)return null
  const h=bendHeight(x,z)
  return Math.abs(h-prev)<.245?h:null
}

// Flight starts above the surface. Seed the ordinary walk check with the
// exposed level, then let it reject rails, posts and blocked landings.
export function trackLandingHeight(x,z,y){
  const steps=poolWestLevel(x,z)??(z>courtStair.head?courtStairLevel(x,z):undefined)
  if(steps!==undefined)return y>steps+.32?steps:0
  if(x<557||x>782||z<546||z>609)return 0
  if(y>roof+.32&&trackDecks.some(([a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d))return roof
  let h=poolDeckHeight(x,z)??0
  if(x>=g.head&&x<=g.foot&&z>=g.north&&z<=g.south)h=gHeight(x)
  else if(x>=bend.west&&x<=bend.east&&z>=bend.north&&z<bend.south)h=bendHeight(x,z)
  return y>h+.32?h:0
}

export function trackAccessName(x,z,y,approach=0){
  if(z>courtStair.head&&courtStairLevel(x,z)!=null)return '游泳池 · 球场侧楼梯'
  if(poolWestLevel(x,z)!==undefined)return "游泳池 · 西侧宽梯"
  if(y>=mid-.24&&y<roof&&poolDeckHeight(x,z)!==undefined)return y>mid+.1?'游泳池 · 连廊楼梯':'游泳池 · 二楼连廊'
  if(x>=g.head&&x<=g.foot+approach&&z>=g.north&&z<=g.south)return '北田径场 · G 区外梯'
  if(y>6.95&&x>=680&&x<(z<593?686:693)&&z>=555&&z<603)return '北田径场 · 西南连桥'
  const {west,east,north,centre,south}=bend
  if(x<west-Math.max(2,approach)||x>east||z<north||z>=605)return
  const foot=x>=west-approach&&x<west&&z<centre
  const landing=x>=west-2&&x<west&&z>=centre&&z<south&&y===roof
  if(foot||landing||x>=west&&(z<south||y===mid))return '北田径场 · 弯道楼梯'
}

const white=0xf1eee4,stone=0xc4bdaf,steel=0x8d948e,cap=0xe7e1cf
const axis=new Vector3(0,0,1)
export function buildTrackAccess(k){
  const {out,box,line,cyl,solid,shadow}=k
  // Leave the undercroft clear beside the west gate and the pool road.
  // Keep the service lane clear between the two elevated walks.
  k.floor([[658,564],[664,564],[664,555],[667,555],[669,603],[658,603]],.048,'#c6c3ba')
  k.floor([[667,555],[673,555],[675,603],[669,603]],.048,'#9e9e99')
  k.floor([[673,555],[680,555],[680,603],[675,603]],.048,'#c6c3ba')
  for(const x of [658.22,679.78])box(steel,x,.05,583.5,.13,.012,39)
  k.floor([[680,555],[686,555],[686,593],[704.5,593],[704.5,603],[680,603]],.048,'#ccc9c1')
  for(const z of [565,575,585,592,600.8]){
    const end=z>593?692:685.5
    for(const x of [680.65,end]){
      out(white,x,3.27,z,.54,6.54,.54)
      box(stone,x,.18,z,.72,.36,.72)
      solid(x,z,.72,.72)
      shadow(x,.057,z,2.9,2.3)
    }
    out(stone,(680.35+end)/2,6.29,z,end-679.7,.52,.59)
    box(0xfff5d8,683,6.01,z,1.69,.063,.21)
  }
  for(const x of [680.4,685.52])out(stone,x,6.35,578,.36,.4,46)
  function slope(a,b,y,h,z,depth,thickness,color){
    const rot=new Quaternion().setFromAxisAngle(axis,Math.atan((h-y)/(b-a)))
    out(color,(a+b)/2,(y+h)/2,z,Math.hypot(b-a,h-y),thickness,depth,rot)
  }
  function edge(a,b,y,h,z,centre=false){
    if(!centre){
      slope(a,b,y+.17,h+.17,z,.19,.78,white)
      slope(a,b,y+.584,h+.584,z,.216,.062,cap)
    }
    const n=Math.ceil((b-a)/1.48)
    for(let i=0;i<=n;i++){
      const x=a+(b-a)*i/n,t=y+(h-y)*i/n
      cyl(steel,x,t+(centre?.5:.75),z,.062,centre?1:.5,.062)
    }
    for(const dh of centre?[.51,1]:[.78,1.03])
      line(steel,[a,y+dh,z],[b,h+dh,z],.036)
  }
  function flight(a,b,y,h,north,south,divided=false){
    const length=b-a,w=south-north,z=(north+south)/2
    const rise=Math.abs(y-h)/20,step=length/20
    slope(a,b,y-.19,h-.19,z,w-.18,.283,stone)
    for(let i=0;i<20;i++){
      const x=a+(i+.5)*step,t=Math.max(y,h)-(h>y?19-i:i)*rise
      out(0x817d79,x,t-.122,z,step+.002,.244,w-.18)
      box(0x99938a,x,t-.012,z,step,.024,w-.19)
      box(i===0||i===19?0xe1c592:0xbeb9b0,x+Math.sign(y-h)*(step/2-.021),t+.003,z,.04,.009,w-.19)
    }
    for(const v of [north+.035,south-.035])edge(a,b,y,h,v)
    if(divided)edge(a,b,y,h,z,true)
    shadow((a+b)/2,.066,z,length*1.45,w*1.25)
  }
  flight(poolFlight.head,poolFlight.foot,roof,mid,poolFlight.north,poolFlight.south)
  // A broad straight stair against the end wall of the blue bank. The two
  // halves share a level landing and a continuous centre handrail.
  const {head,split,resume,foot,north,south}=g
  flight(head,split,roof,mid,north,south,true)
  flight(resume,foot,mid,ground,north,south,true)
  const x=(split+resume)/2,z=(north+south)/2
  out(stone,x,mid-.18,z,resume-split,.36,south-north)
  box(0xb1aaa0,x,mid-.01,z,resume-split,.022,south-north-.1)
  for(const v of [north+.035,south-.035,z])edge(split,resume,mid,mid,v,v===z)
  for(const v of [north+.46,south-.46]){
    out(white,x,1.62,v,.45,3.24,.45)
    solid(x,v,.45,.45)
  }
  // The open stair bay east of the silver ball returns at the
  // windowed passage. Its long side stays clear of the outer running lane.
  const t=bend
  flight(t.west,t.turn,roof,mid,t.centre,t.south)
  flight(t.west,t.turn,ground,mid,t.north,t.centre)
  out(stone,(t.turn+t.east)/2,mid-.16,t.centre,t.east-t.turn,.32,t.south-t.north)
  box(0xb1aaa0,(t.turn+t.east)/2,mid-.01,t.centre,t.east-t.turn,.022,t.south-t.north)
  edge(t.turn,t.east,mid,mid,t.north+.035)
  out(white,t.east-.065,mid+.21,t.centre,.18,.82,t.south-t.north)
  for(const v of [t.north+.1,t.centre,t.south-.1])cyl(steel,t.east-.065,mid+.8,v,.06,.51,.06)
  line(steel,[t.east-.065,mid+1.03,t.north],[t.east-.065,mid+1.03,t.south],.037)
  for(const u of [t.turn+.17,t.east-.18])out(stone,u,1.66,t.north+.24,.34,3.32,.34)
  // A pair of square columns beneath the top landing.
  for(const x of [t.west-1.8,t.west-.2]){
    out(white,x,3.27,t.centre+.22,.32,6.54,.32)
    solid(x,t.centre+.22,.32,.32)
  }
}
