import {cycleTurns} from './eastMouth.js'
import {landmarkLights} from './landmarkLights.js'
import {crossingHeight} from './eastGrade.js'
import * as T from 'three'
import {hallKit} from './campusHallKit.js'
import {nearestLane} from './campusPlan.js'
import {crossDistance,parkT,atParkT,parkRoad,bridgeSpans,deckAt,deckSections,eastApron,hasRails,onRing,ringPoint} from './ringDeck.js'
export {deckAt} from './ringDeck.js'

export const underRing=(x,z)=>Math.abs(z-(deckAt(x)?.z??Infinity))<20

// Share cross sections at the bends: rectangular pieces leave triangular
// gaps at the outside of the east ramp. Stop paint before the junctions.
function deckSurface(group){
  const vertices=[],colors=[],indices=[]
  const apronTint=new T.Color(0x626f77)
  function ribbon(left,right,height,color,lo=-Infinity,hi=Infinity){
    if(left>right)[left,right]=[right,left]
    const tint=new T.Color(color)
    let first=true
    for(const [x] of deckSections){
      if(x<lo||x>hi)continue
      if(height&&(x<493||x>eastApron))continue
      if(!height&&x>=eastApron)tint.copy(apronTint)
      const n=vertices.length/3
      for(const offset of [left,right]){
        const [u,z,y]=ringPoint(x,offset)
        vertices.push(u,y+height,z)
        colors.push(tint.r,tint.g,tint.b)
      }
      if(!first)indices.push(n-2,n-1,n,n-1,n+1,n)
      first=false
    }
  }
  const {start,end,inner,outer,walk,edge}=bridgeSpans
  for(const [lo,hi] of [[-Infinity,start],[end,Infinity]]){
    ribbon(-13.7,13.7,0,0x555f66,lo,hi)
    for(const s of [-1,1])ribbon(s*.19-.074,s*.19+.074,.008,0xf7cd62,Math.max(lo,parkRoad.end+30),hi)
  }
  for(const o of [parkRoad.left-.23,parkRoad.right+.23])
    for(const [lo,hi] of [[parkRoad.start,parkT.west],[parkT.east,parkRoad.end]])
      ribbon(o-.08,o+.08,.008,0xf8f7ed,lo,hi)
  ribbon(-4.35,-1.75,.018,0x447fac,parkT.west,parkT.east)
  // Flare the mouth into the north carriageway with a pair of curved corners.
  let last
  for(let i=0;i<=12;i++){
    const angle=i*Math.PI/24,w=10-6.2*Math.sin(angle),d=13+6.2*(1-Math.cos(angle))
    const n=vertices.length/3
    for(const side of [-1,1]){
      const x=parkT.x+side*w,{z:axis,y}=deckAt(x),z=axis-d
      vertices.push(x,y+.009,z)
      colors.push(.091,.115,.133)
    }
    if(last!==undefined)indices.push(last,last+1,n,last+1,n+1,n)
    last=n
  }
  // Painted taper leads out of the planted median into the regular
  // double centre line. The outer lane continues while the inner one splits.
  for(const [from,to] of [[parkRoad.left-.23,-.19],[parkRoad.right+.23,.19]]){
    for(let j=0;j<=6;j++){
      const x=parkRoad.end+5*j,o=from+(to-from)*j/6,n=vertices.length/3
      for(const offset of [o-.074,o+.074]){
        const [u,z,y]=ringPoint(x,offset)
        vertices.push(u,y+.021,z)
        colors.push(.93,.64,.13)
      }
      if(j)indices.push(n-2,n-1,n,n-1,n+1,n)
    }
  }
  ribbon(-13.7,inner,0,0x555f66,start,end)
  ribbon(outer,13.7,0,0x555f66,start,end)
  for(const s of [-1,1]){
    for(const [lo,hi] of [[-Infinity,parkT.west],[s<0?parkT.x+10:parkT.cross+5,Infinity]])
      ribbon(s*12.74-.09,s*12.74+.09,.008,0xf5f3e6,lo,hi)
    ribbon(s*walk,s*edge,0,0x938778,start,end)
    for(const a of [start-5,end])ribbon(s*13.7,s*edge,0,0x938778,a,a+5)
  }
  for(const o of [inner-.46,outer+.46])ribbon(o-.09,o+.09,.008,0xf7cd62,start,end)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices)
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true}))
  mesh.name='大学城中环西路 · 双向桥面'
  group.add(mesh)
}

