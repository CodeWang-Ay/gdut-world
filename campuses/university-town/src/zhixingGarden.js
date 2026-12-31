import * as T from 'three'
import {hallKit} from './campusHallKit.js'
import {paint,grain,randomSource} from './materials.js'
import {buildTrees} from './trees.js'
import {promenadeRows,promenadeLevel} from './shorePromenade.js'
import {pavilion,toGarden,shoreline,edgePoint,promenadeWidth,bankHeight,lawnHeight,inland,
  entrance,frontSteps,backPath,sideSteps,ridgePath} from './zhixingPlan.js'

const tau=2*Math.PI
function surface(group,name,vertices,indices,uv,colors,map){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({map,vertexColors:!!colors,side:T.DoubleSide}))
  mesh.name=name
  mesh.receiveShadow=true
  group.add(mesh)
  return mesh
}

// One continuous running bond down the bends, with two differently sized
// courses of light granite separating the red brick from the water and turf.
function brickMap(){
  const rnd=randomSource(47)
  return paint(512,1024,(c,w,h)=>{
    c.fillStyle='#907f69';c.fillRect(0,0,w,h)
    for(let i=0;i<18;i++){
      const edge=i<2||i>15,n=edge?12:32,pitch=h/n
      for(let j=-1;j<=n;j++){
        const x=i*w/18,y=(j+(i%2)*.5)*pitch
        const light=edge?71+rnd()*12:56+rnd()*13
        c.fillStyle=edge?'hsl(39,29%,'+light+'%)':'hsl('+(9+12*rnd())+',39%,'+light+'%)'
        c.fillRect(x+.65,y+.65,w/18-1.3,pitch-1.3)
        c.fillStyle='#fff4db61';c.fillRect(x+1,y+1,w/18-2,1)
      }
    }
    grain(c,w,h,rnd,27)
  })
}
function promenade(k){
  const vertices=[],uv=[],indices=[]
  const section=({outer,inner,garden},inset)=>{
    const t=inset/promenadeWidth
    const [u,v]=toGarden(outer[0]+t*(inner[0]-outer[0]),outer[1]+t*(inner[1]-outer[1]))
    return [u,garden?bankHeight(u,v):promenadeLevel(...outer),v]
  }
  let length=0
  for(const [i,row] of promenadeRows.entries()){
    const prev=promenadeRows[i-1]
    if(i)length+=Math.hypot(row.center[0]-prev.center[0],row.center[1]-prev.center[1])
    for(let j=0;j<=9;j++){
      const m=vertices.length/3
      vertices.push(...section(row,promenadeWidth*j/9))
      uv.push(j/9,length/6.3)
      if(i&&j)indices.push(m-11,m-1,m,m-11,m,m-10)
    }
    if(!i)continue
    for(const inset of [.065,promenadeWidth-.068]){
      const [x,a,z]=section(prev,inset),[u,b,v]=section(row,inset)
      // Break the edging only at the original garden steps and footbridge.
      if(prev.garden&&row.garden&&(inset>1 ? x> -4&&x<2 : x> -2.08&&x<1.88))continue
      const width=Math.hypot(x-u,z-v),count=Math.ceil(width/2.1)
      const q=new T.Quaternion().setFromEuler(new T.Euler(0,Math.atan2(z-v,u-x),Math.atan2(b-a,width),'YXZ'))
      for(let n=0;n<count;n++){
        const t=(n+.5)/count
        k.out(inset<1?0xc9bca0:0xe2cea5,x+(u-x)*t,a+(b-a)*t-.134,z+(v-z)*t,
          Math.hypot(width,b-a)/count+.016,.31,.161,q)
      }
    }
  }
  surface(k.group,'知行亭 · 环湖红砖步道',vertices,indices,uv,null,typeof document==='undefined'?null:brickMap())
}

