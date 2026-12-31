import {ConeGeometry,InstancedMesh,Matrix4,MeshLambertMaterial,PlaneGeometry} from 'three'
import {sharedPaint} from './materials.js'
import {gateCanopy} from './gateShelter.js'

const ivory=0xf5e7ca,stone=0xd6c6a9,brick=0xb76b58
const steel=0x91999c,dark=0x5e696f,bright=0xe1e5e1,bronze=0x805e37
const sides=[-1,1]

// The main gate has two leaves, each bicycle gate has one.
function leaf(k,barrier,x,z,dx,dz,length,rise){
  const {box,cyl,line}=k
  const yaw=Math.atan2(-dz,dx)
  const rail=(color,t,y,w,h,d)=>box(color,x+dx*t,y,z+dz*t,w,h,d,yaw)
  const top=t=>2.28+rise*t*(2-t)
  const at=(t,h)=>[x+length*dx*t,h,z+length*dz*t]
  for(const y of [.19,.37,.79,.91])rail(y===.19?dark:steel,length/2,y,length,.058,.078)
  rail(0x8a9598,length/2,.28,length-.04,.145,.044)
  const n=Math.ceil(length/.119)
  for(let j=0;j<=n;j++){
    const t=j/n,y=top(t),wide=!j||j===n
    const [u,,v]=at(t,0),d=wide?.077:.039
    k.column(wide?0xc4c8c7:0xa9b0b2,u,(.19+y)/2,v,d,y-.19,d)
    if(!j)continue
    const prev=(j-1)/n
    for(const h of [0,-.25])line(h?steel:bright,at(prev,top(prev)+h),at(t,y+h),h?.022:.036)
  }
  for(const h of [.4,1.23,2.06]){
    cyl(dark,x,h,z,.094,.184,.094)
    box(steel,x,h,z-Math.sign(dz)*.074,.105,.068,.157)
  }
  rail(dark,length-.116,1.18,.19,.25,.096)
  rail(bronze,length-.1,1.21,.063,.51,.125)
  const [u,,v]=at(.92,0)
  cyl(dark,u,.118,v,.184,.057,.184,yaw,Math.PI/2)
  const h=top(.5)
  barrier(x+dx*length/2,h/2,z+dz*length/2,length+.04,h,.082,yaw)
}

function notice({box,sign},x,z,side){
  const face=x+side*.083
  box(0xefeee4,face,1.42,z,.025,.51,.69)
  sign(face+side*.014,1.566,z,.6,.16,side*Math.PI/2,'通　知','','#efeee4','#923d2e',.6)
  for(let i=0;i<6;i++)box(0x737a78,face+side*.015,1.464-i*.042,z,.006,.009,i===5?.34:.54)
}

// Painted on the approaches, leaving the gate posts and rails unmarked.
function bikeMarks(group,x,z,offset,side){
  const map=sharedPaint('dorm-bike-stencil',256,192,c=>{
    c.lineWidth=10
    c.lineJoin=c.lineCap='round'
    c.strokeStyle='#fff9e6'
    for(const u of [60,196]){
      c.beginPath()
      c.arc(u,121,44,0,2*Math.PI)
      c.stroke()
    }
    for(const path of [
      [[60,121],[103,63],[172,63],[125,121],[60,121]],
      [[125,121],[97,46]],[[80,46],[111,46]],
      [[196,121],[159,27],[183,27]]
    ]){
      c.beginPath()
      for(const point of path)c.lineTo(...point)
      c.stroke()
    }
  })
  if(!map)return
  const plane=new PlaneGeometry(1.24,1.4).rotateX(-Math.PI/2)
  const paint=new MeshLambertMaterial({map,transparent:true,opacity:.83,depthWrite:false})
  const marks=new InstancedMesh(plane,paint,2)
  marks.name='宿舍院门 · 自行车标线'
  const transform=new Matrix4().makeRotationY(side*Math.PI/2)
  for(const [i,j] of sides.entries())marks.setMatrixAt(i,transform.setPosition(x+side*1.24,.103,z+j*offset))
  group.add(marks)
}

