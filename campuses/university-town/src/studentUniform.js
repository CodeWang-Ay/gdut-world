import * as T from 'three'
import {onEmblemLoad} from './gdutEmblem.js'
import {parts,patch} from './vehicleParts.js'

const {PI,sin,cos,sqrt,atan2}=Math
const white=0xf8fbff,red=0xff1650,cuff=0x243e7b
export const navy=0x1c2d59
const down=new T.Vector3(0,-1,0),axis=new T.Vector3()

// Each row gives height, width and depth radii. Panel boundaries use the
// same profile as the cloth so the stripes meet without overlapping shells.
function panels(batch,rows,spans,shape){
  for(const [start,end,color,n] of spans){
    patch(batch,color,n,rows.length-1,(u,v)=>{
      const a=start+(end-start)*u
      const [y,w,d=w]=rows[Math.round(v*(rows.length-1))]
      return shape?shape(a,y,w,d):[w*cos(a),y,-d*sin(a)]
    })
  }
}
const solid=color=>[[0,2*PI,color,48]]
function fabric(batch){
  const mesh=batch.finish()
  mesh.material.roughness=.91
  return mesh
}

// The avatar faces -Z. Its left chest is at -X. Map the actual school
// emblem onto the curved chest, with its lettering upright from the front.
function chestPatch(inner,outer){
  const g=new T.RingGeometry(inner,outer,48,inner?1:6),p=g.attributes.position
  for(let i=0;i<p.count;i++){
    const x=-.088-p.getX(i),y=.351+p.getY(i)
    const w=.189+(y-.31)*.15,d=.134+(y-.31)*.05
    p.setXYZ(i,x,y,-d*sqrt(1-(x/w)**2)-.002)
  }
  g.computeVertexNormals()
  return g
}
function crest(parent){
  const g=chestPatch(0,.027)
  const material=new T.MeshLambertMaterial({color:0xcb0733})
  const mesh=new T.Mesh(g,material)
  mesh.name='左胸 · 广东工业大学校徽'
  parent.add(mesh)
  onEmblemLoad(image=>{
    const map=new T.Texture(image)
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.needsUpdate=true
    material.map=map;material.color.setHex(0xffffff);material.needsUpdate=true
  })
}

// Origin at the hips, including a gathered high waist and tied drawcord.
export function uniformTop(parent){
  const b=parts(parent,'广工校服 · 圆领短袖与束腰',0)
  b.add(chestPatch(.027,.032),0xe6063c,0,0,0)
  const seam=PI/6
  panels(b,[[.034,.15,.105],[.053,.159,.116],[.064,.181,.126],[.079,.183,.127],[.115,.175,.122],
    [.19,.17,.119],[.31,.189,.134],[.39,.201,.138]],solid(white),
    (a,y,w,d)=>{
      const fold=y>.19?0:.003*Math.exp(-((y-.08)**2)/.006)*sin(17*a+8*y)
      return [(w+fold)*cos(a),y,-(d+fold)*sin(a)]
    })
  panels(b,[[.39,.201,.138],[.418,.208,.138],[.436,.211,.128],[.457,.199,.105],[.479,.151,.089],[.494,.087,.075]],
    [[-seam,seam,red,8],[seam,PI-seam,white,16],[PI-seam,PI+seam,red,8],[PI+seam,2*PI-seam,white,16]],
    (a,y,w,d)=>[w*cos(a),y-.025*Math.max(0,sin(a))**2*((y-.39)/.104)**2,-d*sin(a)])
  panels(b,[[.494,.087,.075],[.499,.083,.072],[.501,.068,.059],[.488,.054,.046]],
    solid(0xf0f4fc),(a,y,w,d)=>[w*cos(a),y-.025*Math.max(0,sin(a))**2,-d*sin(a)])
  panels(b,[[-.056,0,0],[-.054,.143,.096],[-.025,.176,.127],[.009,.178,.131],[.051,.16,.114]],solid(navy))
  panels(b,[[.001,.173,.128],[.008,.178,.132],[.017,.174,.129],[.039,.17,.125],
    [.048,.173,.128],[.054,.166,.12],[.053,.147,.098]],[[0,2*PI,0x223765,144]],
    (a,y,w,d)=>[(w+.0015*sin(60*a))*cos(a),y,-(d+.0015*sin(60*a))*sin(a)])
  for(const s of [-1,1]){
    const cord=points=>b.add(new T.TubeGeometry(new T.CatmullRomCurve3(
      points.map(([x,y,z])=>new T.Vector3(x*s,y,z))),16,.0035,6),0x344e85,0,0,0)
    cord([[0,.031,-.136],[.018,.041,-.142],[.029,.026,-.146],[.018,-.011,-.148],[0,.026,-.144]])
    cord([[.005,.031,-.138],[.013,-.005,-.145],[.017,-.068,-.144],[.022,-.109+.018*s,-.127]])
  }
  b.oval(0x31487b,0,.031,-.143,.02,.014,.013)
  const top=fabric(b)
  // Keep the last chest row and the first yoke row tangent at their join.
  const {position,normal}=top.geometry.attributes
  for(let i=0;i<position.count;i++){
    if(Math.abs(position.getY(i)-.39)>.00001)continue
    axis.set(position.getX(i)/.201**2,-.32,position.getZ(i)/.138**2).normalize()
    normal.setXYZ(i,axis.x,axis.y,axis.z)
  }
  crest(top)
  return top
}