function turf(k){
  const rnd=randomSource(1075),vertices=[],colors=[],uv=[],indices=[],rgb=new T.Color()
  const texture=typeof document==='undefined'?null:paint(512,512,(c,w,h)=>{
    c.fillStyle='#d9d9c6';c.fillRect(0,0,w,h)
    for(let j=0;j<34000;j++){
      const x=rnd()*w,y=rnd()*h
      c.strokeStyle=j%3?'#f4ffdb68':'#626b3787'
      c.lineWidth=.5+2*rnd()
      c.beginPath();c.moveTo(x,y);c.lineTo(x+rnd()*7-3,y-3-rnd()*8);c.stroke()
    }
    grain(c,w,h,rnd,55)
  })
  const cols=201
  for(let j=0;j<=148;j++)for(let i=0;i<cols;i++){
    const u=i*.25-19,v=j*.25-25,d=inland(u,v),a=vertices.length/3
    const y=d<2.2&&!(Math.abs(u+1.22)<3.3&&v<10.2)?-.17:lawnHeight(u,v,d)-.012
    vertices.push(u,y,v)
    uv.push(u/4,v/4)
    const sun=.026*Math.sin(.51*u+1.21*v)+.035*Math.sin(.82*u-.24*v)+.042*rnd()
    const shade=.09*T.MathUtils.smoothstep(v,-14,3)-.065*T.MathUtils.smoothstep(u,-4,11)
    rgb.setHSL(.242+.032*Math.sin(u*.23)+.009*Math.cos(v*2),.64,.39+sun+shade)
    colors.push(rgb.r,rgb.g,rgb.b)
    if(i&&j&&d>1.5)indices.push(a-cols-1,a-1,a,a-cols-1,a,a-cols)
  }
  surface(k.group,'知行亭 · 临水草坡',vertices,indices,uv,colors,texture)
}

// Sample both sides at each joint so adjacent stones fan out with the
// bend and sit on the bank instead of crossing each other on the inside.
function flagstones(k){
  const vertices=[],indices=[],colors=[],uv=[],rnd=randomSource(551)
  for(const [path,width,pitch,light] of [[entrance,.99,.455,false],[backPath,1.12,.54,false],
    [ridgePath,1.21,.68,true],[sideSteps,1.05,.56,true]]){
    const n=Math.round(path.getLength()/pitch)
    const tint=light?[0xf1ebd8,0xf9f8ee,0xfffbed]:[0xe8b198,0xf0bda8,0xeec3a9,0xf0c9b0]
    for(let i=0;i<n;i++){
      const col=new T.Color(tint[Math.floor(rnd()*tint.length)])
      const gap=light?.145:.053
      for(const end of [gap,1-gap]){
        const t=(i+end)/n,p=path.getPointAt(t),a=path.getTangentAt(t)
        for(const sign of [-1,1]){
          const r=sign*(width*.5+.042*rnd()),x=p.x+r*a.z,z=p.z-r*a.x
          const y=lawnHeight(x,z)+.041
          for(const depth of [0,.123]){
            vertices.push(x,y-depth,z);uv.push(sign*.5+.5,end/2)
            const gain=depth?.53:1
            colors.push(col.r*gain,col.g*gain,col.b*gain)
          }
        }
      }
      const m=vertices.length/3-8
      indices.push(m,m+4,m+2,m+2,m+4,m+6)
      for(const [a,b] of [[0,2],[2,6],[6,4],[4,0]])indices.push(m+a,m+b,m+a+1,m+a+1,m+b,m+b+1)
    }
  }
  const map=typeof document==='undefined'?null:paint(128,128,(c,w,h)=>{
    c.fillStyle='#fcf9f7';c.fillRect(0,0,w,h)
    grain(c,w,h,rnd,32)
  })
  surface(k.group,'知行亭 · 弧形石径与山脊踏石',vertices,indices,uv,colors,map)
}

function paths(k){
  flagstones(k)
  // White landing across the break in the brick paving at the bridge.
  const apron=[[-3.68,10.12],[1.23,10.12],[1.93,10.96],[-1.92,12.33],[-3.68,11.1]]
  const verts=apron.flatMap(([u,v])=>[u,bankHeight(u,v)+.018,v])
  const col=new T.Color(0xf1ebe1)
  surface(k.group,'知行亭 · 桥头石坪',verts,[0,2,1,0,3,2,0,4,3],null,apron.flatMap(()=>col.toArray()),null)
  for(const {v,w,y,depth} of frontSteps){
    k.out(0xf3eddf,-1.22,y/2,v+depth/2,w,y,depth+.003)
  }
  for(const [u,v] of [[.43,5.83],[.11,7.96],[-1.18,4.74],[4.52,3.36],[-5.44,1.1],[-4.84,-1.63],
    [4.87,-2.93],[10.6,-5.23],[15.33,-8.65],[20,-10.94],[23.7,-12.54],[16,-2.16]]){
    const h=lawnHeight(u,v)
    k.cyl(0x1e302a,u,h+.21,v,.11,.53,.11)
    k.cyl(0xffffed,u,h+.55,v,.143,.19,.143)
    k.cyl(0x24302b,u,h+.66,v,.156,.04,.156)
  }
}

