import {libraryBalconies,cutWall} from './libraryBalconies.js'
import {libraryInscription} from './libraryInscription.js'
import {libraryPortico} from './libraryPortico.js'
import {readingRoomMaps,readingRoomShader,balconyLight} from './libraryWindows.js'
import {libraryGates} from './libraryGates.js'
import * as T from 'three'
import {buildProps} from './props.js'
import {hallKit} from './campusHallKit.js'
import {paint,grain,randomSource} from './materials.js'
import {roofDetails} from './roof.js'
import {atriumLayout,buildAtrium} from './atrium.js'
import {flight,rise,floorY,levels,stairHeight,ramp,wellZ,stairEnd,halfLanding} from './libraryLevels.js'
import {libraryWalk,galleryRoutes} from './libraryWalk.js'

const cx=1115, cz=726.2
const sand=0xc9c5bb, tile=0xb5aea3, metal=0xe3e4df, dark=0x172532, frame=0x475763
const peach=0xff9849, leaf=0x58b66e, sky=0x68b7ee, white=0xe6e5dd
const deck=4.9, roof=32, sill=13.05, depth=10.55, rearDepth=14.4
const south=30.6, east=40.5, railReturn=.18, undercroftLevel=.055
const clamp=v=>Math.max(0,Math.min(v,1))
const stairY=(v,{depth,run})=>deck*.5*(clamp((depth-v)/run)+clamp((run-v)/run))
// The south/photo facade is the real main front and faces east in the campus
// atlas. Rotate the entire building (and its interior) about the plan centre;
// the surrounding plaza and lake stay where they are, so global queries are
// translated into the building's original local frame.
const turn=Math.PI/2,turnCos=Math.cos(turn),turnSin=Math.sin(turn)
const toLocal=(x,z)=>[turnCos*(x-cx)-turnSin*(z-cz),turnSin*(x-cx)+turnCos*(z-cz)]
const fromLocal=(x,z)=>[cx+turnCos*x+turnSin*z,cz-turnSin*x+turnCos*z]
export {fromLocal as libraryToCampus}

// The floor is sheltered from rain and snowfall. Keep the module of the
// plaza paving, with darker stone strips following the structural grid.
function groundFloor(kit,near,solid,onDeck,rearEdge){
  const rows=[-18,-6,6,18],bays=[-31,-22.4,-14,-6,6,14,22.4,31]
  const lightsX=[-35,-26.7,-18.2,-10,0,10,18.2,26.7,35],lightsZ=[-24,-12,0,12,24]
  const wellZ=-4
  const rng=randomSource(139)
  const map=typeof document==='undefined'?null:paint(1408,1056,(c,w,h)=>{
    c.translate(w/2,h/2);c.scale(w/(2*east),h/(2*south))
    c.fillStyle='#898d8a';c.fillRect(-east,-south,2*east,2*south)
    for(let x=-41.9;x<east;x+=1.15)for(let z=-31.2;z<south;z+=.92){
      const v=204+Math.round(rng()*10)
      c.fillStyle='rgb('+v+','+(v-1)+','+(v-6)+')'
      c.fillRect(x,z,1.12,.89)
    }
    c.fillStyle='#46504f56'
    for(const x of bays)c.fillRect(x-.59,-south,1.18,2*south)
    for(const z of rows)c.fillRect(-east,z-.59,2*east,1.18)
    c.save()
    for(const extent of [east,south]){
      const shade=c.createLinearGradient(-extent,0,extent,0)
      for(const [p,color] of [[0,'#27313500'],[.22,'#27313530'],[.78,'#27313530'],[1,'#27313500']])shade.addColorStop(p,color)
      c.fillStyle=shade;c.fillRect(-east,-east,2*east,2*east)
      c.rotate(Math.PI/2)
    }
    c.restore()
    for(const x of lightsX)for(const z of lightsZ){
      const glow=c.createRadialGradient(x,z,0,x,z,4.2)
      glow.addColorStop(0,'#fff1c63d');glow.addColorStop(1,'#ffebbd00')
      c.fillStyle=glow;c.fillRect(x-4.2,z-4.2,8.4,8.4)
    }
    const shade=c.createRadialGradient(0,wellZ,2,0,wellZ,22)
    shade.addColorStop(0,'#202d36db');shade.addColorStop(.64,'#162836b5');shade.addColorStop(1,'#16283600')
    c.fillStyle=shade;c.fillRect(-23,wellZ-23,46,46)
    for(const s of [-1,1]){
      const light=c.createLinearGradient(0,wellZ,0,wellZ+s*10)
      light.addColorStop(0,'#edfffc99');light.addColorStop(1,'#c7ffff00')
      c.fillStyle=light
      for(let j=-4;j<=4;j++)c.fillRect(j*.93-.44,wellZ,.87,s*10)
    }
    grain(c,w,h,rng,14)
  })
  const paving=new T.Mesh(new T.PlaneGeometry(2*east,2*south).rotateX(-Math.PI/2),
    new T.MeshLambertMaterial({map}))
  paving.name='图书馆 · 架空层铺地'
  paving.position.y=undercroftLevel;paving.receiveShadow=true
  kit.group.add(paving)

  const {box}=near
  for(const x of bays){
    const start=rearEdge(x)+.5
    box(0xb8b4aa,x,3.94,(start+29.32)/2,.72,.46,29.32-start)
    for(const z of rows){
      kit.out(sand,x,2.08,z,1.08,4.16,1.08)
      solid(x,z,1.08,1.08,0)
      near.shadow(x,.061,z,4.8,4.8)
      box(0x777771,x,.19,z,1.1,.3,1.1)
      box(0xbcb8ad,x,3.69,z,1.43,.21,1.43)
      for(const h of [.36,1.3,2.6,3.55])box(0x888780,x,h,z,1.09,.018,1.09)
    }
  }
  for(const z of rows){
    const end=onDeck(39.22,z)?39.22:33
    const start=onDeck(-39.22,z)?-39.22:-35
    box(0xb9b6af,(end+start)/2,3.98,z,end-start,.38,.62)
  }
  for(const x of lightsX)for(const z of lightsZ){
    if(!onDeck(x,z))continue
    box(frame,x,4.11,z,2.23,.13,.35)
    box(0xfff5da,x,4.035,z,2.18,.045,.29)
  }
  // Shallow glazed lantern in the arcade. The perimeter guard keeps both
  // crossing aisles free and uses the same footprint as the walking plan.
  solid(0,wellZ,9,6.8,0)
  box(0x45525a,0,.22,wellZ,9,.32,6.8)
  for(const s of [-1,1]){
    for(const h of [.56,.81,1.06,1.31]){
      box(metal,0,h,wellZ+s*3.36,8.96,.055,.055)
      box(metal,s*4.46,h,wellZ,.055,.055,6.8)
    }
    for(let j=-3;j<=3;j++){
      box(metal,j*1.48,.84,wellZ+s*3.36,.075,1,.075)
      box(metal,s*4.46,.84,wellZ+j*1.12,.075,1,.075)
    }
  }
  // The four glazing slopes meet at a short ridge. Run the mullions
  // along the hips and across the panes at equal height intervals.
  const vertices=[],colors=[]
  function corner(k,t){
    return [(k===0||k===3?-1:1)*(4.23-3.7*t),.4+2.14*t,wellZ+(k<2?-1:1)*3.12*(1-t)]
  }
  for(let k=0;k<4;k++){
    const point=(u,t)=>corner(k,t).map((v,j)=>v*(1-u)+u*corner((k+1)%4,t)[j])
    for(let j=0;j<5;j++){
      const a=j/5,b=(j+1)/5
      for(const [u,t] of [[0,a],[1,a],[1,b],[1,b],[0,b],[0,a]]){
        vertices.push(...point(u,t))
        colors.push(...new T.Color(0x82b3bb).lerp(new T.Color(0xf5ffff),t).toArray())
      }
      near.line(frame,point(0,a),point(1,a),.038)
    }
    for(let j=0;j<8;j++)near.line(frame,point(j/8,0),point(j/8,1),.041)
  }
  near.line(frame,corner(0,1),corner(1,1),.05)
  const lantern=new T.BufferGeometry()
  lantern.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  lantern.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const glazing=new T.Mesh(lantern,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
  glazing.name='图书馆 · 架空层采光顶'
  near.group.add(glazing)
  // Signs hang above the clear aisles. Each face names the exit ahead.
  function board(x,z,yaw,front,back){
    const dx=Math.cos(yaw),dz=-Math.sin(yaw)
    for(const s of [-1,1])box(frame,x+s*dx,3.72,z+s*dz,.04,.89,.04)
    box(frame,x,3.18,z,3.12,.65,.09,yaw)
    for(const [side,[title,sub]] of [[1,front],[-1,back]]){
      near.sign(x-side*.05*dz,3.18,z+side*.05*dx,3.07,.6,yaw+(side<0?Math.PI:0),title,sub)
    }
  }
  for(const side of [-1,1]){
    // The building is rotated clockwise in plan; keep the hanging signs
    // naming the plaza the visitor actually faces after the turn.
    board(-10,side*18,0,['↑  东广场  ·  创新大道','EAST PLAZA'],['↑  西广场  ·  篮球场','WEST PLAZA'])
    board(side*22.4,10,-Math.PI/2,['↑  南广场  ·  湖畔步道','SOUTH PLAZA'],['↑  北广场  ·  工大创谷','NORTH PLAZA'])
  }
}

// A single weathered membrane under the rooftop trellis. The centre stays
// open for the glazed atrium. The painted shadows also read at atlas scale.
function roofPaving(group){
  if(typeof document==='undefined')return
  const rng=randomSource(237)
  const map=paint(768,576,(c,w,h)=>{
    c.fillStyle='#716f70'
    c.fillRect(0,0,w,h)
    for(let i=0;i<1600;i++){
      const x=rng()*w,y=rng()*h,r=rng()*17+5
      const spot=c.createRadialGradient(x,y,0,x,y,r)
      spot.addColorStop(0,i%2?'#d2ced026':'#23212025')
      spot.addColorStop(1,'#736d6d00')
      c.fillStyle=spot
      c.fillRect(x-r,y-r,2*r,2*r)
    }
    grain(c,w,h,rng,24)
    c.translate(w/2,h/2);c.scale(w/90,h/71.3)
    c.fillStyle='#39353278'
    for(const s of [-1,1]){
      for(let i=0;i<6;i++)c.fillRect(s*(25+2.2*i)+1.5,-27.5,.54,54)
      for(let i=0;i<=24;i++)c.fillRect(s*30.5-4,-27.5+2.25*i,11,.59)
      for(let i=0;i<=22;i++)c.fillRect(-25+50*i/22+1.5,s*23.5-4.5,.54,6.75)
      for(let i=0;i<4;i++)c.fillRect(-23.5,s*23.5-4.5+2.25*i,50,.59)
    }
    c.clearRect(-11,-15.75,22,30)
  })
  const surface=new T.Mesh(new T.PlaneGeometry(81,59.89).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({map,alphaTest:.5}))
  surface.name='图书馆 · 屋面'
  surface.position.y=32.064
  group.add(surface)
}

// One continuous glazing grid per elevation, even where it recedes at a loggia.
// Calculating the mullions in the material keeps the bird's-eye mesh small.
function curtainWall(group,panels,noise,night,rooms){
  const mat=new T.MeshBasicMaterial()
  mat.onBeforeCompile=shader=>{
    shader.uniforms.mist={value:noise}
    shader.uniforms.libraryNight=night
    Object.assign(shader.uniforms,rooms)
    shader.vertexShader='varying vec3 wall,eye;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec4 local=instanceMatrix*vec4(position,1.);
      wall=local.xyz;
      eye=((modelMatrix*local).xyz-cameraPosition)*mat3(modelMatrix);
    `)
    shader.fragmentShader='uniform sampler2D mist; uniform float libraryNight; varying vec3 wall,eye;\n'+readingRoomShader+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 dir=normalize(wall+vec3(${cx}.,0.,${cz})-cameraPosition);
      vec3 norm=abs(normalize(cross(dFdx(wall),dFdy(wall))));
      vec2 grid=vec2(norm.x>.6?wall.z:wall.x,wall.y-13.05)/vec2(1.4464,.677);
      vec2 id=floor(grid), f=fract(grid);
      float r=fract(sin(dot(id,vec2(25.72,17.11)))*881.24);
      float cloud=texture2D(mist,dir.xy*.41+dir.zy*.17).r;
      float sky=smoothstep(-.08,.34,dir.y+.13*(cloud-.5));
      vec3 tint=mix(vec3(.033,.054,.074),vec3(.078,.154,.228)+cloud*.073,sky);
      vec2 a=max(fwidth(grid),vec2(.0001));
      vec2 edges=smoothstep(vec2(.012,.02)-a*.46,vec2(.012,.02)+a*.46,min(f,1.-f));
      float lines=mix(edges.x*edges.y,.93,smoothstep(.35,1.,max(a.x,a.y)));
      diffuseColor.rgb*=tint*(.8+.4*r)*mix(.21,1.,lines);
      if(libraryNight>.5){
        // Match the six occupied floors, including the lower returns and
        // the raised roof edge. The glazing darkens only across the slabs.
        float level=clamp(floor((wall.y-${deck})/${rise*sy}),0.,${levels.length-1}.);
        float y=wall.y-${deck}-level*${rise*sy};
        float h=level<1.5?(y-.27)/2.93:(y-.48)/2.88;
        float aa=clamp(fwidth(wall.y)*.17,.008,.12);
        float opening=smoothstep(-aa,.055+aa,h)*(1.-smoothstep(.955-aa,1.+aa,h));
        vec2 gap=min(f,1.-f);
        vec2 frame=smoothstep(vec2(.034,.028)-a*.5,vec2(.034,.028)+a*.5,gap);
        float glazing=mix(frame.x*(.14+.86*frame.y),.85,smoothstep(.25,.85,max(a.x,a.y)));
        vec3 lit=readingRoom(wall,normalize(eye),level,h);
        diffuseColor.rgb*=.54;
        float pier=abs(fract(grid.x*.25+.5)-.5);
        float reveal=mix(.29,1.,smoothstep(.013,.051,pier));
        diffuseColor.rgb+=lit*opening*glazing*reveal*mix(.83,1.,min(vColor.r,1.));
      }
    `)
  }
  const glass=new T.InstancedMesh(new T.BoxGeometry(),mat,panels.length)
  const color=new T.Color(),matrix=new T.Matrix4()
  panels.forEach(([x,y,z,w,h,d,brightness],i)=>{
    glass.setMatrixAt(i,matrix.makeScale(w,h,d).setPosition(x,y,z))
    glass.setColorAt(i,color.setScalar(brightness))
  })
  glass.name='图书馆 · 玻璃幕墙'
  group.add(glass)
}

