import * as T from 'three'
import {buildTrees} from './trees.js'
import {hallKit} from './campusHallKit.js'
import {grain,paint,randomSource} from './materials.js'
import {SPORTS_Y as top,entrances,steps,run,landing,flight,stairY,hillHeight,
  inHill,forkSign,sportBounds,courtBanks,hillGates,aRows,eastStair,eastApproach} from './sportsPlan.js'

// Sample the same section used by movement. The grass goes just below the
// paving on the crown and disappears below the main terrain at the foot.
function bank(group){
  const rnd=randomSource(721),positions=[],uv=[],indices=[],colors=[]
  function vertex(x,z){
    const y=hillHeight(x,z)
    positions.push(x,y-.035,z)
    uv.push(x/11.3,z/11.3)
    const light=.85+.065*Math.sin(x*.26+z*.33)+.095*rnd()+.065*Math.cos(x*.51-z*.25)
    colors.push(light,light,light*.91)
    return y
  }
  function strip(x0,x1,z0,z1,step,skip){
    const width=(x1-x0)/step+1
    for(let z=z0;z<=z1;z+=step)for(let x=x0;x<=x1;x+=step){
      const i=positions.length/3,y=vertex(x,z)
      if(x===x0||z===z0||skip?.(x,z))continue
      if(y===0&&[i-1,i-width,i-width-1].every(j=>positions[j*3+1]<0))continue
      indices.push(i-width-1,i-1,i,i-width-1,i,i-width)
    }
  }
  // The opaque courts already cover the flat interior. Use smaller
  // triangles on the narrow slopes that descend to the B/C service lane.
  const fields=[...aRows,sportBounds.mini,sportBounds.south]
  strip(830,1011,656,997,1,(x,z)=>fields.some(([w,e,n,s])=>x>w&&x<=e&&z>n&&z<=s))
  for(const {key,runs} of courtBanks){
    const [w,e,n,s]=sportBounds[key], [l,r,t,b]=runs.map(Math.ceil)
    strip(w-l,e+r,n-t,n,.5)
    strip(w-l,e+r,s,s+b,.5)
    strip(w-l,w,n,s,.5)
    strip(e,e+r,n,s,.5)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.setIndex(indices);geometry.computeVertexNormals()
  const map=typeof document==='undefined'?null:paint(512,512,(c,w,h)=>{
    c.fillStyle='#82a35c';c.fillRect(0,0,w,h)
    for(let j=0;j<28500;j++){
      c.fillStyle=['#6a843b88','#405f3350','#dad06d5b','#b1cb725a'][j%4]
      c.fillRect(w*rnd(),h*rnd(),1+rnd(),1+rnd()*4)
    }
    grain(c,w,h,rnd,31)
  })
  const mesh=new T.Mesh(geometry,new T.MeshLambertMaterial({map,vertexColors:true}))
  mesh.name='体育区 · 草坡';mesh.receiveShadow=true
  group.add(mesh)
}

// The service lane is paved right up to the gallery. Both northern
// slopes use the same grade as the walkable surface, including at gates.
function galleryWalk(k){
  for(const {key,height,runs,gates} of courtBanks){
    const [w,e,n]=sportBounds[key],span=runs[2],toe=n-span,x=gates.north
    const left=key==='c'?573:672,right=key==='c'?672:sportBounds.north[1]
    // Wrap the paving around the gallery end to meet the east gate.
    const corner=key==='b'?[[782,609],[782,602.5],[right,602.5]]:[[right,609]]
    k.floor([[left,609],...corner,[right,toe],[left,toe]],.019,'#a6a6a0')
    k.box(0x646f72,(left+right)/2,.026,toe-.24,right-left,.012,.16)
    for(const [a,b] of x==null?[[w,e]]:[[w,x-2.78],[x+2.78,e]]){
      const angle=-Math.atan2(height,span),length=Math.hypot(span,height)
      k.out(key==='b'?0x409e94:0x328b78,(a+b)/2,height/2-.084,n-span/2,b-a,.206,length,0,angle)
    }
  }
}

function courtApproaches(k,{key,height,runs,gates}){
  const [w,e,n,s]=sportBounds[key]
  const approaches=[[w,gates.west,1,0,runs[0]],[e,gates.east,-1,0,runs[1]],
    [gates.north,n,0,1,runs[2]],[gates.south,s,0,-1,runs[3]]]
  if(gates.westPool!=null){
    approaches.push([w,gates.westPool,1,0,runs[0]])
    // Turn from the pool walkway on level paving, beyond the handrails.
    const toe=w-runs[0],end=gates.westPool+2.8
    k.floor([[toe-4.7,616],[toe,616],[toe,end],[toe-4.7,end]],.024,'#c8bead')
  }
  for(const [a,b,dx,dz,span] of approaches){
    if(a==null||b==null)continue
    const count=span<2?(key==='b'?6:5):0
    const at=(u,v,y)=>[a+(u-span)*dx-v*dz,y,b+(u-span)*dz+v*dx]
    const yaw=Math.atan2(dx,dz)
    const incline=new T.Quaternion().setFromEuler(new T.Euler(-Math.atan2(height,span),yaw,0,'YXZ'))
    const length=Math.hypot(height,span)
    if(count){
      const tread=span/count,rise=height/count
      for(let j=1;j<=count;j++){
        k.box(0xc8c0ae,...at((j-.5)*tread,0,j*rise-.145),5.5,.29,tread+.004,yaw)
        k.box(0xf0dfac,...at((j-1)*tread+.02,0,j*rise),5.34,.008,.039,yaw)
      }
    }else{
      k.out(0xc8bead,...at(span/2,0,height/2-.093),5.55,.22,length,yaw,-Math.atan2(height,span))
      const tiles=Math.ceil(length/1.15)
      for(let j=1;j<tiles;j++)k.box(0xa69d8b,...at(span*j/tiles,0,height*j/tiles+.021),5.44,.01,.021,incline)
    }
    for(const sign of [-1,1]){
      const v=sign*2.75
      k.box(0xaaa694,...at(span/2,v,height/2-.028),.19,.26,length,incline)
      k.line(0x406854,at(0,v,.87),at(span,v,height+.87),.044)
      const posts=Math.ceil(span/2.2)
      for(let j=0;j<=posts;j++){
        const u=span*j/posts,y=height*j/posts
        k.line(0x50816f,at(u,v,y),at(u,v,y+.87),.035)
      }
      const [cx,,cz]=at(span/2,v,0)
      k.solid(cx,cz,dx?span:.18,dz?span:.18)
    }
  }
}

// Two flights, textured nosings and sloping handrails. Only the flanks
// block a walker. The same profile places the navigation arrows.
function stair(k,{x,z,dx,dz,width}){
  const {out,box,line,solid}=k,half=width/2,tread=run/steps
  const at=(u,v,h)=>[x+u*dx-v*dz,h,z+u*dz+v*dx]
  const size=(l,d)=>dx?[l,d]:[d,l]
  function part(draw,color,u,v,y,l,w,h){
    const [a,b]=size(l,w)
    draw(color,...at(u,v,y),a,h,b)
  }
  for(const offset of [0,run+landing]){
    for(let i=0;i<steps;i++){
      const u=offset+i*tread,y=stairY(u+tread)
      part(out,i%2?0xc2bcb2:0xc9c3b9,u+tread/2,0,y-.31,tread+.002,width,.62)
      for(let j=-2;j<=2;j++){
        const v=(j+(i%2?.25:-.25))*1.17
        part(box,0x8e8a81,u+tread/2,v,y+.002,tread,.014,.005)
      }
      part(box,0x757e7e,u+.054,0,y+.004,.045,width-.21,.009)
      part(box,0xf0ddae,u+.01,0,y-.027,.022,width-.085,.051)
    }
  }
  part(out,0xbdb7ae,flight/2,0,top/2-.31,landing,width,.62)
  for(const side of [-1,1]){
    const v=side*(half-.13),[a,,b]=at(flight/2,v,0)
    solid(a,b,...size(flight+.46,.26))
    for(const [lo,hi] of [[0,run],[run,run+landing],[run+landing,flight]]){
      const bottom=stairY(lo),upper=stairY(hi)
      const n=lo===run?1:4
      for(let j=0;j<n;j++){
        const u=lo+(hi-lo)*j/n
        line(0x456366,at(u,v,stairY(u)),at(u,v,stairY(u)+1.03),.049)
      }
      for(const height of [.17,.56,1.06])
        line(height===1.06?0x356264:0x83908b,at(lo,v,bottom+height),at(hi,v,upper+height),height===1.06?.067:.038)
    }
    line(0x456366,at(flight,v,top),at(flight,v,top+1.05),.049)
    for(let i=0;i<steps*2;i++){
      const u=(i+.5)*flight/(steps*2)
      part(out,0xaba99e,u,v,stairY(u)-.49,flight/(steps*2)+.008,.34,1.21)
    }
    for(const u of [0,flight]){
      part(out,0xa79f89,u,v,stairY(u)+.28,.46,.46,.65)
      part(box,0xe2e1cb,u,v,stairY(u)+.636,.51,.51,.071)
    }
  }
  for(const u of [0,run+landing,flight-tread])
    for(let j=-6;j<=6;j++)part(box,0xf3cb70,u+tread*.55,j*.235,stairY(u+tread)+.009,.1,.11,.017)
}

export function buildSportsHill(scene){
  const k=hallKit(scene,'南田径场 · 林荫坡道',0,0)
  bank(k.group)
  galleryWalk(k)
  for(const court of courtBanks)courtApproaches(k,court)
  for(const gate of entrances)stair(k,gate)
  // The west flight descends to the shaded path beside the bend.
  const west=entrances[1],w=west.width/2
  k.floor([[842,west.z-w],[west.x,west.z-w],[west.x,west.z+w],[842,west.z+w]],.048,'#c7bca6')
  k.floor([[west.x+flight,west.z-w],[hillGates.west[0],west.z-w],
    [hillGates.west[0],west.z+w],[west.x+flight,west.z+w]],top-.009,'#cec5b2')
  // Connect the track to the junction of the lakeside trails below the bank.
  const {x:foot,z:gateZ,width:span}=eastStair
  const [[gateX],[turn],[pathX,pathZ]]=eastApproach
  const lo=gateZ-span/2,hi=gateZ+span/2
  k.floor([[gateX,lo],[foot-flight,lo],[foot-flight,hi],[gateX,hi]],top-.009,'#cec5b2')
  k.floor([[foot,lo],[turn,pathZ-1],[pathX+.6,pathZ-1],[pathX+.6,gateZ+1],
    [turn,hi],[foot,hi]],.043,'#c7bca6')
  // The northern stair fans out to the two gates.
  const [{x,z,width}]=entrances
  const [left,aEnd]=hillGates.a,[right,miniEnd]=hillGates.mini
  const half=width/2,crest=z+flight
  k.floor([[x-half,663.6],[x+half,661.5],[x+half,z],[x-half,z]],.049,'#c7bca6')
  k.floor([[left-3,crest],[right+3,crest],[right+3,miniEnd],[left+3,miniEnd],
    [left+3,aEnd],[left-3,aEnd]],top-.009,'#cec5b2')
  for(const side of [-1,1]){
    k.box(0x9f9786,x+side*(half-.13),.052,z-4.5,.22,.036,9)
    k.box(0xa39b8c,left+side*2.88,top-.005,(aEnd+miniEnd)/2,.2,.021,aEnd-miniEnd)
  }
  // Broken lines of shrubs leave the banks and stair landings visible.
  const rnd=randomSource(815),shrubs=[]
  function cluster(x,z){
    for(let i=0;i<3;i++){
      const u=x+2.6*(rnd()-.5),v=z+3.9*(rnd()-.5),d=.66+rnd()*.85
      shrubs.push({x:u,z:v,y:hillHeight(u,v)-.22,h:d})
    }
  }
  for(let z=702;z<786;z+=4.8)if(z<720||z>762&&z<west.z-5.5)cluster(853,z)
  for(let z=819;z<964;z+=6.2){
    cluster(858+1.9*Math.sin(z*.087),z)
    if(z>840)cluster(990+rnd()*4,z)
  }
  for(let x=869;x<980;x+=6.3)if(x<left-6||x>right+6)cluster(x,684+1.5*Math.sin(x*.21))
  if(typeof document!=='undefined')buildTrees(k.group,[],shrubs)
  k.finish()
  return {blocked(x,z,r=.235){
    if(Math.abs(x-forkSign.x)<.53+r&&Math.abs(z-forkSign.z)<1.23+r)return true
    return inHill(x,z)&&k.blocked(x,z,r)
  }}
}