// Plastered posts have a low conical cap. Batch all caps in one draw.
function posts(k,x,centres){
  const h=2.75
  const caps=new InstancedMesh(new ConeGeometry(.326,.256,20),new MeshLambertMaterial({color:ivory}),centres.length)
  caps.name='宿舍院门 · 尖顶门柱'
  const matrix=new Matrix4()
  for(const [i,z] of centres.entries()){
    k.shadow(x,.097,z,2.05,1.9)
    k.column(ivory,x,h/2,z,.535,h,.535)
    for(const [y,d,height,col] of [[.16,.576,.32,stone],[.34,.55,.054,ivory],[h-.09,.568,.055,stone],[h,.637,.115,ivory]])
      k.column(col,x,y,z,d,height,d)
    caps.setMatrixAt(i,matrix.makeTranslation(x,h+.17,z))
  }
  caps.castShadow=true
  k.group.add(caps)
}

function fence(k,barrier,x,a,b){
  const z=(a+b)/2,len=Math.abs(a-b)
  k.out(brick,x,.308,z,.303,.616,len)
  k.out(0xcb8872,x,.075,z,.34,.15,len)
  for(let i=1;i<=5;i++)k.box(0xd39680,x,.14+i*.087,z,.31,.012,len)
  k.out(stone,x,.646,z,.356,.08,len)
  for(const h of [.76,1.96,2.18])k.box(steel,x,h,z,.065,.055,len)
  const n=Math.ceil(len/.135)
  for(let j=0;j<n;j++){
    const v=a+(b-a)*(j+.5)/n
    k.column(steel,x,1.486,v,.04,1.62,.04)
    k.ell(steel,x,2.303,v,.052,.071,.052)
  }
  barrier(x,1.13,z,.08,2.26,len)
}