// The red raglan insert wraps over the shoulder and ends at a full navy cuff.
export function uniformSleeve(parent,side,skin){
  const b=parts(parent,'广工校服 · 红肩拼袖',0)
  const a=side>0?0:PI,band=.73
  panels(b,[[-.161,.081],[-.112,.078],[-.032,.079],[.012,.078],[.033,.072],[.047,.063],[.054,.056],[.06,.049],[.066,.038],[.07,.026],[.073,0]],
    [[a-band,a+band,red,14],[a+band,a+2*PI-band,white,32]],
    (angle,y,r)=>{
      // Flare the red insert over the sleeve cap, up to the neck panel.
      const arc=band+.58*T.MathUtils.smoothstep(y,.012,.054)+(PI-band-.58)*T.MathUtils.smoothstep(y,.054,.07)
      const t=angle-a
      const phi=a+(t<=band?t*arc/band:PI+(t-PI)*(PI-arc)/(PI-band))
      return [r*cos(phi),y,-r*sin(phi)]
    })
  panels(b,[[-.2,.046],[-.2,.083],[-.195,.084],[-.162,.082],[-.16,.081]],solid(cuff))
  b.line(skin,[0,-.184,0],[0,-.27,0],.052,.046,16)
  const mesh=fabric(b)
  return (shoulder,elbow)=>{
    mesh.position.copy(shoulder)
    axis.subVectors(elbow,shoulder)
    mesh.scale.y=axis.length()/.27
    mesh.quaternion.setFromUnitVectors(down,axis.normalize())
  }
}

// A single continuous trouser leg. Orient each section along the two
// bones, bisecting the bend at the knee so the red/white tapes never split.
export function uniformLeg(parent,side){
  const rows=[[0,0],[0,.055],[.067,.086],[.23,.091],[.72,.078],[.88,.073],[1,.073],
    [1.12,.07],[1.33,.073],[1.84,.056],[1.96,.06],[2,.052],[2,0]]
  const section=[],colors=[],indices=[]
  for(const [start,end,color,n] of [[-.13,.18,red,3],[.18,.49,white,3],[.49,2*PI-.13,navy,28]]){
    const tint=new T.Color(color)
    for(let i=0;i<=n;i++){
      const angle=start+(end-start)*i/n,offset=section.length*rows.length
      section.push([side*cos(angle),-sin(angle)])
      for(let j=0;j<rows.length;j++){
        colors.push(tint.r,tint.g,tint.b)
        if(!i||!j)continue
        const k=offset+j,h=k-rows.length
        if(side>0)indices.push(h-1,h,k,h-1,k,k-1)
        else indices.push(h-1,k,h,h-1,k-1,k)
      }
    }
  }
  const g=new T.BufferGeometry()
  const p=new T.BufferAttribute(new Float32Array(colors.length),3).setUsage(T.DynamicDrawUsage)
  g.setAttribute('position',p);g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices)
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}))
  mesh.name='广工校服 · 侧条运动长裤';mesh.frustumCulled=false;parent.add(mesh)
  const center=new T.Vector3()
  return (hip,knee,ankle)=>{
    const upper=atan2(knee.z-hip.z,hip.y-knee.y),lower=atan2(ankle.z-knee.z,knee.y-ankle.y)
    for(let j=0;j<rows.length;j++){
      const [t,r]=rows[j]
      if(t<=1)center.lerpVectors(hip,knee,t)
      else center.lerpVectors(knee,ankle,t-1)
      const a=t<1?upper:t>1?lower:(upper+lower)/2
      const c=cos(a),s=sin(a)
      for(let i=0;i<section.length;i++){
        const x=r*section[i][0],z=r*section[i][1]
        p.setXYZ(i*rows.length+j,center.x+x,center.y+s*z,center.z+c*z)
      }
    }
    p.needsUpdate=true;g.computeVertexNormals()
  }
}

// All three poses wear the same expression. Local -Z faces forward, with
// the origin at the head centre. Follow the cheek so the corners stay visible.
export function studentFace(parent,skin,y,z){
  const b=parts(parent,'主角 · 五官与细框眼镜',0)
  const frame=0x55443e,lip=0x692e2b
  b.oval(skin,0,-.015,-.109,.034,.041,.033)
  const smile=new T.QuadraticBezierCurve3(
    new T.Vector3(-.032,-.048,-.099),
    new T.Vector3(0,-.07,-.102),
    new T.Vector3(.032,-.048,-.099))
  b.add(new T.TubeGeometry(smile,16,.005,8),lip,0,0,0)
  for(const s of [-1,1]){
    b.oval(lip,s*.032,-.048,-.099,.01,.01,.01)
    b.oval(0x252634,s*.045,.006,-.101,.02,.024,.012)
    b.oval(0x492f2b,s*.045,.04,-.096,.046,.011,.012,[0,-s*.42,-s*.065])
    const rim=new T.TorusGeometry(.039,.0018,6,36).scale(1,.85,1)
    b.add(rim,frame,s*.047,.006,-.116,[0,-s*.14,0])
    b.line(frame,[s*.086,.013,-.111],[s*.111,.017,.004],.0022)
  }
  b.line(frame,[-.01,.014,-.122],[.01,.014,-.122],.002)
  const face=fabric(b)
  face.position.set(0,y,z)
  return face
}

export function wristwatch(parent,side=-1){
  const b=parts(parent,'浅色表带',.12)
  b.line(0xeee4d2,[0,-.012,0],[0,.012,0],.042,.043,24)
  b.box(0xb9ac99,side*.041,0,0,.012,.036,.043,.005)
  b.box(0x1b2532,side*.048,0,0,.004,.031,.038,.002)
  const watch=b.finish()
  return (elbow,hand)=>{
    watch.position.lerpVectors(elbow,hand,.82)
    watch.quaternion.setFromUnitVectors(down,axis.subVectors(hand,elbow).normalize())
  }
}