// The old atrium origin is the south door at local y=6. Align the same
// floor, furniture, triggers and head positions to the campus colonnade.
const sx=66/75,sy=.84,sz=47/64,threshold=.024
const local=p=>{
  const [x,z]=toLocal(p.x,p.z)
  const yaw=p.yaw==null?null:p.yaw-turn
  return {
    ...p,x:x/sx,z:(z-23.5)/sz,ground:6+((p.ground??deck)-deck)/sy,
    ...(p.y==null?{}:{y:6+(p.y-deck-threshold)/sy}),
    ...(yaw==null?{}:{yaw:Math.atan2(Math.sin(yaw)/sx,Math.cos(yaw)/sz)})
  }
}
export {global as libraryPoint}
const global=p=>{
  const [x,z]=fromLocal(p.x*sx,23.5+p.z*sz)
  return {
    ...p,x,z,area:'campus',ground:deck+((p.ground??6)-6)*sy,
    ...(p.y==null?{}:{y:deck+threshold+(p.y-6)*sy}),
    ...(p.yaw==null?{}:{yaw:Math.atan2(Math.sin(p.yaw)*sx,Math.cos(p.yaw)*sz)+turn})
  }
}
function inside(x,z,ground){
  const [u,v]=toLocal(x,z)
  return ground>deck-.1&&Math.abs(u)<=33&&Math.abs(v)<=23.5
}
function under(x,z,ground=0){
  const [u,v]=toLocal(x,z)
  return ground<.1&&Math.abs(u)<=east&&Math.abs(v)<=south
}
function location(p){
  if(under(p.x,p.z,p.ground))return '图书馆 · 一楼架空层'
  if(!inside(p.x,p.z,p.ground))return
  const {x,z,pitch,ground}=local(p)
  const i=Math.round((ground-6)/rise)
  if(ground>6.001&&Math.abs(ground-floorY(i))>.01)return '图书馆 · 中庭楼梯'
  if(levels[i]&&i>0)return '图书馆 · '+(i+2)+'F '+levels[i][0]
  if(z<-18&&z>-46&&Math.abs(x)>22.5)return '图书馆 · 书架区'
  if(z<-20&&Math.abs(x)>2.5||z<-46)return '图书馆 · 自习区'
  if(z<-18&&pitch>.65)return '图书馆 · 采光天井'
  return '图书馆中庭'
}

