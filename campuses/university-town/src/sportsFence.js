import * as T from 'three'
import {hallKit} from './campusHallKit.js'
import {SPORTS_Y,sportBounds,hillGates,aRows,trackRoof} from './sportsPlan.js'

const steel=0x245448,rail=0x487966,concrete=0xd0c9b5,cap=0xeee9d9,base=0x89918a
const names={
  north:['北田径场','NORTH TRACK'],
  a:['A 区篮球场','BASKETBALL   A'],
  mini:['小足球场','FOOTBALL PITCH'],
  south:['南田径场','SOUTH TRACK']
}

// All panels share one transparent draw. The periodic alpha mask has a
// constant RGB value, so its mipmaps retain the wire colour in aerial views.
export function wireMesh(group,xyz,uv,indices){
  const size=128,pixels=new Uint8Array(size*size*4).fill(255)
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const a=(x+y)%size,b=(x-y+size)%size
    const d=Math.min(a,size-a,b,size-b)
    pixels[(y*size+x)*4+3]=d<=1?255:d===2?68:0
  }
  const map=new T.DataTexture(pixels,size,size)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
  map.anisotropy=4;map.needsUpdate=true
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setIndex(indices)
  const material=new T.MeshBasicMaterial({map,color:0x214b40,transparent:true,side:T.DoubleSide,depthWrite:false})
  material.forceSinglePass=true
  const mesh=new T.Mesh(geometry,material)
  mesh.name='运动场 · 菱形拦球网'
  mesh.userData.flightSurface=true
  group.add(mesh)
}

