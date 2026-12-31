import {computerAxis as axis,computerFloors,computerRoof,courtStart,courtEnd,courtEdge,courtWall,beds,halfBed} from './computerPlan.js'
import {grain,paint,randomSource,surfaces} from './materials.js'
import {buildTrees} from './trees.js'

const sides=[-1,1],base=computerFloors[0]
const span=courtEnd-courtStart,mid=(courtStart+courtEnd)/2,bay=span/5
const midY=(computerRoof+base)/2,height=computerRoof-base
const posts=[1,2,3,4].map(i=>courtStart+i*bay)
const endPost=courtEdge-.31
const white=0xf3f2eb,concrete=0xd2cfc6,frame=0x343839

// Leave a paved crossing under the slatted shelter between the two beds.
export function gardenBlocked(x,z,r=.235,i=0){
  const d=Math.abs(z-axis)
  if(!i&&d<=halfBed+r&&beds.some(([a,b])=>x>=a-r&&x<=b+r))return true
  if(Math.abs(d-courtEdge)<.22+r&&posts.some(u=>Math.abs(x-u)<.22+r))return true
  if(Math.abs(d-endPost)<.26+r&&x>=courtEnd-.5-r&&x<=courtEnd+.26+r)return true
  if(!i&&x>=courtStart-r&&x<=courtEnd+r){
    if(d>courtWall-.2-r)return true
  }
  return false
}

function gravel(c,w,h){
  const rnd=randomSource(781)
  c.fillStyle='#aa9073';c.fillRect(0,0,w,h)
  for(let i=0;i<7000;i++){
    c.fillStyle=i%3?'#6350382e':'#d8d37730'
    c.beginPath()
    c.ellipse(rnd()*w,rnd()*h,2+9*rnd(),1+4*rnd(),rnd()*Math.PI,0,2*Math.PI)
    c.fill()
  }
  c.strokeStyle='#726f65';c.lineWidth=34
  c.strokeRect(0,0,w,h)
  const pebbles=['#dcd5c4','#a0998b','#8d8581','#c1b8a8','#cec7bd']
  for(let i=0;i<7500;i++){
    const x=rnd()*w,y=rnd()*h,border=rnd()*15
    c.fillStyle=pebbles[i%pebbles.length]
    c.beginPath()
    c.ellipse(i%3===0?(i%2?border:w-border):x,i%3===0?y:i%2?border:h-border,
      1+rnd()*2.3,.8+rnd()*1.4,Math.PI*rnd(),0,2*Math.PI)
    c.fill()
  }
  grain(c,w,h,rnd,39)
}

function plantCourt(k){
  const {box,out,shadow}=k
  const soil=surfaces(k.group,'工一 · 天井种植池与卵石沟',typeof document==='undefined'?null:paint(1024,512,gravel))
  const y=base+.078
  for(const [a,b] of beds){
    const x=(a+b)/2,w=b-a
    soil.face(0xffffff,a,y,axis+halfBed,1,1,w,0,0,0,0,-halfBed*2)
    for(const s of sides){
      out(white,x,base+.067,axis+s*(halfBed-.072),w,.134,.144)
      out(white,x+s*(w/2-.072),base+.067,axis,.144,.134,halfBed*2-.288)
    }
  }
  soil.finish()
  const trees=[
    {x:courtStart+12.3,z:axis+.33,h:10.6,y,spread:.69,crownLift:.12,leafColor:0x769d40,seed:1311},
    {x:courtStart+28.75,z:axis-.48,h:9.35,y,spread:.67,crownLift:.09,leafColor:0x76933d,seed:282}
  ]
  const shrubs=[]
  for(const t of trees){
    shadow(t.x,y+.008,t.z,6.3,5.4)
    shadow(t.x,y+.009,t.z,1.7,1.6)
  }
  for(const [a,b] of beds)for(const s of sides){
    for(const x of [a+1.2,b-1.35]){
      const z=axis+s*2.31
      shadow(x,y+.01,z,2.4,2.2)
      shrubs.push({x,z,h:.9,y,tint:0x6c8847},{x:x+.61,z:z-s*.47,h:.57,y,tint:0x95ae56})
    }
  }
  if(typeof document!=='undefined')buildTrees(k.group,trees,shrubs)

  // The bench legs and the roof uprights sit on the planting side of the curb.
  const path=(beds[0][1]+beds[1][0])/2
  for(const s of sides){
    const x=path+s*1.96
    for(const t of sides){
      out(0x8b7962,x,base+1.37,axis+t*1.21,.16,2.74,.16)
      box(0xaea492,x,base+.27,axis+t*.73,.46,.39,.18)
    }
    out(0xe5dfca,x,base+.46,axis,.53,.15,2.22)
    out(0x93836c,x,base+2.68,axis,.17,.18,3.24)
    shadow(x,y+.007,axis,1.6,3.71)
  }
  for(let j=-5;j<=5;j++)out(0xb3a286,path,base+2.84,axis+j*.3,4.52,.18,.12)
}