// Thin, tapering curtains of leaves follow arched branches instead of
// reusing the rounded crowns of the woodland behind the pavilion.
function willows(k){
  const rnd=randomSource(701),vertices=[],indices=[],uv=[],colors=[]
  const map=typeof document==='undefined'?null:paint(256,512,(c,w,h)=>{
    for(let i=0;i<16;i++){
      const x=rnd()*w,tip=240+rnd()*273,dx=rnd()*21-10
      c.strokeStyle='#898751';c.lineWidth=1
      c.beginPath();c.moveTo(x,0);c.lineTo(x+dx,tip);c.stroke()
      for(let j=0;j<55;j++){
        const y=rnd()*tip,a=(j%2?1:-1)*(.14+rnd()*.57)
        c.fillStyle='hsl(65 56% '+(55+42*rnd())+'%)'
        c.beginPath();c.ellipse(x+dx*y/tip-a*9,y+7,1.7,11,a,0,tau);c.fill()
      }
    }
  })
  for(const [u,v,h] of [[-7.2,11.93,3.75],[8.09,9.48,4.36],[16.23,7.21,6.42]]){
    k.solid(u,v,.31,.31)
    const base=lawnHeight(u,v),trunk=[u+.38,base+h*.44,v+.25]
    k.line(0x675035,[u,base-.24,v],trunk,.159)
    for(let i=0;i<11;i++){
      const angle=i*2.4,reach=(.16+rnd()*.27)*h
      const end=[u+Math.cos(angle)*reach,base+h*(.63+rnd()*.39),v+Math.sin(angle)*reach]
      const bend=[u+.58*(end[0]-u),end[1]-.61,v+.59*(end[2]-v)]
      k.line(0x68522f,trunk,bend,.065)
      k.line(0x766132,bend,end,.033)
      for(let j=0;j<11;j++){
        const a=angle+2.9*rnd()-1.45,width=.21+rnd()*.48
        const drape=Math.min(end[1]-.54,h*(.35+.38*rnd())),r=.42+rnd()*.99
        const x=end[0]+rnd()-.5,z=end[2]+rnd()-.5,y=end[1]+rnd()*.49
        const color=new T.Color().setHSL(.195+rnd()*.035,.59,.51+rnd()*.21)
        for(let m=0;m<=7;m++){
          const t=m/7,f=1-(1-t)**2.8
          for(const dir of [-1,1]){
            const w=width*(1-.68*t)*dir
            vertices.push(x+Math.cos(a)*r*f-Math.sin(a)*w+.42*t*t,y+.24*Math.sin(t*5)-drape*t**1.3,
              z+Math.sin(a)*r*f+Math.cos(a)*w+.14*Math.sin(t*8))
            uv.push((dir+1)/2,1-t)
            const gain=1.58-.44*t
            colors.push(color.r*gain,color.g*gain,color.b*gain)
          }
          const b=vertices.length/3
          if(m)indices.push(b-4,b-3,b-2,b-3,b-1,b-2)
        }
      }
    }
  }
  surface(k.group,'知行亭 · 临水垂柳',vertices,indices,uv,colors,map).material.alphaTest=.38
}

