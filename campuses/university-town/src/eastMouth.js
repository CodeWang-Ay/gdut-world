import * as T from 'three'
import {crossingHeight} from './eastGrade.js'
import {eastNodes} from './eastRoads.js'
import {paintHeight} from './streetCorners.js'

// 东九南门. The two bends touch the straight underpass and the actual
// centre lines of the cross street, including the slight eastward drift.
export const eastMouthSpan=31
const [x0,z0]=eastNodes.n10
const end=410,radius=9,stem=4.555,edge=2.48,halfLine=.065,bikeWidth=3.84
const cx=stem+radius
function arm(side,[x,z]){
  const angle=Math.atan2(z-z0,Math.abs(x-x0))
  const c=Math.cos(angle),s=Math.sin(angle)
  const cz=(radius+edge+cx*s)/c
  const join=c*cx+s*cz
  const street=(t,o)=>[x0+side*(t*c-o*s),z0+t*s+o*c]
  const bend=(a,o)=>[x0+side*(cx-(radius-o)*Math.cos(a)),z0+cz-(radius-o)*Math.sin(a)]
  const rows=[]
  // Each section starts at the vehicle edge line. The blue strip tapers
  // down to that line, while the pavement returns to the ordinary verge.
  function section(point,station){
    const f=Math.max(0,(station-10.3)/(eastMouthSpan-10.3))
    const width=1-f*f*(3-2*f)
    const outer=halfLine+(bikeWidth+2*halfLine)*width
    const kerb=.52+(bikeWidth+3*halfLine-.52)*width
    rows.push({point,blue:halfLine+bikeWidth*width,outer,kerb,y:.004+.033*Math.min(1,2*width)})
  }
  section(o=>[x0+side*(stem+o),end],0)
  const sweep=Math.PI/2+angle
  for(let i=0;i<=36;i++){
    const a=sweep*i/36
    section(o=>bend(a,o),join-radius*(sweep-a))
  }
  for(let i=1;i<=32;i++){
    const t=join+(eastMouthSpan-join)*i/32
    section(o=>street(t,edge+o),t)
  }
  return {side,angle,cz,join,street,rows}
}
const arms=[arm(-1,eastNodes.n3),arm(1,eastNodes.southReturn)]

// Only the extra asphalt between the two straight roads and their
// tangent arc. Keep the opposite side of the arc closed to cars.
export function onEastMouth(x,z,r=0){
  const dx=Math.abs(x-x0),dz=z-z0
  if(dx>15||dz<0||dz>13)return false
  const {cz,angle,join}=arms[x>x0?1:0]
  return dz<=cz&&dx*Math.cos(angle)+dz*Math.sin(angle)<=join&&
    Math.hypot(dx-cx,dz-cz)>=radius+r
}

// The same outline is baked into the navigation map. Cover the round end
// of the original nine-metre road so it cannot bulge into the north walk.
export function paintEastMouth(c){
  function fill(points,color){
    c.beginPath()
    for(const [x,z] of points)c.lineTo(x,z)
    c.closePath();c.fillStyle=color;c.fill()
  }
  const [west,east]=arms
  const shoulder=arm=>arm.rows.map(({point,kerb})=>point(kerb+.58))
  const north=o=>[west.street(eastMouthSpan,o),[x0,z0+o],east.street(eastMouthSpan,o)]
  fill([...north(-4.8),...north(-2.9).reverse()],'#c9c2ae')
  const asphalt=c.createLinearGradient(0,z0+12,0,z0+27)
  asphalt.addColorStop(0,'#718087');asphalt.addColorStop(1,'#57636b')
  for(const {rows} of arms){
    const outer=rows.map(({point,kerb})=>point(kerb+1.8))
    fill([...rows.map(row=>row.point(0)),...outer.reverse()],'#c9c2ae')
  }
  // Opaque asphalt continues under both cycle strips and just beyond
  // their kerbs. A single contour prevents the atlas filtering pale seams.
  fill([...shoulder(west),...north(-3.58),...shoulder(east).reverse()],asphalt)
  for(const {rows} of arms){
    const inset=f=>rows.map(({point,blue})=>point(halfLine+f*(blue-halfLine)))
    fill([...inset(.12),...inset(.88).reverse()],'#249ed8')
  }
}

// Collect strips by material, draping their cross sections over the same
// grade as the wheel contacts. Keep a closed riser on each exposed edge.
function strips(){
  const positions=[],uv=[],colors=[],indices=[]
  function strip(rows,h,tint,face){
    const color=tint&&new T.Color(tint)
    let prev
    for(const [a,b] of rows){
      const i=positions.length/3
      for(const [x,z,y=h] of [a,b]){
        positions.push(x,paintHeight(x,z)+y,z)
        uv.push((x-x0)/5,(z0-z)/1.58)
        if(color)colors.push(color.r,color.g,color.b)
      }
      if(prev){
        const [x,z]=prev
        const up=face??((a[1]-z)*(b[0]-a[0])>(a[0]-x)*(b[1]-a[1]))
        if(up)indices.push(i-2,i,i+1,i-2,i+1,i-1)
        else indices.push(i-2,i+1,i,i-2,i-1,i+1)
      }
      prev=a
    }
  }
  function add(group,material,name){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    if(colors.length)g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.setIndex(indices)
    g.computeVertexNormals()
    const mesh=new T.Mesh(g,material)
    mesh.name='东九南门 · '+name
    group.add(mesh)
  }
  return {strip,add}
}