function traffic(group){
  const cars=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),180)
  cars.name='中环路 · 双向车流'
  const tmp=new T.Object3D(),color=new T.Color()
  const palette=[0xf2eee2,0x7d9dac,0x325063,0xc6cac7,0xb03e33,0x285c6f,0xf8ebbf]
  const vehicles=Array.from({length:16},(_,i)=>({
    x:525+(i*137)%790,side:i%2?1:-1,speed:10+i%4*1.3,offset:[4,7.4,10.6][i%3],paint:palette[i%7],bus:i%7===5
  }))
  function move(dt){
    let n=0
    for(const car of vehicles){
      const {side,speed,bus,paint}=car
      const approach=Math.max(0,Math.min(1,(50-Math.abs(car.x-1000))/16))
      const lane=car.offset<6?6.61:10.42
      const parkMix=Math.max(0,Math.min(1,(parkRoad.end+32-car.x)/32))
      const parkLane=side<0?(car.offset<6?6.45:10.62):car.offset<6?.68:car.offset<9?5.5:10.33
      const offset=car.offset+parkMix*(parkLane-car.offset)+(side>0?approach*(lane-car.offset):0)
      car.x=520+(car.x-520+dt*side*speed+790)%790
      const x=car.x,{y,z}=deckAt(x),next=deckAt(x+1)
      const a=Math.atan(next.z-z),s=Math.sin(a),c=Math.cos(a),L=bus?10.4:4.55
      const part=(t,h,l,w,d,col)=>{
        tmp.position.set(x+t*c-side*offset*s,y+h+t*(next.y-y),z+t*s+side*offset*c)
        tmp.scale.set(l,w,d);tmp.rotation.set(0,-a,Math.atan(next.y-y),'YXZ');tmp.updateMatrix()
        cars.setMatrixAt(n,tmp.matrix)
        if(!dt)cars.setColorAt(n,color.set(col))
        n++
      }
      part(0,.32,L-.58,.59,1.66,0x263239)
      part(0,.76,L,.78,bus?2.46:1.94,paint)
      part(-side*.17,bus?1.9:1.32,L-(bus?.2:1.96),bus?1.56:.59,bus?2.4:1.76,0x284151)
      part(-side*.16,bus?2.78:1.65,L-(bus?.19:2.22),.17,bus?2.46:1.67,paint)
      if(bus)part(0,2.99,3.85,.35,1.91,0xf1eee3)
      for(const d of [-1,1])part(d*L*.5,.81,.06,.17,1.55,side===d?0xfff6c1:0xef4421)
    }
    cars.count=n;cars.instanceMatrix.needsUpdate=true
  }
  move(0);cars.frustumCulled=false;group.add(cars)
  // Ambient traffic is for the flyover and the streets below. Clear the
  // deck on approach so these decorative cars cannot pass through a rider.
  return (p,dt)=>{
    cars.visible=!onRing(p.x,p.z,p.ground)&&Math.hypot(p.x-483,p.z-366)>25&&Math.hypot(p.x-1358,p.z-301)>25
    if(!cars.visible||p.z>580||p.z<155||p.x<450||p.x>1460)return false
    move(dt)
    return true
  }
}