function lowerGallery(k,s){
  const {box,line}=k
  const Z=d=>axis+s*d
  const soffit=computerFloors[1]-1.08
  const pipe=0xcd6960,channel=0xb2aea7
  // Service trunking, sprinkler pipe, hangers and fluorescent strips.
  box(0xdcd5c7,mid,soffit+.34,Z(6.05),span,.68,2.5)
  box(channel,mid,soffit-.29,Z(5.66),span,.21,.41)
  line(pipe,[courtStart,soffit-.46,Z(6.9)],[courtEnd,soffit-.46,Z(6.9)],.082)
  for(let j=0;j<10;j++){
    const x=courtStart+bay*(j+.5)/2
    box(frame,x,soffit-.41,Z(5.66),.052,.035,.49)
    for(const side of sides)box(frame,x,soffit-.212,Z(5.66+.23*side),.025,.425,.025)
    box(0x87423b,x,soffit-.28,Z(6.9),.042,.56,.19)
    box(0x858780,x,soffit-.095,Z(6.31),1.5,.12,.21)
    box(0xfffbe1,x,soffit-.16,Z(6.31),1.42,.029,.16)
  }
  // Keep the extinguishers on the gallery posts, clear of lab doors.
  for(const x of posts){
    box(0x993636,x,base+.94,Z(courtEdge+.27),.42,.88,.16)
    box(0xc95345,x,base+.94,Z(courtEdge+.356),.36,.8,.024)
    box(0xebe7cf,x,base+1.12,Z(courtEdge+.38),.27,.068,.016)
  }
}

export function buildComputerGarden(k){
  const {box,out}=k
  plantCourt(k)
  for(const s of sides){
    const z=axis+s*courtEdge
    lowerGallery(k,s)
    for(const x of posts){
      out(concrete,x,midY,z,.44,height,.44)
      box(0x8f8981,x,base+.22,z,.46,.44,.46)
    }
    for(const y of computerFloors.slice(1)){
      out(concrete,mid,y-.42,z,span,.85,.34)
      box(white,mid,y-.085,z-s*.18,span,.17,.048)
      for(const h of [.36,.64,.92,1.2])box(white,mid,y+h,z,span,.069,.074)
      for(let j=1;j<20;j++)box(white,courtStart+j*bay/4,y+.6,z,.067,1.2,.067)
    }
  }
  // The east cross-gallery ties the two wings together above the open walk.
  for(const y of computerFloors.slice(1)){
    out(concrete,courtEnd,y-.5,axis,.36,1,2*courtEdge)
    for(const h of [.36,.64,.92,1.2])box(white,courtEnd,y+h,axis,.079,.07,2*courtEdge)
    for(let j=-3;j<=3;j++)box(white,courtEnd,y+.6,axis+j*courtEdge/3,.071,1.2,.071)
  }
  for(const s of sides){
    const z=axis+s*endPost
    out(concrete,courtEnd,midY,z,.51,height,.51)
    k.cyl(0xb2b6b9,courtEnd-.4,midY,z,.18,height,.18)
    for(const y of computerFloors)k.cyl(white,courtEnd-.4,y+1,z,.225,.092,.225)
  }
}
