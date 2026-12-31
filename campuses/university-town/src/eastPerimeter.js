import * as T from 'three'
import {boxKit,paint,grain,randomSource} from './materials.js'
import {placard} from './staircase.js'
import {ROAD_Z} from './eastPaths.js'
import {SLOPE,PERIMETER,edgeX,southZ,BEND_Z,northZ,cornerZ} from './eastBoundary.js'

// Clip the paving behind the canteen to the same line as the railings.
// World coordinates determine the UVs so cuts do not stretch the tiles.
function paving(group,points,texture,y){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points.flatMap(([x,z])=>[x,y,z]),3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(points.flatMap(([x,z])=>[x/5.4,z/5.4]),2))
  geo.setIndex(T.ShapeUtils.triangulateShape(points.map(([x,z])=>new T.Vector2(x,-z)),[]).flat())
  geo.computeVertexNormals()
  const floor=new T.Mesh(geo,new T.MeshLambertMaterial({map:texture,side:T.DoubleSide}))
  floor.receiveShadow=true
  group.add(floor)
}

export function buildPerimeter(group,trees,tile,asphalt){
  const edge=new T.Group()
  edge.name='东区 · 校界与大学城外环道路'
  group.add(edge)
  const {box:b,line,done}=boxKit(edge)
  const random=randomSource(1328)
  const gravel=new T.MeshLambertMaterial({map:paint(512,512,(c,w,h)=>{
    c.fillStyle='#637e48';c.fillRect(0,0,w,h)
    for(let i=0;i<1800;i++){
      c.fillStyle=i%2?'#985f3e18':'#264e2826'
      c.beginPath();c.arc(random()*w,random()*h,random()*19,0,Math.PI*2);c.fill()
    }
    grain(c,w,h,random,21)
  },24)})
  b(gravel,0,-.44,0,900,.52,900)
  paving(edge,[[-54,-81],[edgeX(-81)-2,-81],[edgeX(ROAD_Z-4)-2,ROAD_Z-4],
    [53.8,ROAD_Z-4],[53.8,0],[-54,0]],tile,-.026)
  const approachZ=ROAD_Z-4.5,exitZ=ROAD_Z+4.5
  const roadRight=z=>edgeX(z)+4
  paving(edge,[[40,approachZ],[roadRight(approachZ),approachZ],
    [roadRight(exitZ),exitZ],[40,exitZ]],asphalt,-.002)
  for(const z of [approachZ,exitZ]){
    const far=roadRight(z)
    b('#b7aea1',(42+far)/2,.033,z,far-42,.081,.186)
  }

  // Tangent t measures distance along a road. Positive d points off campus.
  function frame(x,z,tx,tz){
    const len=Math.hypot(tx,tz),u=tx/len,v=tz/len,yaw=Math.atan2(u,v)
    const at=(t,d=0)=>[x+t*u+d*v,z+t*v-d*u]
    function part(col,t,d,h,w,l,dy){
      const [cx,cz]=at(t,d)
      b(col,cx,h,cz,w,dy,l,yaw)
    }
    return {at,part,yaw,len,crossing:Infinity}
  }
  const steel='#365653',stone='#c9bea6',cream='#e4dbc6',kerb='#a8a29a'
  const lane='#555c61',white='#dad9c9',yellow='#e6bd62'
  const axis=frame(edgeX(0),0,SLOPE,1)
  const gate=ROAD_Z*axis.len
  const wallGap=5.54*axis.len
  function avenue(frame,from,to,offset,side,gap){
    const {part,at}=frame
    const span=to-from,t=(from+to)*.5,d=side*offset
    part(kerb,t,d,-.119,21.5,span,.137)
    part(lane,t,d,-.076,16.5,span,.12)
    for(const s of [-1,1]){
      part(white,t,d+s*7.95,.002,.12,span,.019)
      part(yellow,t,d+s*.18,.006,.095,span,.019)
      part(kerb,t,d+s*8.32,.023,.24,span,.135)
      for(let k=from+4;k<to-2;k+=8)
        part(white,k,d+s*4,.005,.142,3.74,.014)
    }
    for(let k=from+6;k<to;k+=14.6){
      if(Math.abs(k-gap)<12||Math.abs(k-frame.crossing)<18)continue
      const s=k%29.2>14.6?-1:1
      const [x,z]=at(k,d+s*9.4)
      line(steel,[x,0,z],[x,8.12,z],.09)
      part(kerb,k,d+s*8.61,8.15,1.72,.174,.12)
      part(cream,k,d+s*7.54,8.09,.804,.44,.14)
      if(random()<.46)continue
      const l=4.4+random()*.8
      const dx=d+s*(random()>.4?2.04:6)
      const colors=['#a24332','#c1bbb0','#eae9df','#507288','#32404b']
      const car=colors[Math.floor(random()*colors.length)]
      part('#293339',k,dx,.19,1.86,l-.2,.38)
      part(car,k,dx,.644,1.96,l,.73)
      part('#354751',k,dx,1.168,1.81,l*.66,.55)
      part(car,k,dx,1.491,1.74,l*.454,.102)
      for(const h of [-.702,.702])part(white,k+s*l*.5,dx+h,.68,.35,.055,.18)
    }
  }
  const southern=frame(42,187,1,-.32)
  // Keep lamps and parked cars clear of the south-east junction.
  const crossZ=(southZ(edgeX(0)+11.7*axis.len)+11.7*southern.len)/(1+.32*SLOPE)
  const crossT=crossZ*axis.len+11.7*SLOPE
  axis.crossing=crossT
  southern.crossing=(axis.at(crossT,11.7)[0]-42)*southern.len-.32*11.7
  avenue(axis,-475,615,11.7,1,gate)
  avenue(southern,0,430,11.7,-1,-999)
  avenue(frame(42,187,1,0),-442,0,11.7,-1,-999)
  axis.part(lane,crossT,11.7,.108,17.42,20.3,.025)
  for(const side of [-1,1])for(let k=-6;k<=6;k++)
    axis.part(white,crossT+side*12.87,11.7+k*1.13,.134,.61,2.7,.016)
  // Slender continuous fence with regularly spaced masonry piers.
  function fence(f,a,end){
    const n=Math.ceil((end-a)/5.8),span=(end-a)/n
    f.part(steel,(a+end)/2,0,1.1,.136,end-a,1.53)
    f.part(stone,(a+end)/2,0,.207,.42,end-a,.414)
    f.part(cream,(a+end)/2,0,1.91,.174,end-a,.085)
    for(let i=0;i<=n;i++)f.part(stone,a+i*span,0,1.07,.395,.395,2.14)
  }
  fence(axis,northZ*axis.len,gate-wallGap)
  fence(axis,gate+wallGap,BEND_Z*axis.len)
  for(let i=1;i<PERIMETER.length-1;i++){
    const [x,z]=PERIMETER[i],[endX,endZ]=PERIMETER[i+1]
    const section=frame(x,z,endX-x,endZ-z)
    fence(section,0,section.len)
  }
  fence(frame(edgeX(northZ),northZ,-1,0),0,300)
  // The two piers are staggered along the diagonal. The dorm gate remains
  // in the east arcade between buildings 8 and 7.
  for(const sign of [-1,1]){
    axis.part('#ddc8ad',gate+sign*wallGap,0,2.17,1.44,1.54,4.34)
    axis.part(cream,gate+sign*wallGap,0,4.415,1.63,1.86,.26)
  }
  axis.part('#aac0b1',gate,0,4.71,1.87,wallGap*2+1.94,.58)
  const [px,pz]=axis.at(gate,-.98)
  placard(edge,'东 区 生 活 区',px,4.65,pz,7.86,.96,'#185353','#ffefc3',axis.yaw-Math.PI/2)
  for(let i=-4;i<=4;i++){
    axis.part('#d5d6cd',gate+i*1.36,-.82,.369,.17,.17,.738)
    axis.part('#d26c3f',gate+i*1.36,-.82,.59,.18,.18,.161)
  }

  // Continuous diagonal planting, leaving the gate approach clear.
  const tree=(x,z,h=10+random()*7)=>trees.push({x,z,h,seed:Math.floor(random()*1e7)})
  for(let z=-112;z<BEND_Z;z+=4.38){
    if(Math.abs(z-ROAD_Z)<8)continue
    const x=edgeX(z)
    let room=x-3
    if(z> -59&&z< -22)room=Math.max(30.4,x-4.3)
    if(z>36&&z<61)room=Math.max(112,x-4.1)
    tree(room-random()*.78,z+random()*.69,9.5+random()*6)
    if(z> -3 && (z<32||z>62)){
      const x2=x-9-random()*2.2
      if(z<32||x2>140)tree(x2,z+1.3)
    }
  }
  for(let z=6;z<33;z+=5.9)for(let x=58;x<edgeX(z)-13;x+=6.3)
    tree(x+random()*2,z+random()*2)
  for(let x=143;x<169;x+=7)for(let z=78;z<southZ(x)-2;z+=6.9){
    if(x<edgeX(z)-5)tree(x+random(),z+random()*3)
  }
  for(let x=-151;x<150;x+=6.9){
    const z=southZ(x)
    tree(x,z-5-random()*3)
    if(x>51&&x<140)tree(x,z-11-random()*3)
  }
  // The belt widens into a wooded wedge beyond East 1.
  for(let x=55;x<139;x+=6.2)for(let z=135;z<southZ(x)-10;z+=6.4)
    tree(x+random()*3,z+random()*3,9+random()*7)
  for(let i=0;i<26;i++){
    const x=-89+7.8*i
    tree(x,219+4*random()-.32*Math.max(0,x-42))
  }
  for(let i=0;i<31;i++)tree(-125+random()*61,-137-random()*16)
  for(let i=0;i<11;i++)tree(-120+i*7+random(),-69+random()*4)
  for(let z=6;z<=61;z+=6.7)for(let x=-150;x< -95;x+=7.2)
    tree(x+random()*4,z+random()*5)
  done()
}