function planting(k){
  const rnd=randomSource(1736)
  const shrubs=[],trees=[]
  for(const [u,v,h] of [[-9.88,-2.14,6.33],[4.46,-11.16,6.72],[7.86,-11.25,6.37],
    [11.7,-10.6,7.74],[14.1,-12.5,8.7],[15.95,-10.3,8.5],[18.35,-11.6,8.21],[21.3,-11.79,7.7],[24.5,-13.4,7.52]]){
    trees.push({x:u,z:v,h,y:lawnHeight(u,v),seed:1756+trees.length,blossom:trees.length%2?0xffbdda:0xffebfc,
      crownLift:.39,bark:0xf8f2e7,leafColor:0x91ad4c,spread:trees.length<4?.64:.78})
  }
  for(const [u,v,h] of [[-11.4,2.6,8.31],[-12,-5,7.65],[-9.5,-9.76,9],[-6,-9.2,7.1],[-3.8,-11.6,7.92],
    [-1.6,-14,10.2],[3,-15,8.2],[7.32,-2.88,3.61],[15.2,-2.67,4.32],[18.69,1.12,5.6],
    [26.5,-7.3,8.2],[28.37,-4.65,6.3]]){
    trees.push({x:u,z:v,y:lawnHeight(u,v),h,seed:2191+trees.length,crownLift:.21,spread:.64,leafColor:trees.length%2?0xbac847:0x81b037})
  }
  // Low foliage across the inlet screens the gaps between mature trunks.
  for(let j=0;j<12;j++){
    const x=-26+j*1.62,z=-31-.7*(x+26)-rnd()*1.48
    trees.push({x,z,y:0,h:5.15+rnd()*6,seed:345+j,leafColor:j%2?0x4c7936:0x376b37})
  }
  for(const [x,z] of [[1,-17.5],[6,-17.9],[9,-16.3],[12.1,-15.2],[21,-17.5],[25,-18.3],[28,-17.2],[30,-16]]){
    trees.push({x,z,y:lawnHeight(x,z),h:5.5+rnd()*4,seed:trees.length+130,leafColor:0x619545})
  }
  // Small groups along the opposite bank, between the taller trunks.
  for(const [x,z] of [[-27,-29],[-25,-30],[-23,-31],[-20,-33],[-17,-36],[-13,-40]]){
    trees.push({x,z,y:0,h:3.6+rnd()*2.54,seed:trees.length+260,leafColor:0x547638})
  }
  // Low clipped shrubs alternate with groups of weathered garden stones.
  for(const [u,v] of [[-4.96,.13],[-4.85,2.55],[-2.95,4.18],[-4.11,5.96],[1.88,5.11],[3.12,5.05],
    [4.78,2.38],[5.55,-.14],[4.72,-2.92],[3.98,-4.45],[-4.43,-3.13],[6.36,-4.65],[7.53,-3.43],
    [8.9,-2.02],[9.45,-3.26],[11,-5.84],[14.35,-2.12],[13.6,.09],[11.68,1.53],[11.18,-10.61],
    [5.23,-9.32],[-8.53,-6.18],[-7.29,-4.68],[-6,-6.15],[13.17,2.4],[19,.32],[21.47,-3.24]]){
    const h=.6+rnd()*.49,y=lawnHeight(u,v)
    shrubs.push({x:u,z:v,y:y-.11,h,seed:shrubs.length*85+9,tint:rnd()>.7?0x95aa4c:0x688e3b})
    k.ell(0x3c5d24,u,y+.13,v,h*1.28,h*.93,h*1.16)
    k.shadow(u,y+.022,v,2.52,2.52)
  }
  const rock=new T.DodecahedronGeometry(.5,1)
  const pos=rock.attributes.position,colors=[]
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
    const bump=1+.12*Math.sin(13*x+5*y)*Math.cos(9*z)
    pos.setXYZ(i,x*bump,y*bump,z*bump)
    const shade=.72+.37*y+.23*Math.cos(32*x+19*y-13*z)
    colors.push(shade,shade,shade)
  }
  rock.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const stones=new T.InstancedMesh(rock,new T.MeshLambertMaterial({flatShading:true,vertexColors:true}),30)
  const transform=new T.Object3D()
  let index=0
  for(const [u,v] of [[-4.9,5.95],[-2.14,5.1],[3.49,4.77],[2.6,5.62],[-5.2,1.16],[5.26,1.54],
    [11.1,-5.96],[6,-9.14],[13.31,2.13],[-6.3,-5.68]]){
    for(let j=0;j<3;j++){
      const x=u+j*.48,z=v+rnd()*.51,d=1.11-j*.24
      transform.position.set(x,lawnHeight(x,z)+.06,z)
      transform.scale.set(d,.41+rnd()*.36,.53+rnd()*.45)
      transform.rotation.set(rnd()*.73,rnd()*3,rnd()*.71)
      transform.updateMatrix()
      stones.setMatrixAt(index,transform.matrix)
      stones.setColorAt(index++,new T.Color(j===1?0x697480:0x9ca5ae))
    }
  }
  stones.castShadow=stones.receiveShadow=true
  k.group.add(stones)
  for(const i of [18,24,34,42,46,62,101,108,115,124]){
    const [x,z]=edgePoint(shoreline[i],.63),y=bankHeight(x,z)
    k.solid(x,z,.46,.46)
    k.cyl(0x87412a,x,y+.21,z,.46,.43,.46)
    k.cyl(0x9b5338,x,y+.38,z,.54,.11,.54)
    shrubs.push({x,z,y:y+.39,h:1.11,seed:177+i,tint:i%2?0xff4672:0xff24bd,bloom:true})
  }
  for(const i of [28,50,54,91,95,111,119]){
    const p=shoreline[i],[x,z]=edgePoint(p,.54),y=bankHeight(x,z)
    const angle=Math.atan2(-p.dv,p.du)
    for(const t of [-.49,0,.49])k.solid(x+t*p.du,z+t*p.dv,.44,.4)
    k.out(0xe8e6db,x,y+.409,z,1.48,.108,.442,angle)
    for(const side of [-.49,.49])k.out(0xc5c4b7,x+side*p.du,y+.18,z+side*p.dv,.135,.36,.35,angle)
    k.shadow(x,y+.016,z,1.98,1.39)
  }
  // Young waterside saplings between the benches.
  for(const i of [22,30,38,48,58,98,106,114]){
    const [x,z]=edgePoint(shoreline[i],.78),y=bankHeight(x,z)
    const height=3.8+rnd()*2.1
    if(i===38)continue // South arch landing
    trees.push({x,z,y,h:height,seed:i*135,spread:.49,leafColor:i%3?0x97a548:0x947452})
    k.ell(0x627b39,x,y+.017,z,1.38,.12,1.23)
  }
  // Bougainvillea spills over the two rails on the inclined bridge apron.
  for(const side of [-1,1])for(let i=0;i<21;i++){
    const x=1106.29+i*.28,h=.049+.741*(x-1106)/6
    const [u,v]=toGarden(x,1079+side*2.14)
    k.ell(0x496b31,u,h+.39,v,.49,.66,.49)
    shrubs.push({x:u,z:v,y:h+.42,h:.48+rnd()*.4,seed:i+515,
      tint:i%3?0xd31a89:0xff4298,bloom:true})
  }
  for(const {x,z,h} of trees)k.solid(x,z,h*.034,h*.034)
  // Small grass tufts break up the edge of the clipped hedges and rocks.
  for(const p of shrubs.slice(0,27)){
    for(let j=0;j<3;j++){
      const x=p.x+Math.sin(j*2.1)*.64,z=p.z+Math.cos(j*2.1)*.63
      shrubs.push({x,z,y:lawnHeight(x,z)-.02,h:.156+rnd()*.15,tint:0x79a438,seed:shrubs.length})
    }
  }
  // Keep the brick walk clear on both sides of the point behind the fountain.
  for(const [u,v,h] of [[1091,990,11],[1099,974,15],[1111,969,13],[1117,977,16],
    [1124,982,11],[1130,985,17],[1135,994,12],[1140,989,15],[1140,997,11]]){
    const [x,z]=toGarden(u,v)
    trees.push({x,z,h,seed:1705+u,leafColor:u%2?0x518537:0x366738,spread:.68})
  }
  for(const [u,v] of [[1092,992],[1100,975],[1115,975],[1125,986],[1134,995],[1140,998],[1143,993]]){
    for(let i=0;i<8;i++){
      const [x,z]=toGarden(u+4*(rnd()-.5),v+4*(rnd()-.5))
      shrubs.push({x,z,h:1.45+rnd()*3,seed:3800+shrubs.length,tint:i%3?0x548833:0x82ad49})
    }
  }
  if(typeof document!=='undefined')buildTrees(k.group,trees,shrubs)
  willows(k)
}

