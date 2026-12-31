import * as T from 'three'
import {wheelAxle,parts,shadow} from './vehicleParts.js'

const {PI,sin,cos}=Math
const halfTrack=.63,front=-.82,rear=.82,radius=.235
const black=0x101013,carbon=0x232327,graphite=0x3f4045,steel=0x797b82,silver=0xc2c2c5

// Draw the two curved blackletter stencils without depending on installed fonts.
// The axle cap shares the centre of the sidewall texture.
function sidewall(){
  if(typeof document==='undefined'||typeof Path2D==='undefined')return
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=512
  const c=canvas.getContext('2d')
  c.fillStyle='#17171a'
  c.fillRect(0,0,512,512)
  c.translate(256,256)
  c.scale(512/480,512/480)
  c.fillStyle='#26262a'
  c.beginPath();c.arc(0,0,67,0,2*PI);c.fill()
  c.fillStyle='#f9f9f6'
  c.font='italic 900 32px Arial,sans-serif'
  c.textAlign='center';c.textBaseline='middle'
  c.fillText('Kafuter',0,1,113)
  const o='M-11 -9L2 -15L11 -11V8L-2 14L-11 10Z M-4 -11V6L4 10V-6Z'
  const glyphs=[
    [-87,'M-16 -15L-9 -21L-3 -17V-5L4 -8V-17L10 -21L15 -17L11 -14V9L15 12L8 18L4 14V-4L-3 -1V13L-11 18L-15 13L-10 10V-13Z'],
    [-54,o],[-25,o],
    [4,'M-10 -9L2 -15L12 -12L7 -6L-3 -10V-3L10 -1V8L-2 15L-12 11L-7 6L3 10V3L-10 1Z'],
    [27,'M-5 -18L0 -23L5 -18L0 -14Z M-7 -8L0 -13L5 -9V7L8 10L1 14L-3 10V-5Z'],
    [51,'M-11 -9L2 -15L11 -6L-4 3V6L4 10L10 6L11 8L0 15L-11 10Z M-4 -10V0L3 -4Z'],
    [79,'M-12 -10L-5 -15L0 -10L7 -15L13 -10L7 -5L2 -8L0 -6V7L4 10L-3 14L-8 11V-6Z']
  ]
  for(const angle of [.26,.26+PI])for(const [x,path] of glyphs){
    c.save();c.rotate(angle+x/191);c.translate(0,-191)
    c.fill(new Path2D(path),'evenodd');c.restore()
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}

// Section coordinates are axial offset and radius in millimetres.
function turn(batch,color,section,n){
  const path=section.map(([x,r])=>new T.Vector2(r/1000,x/1000))
  const g=new T.LatheGeometry(path,n)
  g.normalizeNormals()
  batch.add(g,color,0,0,0,[0,0,-PI/2])
}

function slick(wheel,n){
  const tread=parts(wheel,'Hoosier · 光头胎与轮心盖',0)
  const map=sidewall(),wall=[[80,132],[87,139],[93,157],[95,183],[94,212],[92,224],[88,231],[82,234],[71,235]]
  turn(tread,map?0xffffff:0x17171a,[...wall.map(([x,r])=>[-x,r]),...wall.reverse()],n)
  tread.line(map?0xffffff:carbon,[.074,0,0],[.082,0,0],.064,.063,n)
  const {geometry,material}=tread.finish()
  material.roughness=.86
  material.envMapIntensity=.22
  if(!map)return
  // Collapse the inner sidewall to the blank outer edge of the map, so the
  // UVs across the entire contact strip stay clear of both logos.
  const p=geometry.attributes.position,uv=[]
  for(let i=0;i<p.count;i++){
    const y=p.getY(i),z=p.getZ(i)
    const scale=p.getX(i)>0?1:radius/Math.hypot(y,z)
    uv.push(.5-scale*z/.48,.5+scale*y/.48)
  }
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  material.map=material.emissiveMap=map
  material.emissive.setScalar(.14)
}

function wheelPattern(studio){
  const wheel=new T.Group(),n=studio?72:40
  wheel.name='合金轮毂'
  slick(wheel,n)
  const rim=parts(wheel,'FSAE · 双五辐轮毂与通风制动盘',.46)
  const disc=(c,x1,x2,r)=>rim.line(c,[x1,0,0],[x2,0,0],r,r,n)
  turn(rim,black,[[79,126],[55,122],[-76,126],[-85,131],[-85,136],[-80,137]],n)
  turn(rim,graphite,[[80,137],[87,137],[89,134],[89,130],[85,127],[79,126]],n)
  turn(rim,steel,[[89,134],[89.5,132],[89,131]],n)
  disc(graphite,-.015,.002,.107)
  turn(rim,steel,[[2,107],[3,105],[3,76],[2,74]],n)
  disc(carbon,-.067,.059,.071)
  turn(rim,graphite,[[56,72],[61,74],[72,74],[76,70],[76,60]],n)
  turn(rim,steel,[[75,67],[77,66],[77,64],[76,63]],n)
  for(const s of [-1,1]){
    const shape=new T.Shape([[67,0],[91,8],[122,23],[123,37],[93,22],[67,15]]
      .map(([r,t])=>new T.Vector2(r/1000,s*t/1000)))
    const blade=new T.ExtrudeGeometry(shape,{depth:.015,bevelEnabled:studio,bevelSize:.0015,bevelThickness:.0015,bevelSegments:1})
    blade.rotateX(PI/2).rotateZ(PI/2)
    blade.applyMatrix4(new T.Matrix4().makeShear(0,0,-.19,0,0,0))
    for(let i=0;i<5;i++)rim.add(blade,carbon,.066,0,0,[i*2*PI/5,0,0])
  }
  for(let i=0;i<10;i++){
    const a=i*PI/5,y=.069*cos(a),z=.069*sin(a)
    rim.line(i%2?black:silver,[.074,y,z],[.079,y,z],.0045,.004,6)
    if(studio)for(const r of [.087,.098]){
      const t=a+(r-.087)*23,b=r*cos(t),d=r*sin(t)
      rim.line(black,[.003,b,d],[.0035,b,d],.003,.003,8)
    }
  }
  rim.finish().material.roughness=.33
  return wheel
}

function suspension(batch,s,z,studio){
  const x=z===front?.17:.235
  const low=[s*.556,.158,z],high=[s*.556,.339,z]
  batch.line(graphite,low,high,.018,.014)
  batch.line(steel,[s*.539,radius,z],[s*.589,radius,z],.043,.043,16)
  for(const joint of [low,high]){
    const y=joint[1]
    for(const dir of [-1,1]){
      const dz=dir*(joint===low?.22:.18)
      batch.line(carbon,[s*x,y,z+dz],joint,.012,.009)
      batch.line(steel,[s*x,y,z+dz],[s*(x+.035),y,z+.9*dz],.014,.013)
    }
    batch.line(steel,[joint[0],y-.015,z],[joint[0],y+.015,z],.017,.017,8)
  }
  const dz=z===front?.077:-.077
  batch.line(graphite,[s*x,.22,z+dz],[s*.556,.22,z+dz],.009)
  batch.line(steel,[s*.556,.22,z+dz],[s*.556,.22,z],.012)
  // The pushrod and coil-over share an axis. Keep the helix in the static batch.
  const anchor=new T.Vector3(s*x,.415,z),axis=new T.Vector3(...low).sub(anchor).normalize()
  const point=t=>anchor.clone().addScaledVector(axis,t).toArray()
  batch.line(steel,anchor.toArray(),low,.008)
  batch.line(graphite,point(.01),point(.16),.018)
  for(const t of [.034,.153])batch.line(silver,point(t-.004),point(t+.004),.025)
  const steps=studio?72:36
  const turns=Array.from({length:steps+1},(_,i)=>{
    const t=i/steps,a=t*PI*12
    return new T.Vector3(.021*cos(a),.038+.111*t,.021*sin(a))
  })
  const spring=new T.TubeGeometry(new T.CatmullRomCurve3(turns),steps,.0035,studio?6:4)
  batch.add(spring,steel,...anchor.toArray(),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis))
}