export function cycleTurns({group,line}){
  const lane=strips()
  for(const {side,rows,street} of arms){
    const ivory=0xf7f4e4
    const band=(limits,tint)=>lane.strip(rows.map(row=>
      limits(row).map(o=>[...row.point(o),row.y])
    ),.037,tint)
    band(()=>[-halfLine,halfLine],ivory)
    band(({blue})=>[halfLine,blue],0x249ed8)
    band(({blue,outer})=>[blue,outer],ivory)
    const point=(u,v)=>{
      const [x,z]=street(15+u,edge+halfLine+bikeWidth/2+side*v)
      return [x,crossingHeight(x,z)+.064,z]
    }
    const stroke=(a,b)=>line(ivory,point(...a),point(...b),.046)
    for(const wheel of [-.62,.62]){
      const rim=a=>[wheel+.38*Math.cos(a),.2+.38*Math.sin(a)]
      for(let i=0;i<16;i++)stroke(rim(i*Math.PI/8),rim((i+1)*Math.PI/8))
    }
    const frame=[[-.62,.2],[0,.2],[.38,-.31],[-.26,-.31],[-.62,.2]]
    for(let i=1;i<frame.length;i++)stroke(frame[i-1],frame[i])
    stroke([0,.2],[-.34,-.49])
    stroke([-.51,-.49],[-.17,-.49])
    stroke([.62,.2],[.24,-.6])
    stroke([.24,-.6],[.55,-.6])
  }
  lane.add(group,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),'骑行道双弯')
}

export function buildEastMouth(scene,{pavement,curb,paintLine,yellow},paving){
  const tiles=strips(),lip=strips(),white=strips(),guides=strips()
  function slab(batch,rows,h){
    // The north sidewalk straddles the steep last row of triangles
    // outside East 9. Split exactly at the crest to avoid sinking into it.
    if(rows[0][0][1]<z0&&batch===tiles){
      const crest=rows.map(([[x,z],[u,v]])=>{
        const t=Math.max(.01,Math.min(.99,(342-z)/(v-z)))
        return [x+t*(u-x),z+t*(v-z)]
      })
      batch.strip(rows.map(([a],i)=>[a,crest[i]]),h)
      batch.strip(rows.map(([,b],i)=>[crest[i],b]),h)
    }else batch.strip(rows,h)
    for(const side of [0,1]){
      const [x,z]=rows[0][side],[u,v]=rows[1][side],[a,b]=rows[1][1-side]
      const outward=(v-z)*(a-u)<(u-x)*(b-v)
      batch.strip(rows.map(pair=>[pair[side],[...pair[side],0]]),h,null,outward)
    }
    if(!paving)return
    for(let i=1;i<rows.length;i++){
      const [[x,z],[u,v]]=rows[i-1],[[a,b],[d,e]]=rows[i]
      const dx=(a+d-x-u)/2,dz=(b+e-z-v)/2
      paving.add((x+u+a+d)/4,(z+v+b+e)/4,Math.hypot(dx,dz),Math.hypot(u-x,v-z),h,Math.atan2(-dz,dx))
    }
  }
  function sidewalk(edges){
    slab(lip,edges.map(point=>[point(-.0165),point(.2485)]),.116)
    slab(tiles,edges.map(point=>[point(.22),point(1.8)]),.089)
  }
  const mitre=Math.tan(arms[1].angle/2)
  for(const {rows,street} of arms){
    // Join both halves on their angle bisector, with no unpaved interval
    // opposite the turning lanes. The last section matches streetBox.
    const north=Array.from({length:eastMouthSpan*2+1},(_,i)=>o=>street(i?i/2:o*mitre,o))
    sidewalk(north.map(p=>w=>p(-3-w)))
    sidewalk(rows.map(({point,kerb})=>w=>point(kerb+w)))
    white.strip(north.map(p=>[p(-edge-halfLine),p(-edge+halfLine)]),.004)
    for(let i=-4;i<=4;i++){
      const o=i*.54
      white.strip([14.8,16.2,17.6].map(t=>[street(t,o-.14),street(t,o+.14)]),.018)
    }
    white.strip([17.85,17.99].map(t=>[street(t,-2.4),street(t,2.4)]),.018)
    // Lead the broken centre lines away from the middle of the stem
    // towards each cross street. Leave clear space at all three zebras.
    const guide=new T.CubicBezierCurve(...[[.8,6.4],[2.55,1.85],[8,0],[14,0]].map(([t,o])=>new T.Vector2(t,o)))
    for(let i=0;i<4;i++){
      guides.strip(Array.from({length:7},(_,j)=>{
        const t=(2*i+j/6)/7
        const p=guide.getPointAt(t),v=guide.getTangentAt(t)
        return [-.07,.07].map(w=>street(p.x-v.y*w,p.y+v.x*w))
      }),.016)
    }
  }
  tiles.add(scene,pavement,'地砖')
  lip.add(scene,curb,'路缘与标线')
  white.add(scene,paintLine,'斑马线')
  guides.add(scene,yellow,'转弯标线')
}