export function buildCampusLibrary(scene,noise,night={value:0},paving){
  const kit=hallKit(scene,'图书馆',cx,cz)
  const {group,out,box}=kit
  group.rotation.y=turn
  paving?.add(cx,cz,2*east,2*south,undercroftLevel,turn)
  const obstacles=[],groundObstacles=[]
  function solid(x,z,w,d,level,bike=false){
    if(bike)kit.parkedSolid('bike',x,z,w,d,level)
    else kit.solid(x,z,w,d,level)
    const rect=[x-w/2,x+w/2,z-d/2,z+d/2]
    if(level!==0)obstacles.push(rect)
    if(level!==1)groundObstacles.push(rect)
  }
  const plan=atriumLayout(true),spots=plan.spots.map(global)
  const views=[[18,-16,-.56],[23.6,-16,-.4],[18.7,-16,-.89],[9,-47,-.61],[13,-24.9,-.25]]
  const upperSpots=levels.slice(1).map(([name],j)=>global({
    label:(j+3)+'F '+name,x:views[j][0],z:views[j][1],ground:floorY(j+1),yaw:views[j][2],pitch:-.12
  }))
  function activity(q){
    const i=Math.round((q.ground-6)/rise)
    if(!plan.upper[i]||Math.abs(q.ground-floorY(i))>.01)return
    for(const {type,x,z,w,d} of plan.upper[i].items){
      if(Math.abs(q.x-x)>w/2+1||Math.abs(q.z-z)>d/2+1)continue
      if(type==='stack')return 'book'
      if(type==='lounge'){
        const step=Math.PI/9,turn=Math.sign(x)*Math.PI/2
        const angle=Math.atan2(q.x-x,q.z-z)-turn
        const a=turn+step*Math.max(-6,Math.min(6,Math.round(Math.atan2(Math.sin(angle),Math.cos(angle))/step)))
        return global({x:x+1.35*Math.sin(a),z:z+1.35*Math.cos(a),ground:q.ground,
          y:q.ground+1.28,yaw:a,pitch:-.24,rest:true})
      }
      if(!['computer','table','lamp','bar'].includes(type))continue
      const side=type==='bar'||q.z>z?1:-1
      const spacing=type==='bar'?1.3:1.0667
      const seat=Math.max(-1.5,Math.min(1.5,Math.round((q.x-x)/spacing+1.5)-1.5))
      return global({x:x+seat*spacing,z:z+side*(type==='bar'?.52:1.05),ground:q.ground,
        y:q.ground+(type==='bar'?1.42:1.21),yaw:side>0?0:Math.PI,pitch:type==='computer'?-.15:-.38})
    }
  }
  for(const [l,r,t,b] of plan.colliders){
    solid((l+r)*sx/2,23.5+(t+b)*sz/2,(r-l)*sx,(b-t)*sz,1)
  }
  const atrium=new T.Group()
  atrium.userData.flightLazy=true
  atrium.name='图书馆 · 中庭与阅览室'
  atrium.scale.set(sx,sy,sz)
  atrium.position.set(0,deck+threshold-6*sy,23.5)
  group.add(atrium)
  function prepare(p){
    atrium.visible=(!p.aerial||p.freeFlight&&p.y<65)&&Math.abs(p.x-cx)<105&&Math.abs(p.z-cz)<105
    if(atrium.visible&&!atrium.children.length&&typeof document!=='undefined')buildAtrium(atrium,plan)
    if(atrium.visible){
      const q=local(p)
      atrium.userData.setFloor?.(p.freeFlight?q.y-1.62:q.ground)
    }
  }
  // Thin balusters and door hardware are smaller than a pixel in the atlas.
  const detail=new T.LOD()
  group.add(detail)
  const near=hallKit(detail,'图书馆近景',0,0)
  detail.addLevel(near.group,0)
  detail.addLevel(new T.Group(),430)
  function line(color,a,b,r){
    const v=new T.Vector3(...a),end=new T.Vector3(...b),d=end.clone().sub(v)
    const len=d.length(),rot=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())
    near.box(color,...v.lerp(end,.5).toArray(),r*2,len,r*2,rot)
  }
  const glass=[],flights=[],rooms=readingRoomMaps()
  const balconies=libraryBalconies(group,box,near.sign,plan,{sx,sz,sy,deck,rise})
  // The local library scene uses a 90 by 71.3 m roof with the origin at the entrance.
  roofDetails((color,x,y,z,w,h,d)=>out(color,x*.9,y*roof/38,(z+28.25)*.84,w*.9,h*roof/38,d*.84))
  roofPaving(group)
  // Two aerials on the service room above the right elevation.
  for(const [z,h] of [[14.7,4.8],[16,5.6]]){
    box(frame,-17.55,36.35+h/2,z,.075,h,.075)
    box(metal,-17.55,36.57,z,.31,.44,.31)
  }
  box(0x95a6a8,0,31.85,-.63,19.8,.1,25.2)
  for(let i=0;i<10;i++)for(let j=0;j<12;j++){
    box((i+j)%3?0xb6c6c6:0x9caeb4,(i-4.5)*1.98,31.91,(j-5.5)*2.1-.63,1.8,.085,1.92)
  }

  // The two open corners end at different column lines. Keep the deck,
  // its soffit, guardrails, lighting and upper-level walk area together.
  const leftX=-31,leftZ=22.8,rightX=33,rightZ=13
  const sideBays=[[-20.45,6.5],[-.15,9]]
  const sideEnd=sideBays[1][0]+sideBays[1][1]/2,innerEdge=-35.8
  const onDeck=(x,z)=>(x>=innerEdge||z<=sideEnd)&&(x>=leftX||z<=leftZ)&&(x<=rightX||z<=rightZ)
  // The outer edge bows over the plaza and rounds the corner into the
  // side stair. Share its sampled profile with the deck and the railings.
  const rearBays=[[-17.64,7.85],[9.72,7.8,true],[35.46,7.85]]
  const cornerZ=sideBays[0][0]-sideBays[0][1]/2
  const outline=[[-east,cornerZ]],edges=[]
  for(const [u,w] of rearBays){
    const [x0,z0]=outline.at(-1),end=u-w/2,corner=x0===-east
    const span=end-x0,count=32
    const arc=[outline.at(-1)]
    for(let i=1;i<=count;i++){
      const t=i/count,q=1-t
      const x=corner?x0*q*q*(1+2*t)+3*q*t*t*(end-8)+end*t*t*t:x0+span*t
      const z=corner?z0*q*q*q-3*q*t*(35.8*q+35*t)-south*t*t*t:-south-2.15*4*t*q
      const [px,pz]=arc.at(-1)
      arc.push([x,z])
      for(const h of [.32,.64,1.02]){
        line(metal,[px,deck+h,pz],[x,deck+h,z],h===1.02?.052:.035)
      }
      if(i%2===0)box(metal,x,deck+.51,z,.075,1.02,.075)
    }
    box(metal,x0,deck+.51,z0,.075,1.02,.075)
    edges.push(arc)
    outline.push(...arc.slice(1),[u+w/2,-south])
  }
  function rearEdge(x){
    for(const arc of edges){
      if(x<arc[0][0]||x>arc.at(-1)[0])continue
      for(let i=1;i<arc.length;i++){
        const [a,z]=arc[i-1],[b,y]=arc[i]
        if(x<=b)return z+(y-z)*(x-a)/(b-a)
      }
    }
    return -south
  }
  outline.push([east,-south],[east,rightZ],[rightX,rightZ],[rightX,south],
    [leftX,south],[leftX,leftZ],[innerEdge,leftZ],[innerEdge,sideEnd],[-east,sideEnd])
  // Behind the blue balcony the gallery passes inside the colonnade.
  solid((-east+innerEdge)/2,(sideEnd+leftZ)/2,innerEdge+east,leftZ-sideEnd,1)
  terraceRail(metal,deck,innerEdge,leftZ,innerEdge,sideEnd)
  terraceRail(metal,deck,innerEdge,sideEnd,-east,sideEnd)
  // The remaining side span runs between the two stair heads.
  {
    const [u,w]=sideBays[1],a=u-w/2
    const end=sideBays[0][0]+sideBays[0][1]/2
    const count=Math.ceil((a-end)/.75)
    outline.push([-east,a])
    box(metal,-east,deck+.51,a,.075,1.02,.075)
    for(let i=1;i<=count;i++){
      const t=i/count,z=a+(end-a)*t,x=-east+4*t*(1-t)*1.65
      const [px,pz]=outline.at(-1)
      const d=Math.max(x,px)+east
      solid(-east+d/2,(pz+z)/2,d,pz-z,1)
      for(const h of [.32,.64,1.02])line(metal,[px,deck+h,pz],[x,deck+h,z],h===1.02?.052:.035)
      if(i%2===0||i===count)box(metal,x,deck+.51,z,.075,1.02,.075)
      outline.push([x,z])
    }
  }
  const shape=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))
  const slabGeometry=new T.ExtrudeGeometry(shape,{depth:.68,bevelEnabled:false})
  slabGeometry.rotateX(-Math.PI/2).translate(0,deck-.68,0)
  const platform=new T.Mesh(slabGeometry,new T.MeshLambertMaterial({color:sand}))
  platform.name='图书馆 · 二层连廊'
  group.add(platform)
  near.floor(outline,deck+.007,'#c6c2ba')
  for(const [x,z,edge] of [[leftX,leftZ,-east],[rightX,rightZ,east]]){
    solid((x+edge)/2,(z+south)/2,Math.abs(edge-x),south-z,1)
    terraceRail(metal,deck,x,z,x,south)
    terraceRail(metal,deck,x,z,edge<0?innerEdge:edge,z)
  }
  groundFloor(kit,near,solid,onDeck,rearEdge)
  // The front corner stays open between the two short guardrails.
  function guard(x,z,dx,dz){
    const w=Math.abs(dx)||.09,d=Math.abs(dz)||.09
    for(const h of [.26,.5,.74,1.01])near.box(0x35414a,x+dx/2,h,z+dz/2,w,.066,d)
    const count=Math.ceil(Math.hypot(dx,dz)/1.65)
    for(let i=0;i<=count;i++)near.box(0x35414a,x+dx*i/count,.54,z+dz*i/count,.09,1.05,.09)
    solid(x+dx/2,z+dz/2,w,d,0)
  }
  guard(-39.22,10.2,0,12.6)
  guard(-31,29.32,4.2,0)
  near.box(sand,-28.9,.105,29.32,4.2,.21,.42)
  // Keep the bicycle bay inside the column grid, away from stair landings.
  const parking=new T.LOD()
  const rack=new T.Group()
  rack.position.y=.06
  const bikes=Array.from({length:8},(_,i)=>({
    x:-28.5+.08*(i%3),z:19.7+i*.86,yaw:.22+(i%3)*.08,blue:i%3===1
  }))
  // Short rows alongside the stair cheeks leave both arcade axes open.
  for(const [x,n] of [[-12.65,2],[-7.45,2],[7.45,2],[12.65,2],[26.7,7],[34.6,6]]){
    const z=south+(n===2?1.45:.44)
    for(let i=0;i<n;i++)bikes.push({
      x:x+(i-(n-1)/2)*.79,z:z+.08*(i%2),yaw:-1.27+(i%3)*.12,blue:i%3===1
    })
    solid(x,z,n*.79+.08,1.88,0,true)
  }
  buildProps(rack,{bikes})
  parking.addLevel(rack,0)
  parking.addLevel(new T.Group(),165)
  group.add(parking)
  solid(-28.4,22.71,2.05,6.85,0,true)

  // Slatted soffits and continuous fluorescent strips follow the two
  // perpendicular edges of the recessed entrance deck.
  const lighting=hallKit(near.group,'图书馆 · 架空层灯饰',0,0)
  near.box(0x554936,-33.7,12.565,21.5,13.6,.022,17)
  near.box(0x554936,-16.7,12.565,26.75,20.4,.022,6.5)
  for(let i=0;i<44;i++){
    const x=-40.36+i*.31
    lighting.box(0xdad4c6,x,12.535,21.5,.25,.055,16.94)
  }
  for(let i=0;i<21;i++)lighting.box(0xdad4c6,-16.7,12.535,23.68+i*.31,20.4,.055,.25)
  function strip(x,z,w,d){
    near.box(frame,x,4.13,z,w+.06,.13,d+.06)
    lighting.box(0xfff4cd,x,4.04,z,w,.075,d)
  }
  for(const x of [-35.35,-33.1,-30.4,-27.7,-24.8])strip(x,x<-31?16.2:20,.145,x<-31?12.1:19.3)
  for(const z of [30.15,27.6,25.1])strip(-22.4,z,16.4,.15)
  for(const z of [22.35,20.1])strip(-30,z,10.5,.15)
  const floor=group.getObjectByName('图书馆 · 架空层铺地').material
  floor.onBeforeCompile=shader=>{
    shader.uniforms.libraryNight=night
    shader.fragmentShader='uniform float libraryNight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 border=abs(vMapUv-.5)*vec2(81.,61.2);
      float cover=(1.-smoothstep(18.,30.6,border.y))*(1.-smoothstep(25.,40.,border.x));
      outgoingLight*=1.-cover*.64;
      outgoingLight+=libraryNight*diffuseColor.rgb*vec3(.66,.53,.32)*(.57+cover);
      #include <opaque_fragment>
    `)
  }
  // Leave a full-height opening through the upper balconies for the light well.
  for(const side of [-1,1]){
    for(const [x,z,w,d] of [[side*36.75,0,7.5,60],[0,side*26.75,66,6.5]]){
      out(sand,x,sill-.21,z,w,.42,d)
      box(0x777977,x,sill-.45,z,w,.07,d)
      // Project the two continuous bands beyond the curtain-wall glass.
      box(frame,x,sill+.13,z,w+.06,.32,d+.06)
      box(dark,x,roof-.16,z,w+.04,.3,d+.04)
    }
  }

  let gates,gateSpot
  // u runs along a facade and v points outwards from the edge of its terrace.
  function facade(nx,nz,bays,terraces,holes=[]){
    const front=nz===1, extent=nz?south:east, half=nz?east:south
    const mainEntranceBay=u=>front&&Math.abs(u)<.01
    const point=(u,y,v)=>nx?[nx*(extent+v),y,u]:[u,y,nz*(extent+v)]
    const size=(w,h,d)=>nx?[d,h,w]:[w,h,d]
    const add=draw=>(c,u,y,v,w,h,d)=>draw(c,...point(u,y,v),...size(w,h,d))
    const b=add(box),stone=add(out),lit=add(lighting.box)
    const trim=add(near.box)
    function shadow(u,v,w,d){
      const [x,,z]=point(u,0,v)
      near.shadow(x,.061,z,nz?w:d,nz?d:w)
    }
    const pane=(u,y,v,w,h,shade=1)=>glass.push([...point(u,y,v-.06),...size(w,h,.12),shade])
    const block=(u,v,w,d,level)=>{
      const [x,,z]=point(u,0,v)
      solid(x,z,nz?w:d,nz?d:w,level)
    }
    function fence(u,w,v,y,color=metal,signRail=false){
      const bars=signRail?[.27,.52,.77,1.03]:[.34,.67,1.03]
      for(const h of bars)trim(color,u,y+h,v,w,h===1.03?.069:.041,.055)
      const n=Math.ceil(w/1.85)
      for(let i=0;i<=n;i++)trim(color,u+w*(i/n-.5),y+.52,v,.059,1.04,.059)
    }
    const length=nz===-1?rearDepth:depth
    const rest=nz===-1?2.4:nx?1.85:1.25,run=(length-rest)/2
    function stairs(u,w,carpet){
      const center=mainEntranceBay(u)||(nx===-1&&u===sideBays[1][0])
      const plazaStair=front||nx===-1
      const depth=length,flight={nx,nz,u,w,extent,depth,run,lanes:center?3:2}
      // Cross sections slide laterally along the rear flights. The carpet
      // returns to its original axis at the foot; both stone flights sweep out.
      const bend=nz!==-1?0:carpet?-1.45:u<0?2.6:3.8
      const shift=v=>{
        const t=clamp(v/depth)
        return bend*(carpet?4*t*(1-t):t*t*t)
      }
      Object.assign(flight,{bend,shift})
      const level=v=>stairY(v,flight)
      function strip(draw,color,y,v,width,h,d){
        const a=shift(v-d/2),b=shift(v+d/2)
        draw(color,...point(u+(a+b)/2,y,v),...size(width,h,d),0,0,a-b)
      }
      flights.push(flight)
      shadow(u+shift(depth/2),depth/2,w*1.9,depth*2)
      const n=15, tread=run/n
      for(let k=0;k<2;k++)for(let j=0;j<n;j++){
        const v=k*(run+rest)+(j+.5)*tread,y=level(v-tread/2)
        strip(out,front?0xcac7c2:tile,y-.36,v,w,.72,tread+.002)
        if(carpet)strip(box,0xdf4748,y-.08,v,w-.48,.19,tread+.009)
        else strip(near.box,0xe0dacc,y-.02,v+tread*.49,w,.04,.044)
        if(plazaStair)strip(near.box,0x918d84,y+.003,v+tread*.26,w-.3,.008,.028)
      }
      const parts=bend?6:1
      for(let i=0;i<parts;i++){
        const v=run+rest*(i+.5)/parts
        strip(out,front?0xcac7c2:tile,deck/2-.36,v,w,.72,rest/parts)
        if(carpet)strip(box,0xdf4748,deck/2+.01,v,w-.48,.02,rest/parts)
      }
      if(mainEntranceBay(u)){
        // White planters flank the landing and the threshold, clear of the lanes.
        function planter(x,z,y){
          near.cyl(white,x,y+.205,z,.53,.41,.53)
          near.cyl(0xf9faf5,x,y+.41,z,.6,.09,.6)
          near.cyl(0x584633,x,y+.46,z,.5,.03,.5)
          near.ell(0x375932,x,y+.69,z,.72,.67,.72)
          for(let i=0;i<9;i++){
            const angle=i*2.4
            near.ell(i%2?0x50783e:0x3d6733,x+.23*Math.cos(angle),y+.65+.17*(i%3),z+.23*Math.sin(angle),.36,.32,.36)
          }
          if(y===deck)solid(x,z,.64,.64,1)
          else solid(x,z,.64,.64)
        }
        for(const sign of [-1,1]){
          planter(sign*(w/2-.55),south+length/2,deck/2)
          planter(sign*4.94,south-1.58,deck)
        }
      }
      if(carpet){
        // Carry the runner across the landing, stopping at the threshold.
        b(0xdf4748,u,deck+.023,(back+.58)/2,w-.48,.03,-back-.58)
      }
      for(const side of [-1,1]){
        const pier=u+shift(depth/2)+side*(w/2-.46)
        stone(sand,pier,1.1,depth/2,.5,2.2,.58)
        if(plazaStair)stone(0xbab6ae,pier,.14,depth/2,.74,.28,.82)
      }
      if(plazaStair){
        stone(sand,u,deck/2-.86,depth/2,w-.42,.32,.76)
        for(let i=1;i<flight.lanes;i++)trim(0x9e998f,u+w*(i/flight.lanes-.5),deck/2+.003,depth/2,.018,.007,rest)
      }
      // Raking concrete cheeks follow each flight, with a flat section
      // across the landing. Use the same endpoints as the handrails.
      function cheek(a,v0,v1){
        const dy=level(v1)-level(v0),slope=Math.atan2(dy,v1-v0)
        const rot=new T.Quaternion().setFromAxisAngle(nx?new T.Vector3(0,0,1):new T.Vector3(1,0,0),nx?nx*slope:-nz*slope)
        const mid=(v0+v1)/2,len=Math.hypot(v1-v0,dy)
        out(0xe4e2db,...point(a,level(mid)-.24,mid),...size(.26,.82,len+.16),rot)
        near.box(0xfaf7ed,...point(a,level(mid)+.195,mid),...size(.306,.069,len+.12),rot)
      }
      // Vertical supports and guard rails are sampled on the same two flights
      // and middle landing that the player traverses.
      for(const offset of center?[-.5,-1/6,1/6,.5]:[-.5,0,.5]){
        const a=u+w*offset,outer=Math.abs(offset)===.5
        const tip=depth+railReturn
        if(plazaStair)block(a,tip/2,outer?.3:.09,tip)
        const p=(v,h)=>point(a+shift(v),level(v)+h,v)
        const bar=plazaStair?near.line:line
        for(const [v0,v1] of [[0,run],[run,run+rest],[run+rest,depth]]){
          const steps=bend?Math.ceil((v1-v0)/.6):1
          function rail(color,h,r){
            for(let k=0;k<steps;k++){
              bar(color,p(v0+(v1-v0)*k/steps,h),p(v0+(v1-v0)*(k+1)/steps,h),r)
            }
          }
          if(outer&&plazaStair){
            cheek(a,v0,v1)
            for(const h of [.47,.74])rail(metal,h,.036)
          }else if(outer){
            rail(white,-.16,.22)
            rail(white,.08,.15)
            rail(metal,.04,.135)
            for(const h of [.41,.72])rail(metal,h,.045)
          }
          rail(metal,1.04,plazaStair?.054:outer?.045:.061)
          const count=v0===run?1:4
          for(let i=0;i<count;i++){
            const v=v0+i*(v1-v0)/count
            bar(metal,p(v,0),p(v,1.04),.04)
            if(plazaStair&&outer)near.cyl(0xb1b4b0,...p(v,.24),.144,.04,.144)
          }
        }
        if(plazaStair){
          if(outer)bar(metal,p(depth,.17),p(depth,1.04),.04)
          bar(metal,p(depth,1.04),p(tip,1.04),.054)
          bar(metal,p(tip,1.04),p(tip,.02),.048)
          near.cyl(0x9a9d99,...p(tip,.075),.175,.07,.175)
        }else line(metal,p(depth,0),p(depth,1.04),.04)
      }
    }
    const back=nz?-7.1:-7.5
    const width=nz?66:47
    // Cut the door in the glass, the interior finish and the collision
    // strip at the same time. The outermost north flight meets a corner.
    const portals=bays.filter(([u,w])=>Math.abs(u)<width/2-w*.4).map(([u])=>{
      const a=nx&&u===-22?-20.45:u
      const span=mainEntranceBay(u)?6.88:4.72
      return {u,a,left:a-span/2,right:a+span/2}
    })
    let edge=-width/2
    function wallTo(end){
      const m=(edge+end)/2,w=end-edge
      if(w<=0)return
      if(front)lit(0x928f89,m,deck+1.98,back-.01,w,3.96,.12)
      else pane(m,(deck+sill)/2,back+.05,w,sill-deck,.65)
      b(0xdad6ca,m,deck+2.06,back-.14,w,4.16,.15)
      trim(frame,m,deck+.11,back-.23,w,.22,.05)
      block(m,back,w,.65,1)
    }
    for(const {u,a,left,right} of portals){
      wallTo(left)
      edge=right
      const w=right-left,yaw=Math.atan2(nx,nz)
      if(front)lit(0x928f89,a,deck+3.84,back-.01,w,.3,.12)
      else pane(a,(deck+3.64+sill)/2,back+.05,w,sill-deck-3.64,.65)
      for(const u of [left,right]){
        b(frame,u,deck+1.81,back+.14,.19,3.62,.97)
        trim(metal,u,deck+1.78,back+.66,.128,3.56,.075)
      }
      b(frame,a,deck+3.43,back+.11,w,.58,1)
      trim(0xffeab8,a,deck+3.13,back+.12,w-.2,.027,.12)
      trim(0x697579,a,deck+.014,back+.59,w-.18,.03,1.04)
      const side=nz?(nz>0?'东':'西'):nx>0?'北':'南'
      near.sign(...point(a,deck+3.43,back+.64),2.58,.47,yaw,
        mainEntranceBay(u)?'图书馆正门':'图书馆 · '+side+'门',
        mainEntranceBay(u)?'MAIN ENTRANCE':'LIBRARY')
      near.sign(...point(a,deck+3.43,back-.42),2.26,.47,yaw+Math.PI,
        mainEntranceBay(u)?'正门出口':side+'门出口','EXIT')
      if(mainEntranceBay(u)){
        const portalZ=extent+back,v=portalZ-3
        gates=libraryGates(near,{solid,toLocal,deck,floor:deck+threshold,z:v,portalZ})
        const [x,z]=fromLocal(a,v+1.6)
        gateSpot={area:'campus',label:'图书馆正门 · 刷卡闸机',x,z,ground:deck,yaw:turn,pitch:-.19}
      }
    }
    wallTo(width/2)
    const columns=nz?[-39.8,-31,-22.4,-14,-6,6,14,22.4,31,39.8]:nx===-1?[-24.65,-16.65,-11.7,-5.2,4.9,10.2,16.5,22.8]:[-22,-12,-6,4,13,22.8]
    for(const u of columns){
      const v=nz===-1?Math.min(-1.28,-south-rearEdge(u)-.94):nx===-1&&u===-11.7?-2.6:-1.28
      stone(front?white:sand,u,sill/2,v,1.08,sill,1.08)
      block(u,v,1.08,1.08)
      shadow(u,v,4.8,4.8)
      for(let j=1;j<10;j++)trim(0x8f8c82,u,1.3*j,v,1.09,.018,1.09)
    }
    // On the left elevation the doors open onto an uninterrupted gallery.
    const hasStairs=nx!==1
    let left=front?leftX:-half
    for(const [u,w,carpet] of bays){
      const end=u-w/2
      if(hasStairs){
        if(front)fence((left+end)/2,end-left,-.06,deck)
        left=u+w/2
        stairs(u,w,carpet)
      }
      const door=portals.find(p=>p.u===u)
      if(door){
        // The side leaves stand back from the open central passage.
        for(const [start,end] of [[u-w/2,door.left],[door.right,u+w/2]]){
          const span=end-start
          if(span<.1)continue
          const n=Math.ceil(span/1.65)
          b(dark,(start+end)/2,deck+1.94,back+.17,span,3.88,.29)
          for(let i=0;i<n;i++){
            const a=start+span*(i+.5)/n
            pane(a,deck+1.78,back+.48,span/n-.105,3.55,.67)
            trim(0xadb6bb,a+span/n*(i%2?-.32:.32),deck+1.46,back+.54,.05,.92,.065)
            trim(0xd1dcdc,a,deck+1.63,back+.51,span/n-.1,.095,.059)
          }
        }
        if(!hasStairs||front)continue
        b(frame,u,deck+3.96,back+1.53,w+.62,.44,3.1)
        b(metal,u,deck+3.87,back+3.09,w+.62,.061,.09)
        for(let i=-2;i<=2;i++)b(0xfff1c9,u+i*w*.19,deck+3.71,back+2.41,w*.144,.05,.18)
      }
    }
    if(front){
      pane(0,(sill+8.85)/2,back+.05,width,sill-8.85,.21)
      libraryPortico({group,south,deck,back,night,noise,rooms,b,trim,block,fence,lit,portals})
    }
    const railEnd=front?rightX:nx>0?rightZ:half
    if(nx!==-1)fence((left+railEnd)/2,railEnd-left,-.06,deck)
    else{
      // Low plinth ties together the three freestanding piers.
      stone(sand,16.5,.23,-1.28,13.68,.46,1.14)
      block(16.5,-1.28,13.68,1.14,0)
    }
    const rivet=nz?-.6:0
    // Cut the curtain wall around every balcony and glaze the back of each
    // recess. Subdivide at the edges of the openings so adjacent bays meet.
    const limit=nz?east:30
    function balconyDoor(u,y,v,w=7.5,end=0,corner=true){
      balconies.add(nx,nz,u,y,extent+v,w,extent+end,corner)
    }
    // The right-hand bay continues below the main sill, with a recessed
    // orange balcony cut into the lower band of glass.
    const lowerLeft=23.05,lowerRight=29.65,lintel=sill-.5
    if(front){
      const bottom=9.3,top=10.02
      for(const [start,end,high] of [[13.45,lowerLeft,sill],[lowerLeft,lowerRight,top],[lowerRight,east,sill]]){
        pane((start+end)/2,(bottom+high)/2,rivet+.025,end-start,high-bottom)
        lit(0xb6b5af,(start+end)/2,bottom-.08,(back+rivet)/2,end-start,.16,rivet-back)
        b(dark,(start+end)/2,bottom-.08,rivet,end-start,.16,.09)
      }
      pane((lowerLeft+lowerRight)/2,(lintel+sill)/2,rivet+.025,lowerRight-lowerLeft,sill-lintel)
      // The inner return is part of the recessed reading-room window.
      glass.push([...point(east,(bottom+sill)/2,(back+rivet)/2),...size(.12,sill-bottom,rivet-back),.8])
    }
    if(front){
      const u=(blueStart+east)/2,w=east-blueStart
      pane(u,(blueBase+roof)/2,rear-south,w,roof-blueBase,.55)
      balconyDoor(u,blueBase,rear-south,w,lip-.6)
      for(const y of [base,upper])balconyDoor(cornerCentre,y,rear-south,right+east,-.6)
    }else if(nx===1){
      // Continue the lowered front curtain wall around the blue corner.
      const start=11.1,end=23.5,bottom=9.3
      pane((start+end)/2,(bottom+sill)/2,.06,end-start,sill-bottom)
      b(dark,(start+end)/2,bottom-.08,back/2,end-start,.16,-back)
      glass.push([...point(start,(bottom+sill)/2,back/2),...size(.12,sill-bottom,-back),.8])
      balconyDoor((rear+limit)/2,blueBase,blueStart-east,6,lip)
      balconyDoor((greenZ-limit)/2,greenY,greenX-east,6)
    }else if(nz===-1){
      // Corner terraces share their back glazing with the side elevation.
      for(const y of [low,gallery])balconyDoor(mx,y,-endZ-south,spanX,-.6)
      balconyDoor((greenX+east)/2,greenY,-greenZ-south,7.5,-.6)
    }
    if(nx===-1){
      // The rear end of this elevation hangs below the regular sill.
      const bottom=9.45,edge=-12.7,balconyY=10.35
      for(const [start,end,y] of [[-30,-24,sill],[-24,-17.2,balconyY],[-17.2,edge,sill]]){
        pane((start+end)/2,(bottom+y)/2,.025,end-start,y-bottom)
      }
      b(dark,(-30+edge)/2,bottom-.09,back/2,30+edge,.18,-back)
      // Close the exposed end of the lowered wing up to the recessed
      // rear wall. Keep the return inside the slab, clear of the arcade.
      const rearWall=-23.5
      pane((-30+rearWall)/2,(bottom+sill)/2,back+.12,30+rearWall,sill-bottom,.8)
      for(const u of [-29.94,edge]){
        glass.push([...point(u,(bottom+sill)/2,back/2),...size(.12,sill-bottom,-back),.8])
      }
      for(const u of [-24,-17.2])b(dark,u,(balconyY+sill)/2,-.56,.1,sill-balconyY,1.12)
      // Narrow bands of lighter glazing between the staggered balconies.
      for(const [start,end] of [[-24,-19],[-18,-13],[-12,-7],[-5,2],[10,12.6],[15,22]]){
        pane((start+end)/2,24.05,.03,end-start,.62,1.48)
      }
    }
    const openings=terraces.map(([u,y,color,w=8,d=1.48,h=3.6])=>{
      const a=Math.max(-limit,u-w/2), c=Math.min(limit,u+w/2)
      const top=Math.min(roof-.25,y+h)
      const central=mainEntranceBay(u)
      const roofBay=top>roof-1&&!front
      const stacked=nx===-1&&u===6.1
      const leftGallery=nx===1&&(u===7.8||u===-7.6)
      const rearGallery=nz===-1&&(u===-3.2||(u===-21.7&&y>=23.32))
      const gallery=central||rearGallery||leftGallery
      const recess=gallery?5:(roofBay||stacked||d<0)?4:2.5
      const reach=d+recess+.14, mid=rivet+d-reach/2
      if(gallery&&d<0){
        // Short returns flank the recessed railing on both upper levels.
        const end=rivet+d,wing=Math.min(w*.16,1.55),rail=color===white?metal:leftGallery?leaf:frame
        b(dark,u,y-.54,mid,w-.18,.18,reach)
        b(color,u,y-.22,mid,w,.44,reach)
        b(tile,u,y+.026,mid,w,.051,reach)
        fence(u,w-2*wing,end,y+.06,rail)
        for(const side of [-1,1]){
          const x=u+side*(w-wing)/2
          b(color,x,y-.22,rivet+d/2,wing,.44,-d)
          b(tile,x,y+.026,rivet+d/2,wing,.051,-d)
          fence(x,wing,rivet,y+.06,rail)
          for(const k of [.4,.73,1.09])trim(rail,u+side*(w/2-wing),y+k,rivet+d/2,.055,.06,-d)
        }
      }else{
        b(dark,u,y-.79,mid,w-.36,.36,reach)
        if(!front)b(tile,u,y-.98,mid,w-.8,.08,reach-.4)
        stone(color,u,y-.33,mid,w,.66,reach)
        b(0x989492,u,y+.026,mid,w,.051,reach)
        const signRail=central&&color===white
        b(signRail?0xd6e5eb:color,u,y-.36,rivet+d,w,.85,.12)
        if(signRail)libraryInscription(group,w,y-.785,extent+rivet+d+.06,night)
        fence(u,w,rivet+d,y+.06,signRail?metal:nz===-1?color:frame,signRail)
        for(const side of [-1,1]){
          for(const k of [.37,.72,1.09])trim(frame,u+side*w/2,y+k,mid,.053,.055,reach)
        }
      }
      if(y<sill){
        // Lower reading bays hang down into the colonnade. Connect the
        // projecting balcony all the way back to the glazing above the doors.
        const v=rivet-1.12,z=(back+v)/2
        b(dark,u,y-.39,z,w-.78,.68,v-back)
        if(nx!==-1)pane(u,(sill+y)/2,v,w-.78,sill-y,.75)
        if(nx===-1){
          pane(u,(sill+y)/2,v+.01,w,sill-y,.65)
          balconyDoor(u,y,v+.01,w,rivet+d,false)
        }
        if(front){
          balconyDoor(u,y,v,w,rivet+d,false)
          for(const edge of [lowerLeft,lowerRight])b(dark,edge,(lintel+y)/2,(v+rivet)/2,.1,lintel-y,rivet-v)
        }
        for(const side of [-1,1]){
          glass.push([...point(u+side*(w/2-.45),(sill+y)/2,z),...size(.16,sill-y,v-back),.6])
        }
        return null
      }
      pane((a+c)/2,(top+y)/2,rivet-recess,c-a,top-y,.5)
      balconyDoor(u,y,rivet-recess,w,rivet+d,false)
      for(const edge of [a,c])b(dark,edge,(y+top)/2,rivet-recess/2,.095,top-y,recess)
      // Leave the space under each inset gallery open to the floor below.
      const capped=central?color===leaf:stacked?color===white:gallery?d<0:true
      if(capped)b(dark,(a+c)/2,top,rivet-recess/2,c-a,.1,recess)
      if(top>roof-1){
        if(roofBay){
          for(let i=0;i<12;i++)b(metal,u,roof-.12-i*.18,.04,w,.108,.11)
        }else for(let i=0;i<7;i++)b(metal,u,roof-.12-i*.18,rivet+.04,w,.108,.11)
      }
      return {a,c,y,top}
    }).filter(Boolean)
    const holeOpenings=holes.map(([left,right,bottom,top])=>({
      a:Math.max(-limit,left),c:Math.min(limit,right),y:bottom,top:Math.min(roof-.25,top)
    })).filter(o=>o.c>o.a&&o.top>o.y)
    openings.push(...holeOpenings)
    const cuts=[...new Set([-limit,limit,...openings.flatMap(o=>[o.a,o.c])])].sort((a,b)=>a-b)
    for(let i=1;i<cuts.length;i++){
      const a=cuts[i-1], c=cuts[i], u=(a+c)/2
      let low=sill
      for(const {y,top} of openings.filter(o=>o.a<u&&o.c>u).sort((a,b)=>a.y-b.y)){
        if(y>low)pane(u,(low+y)/2,rivet,c-a,y-low)
        low=Math.max(low,top)
      }
      if(roof>low)pane(u,(low+roof)/2,rivet,c-a,roof-low)
    }
  }

  // Both facade cuts share one double-height terrace. In local coordinates
  // x increases to the right and z points out of the main front.
  const left=-east,right=-31.7,rear=24,front=30,base=23.3,upper=27.3
  const width=right-left,depthZ=front-rear
  function slab(color,x1,x2,z1,z2,y){
    const x=(x1+x2)/2,z=(z1+z2)/2
    box(color,x,y-.21,z,x2-x1,.42,z2-z1)
    box(tile,x,y+.025,z,x2-x1,.05,z2-z1)
  }
  function terraceRail(color,y,x1,z1,x2,z2){
    const dx=x2-x1,dz=z2-z1
    for(const h of [.34,.68,1.04]){
      box(color,(x1+x2)/2,y+h,(z1+z2)/2,Math.abs(dx)||.09,.085,Math.abs(dz)||.09)
    }
    const n=Math.ceil(Math.hypot(dx,dz)/1.7)
    for(let i=0;i<=n;i++)box(color,x1+dx*i/n,y+.54,z1+dz*i/n,.09,1.08,.09)
  }
  const cornerCentre=left+width/2
  cutWall(left,right,base,roof,[base,upper].map(y=>[cornerCentre-.98,cornerCentre+.98,y+.05,y+2.5]),
    (x,y,w,h)=>box(0x53606a,x,y,rear-.07,w,h,.14))
  box(0x69747a,right+.07,(base+roof)/2,rear+depthZ/2,.14,roof-base,depthZ)
  slab(leaf,left-.16,right,rear,front+.16,base)
  terraceRail(leaf,base,left,front,right,front)
  terraceRail(leaf,base,left,front,left,rear)
  box(white,left+.55,(base+roof)/2,front-.55,1.02,roof-base,1.02)
  // The upper gallery follows the two inner walls, leaving the outer corner open.
  const innerX=right-2.1,innerZ=rear+1.65
  slab(peach,left,innerX,rear,innerZ,upper)
  slab(peach,innerX,right,rear,front,upper)
  terraceRail(peach,upper,left,rear,left,innerZ)
  terraceRail(peach,upper,left,innerZ,innerX,innerZ)
  terraceRail(peach,upper,innerX,innerZ,innerX,front)
  terraceRail(peach,upper,innerX,front,right,front)
  for(let i=0;i<7;i++){
    const y=roof-.12-i*.18
    box(metal,left+width/2,y,front+.04,width,.108,.11)
    box(metal,left-.04,y,front-depthZ/2,.11,.108,depthZ)
  }

  // The blue balcony is open on both elevations around a single pier.
  const blueStart=31.76,blueBase=26.65,lip=.76
  slab(sky,blueStart,east+lip,rear,front+lip,blueBase)
  glass.push([blueStart-.07,(blueBase+roof)/2,front-depthZ/2,.14,roof-blueBase,depthZ,.55])
  box(sand,east-.55,(blueBase+roof)/2,front-.55,1.02,roof-blueBase,1.02)
  terraceRail(frame,blueBase,blueStart,front+lip,east+lip,front+lip)
  terraceRail(frame,blueBase,east+lip,rear,east+lip,front+lip)
  terraceRail(frame,blueBase,blueStart,front,blueStart,front+lip)
  terraceRail(frame,blueBase,east,rear,east+lip,rear)
  for(let i=0;i<7;i++){
    const y=roof-.12-i*.18
    box(metal,(blueStart+east)/2,y,front+.04,east-blueStart,.108,.11)
    box(metal,east+.04,y,front-depthZ/2,.11,.108,depthZ)
  }

  // Centre the side flights and their portals between the 14 and 22.4 m piers.
  facade(0,1,[[-18.2,8],[0,12.42],[18.2,8]],[
    [-26.75,14.3,peach,9],[-18.1,22.65,sky,9],[0,13.94,white,12.8,1.78,3.81],
    [0,17.75,peach,12.8,-1.65,4.17],[0,21.92,leaf,12.8,-1.65],[16.65,14.3,leaf,9],
    [16.65,22.65,peach,9],[26.1,10.02,peach,9]
  ],[[left,right,base,roof],[blueStart,east,blueBase,roof]])
  // Rear corner: one opening wraps around the pier, with a gallery
  // along the inner walls and a solid band of glazing above the ceiling.
  const endX=-33.5,endZ=-24,low=14.75,high=22.45,gallery=18.6
  const spanX=endX-left,spanZ=endZ+front,mx=(left+endX)/2,mz=(endZ-front)/2
  const walkX=endX-2,walkZ=endZ-2
  glass.push([mx,(low+high)/2,endZ+.06,spanX,high-low,.12,.42],
    [endX+.06,(low+high)/2,mz,.12,high-low,spanZ,.48])
  box(0xd4c9af,mx,high+.08,mz,spanX,.16,spanZ)
  for(const offset of [1.1,spanX-1.1]){
    box(0x978f7d,left+offset,high-.025,mz,.055,.05,spanZ)
    box(0x978f7d,mx,high-.025,-front+offset,spanX,.05,.055)
  }
  box(sand,left+.7,(low+high)/2,-front+.68,1.08,high-low,1.08)
  slab(leaf,left-.08,endX,-front-.08,endZ,low)
  terraceRail(leaf,low,left,-front,endX,-front)
  terraceRail(leaf,low,left,-front,left,endZ)
  slab(peach,left,walkX,walkZ,endZ,gallery)
  slab(peach,walkX,endX,-front,endZ,gallery)
  terraceRail(peach,gallery,left,endZ,left,walkZ)
  terraceRail(peach,gallery,left,walkZ,walkX,walkZ)
  terraceRail(peach,gallery,walkX,walkZ,walkX,-front)
  terraceRail(peach,gallery,walkX,-front,endX,-front)

  // At the opposite end of the rear wall, the green terrace opens up
  // to the roof. The smaller blue bay sits one module inboard below it.
  const greenX=33,greenY=22.65,greenZ=-24
  slab(leaf,greenX,east+.18,-front-.18,greenZ,greenY)
  terraceRail(leaf,greenY,greenX,-front,east,-front)
  terraceRail(leaf,greenY,east,-front,east,greenZ)
  box(sand,east-.7,(roof+greenY)/2,-front+.68,1.08,roof-greenY,1.08)
  glass.push([(greenX+east)/2,(roof+greenY)/2,greenZ+.06,east-greenX,roof-greenY,.12,.48],
    [greenX-.06,(roof+greenY)/2,(greenZ-front)/2,.12,roof-greenY,front+greenZ,.5])
  for(let i=0;i<12;i++){
    const y=roof-.12-i*.18
    box(metal,(greenX+east)/2,y,-front-.04,east-greenX,.108,.11)
    box(metal,east+.04,y,(greenZ-front)/2,.11,.108,front+greenZ)
  }

  facade(0,-1,rearBays,[
    [-21.7,15.2,sky,8],[-21.7,23.32,peach,8,1.48,4.18],[-21.7,27.5,white,8,-2.35,4.4],
    [-12.6,18.6,leaf,8],[-3.2,14.64,white,10.8,1.48,4.16],
    [-3.2,18.8,peach,10.8,-1.55,4.1],[7.6,22.7,white,8],
    [16.1,26.6,peach,8,1.48,5.4],[28.3,18.55,sky,7.4,1.32,3.55]
  ],[[left,endX,low,high],[greenX,east,greenY,roof]])
  // Looking at the left elevation, positive u is by the blue front corner.
  const leftTerraces=[
    [18.6,20.15,peach,7],
    [7.8,14.18,leaf,6.6,1.2,4.17],[7.8,18.35,white,6.6,-1.9,3.8],
    [-2.4,27.05,peach,9.3,1.15,5],
    [-7.6,18.2,peach,6.8,1.3,4.2],[-7.6,22.4,leaf,6.8,-1.9,3.45],
    [-20.2,18.2,sky,7.2]
  ]
  facade(-1,0,sideBays,[
    [-20.6,10.35,peach,6.8],[-20.6,26.85,sky,6.8,1.1,5.15],
    [-14.5,18.92,white,6.6],[-8.3,14.24,leaf,6.5],
    [-1.35,26.85,peach,9.2,1.1,5.15],
    [6.1,14.08,peach,5.6,.18,4.24],[6.1,18.32,sky,5.6,-1.15,4.2],
    [6.1,22.52,white,7.2,1.15],[18.4,14.08,sky,7.4]
  ],[[-front,endZ,low,high],[rear,front,base,roof]])
  facade(1,0,[[-22,8],[-15,5],[-1.7,8]],leftTerraces,[[-front,greenZ,greenY,roof],[rear,front,blueBase,roof]])
  balconies.build()
  curtainWall(group,balconies.cutPanels(glass),noise,night,rooms)
  lighting.finish()
  const fixtures=lighting.group.children[0].material
  fixtures.onBeforeCompile=shader=>{
    shader.uniforms.libraryNight=night
    const coords='varying vec3 fixture; varying float lamp;\n'
    shader.vertexShader=coords+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      fixture=(instanceMatrix*vec4(position,1.)).xyz;
      lamp=step(.94,instanceColor.r);
    `)
    shader.fragmentShader=coords+'uniform float libraryNight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      float recess=1.-smoothstep(23.6,29.6,fixture.z);
      float lower=step(4.8,fixture.y)*(1.-step(12.5,fixture.y));
      float bounce=.65+.35*smoothstep(4.9,8.85,fixture.y);
      float shade=mix(1.,.74-.59*recess,lower);
      vec3 tungsten=vec3(1.,.8,.52)*mix(1.,2.15*bounce,lower);
      outgoingLight*=mix(vec3(shade),tungsten,libraryNight);
      if(lamp>.5)outgoingLight=vec3(1.,.9,.71)*mix(.63,2.3,libraryNight);
      #include <opaque_fragment>
    `)
  }
  near.finish()
  kit.finish()

  balconyLight(group.getObjectByName('图书馆 · 家具与人物').material,night,dark)

  // Approximate reflected strip light on the inward-facing pier surfaces.
  // This keeps the light local without adding point lights to the campus.
  const concrete=group.getObjectByName('图书馆 · 建筑').material
  concrete.onBeforeCompile=shader=>{
    shader.uniforms.libraryNight=night
    shader.vertexShader='varying vec3 pierPos,pierNormal;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      pierPos=(instanceMatrix*vec4(position,1.)).xyz;
      pierNormal=normalize(mat3(instanceMatrix)*normal);
    `)
    shader.fragmentShader='uniform float libraryNight; varying vec3 pierPos,pierNormal;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      if(libraryNight<.5&&pierPos.y<13.1){
        float front=smoothstep(27.,30.,pierPos.z);
        float arcade=1.-smoothstep(30.,40.5,abs(pierPos.x));
        float shade=(1.-front)*arcade*(1.-smoothstep(4.2,4.9,pierPos.y));
        outgoingLight*=1.-.69*shade+.32*front*max(0.,pierNormal.z);
      }else if(libraryNight>.5&&pierPos.y<13.1){
        float inside=1.-smoothstep(31.,41.,max(abs(pierPos.x),abs(pierPos.z)+10.));
        float facing=max(0.,dot(pierNormal,normalize(vec3(.62,.32,.74))));
        float lit=.14*inside+(.18+.33*inside)*facing;
        float aboveDeck=smoothstep(4.8,9.6,pierPos.y);
        lit+=.23*aboveDeck*(1.-smoothstep(12.3,13.1,pierPos.y));
        outgoingLight=outgoingLight*.58+diffuseColor.rgb*lit*vec3(1.,.65,.35);
      }
      #include <opaque_fragment>
    `)
  }

  function blocked(x,z,r=.235,previous=0){
    const [dx,dz]=toLocal(x,z)
    if(dz<=-south+r&&dz>=-south-rearDepth-r){
      for(const f of flights)if(f.bend){
        const offset=Math.abs(dx-f.u-f.shift(-dz-south))
        if(offset<r+.045||Math.abs(offset-f.w/2)<r+.18)return true
      }
    }
    return Math.abs(dx)<=east+depth+railReturn+r&&Math.abs(dz)<=south+rearDepth+r&&kit.blocked(dx,dz,r,previous>deck-.8?1:0)
  }
  function balconyLocation(p){
    if(!(p.ground>deck)||Math.abs(p.x-cx)>33||Math.abs(p.z-cz)>43)return
    const [x,z]=toLocal(p.x,p.z)
    if(Math.abs(x)<=33&&Math.abs(z)<=23.5)return
    const level=Math.round((p.ground-deck)/(rise*sy))
    return '图书馆 · '+(level+2)+'F 阳台'
  }
  function balconyAction(p){
    return balconies.action(...toLocal(p.x,p.z),p.ground)
  }
  function height(x,z,previous=0,r=.235){
    if(previous>deck+.0001){
      const value=balconies.height(...toLocal(x,z),previous,r)
      if(value!==undefined)return value
    }
    if(previous>deck+.0001||previous>=deck&&inside(x,z,previous)){
      const q=local({x,z,ground:previous})
      const y=stairHeight(q.x,q.z,q.ground,r/sz)
      if(y!==undefined)return deck+(y-6)*sy
      if(previous>deck+.0001){
        const i=Math.round((q.ground-6)/rise)
        if(!plan.upper[i]||Math.abs(q.ground-floorY(i))>.28)return null
        if(Math.abs(q.x)>37.3-r/sx||q.z>-.2-r/sz||q.z< -63.8+r/sz)return null
        if(plan.upper[i].walls.some(([l,h,t,b])=>
          q.x>l-r/sx&&q.x<h+r/sx&&q.z>t-r/sz&&q.z<b+r/sz))return null
        return deck+i*rise*sy
      }
    }
    if(blocked(x,z,r,previous))return null
    const [dx,dz]=toLocal(x,z)
    if(Math.abs(dx)>east+depth+r||Math.abs(dz)>south+rearDepth+r)return 0
    for(const flight of flights){
      const {nx,nz,u,w,extent,depth}=flight
      const v=nx*dx+nz*dz-extent
      if(Math.abs((nx?dz:dx)-u-flight.shift(v))<w/2&&v>=-r&&v<=depth){
        // Walking out of the colonnade must not teleport up the stair soffit.
        if(previous<deck-.8&&v<.3)return v<0?0:null
        return stairY(v,flight)
      }
    }
    if(previous>deck-.8){
      if(Math.abs(dx)>east-r||dz>south-r||dz<rearEdge(dx)+r)return null
      return deck
    }
    return 0
  }
  const [gx,gz]=fromLocal(-10,28.05)
  const groundSpot={label:'一楼架空层',x:gx,z:gz,ground:0,yaw:turn,pitch:0,area:'campus'}
  const groundPlan={cx,cz,east,south,depth,flights,groundObstacles,turn,rearEdge}
  const atriumOld={x:cx+toLocal(spots[0].x,spots[0].z)[0],z:cz+toLocal(spots[0].x,spots[0].z)[1]}
  const raw=libraryWalk({...groundPlan,deck,obstacles,atrium:atriumOld})
  const oldToNewSide={south:'east',east:'north',north:'west',west:'south'}
  const newToOldSide={east:'south',north:'east',west:'north',south:'west'}
  const bases=Object.fromEntries(Object.entries(raw.bases).map(([side,[x,z]])=>[oldToNewSide[side],fromLocal(x-cx,z-cz)]))
  const oldP=(x,z)=>{const [u,v]=toLocal(x,z);return [cx+u,cz+v]}
  const newP=(x,z)=>{const [u,v]=fromLocal(x-cx,z-cz);return [u,v]}
  const libraryOnBase=p=>{
    const xs=Object.values(bases).map(b=>b[0]),zs=Object.values(bases).map(b=>b[1])
    return p.x>=Math.min(...xs)-1.2&&p.x<=Math.max(...xs)+1.2&&p.z>=Math.min(...zs)-1.2&&p.z<=Math.max(...zs)+1.2&&(p.ground??0)<.1
  }
  // All the stairs on one side rise in the same direction. Between
  // flights, cross behind the railing, in the aisle before the desks.
  function downstairs(p){
    const q=local(p),path=[]
    const side=q.z>wellZ?1:-1
    const aisleZ=wellZ+side*15.9
    const i=Math.ceil((q.ground-6)/rise-1e-6)
    const add=(x,z,ground)=>{
      const a=global({x,z,ground})
      path.push([a.x,a.z,a.ground])
    }
    if(!plan.upper[i])return
    const first=flight(i-1,side)
    const along=q.x*first.dir,offset=Math.abs(q.z-wellZ)
    const onFloor=Math.abs(q.ground-floorY(i))<.001
    if(onFloor&&Math.abs(along)<=10.8&&offset<16.3){
      // While replanning on a landing, keep the same turns as the full
      // route. A diagonal shortcut here would clip the corner of the well.
      const atEntry=along>=stairEnd-.01
      if(along<=-stairEnd+.01&&offset<15.4){
        if(along>-7)add(-8*first.dir,q.z,floorY(i))
        add(-8*first.dir,aisleZ,floorY(i))
      }
      if(!atEntry||(along<7&&offset>15.3))add(8*first.dir,aisleZ,floorY(i))
      if(!atEntry||Math.abs(q.z-first.z)>.65||along>8.4)add(8*first.dir,first.z,floorY(i))
    }else if(onFloor){
      const level=plan.upper[i]
      const target=s=>{const f=flight(i-1,s);return [f.dir*8*sx,23.5+f.z*sz]}
      const route=padding=>galleryRoutes(32.8,23.3,level.walls.map(([a,b,c,d])=>
        [a*sx,b*sx,23.5+c*sz,23.5+d*sz]),{'1':target(1),'-1':target(-1)},padding)
      const start=toLocal(p.x,p.z)
      const aisle=(level.wide??=route(.67))(start,side)??(level.tight??=route(.245))(start,side)
      if(!aisle)return
      for(const [x,z] of aisle)path.push([...fromLocal(x,z),p.ground])
    }
    for(let j=i-1;j>=0;j--){
      const {z,dir}=flight(j,side)
      if(j<i-1){
        add(-8*dir,aisleZ,floorY(j+1))
        add(8*dir,aisleZ,floorY(j+1))
        add(8*dir,z,floorY(j+1))
      }
      for(const u of [stairEnd,halfLanding,-halfLanding,-stairEnd]){
        if(j===i-1&&!onFloor&&u>=along)continue
        add(u*dir,z,ramp(j,u))
      }
      add(-8*dir,z,floorY(j))
    }
    return path
  }
  const walk={
    bases,
    path(p,side='atrium'){
      const down=p.ground>deck+.0001?downstairs(p):[]
      if(!down)return null
      if(down.length)p={x:down.at(-1)[0],z:down.at(-1)[1],ground:deck}
      const [x,z]=oldP(p.x,p.z)
      const result=raw.path({...p,x,z},side==='atrium'?'atrium':newToOldSide[side])
      return result&&down.concat(result.map(([u,v,...rest])=>[...newP(u,v),...rest]))
    },
    onGround(p){
      if(libraryOnBase(p))return true
      const [x,z]=oldP(p.x,p.z)
      return raw.onGround({...p,x,z})
    }
  }
  const sample=balconies.doors.find(d=>d.nz===-1&&d.u===-3.2&&d.level===2)
  const [px,pz]=fromLocal(...sample.point(sample.u,sample.v-1.85))
  const balconySpot={area:'campus',label:'4F 后侧阳台门',x:px,z:pz,yaw:turn,pitch:-.08,ground:height(px,pz,sample.floor)}
  return {gates,gateSpot,balconies,balconySpot,balconyAction,balconyLocation,upperSpots,activity,blocked,height,inside,under,
    groundSpot,groundPlan,local,global,prepare,location:p=>balconyLocation(p)??location(p),spots,...walk}
}