export function fsaeWheels(parent,studio=false){
  const pattern=wheelPattern(studio),axles=[]
  const links=parts(parent,'FSAE · 双叉臂悬架与螺旋弹簧',.32)
  for(const s of [-1,1])for(const z of [front,rear]){
    suspension(links,s,z,studio)
    const axle=wheelAxle(parent,s*halfTrack,radius,z,.071)
    const wheel=pattern.clone()
    if(s<0)wheel.rotation.y=PI
    axle.add(wheel)
    const caliper=parts(axle,'制动卡钳',.28)
    const end=z===front?1:-1
    caliper.box(graphite,0,0,end*.103,.042,.075,.021,.006)
    caliper.box(steel,s*.016,0,end*.092,.016,.058,.031,.005)
    caliper.finish()
    const shade=shadow(axle,.47,.59)
    shade.position.y=.012-radius
    if(studio)shade.material.color.setScalar(.05)
    axles.push({axle,wheel})
  }
  links.finish()
  function animate({distance=0,steer=0}){
    const tangent=Math.tan(steer),curvature=tangent/(rear-front)
    for(const {axle,wheel} of axles){
      wheel.rotation.x=-distance/radius
      if(axle.position.z===front)axle.rotation.y=Math.atan2(tangent,1+axle.position.x*curvature)
    }
  }
  const rings=[]
  function setChampion(on){
    if(on&&!rings.length){
      const geometry=new T.RingGeometry(.129,.137,studio?72:40)
      const gold=new T.MeshStandardMaterial({color:0xe7b64d,metalness:.46,roughness:.32})
      for(const {wheel} of axles){
        const ring=new T.Mesh(geometry,gold)
        ring.name='989 · 金色轮圈'
        ring.rotation.y=PI/2;ring.position.x=.09
        wheel.add(ring);rings.push(ring)
      }
    }
    for(const ring of rings)ring.visible=on
  }
  return {animate,setChampion}
}