export function buildSportsFence(scene){
  const k=hallKit(scene,'运动场 · 围墙与出入口',0,0)
  const {box,out,solid,sign}=k
  const xyz=[],uv=[],indices=[],posts=new Map()
  // Gate centres use the coordinate along the edge. Each opening is cut
  // out of both the masonry and its collider, leaving six metres clear.
  function side(key,edge,gates=[],bounds=sportBounds[key]){
    const [w,e,n,s]=bounds,horizontal=edge==='N'||edge==='S'
    const sideline=key==='south'&&edge==='W'
    const westRun=sideline||key==='a'&&edge==='W'&&w===trackRoof.west
    const covered=key==='a'&&edge==='S'&&w===trackRoof.west||sideline&&n===trackRoof.north
    const y=key==='north'?0:SPORTS_Y,top=covered||westRun?trackRoof.eave-.18:key==='mini'?5.48:4.24
    const fixed={N:n,S:s,W:w,E:e}[edge],yaw=horizontal?0:Math.PI/2
    const start=horizontal?w:n,end=horizontal?e:s
    const point=(t,h,offset=0)=>horizontal?[t,y+h,fixed+offset]:[fixed+offset,y+h,t]
    const piece=(draw,c,t,h,a,b,d,offset=0)=>draw(c,...point(t,h,offset),a,b,d,yaw)
    function block(t,l,d){
      const [x,,z]=point(t,0)
      solid(x,z,horizontal?l:d,horizontal?d:l)
    }
    function net(a,b,low,high){
      const i=xyz.length/3
      xyz.push(...point(a,low),...point(b,low),...point(b,high),...point(a,high))
      const u=(b-a)/.122,v=(high-low)/.147
      uv.push(0,0,u,0,u,v,0,v)
      indices.push(i,i+1,i+2,i,i+2,i+3)
    }
    function span(a,b){
      const l=b-a,m=(a+b)/2,count=Math.ceil(l/3.76)
      // Only the two sides directly under the roof have solid dark panels.
      const plinth=sideline&&!covered?1.04:.69
      piece(out,covered?0x324f49:sideline?0xc38a55:concrete,m,(plinth-.094)/2,l,plinth-.074,.38)
      piece(box,covered?steel:base,m,.052,l,.312,.414)
      piece(out,covered?0x48615a:sideline?0xdab17e:cap,m,plinth-.044,l,.095,.447)
      block(m,l,.447)
      const screen=covered?3.54:plinth
      if(covered){
        piece(box,0x26443f,m,(screen+plinth)/2,l,screen-plinth,.077)
        piece(box,rail,m,screen,l,.078,.12)
      }
      net(a,b,screen,top)
      for(const h of [plinth+.07,2.4,top])piece(box,h===2.4?rail:steel,m,h,l,h===2.4?.048:.091,.094)
      for(let i=0;i<=count;i++){
        const t=a+i*l/count
        if(i===0&&a!==start||i===count&&b!==end)continue
        const [x,,z]=point(t,0),id=x+','+z
        if((posts.get(id)?.top??0)<top)posts.set(id,{x,y,z,top})
      }
      for(const d of [-1,1]){
        const t=m+d*l/2
        k.line(rail,point(t,.81),point(t-d*Math.min(2.1,l*.4),2.39),.039)
      }
    }
    function gate(t){
      for(const dir of [-1,1]){
        const u=t+dir*3.34
        piece(out,covered?steel:concrete,u,2,.58,4.04,.63)
        piece(box,base,u,.22,.654,.66,.71)
        piece(out,covered?rail:cap,u,4.075,.71,.135,.79)
        piece(box,steel,u,4.193,.45,.11,.45)
        piece(box,0xfff3c6,u,4.34,.37,.205,.37)
        piece(box,steel,u,4.472,.48,.075,.48)
        block(u,.68,.73)
        // The sliding grilles are parked parallel to the inside of the wall.
        const offset=(edge==='N'||edge==='W') ? .16 : -.16
        for(const h of [.94,2.73])piece(box,steel,u+dir*1.86,h,3.18,.11,.082,offset)
        for(let j=0;j<11;j++)piece(box,rail,u+dir*(.34+j*.306),1.84,.063,1.79,.076,offset)
      }
      piece(out,steel,t,3.55,6.22,1.02,.31)
      piece(box,0xe3b967,t,3.048,6.22,.067,.34)
      piece(out,cap,t,4.096,6.23,.109,.48)
      if(covered||westRun){
        net(t-3.04,t+3.04,4.15,top)
        piece(box,steel,t,top,6.68,.12,.16)
      }
      if(top>4.6){
        net(t-3.34,t+3.34,4.16,top)
        piece(box,steel,t,top,6.81,.1,.1)
        for(const dir of [-1,1])piece(box,steel,t+dir*3.34,(top+4.12)/2,.1,top-4.12,.1,-.286)
      }
      for(const dir of [-1,1]){
        const target=key==='a'&&edge==='S'&&dir===-1?'south':key
        const label=key==='a'&&edge==='W'?(dir===1?['西南门 · B 区 / C 区','TO COURTS B / C']:['A 区西南门','BASKETBALL A']):names[target]
        sign(...point(t,3.562,dir*.165),5.95,.93,yaw+(dir<0?Math.PI:0),...label,'#16504b','#fff6de')
      }
    }
    let from=start
    for(const t of gates){
      span(from,t-3.34)
      gate(t)
      from=t+3.34
    }
    span(from,end)
  }

  // The north enclosure includes the entire west grandstand. Leave the
  // east approach to its aisles and the walkway to the pool unobstructed.
  side('north','N')
  // The south edge is the two-storey building. Only the short masonry
  // returns beside the entrance and the east end close the remaining gaps.
  const [trackWest,trackEast,trackNorth]=sportBounds.north
  for(const [a,b] of [[722,731.66],[738.34,744],[782,trackEast]]){
    const x=(a+b)/2
    out(concrete,x,.46,611,b-a,.92,.36)
    box(cap,x,.96,611,b-a,.1,.44)
    solid(x,611,b-a,.44)
  }
  side('north','W',[558],[trackWest,trackEast,trackNorth,603]);side('north','E',[532,602])

  // The two south edges double as the track's north wall. A separate
  // track wall here would close the shared gate and recreate a passage.
  const [upper,middle,lower]=aRows
  side('a','N',[hillGates.a[0]],upper)
  for(const row of aRows)side('a','W',row===lower?[hillGates.west[1]]:[],row)
  side('a','N',[],[middle[0],upper[0],middle[2],middle[3]])
  side('a','S',[],[middle[0],lower[0],middle[2],middle[3]])
  // Split at the actual junctions so both runs use the same corner post.
  const {west,north,width,depth}=trackRoof
  side('a','S',[hillGates.south[0]],[west,west+width,lower[2],north])
  side('a','S',[],[west+width,lower[1],lower[2],north])
  side('mini','W');side('mini','E')
  side('mini','N',[hillGates.mini[0]]);side('mini','S')
  const [,east,,south]=sportBounds.south
  side('south','W',[],[west,east,north,north+depth])
  side('south','W',[],[west,east,north+depth,south])
  side('south','E',[hillGates.east[1]]);side('south','S')
  for(const {x,y,z,top} of posts.values()){
    out(steel,x,y+(top+.67)/2,z,.134,top-.53,.134)
    box(rail,x,y+.824,z,.2,.27,.2)
    box(0x66927f,x,y+top+.096,z,.159,.056,.159)
  }
  wireMesh(k.group,xyz,uv,indices)
  k.finish()
  return {blocked:(x,z,r=.235)=>x>=679-r&&x<=987+r&&z>=452-r&&z<=968+r&&k.blocked(x,z,r)}
}