function floatingLeaves(k){
  const rnd=randomSource(527),vertices=[],colors=[],indices=[]
  for(const i of [10,16,24,29,34,37,41,45,48,95,98,100,105,110,116,120,125]){
    for(let j=0;j<130;j++){
      const offset=-.28-rnd()*(1.3+3*rnd()),p=shoreline[i+Math.floor(rnd()*9)-4]
      const [u,v]=edgePoint(p,offset),x=u+rnd()*.5-.25,z=v+rnd()*.5-.25
      const a=rnd()*tau,r=.043+.125*rnd(),h=.094+rnd()*.009
      const tint=new T.Color().setHSL(.19+.056*rnd(),.35,.37+.23*rnd())
      const n=vertices.length/3
      for(let l=0;l<=7;l++){
        vertices.push(x+Math.cos(a+l*.82)*r,h,z+Math.sin(a+l*.82)*r)
        colors.push(tint.r,tint.g,tint.b)
        if(l>1)indices.push(n,n+l,n+l-1)
      }
    }
  }
  surface(k.group,'知行亭 · 沿岸浮叶',vertices,indices,null,colors,null)
}

export function buildPavilionGarden(scene){
  const k=hallKit(scene,'知行亭 · 滨水花园',pavilion.x,pavilion.z)
  k.group.rotation.y=pavilion.yaw
  turf(k)
  promenade(k)
  paths(k)
  planting(k)
  floatingLeaves(k)
  k.finish()
  return (x,z,r)=>{
    if(Math.abs(x-pavilion.x)>46||Math.abs(z-pavilion.z)>41)return false
    const [u,v]=toGarden(x,z)
    return k.blocked(u,v,r)
  }
}