export function buildEastCrossing(scene){
  const k=hallKit(scene,'大学城中环西路 · 东区通道',0,0)
  const {box,out,solid,column,line,shadow}=k
  const stone=0xb6b4a7,white=0xe5e3d9,trim=0x526669
  const rotation=new T.Quaternion(),euler=new T.Euler()
  const lights=landmarkLights(k.group,'广工天桥 · 桥面与桥下夜灯')
  deckSurface(k.group)
  cycleTurns(k)
  for(const t of [parkT.cross,parkT.east-5]){
    const angle=Math.atan(deckAt(t+1).z-deckAt(t).z)
    for(let i=-13;i<=13;i++){
      const [x,z,y]=ringPoint(t,i*.93)
      box(white,x,y+.037,z,4,.02,.47,-angle)
    }
  }
  for(const side of [-1,1]){
    // Stop lines face approaching traffic, outside the pedestrian stripes.
    const t=side>0?parkT.west+1:parkT.east-1
    const [u,v,h]=ringPoint(t,side>0?5.5:-8.55)
    box(white,u,h+.03,v,.32,.02,side>0?13.5:8,-Math.atan(deckAt(t+1).z-deckAt(t).z))
    const x=parkT.x+side*2,z=deckAt(parkT.x).z-19
    box(white,x,.109,z,3.5,.02,.26)
    for(let i=0;i<5;i++)box(white,x-1.6+i*.8,.108,z-2,.4,.02,2.6)
    let previous
    for(let i=0;i<=12;i++){
      const angle=i*Math.PI/24,u=parkT.x+side*(10-6.2*Math.sin(angle))
      const p=[u,.145,deckAt(u).z-13-6.2*(1-Math.cos(angle))]
      if(previous)line(stone,previous,p,.115)
      previous=p
    }
  }
  for(let j=1;j<deckSections.length;j++){
    const [a,az,ay]=deckSections[j-1],[b,bz,by]=deckSections[j]
    const x=(a+b)/2,z=(az+bz)/2,y=(ay+by)/2
    const len=Math.hypot(b-a,bz-az),angle=Math.atan2(bz-az,b-a),sn=Math.sin(angle),cs=Math.cos(angle)
    rotation.setFromEuler(euler.set(0,-angle,Math.atan2(by-ay,len),'YXZ'))
    const width=Math.hypot(len,by-ay)
    const {start,end,inner,outer,walk,edge}=bridgeSpans
    const byPark=x>parkRoad.start&&x<parkRoad.end
    if(byPark&&!atParkT(x)){
      const {left,right}=parkRoad,mid=(left+right)/2
      const u=x-sn*mid,v=z+cs*mid
      out(0x537341,u,y+.13,v,width+.05,.24,right-left,rotation)
      for(const t of [left+.09,right-.09])
        out(0xccc9ba,x-sn*t,y+.14,z+cs*t,width+.065,.31,.18,rotation)
      k.ell(0x628840,u,y+.42,v,5.5,.73,1.93,-angle)
      if(a%10===3&&Math.abs(u-626)>7){
        column(0x655741,u,y+1.63,v,.21,3.12,.21)
        for(const t of [-1,0,1])k.ell(t?0x548343:0x76a64b,u+t*1.07,y+3.73-Math.abs(t)*.64,v,2.81,2.78,2.68)
      }
    }
    const split=x>start&&x<end,landing=x>start-5&&x<end+5&&!split
    for(const s of [-1,1]){
      const point=o=>[x-s*sn*o,z+s*cs*o]
      const strip=(color,o,h,w,d,l=width+.19,stamp=box)=>{
        const [u,v]=point(o)
        stamp(color,u,y+h,v,l,d,w,rotation)
      }
      const from=split?(s>0?outer:-inner):0
      const span=13.7-from
      strip(0xbcbcb3,from+span/2,-.45,span,.68,width+.21,out)
      strip(0x545f67,from+span/2,-.084,span,.14)
      for(const o of [4.5,7.7,10.9])if(o>from+.6)strip(0x999c94,o,-1.07,1.13,.65,width+.14,out)
      if(x>932&&x<1068){
        const fade=Math.min(1,(68-Math.abs(x-1000))/36)
        const [lx,lz]=point((13.7+from)/2)
        lights.pool(lx,y+.051,lz,9,span*.67,0xff7518,.017*fade)
      }
      if(split||landing){
        const inside=landing?13.7:walk
        strip(stone,(edge+inside)/2,-.4,edge-inside,.77,width+.12,out)
        strip(trim,(edge+walk)/2,-.91,2.94,.43)
        for(const o of split?[from+.15,walk+.13,edge-.13]:[edge-.13]){
          strip(stone,o,.16,.26,.33)
          for(const h of [.49,.74,1.06])strip(trim,o,h,.072,.072)
          const [u,v]=point(o)
          for(const t of [-2.5,0])box(trim,u+t*cs,y+.59,v+t*sn,.09,1,.09)
        }
        if(landing){
          const [u,v]=ringPoint(a===start-5?a:b,s*(edge+13.7)/2)
          box(stone,u,y+.47,v,.23,.94,edge-13.7,-angle)
        }
        if(split){
          const [u,v]=point((walk+edge)/2)
          for(let t=-2;t<=2;t++)box(0xb8afa4,u+t*cs,y+.012,v+t*sn,.055,.017,edge-walk-.29,rotation)
          lights.pool(u,y+.046,v,6.2,2.4,0xffb25f,.085)
          if(a%10===3)lights.bar(0xffb45e,u,y+.39,v+s*1.97,1.53,.09,.09,-angle)
        }
      }
      if(!hasRails(x))continue
      if(atParkT(x)){
        const zebra=crossDistance(x)<5
        if(zebra||s<0&&Math.abs(x-parkT.x)<10)continue
      }
      if(landing)continue
      // Each parapet has its own length on the outside of a bend.
      const [ax,av]=ringPoint(a,s*13.49),[bx,bv]=ringPoint(b,s*13.49)
      const postX=(ax+bx)/2,postZ=(av+bv)/2,edgeLength=Math.hypot(bx-ax,bv-av)
      const rail=new T.Quaternion().setFromEuler(euler.set(0,-Math.atan2(bv-av,bx-ax),Math.atan2(by-ay,edgeLength),'YXZ'))
      for(const [color,h,w,d] of [[stone,.25,.42,.62],[white,.61,.31,.1],[trim,.97,.1,.1]])
        box(color,postX,y+h,postZ,Math.hypot(edgeLength,by-ay)+.04,d,w,rail)
      box(trim,postX,y+.77,postZ,.1,.44,.1)
      if(x>950&&x<1050){
        const [u,v]=point(13.49)
        for(const h of [.77,1.14,1.32,1.49,1.95,2.4])strip(0xb9c3c7,13.49,h,.055,.055)
        for(const offset of [-2.5,0])box(trim,u+offset*cs,y+1.49,v+offset*sn,.065,1.85,.065)
      }
      const blend=Math.min(1,Math.max(0,(x-parkRoad.end)/30))
      const dividers=byPark||blend<1
        ?s<0?[8.55]:[3.09+1.28*blend,7.91+.65*blend]
        :split&&s>0?[8.56]:[4.37,8.56]
      if(!atParkT(x)&&a%10===3)for(const o of dividers)strip(white,o,.026,.134,.032,4.3)
      if(!atParkT(x)&&a%30===3&&Math.abs(x-626)>5){
        const [u,v]=point(13.35)
        if(x>838&&x<1165){
          lights.head(u,y+8.32,v-2.08*s,3.9,0xffad53)
          lights.pool(x,y+.064,z+s*(split&&s>0?9:7),27,split&&s>0?5:7,0xff9028,.16)
        }
        column(trim,u,y+4,v,.15,7.9,.15)
        line(trim,[u,y+7.6,v],[u,y+8.35,v-2*s],.078)
        box(white,u,y+8.32,v-2.08*s,.43,.18,1.19)
      }
      if(y<2||a%25!==8)continue
      const [u,v]=point(7.7)
      const lane=nearestLane(u,v)
      if(lane.d<lane.s.width/2+4)continue
      const h=y-1.42
      out(stone,u,h/2,v,1.93,h,3.76,-angle)
      out(0xa4aaa6,u,h-.33,v,2.2,.78,9.94,-angle)
      solid(u,v,2+3.7*Math.abs(sn),4)
      if(Math.abs(u-1000)<45){
        for(let i=0;i<4;i++)box([0x36778d,0x306797,0x7cadab,0xdc9b67][i],u,.13+i*.24,v,2,.24,3.84,-angle)
      }else for(let i=0;i<5;i++)box(i%2?0xfec145:0x33383b,u,.19+i*.23,v,2,.23,3.84,-angle)
      shadow(u,.121,v,7,10)
    }
  }
  for(const x of [bridgeSpans.start,989.15,1010.85,bridgeSpans.end]){
    for(const s of [-1,1]){
      const [u,v,y]=ringPoint(x,s*18.6)
      column(stone,u,(y-1.15)/2,v,1.12,y-1.15,1.12)
      out(stone,u,y-1.36,v,1.48,.63,3.86)
      solid(u,v,1.15,1.15)
      shadow(u,.09,v,3.5,4)
    }
  }
  // Wash the paving visible through the central opening.
  for(const x of [980,990,1000,1010,1020]){
    const z=deckAt(x).z+2.9
    lights.pool(x,.115,z,11,5,0xc3eaff,.23)
    lights.bar(0x9fc7dc,x,6.81,z-1.42,9.9,.092,.13)
  }
  for(const x of [bridgeSpans.start,bridgeSpans.end]){
    const [u,v,y]=ringPoint(x,2.9)
    box(stone,u,y+.42,v,.35,.84,2.5)
    for(let j=-2;j<=2;j++)box(j%2?0x363b39:0xfac143,u,y+.46,v+j*.44,.37,.48,.44)
  }
  // Recessed luminaires sit between the longitudinal beams. The long
  // cool-white runs follow the two cycle lanes through the underpass.
  for(const s of [-1,1]){
    for(const x of [993.46,1006.54]){
      for(const offset of s>0?[6.1,9.3,12.2]:[2.4,6.1,9.3,12.2]){
        const z=deckAt(x).z+s*offset
        box(0x485660,x,6.77,z,2.64,.19,.52)
        box(white,x,6.65,z,2.48,.075,.38)
        lights.bar(0xcbeaff,x,6.604,z,2.42,.04,.34)
        lights.head(x,6.54,z,1.65,0xdaf4ff)
        lights.pool(x,.103,z,7.5,5.8,0xafe5ff,.13)
      }
    }
    for(const x of [986,995,1005,1014]){
      const z=deckAt(x).z+s*13.28
      box(trim,x,6.57,z,8.5,.23,.27)
      lights.bar(0x99c8dd,x,6.428,z,8.26,.072,.23)
      lights.pool(x,.12,z+s*1.2,9,6,0xb9eaff,.23)
    }
  }
  lights.finish()
  // Open bays and flared pier caps below the two independent spans.
  for(const side of [-1,1]){
    const x=1000+side*10.85
    for(const dz of [-7.7,7.7]){
      const z=deckAt(x).z+dz,base=crossingHeight(x,z)
      column(white,x,(base+5.18)/2,z,2.04,5.18-base,2.04)
      out(stone,x,5.64,z,2.42,1.04,10.24)
      solid(x,z,2.12,2.12)
      for(const s of [-1,1]){
        out(stone,x,4.62,z+s*2,2.04,1.1,3.7,0,-s*.37)
        // Painted heart above the coloured band, facing each approach.
        for(const t of [-1,1])box(0xb62742,x+t*.15,base+2.2,z+s*1.01,.38,.78,.08,0,0)
        for(const t of [-1,1])k.ell(0xb62742,x+t*.21,base+2.58,z+s, .51,.5,.15)
        for(let j=0;j<4;j++)box(0xb62742,x,base+1.8-j*.08,z+s*1.03,.59-j*.15,.09,.06)
      }
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6,h=.68+.26*Math.sin(3*a+dz)
        box([0x347f99,0x375186,0x99709a,0xd66d52][i%4],x+Math.sin(a)*1.016,base+h/2,z+Math.cos(a)*1.016,.55,h,.09,a)
      }
      k.cyl(0x9a9689,x,base+.12,z,2.45,.24,2.45)
    }
    for(let i=1;i<=8;i++)box(white,1000+side*i*.5,.058,354.5,.27,.02,3)
    for(let i=0;i<4;i++)box(white,1000+side*(i+.5),.058,408.5,.44,.02,3)
    for(const z of [356,360,364,368,372,399,403,407]){
      // The first bollard follows the outside of the widened bend.
      const offset=z===356?(side>0?9.47:9.2):8.94
      const u=1000+side*offset,y=crossingHeight(u,z)+.089
      k.cyl(0x73797b,u,y+.08,z,.48,.16,.48)
      k.ell(0x868d8e,u,y+.37,z,.64,.64,.64)
      solid(u,z,.64,.64)
    }
  }
  box(white,1000,.058,354.5,.27,.02,3)
  box(white,1000,.058,356.35,8.5,.02,.14)
  for(let start=357;start<407;start+=6){
    const length=Math.min(3,407-start)
    box(0xf1ca83,1000,.023,start+length/2,.15,.024,length)
  }
  k.finish()
  return {blocked:(x,z,r=.235)=>(underRing(x,z)||Math.abs(x-1000)<11+r&&z>=353-r&&z<=410+r)&&k.blocked(x,z,r),
    update:traffic(k.group)}
}
