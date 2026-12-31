import * as T from 'three'
import {paint,grain,randomSource} from './materials.js'
import {SLOPE,edgeX} from './eastBoundary.js'

// Coordinates in the school's frame. Positive d points away from the main
// road, positive t follows the running track towards the classroom blocks.
const angle=Math.atan(SLOPE),c=Math.cos(angle),s=Math.sin(angle)
const origin=edgeX(0)+30.08
const world=(d,t)=>[origin+c*d+s*t,c*t-s*d]
const minZ=-129.9,maxZ=109.9,maxX=229.9
const minX=origin+SLOPE*minZ

export function buildAcrossRoad(group,trees){
  const rnd=randomSource(418)
  const parts=[],shadows=[]
  function box(color,x,y,z,w,h,d,yaw){
    parts.push([color,x,y,z,w,h,d,yaw])
  }
  // A wing can be joined to the next at an arbitrary angle. Slight changes
  // in parapet height distinguish the connecting galleries in plan.
  function wing([x1,z1],[x2,z2],depth,floors,kind=0,step=0){
    const x=(x1+x2)/2,z=(z1+z2)/2,w=Math.hypot(x2-x1,z2-z1)
    const yaw=Math.atan2(z1-z2,x2-x1),u=Math.cos(yaw),v=Math.sin(yaw)
    const height=floors*3.55+step
    function part(color,a,y,b,l,h,d){
      box(color,x+a*u+b*v,y,z-a*v+b*u,l,h,d,yaw)
    }
    shadows.push([x,z,w,depth,yaw,height])
    const wall=[0xe3d9bb,0xd4bca3,0xbcb8a9][kind]
    const roof=[0xe3d9bd,0xcac4b2,0x959c99][kind]
    part(wall,0,height*.5-.09,0,w,height+.18,depth)
    part(roof,0,height+.15,0,w+.54,.32,depth+.52)
    for(const side of [-1,1]){
      part(0xf3ebcf,0,height+.51,side*(depth/2+.06),w+.46,.42,.29)
      part(0xf3ebcf,side*(w/2+.06),height+.51,0,.28,.42,depth+.03)
      for(let k=0;k<floors;k++){
        part(0x485d62,0,k*3.55+1.86,side*depth/2,w-.56,1.89,.115)
        part(0xe4e1d0,0,k*3.55+.84,side*(depth/2+.15),w-.34,.21,.53)
      }
      for(let a=2.45;a<w-1.2;a+=3.74)
        part(wall,a-w/2,height/2,side*(depth/2+.084),.36,height,.18)
    }
    const n=Math.floor((w-4)/6.4)
    for(let i=0;i<n;i++){
      const a=-w/2+4.7+i*6.4
      part(0xaaa797,a,height+.343,0,.11,.085,depth-.34)
      if(kind!==0||i%3===0){
        part(0x969b93,a,height+.61,-depth*.19,3.18,.6,1.67)
        part(0xd9d9ce,a,height+.94,-depth*.19,3.33,.11,1.85)
        for(const side of [-1,1])part(0x737c78,a+side*.71,height+1.02,-depth*.19,1.04,.09,1.08)
      }
    }
    if(w>19){
      part(0xb8af99,w*.29,height+1.26,depth*.14,4.28,1.98,3.66)
      part(0xe9e5d7,w*.29,height+2.29,depth*.14,4.53,.18,3.93)
    }
  }
  const block=(d,t,w,l,f,k)=>wing(world(d-w/2,t),world(d+w/2,t),l,f,k)
  // Nursery and gym on the street side of the field.
  wing(world(8,-98),world(8,-67),7,3,1)
  block(17,-99,21,7,3,0)
  block(15.9,-26.5,19,17.2,3,2)
  block(21,-130,31,11.8,5,1)
  // Three dog-leg school wings around the same covered walkway.
  for(const [x,z,bend,end,f] of [[123,-21,146,169,4],[136,2,161,186,5],[151,24,179,204,5]]){
    wing([x,z],[bend+1.7,z],9.44,f)
    wing([bend-1.8,z+1.53],[end,z-(end-bend)*SLOPE],9.44,f,0,.27)
  }
  wing([127,-22],[156,26],5.8,3,2)
  // Neighbouring apartment strips and service yards on the far side.
  for(const t of [-52,-27,-2,23]){
    const w=t===23 ? 32 : t===-52 ? 33 : 43
    block(96+w/2,t,w,11.2,5,1)
  }
  block(104,45,23,12,4,2)
  block(32,102,35,12,4,1)
  wing(world(20,117),world(20,143),10,3,2)
  wing([192,-118],[222,-118],12,5,1)
  wing([203,-92],[223,-92],11,4,2)
  wing([65,-120],[93,-120],11,4,1)

  const treeSites=[]
  function tree(d,t,h){
    const [x,z]=world(d,t)
    treeSites.push([x,z,h])
    trees.push({x,z,h,seed:Math.floor(rnd()*1e6),whitewash:true})
  }
  for(const t of [-119,-107,-55,-38,-9,10,26,43,56,69,78,108,134])
    tree(7.45,t,7.2+rnd()*1.4)
  for(const t of [-80,-61,-39,-21,-5,25,52,72])tree(76.9,t,8.2+rnd()*2)
  for(const [d,t] of [[22,-112],[27,-47],[31,15],[32,43]])tree(d,t,7.8)

  // One clipped map for the entire precinct. Drawing in metres keeps the
  // lane spacing, pitch lines and nearby secondary roads at the same scale.
  const map=paint(1536,1536,(ctx,w,h)=>{
    ctx.scale(w/(maxX-minX),h/(maxZ-minZ))
    ctx.translate(-minX,-minZ)
    function rect(col,x,z,dx,dz){
      ctx.fillStyle=col;ctx.fillRect(x-dx/2,z-dz/2,dx,dz)
    }
    function disk(col,x,z,r){
      ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,z,r,0,2*Math.PI);ctx.fill()
    }
    rect('#6e8a54',108,0,300,300)
    for(let i=0;i<1300;i++)disk(i%2?'#2846301f':'#a6b46222',rnd()*240,rnd()*240-130,1+rnd()*5)
    ctx.save()
    ctx.translate(origin,0)
    ctx.rotate(-angle)
    rect('#c2b69c',39,-31,74,222)
    rect('#c1ba9e',117,-6,53,137)
    rect('#b4ae9c',32,110,43,39)
    for(const [d,t,dx,dz] of [[36,-113,98,7],[32,-9,62,4],[39,85,95,7],[83,0,8,300],[141,-11,6,166]]){
      rect('#d4cab2',d,t,dx+2,dz+2)
      rect('#717877',d,t,dx,dz)
      if(d===83)for(let j=-109;j<100;j+=6)rect('#e1dbbc',d,j,.17,3.36)
    }
    for(let t=-64;t<45;t+=25)rect('#928f83',112,t,57,5.4)
    for(const [d,t,dx,dz] of [[3,-46,4,118],[27,20,9,7],[26,45,13,9],[53,78,42,6],[75,31,5,81],[70,-56,4,88]]){
      rect('#648347',d,t,dx,dz)
    }
    // Small hard courts, coloured key areas and centre circles.
    function court(d,t){
      rect('#438477',d,t,14.4,24.4)
      rect('#b9664e',d,t,.13,23)
      ctx.strokeStyle='#f1ebd7';ctx.lineWidth=.14;ctx.strokeRect(d-6.55,t-11.49,13.1,22.98)
      for(const k of [-1,1]){
        rect('#c97e5f',d,t+k*9.1,4.1,4.71)
        ctx.beginPath();ctx.arc(d,t+k*6.8,1.5,0,2*Math.PI);ctx.stroke()
        rect('#fff9e0',d,t+k*10.55,1.52,.19)
      }
      ctx.beginPath();ctx.arc(d,t,1.68,0,2*Math.PI);ctx.stroke()
      rect('#f1ebd7',d,t,13.1,.13)
    }
    court(20.1,-79.2);court(17.8,-52.8)
    // Tangent semicircles and straightaways for all six lane boundaries.
    ctx.save()
    ctx.translate(49,-55)
    function oval(r){
      ctx.beginPath()
      ctx.arc(0,-25.5,r,Math.PI,2*Math.PI)
      ctx.arc(0,25.5,r,0,Math.PI)
      ctx.closePath()
    }
    oval(20.7);ctx.fillStyle='#be6446';ctx.fill()
    ctx.lineWidth=.126;ctx.strokeStyle='#f5d6b4'
    for(let i=0;i<=5;i++){oval(20.35-i*1.05);ctx.stroke()}
    oval(15.05);ctx.fillStyle='#42824c';ctx.fill()
    ctx.save();ctx.clip()
    for(let j=-8;j<=8;j+=2)rect('#639b59',0,j*4.85,31,4.85)
    ctx.restore()
    ctx.lineWidth=.17;ctx.strokeStyle='#eee9cf'
    ctx.strokeRect(-13,-28,26,56)
    ctx.beginPath();ctx.arc(0,0,4.6,0,Math.PI*2);ctx.stroke()
    rect('#eee9cf',0,0,26,.17)
    for(const side of [-1,1]){
      ctx.strokeRect(-7.2,side*28,14.4,-side*7.08)
      ctx.strokeRect(-3.7,side*28,7.4,-side*2.6)
      rect('#f7ebd5',0,side*28.68,4.2,.74)
      for(let i=0;i<5;i++)rect('#fff6e2',side*(15.66+i*1.045),side*(24-i*.44),1.045,.22)
    }
    ctx.restore()
    ctx.restore()
    // Soft occlusion remains visible outside the dynamic shadow frustum.
    for(const [x,z,width,depth,yaw,height] of shadows){
      ctx.save();ctx.translate(x,z);ctx.rotate(-yaw)
      rect('#403f396b',height*.18,-height*.31,width+.72,depth+1.5)
      rect('#3d372e38',0,0,width+1.9,depth+1.9)
      ctx.restore()
    }
    for(const [x,z,h] of treeSites){
      const g=ctx.createRadialGradient(x+1,z-1,0,x+1,z-1,h*.6)
      g.addColorStop(0,'#243621ad');g.addColorStop(1,'#35462800')
      disk(g,x+1,z-1,h*.6)
    }
    grain(ctx,w,h,rnd,20)
  })
  const corners=[[minX,minZ],[origin+SLOPE*maxZ,maxZ],[maxX,maxZ],[maxX,minZ]]
  const ground=new T.BufferGeometry()
  ground.setAttribute('position',new T.Float32BufferAttribute(corners.flatMap(([x,z])=>[x,-.044,z]),3))
  ground.setAttribute('uv',new T.Float32BufferAttribute(corners.flatMap(([x,z])=>[(x-minX)/(maxX-minX),(maxZ-z)/(maxZ-minZ)]),2))
  ground.setIndex([0,1,2,0,2,3])
  ground.computeVertexNormals()
  const yard=new T.Mesh(ground,new T.MeshLambertMaterial({map}))
  yard.name='东北校界外 · 操场与街区'
  yard.receiveShadow=true
  const buildings=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),parts.length)
  const tmp=new T.Object3D(),color=new T.Color()
  parts.forEach(([col,x,y,z,w,h,d,yaw],i)=>{
    tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.y=yaw;tmp.updateMatrix()
    buildings.setMatrixAt(i,tmp.matrix)
    buildings.setColorAt(i,color.set(col))
  })
  buildings.name='东北校界外 · 教学楼与住宅'
  group.add(yard,buildings)
}