export function arcadeGate(x,z,post,side,extent,{
  shelter=false,gardenStart,apron=5.5,covered=true,openOut=false,label,
  deck=6.6,north=z-extent,south=z+extent,walkEdge=Math.max(4.42,post+1)
}={}){
  // Keep the transverse passage to the eastern stairs clear of open leaves.
  const swing=openOut?side:-side
  const span=2.4,outer=post+span,pivot=x+swing*.075
  const leaves=[
    {hinge:post-.34,length:post-.365,rise:.47},
    {hinge:outer-.34,length:span-.68,rise:.29}
  ]
  const angle=.065,c=Math.cos(angle),s=Math.sin(angle)
  const tentX=x-1.88,tentZ=z+7.18,tentHalf=1.3,leg=tentHalf-.09
  function blocked(px,pz,r=.235){
    const u=(px-pivot)*swing,offset=Math.abs(pz-z)
    if(offset>extent+r||u< -(shelter?3.7:.4)-r||u>leaves[0].length+.13+r)return false
    if(shelter){
      const a=Math.abs(px-tentX),b=Math.abs(pz-tentZ)
      if(a<.41+r&&b<.92+r||Math.abs(a-leg)<.05+r&&Math.abs(b-leg)<.05+r)return true
    }
    if(Math.abs(px-x)<.29+r&&(Math.abs(offset-post)<.29+r||Math.abs(offset-outer)<.29+r))return true
    for(const {hinge,length} of leaves){
      // Clamp to the actual ends of each angled leaf as a wheel passes its tip.
      const v=offset-hinge,t=Math.max(0,Math.min(length,u*c-v*s))
      if(Math.hypot(u-t*c,v+t*s)<.075+r)return true
    }
    return false
  }
  function build(k,barrier){
    const {box,out,sign}=k
    const near=x-side*5,far=gardenStart??x+side*apron
    if(gardenStart!==undefined){
      const mid=(near+far)/2,width=Math.abs(near-far)
      out(0xc8bdae,mid,.023,z,width,.046,5.4)
      for(const j of sides)out(ivory,mid,.03,z+j*2.66,width,.06,.1)
    }
    posts(k,x,sides.flatMap(j=>[z+j*post,z+j*outer]))
    for(const j of sides){
      // Merge into the brick sidewalk on both sides of the arcade. The
      // garden entrance instead meets a straight, full-width paved apron.
      const a=z+j*(gardenStart===undefined?Math.min(post,walkEdge-.35):2.65),b=z+j*outer
      const curb=z+j*walkEdge
      const paving=[[near,a],[far,a]]
      if(gardenStart!==undefined)paving.push([far,b],[near,b])
      else{
        // Do not extend the paved taper over a perpendicular vehicle lane.
        if(apron>3)paving.push([far,curb],[x+side*2.5,b])
        else paving.push([far,b])
        paving.push([x-side*2.5,b],[near,curb])
      }
      k.floor(paving,.064,'#c6bcb1')
      for(const {hinge,length,rise} of leaves)
        leaf(k,barrier,pivot,z+j*hinge,swing*c,-j*s,length,rise)
      fence(k,barrier,x,b,j<0?north:south)
    }
    bikeMarks(k.group,x,z,post+span/2,apron<2?-side:side)
    if(label){
      // A diagonal lane can leave only a sliver of wall on one side.
      const space=dir=>(dir<0?z-north:south-z)-outer
      const face=space(side)<3.14&&space(-side)>space(side)?-side:side
      const width=Math.min(2.58,space(face)-.56),v=z+face*(outer+space(face)/2+.1)
      box(0xe8e3d3,x,1.46,v,.122,.57,width+.06)
      for(const dir of sides)sign(x+dir*.064,1.46,v,width,.51,dir*Math.PI/2,label,'','#245c60')
    }else notice(k,x,z+side*(outer+.96),side)
    if(!covered)return
    // Lamps tucked into the underside of the bridge, clear of the gateway.
    const lampX=x-side*.94
    k.group.userData.outdoorLamps??=[]
    for(const j of sides){
      box(0x92897b,lampX,deck-.31,z+j*1.69,1.46,.081,.245)
      box(0xfff4d3,lampX,deck-.36,z+j*1.69,1.3,.038,.182)
      k.group.userData.outdoorLamps.push(lampX,deck-.4,z+j*1.69)
    }
    // Broad contact shadows of the elevated gallery on the two verges.
    for(const j of sides)k.shadow(x+side*1.3,.094,z+j*5.77,8.4,7.4)
    if(!shelter)return
    out(0xb7ad9a,tentX,.023,tentZ,2.86,.046,2.86)
    gateCanopy(k,tentX,tentZ,0x204d9a,tentHalf,.046)
    sign(tentX-tentHalf-.024,2.32,tentZ,2*tentHalf-.18,.218,-Math.PI/2,'广东工业大学　学生服务点','','#204d9a','#f6f8ef')
    box(0x905d43,tentX,.85,tentZ,.81,.075,1.84)
    for(const j of sides)for(const d of sides)k.line(dark,
      [tentX+j*.33,.13,tentZ+d*.82],[tentX-j*.33,.81,tentZ+d*.82],.021)
    box(0x335899,tentX,.69,tentZ,.775,.298,1.78)
    for(const i of sides)for(const j of sides)box(dark,tentX+i*.33,.43,tentZ+j*.82,.053,.8,.05)
    box(0xf8f5ef,tentX,.901,tentZ+.23,.33,.025,.29,.12)
    box(steel,tentX+.17,1.04,tentZ-.46,.105,.31,.105)
    box(dark,tentX+.17,1.21,tentZ-.46,.106,.045,.106)
  }
  return {x,z,post,outer,side,extent,alongZ:true,label,blocked,build}
}

// West faces across the street from the orange dormitories.
export function dormBanner({out,box,sign},x,z){
  out(0xb33b32,x,7.14,z,.055,.83,11.84)
  for(const y of [6.75,7.53])box(0x92291e,x-.03,y,z,.022,.041,11.8)
  sign(x-.034,7.135,z,11.67,.74,-Math.PI/2,'消防安全不松懈　平安校园共守护','','#b33b32','#ffe5a0')
  for(const j of sides)for(const y of [6.8,7.46])box(0xdbc6a9,x-.046,y,z+j*5.86,.013,.051,.055)
}
