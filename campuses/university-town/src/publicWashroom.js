import * as T from 'three'
import {paint,grain,randomSource} from './materials.js'

// The open doorway faces +Z. All positions including those for interaction
// are local to the group, so the plan can face either side of the gallery.
const pi=Math.PI,white=0xfffef7,metal=0xc5d0d0,trim=0x718580,ink=0x273538
const mint=0x97c5bc,dark=0x407b75
const sides=[-1,1]
const stallStart=.48,stallWidth=1.27,stallEnd=stallStart+4*stallWidth

function floorMap() {
  const rnd=randomSource(536)
  return paint(960,1664,(c,w,h)=>{
    c.setTransform(w/4.7,0,0,h/8.1,w/2,0)
    c.fillStyle='#a0a7a3';c.fillRect(-2.35,0,4.7,8.1)
    for(let x=-2.4;x<2.35;x+=.3)for(let z=0;z<=8.1;z+=.3){
      c.fillStyle='#e8e6da';c.fillRect(x,z,.295,.295)
      c.fillStyle='rgba(82,89,92,'+rnd()*.14+')';c.fillRect(x,z,.295,.295)
      c.fillStyle='#ffffff73';c.fillRect(x,z,.295,.003)
    }
    function shade(x,z,rx,rz,color){
      c.save();c.translate(x,z);c.scale(rx,rz)
      const g=c.createRadialGradient(0,0,0,0,0,1)
      g.addColorStop(0,color);g.addColorStop(1,'transparent')
      c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
    }
    shade(0,.45,2.34,5.4,'#fffffff7')
    shade(0,5,1.6,4.2,'#fffbdb77')
    for(const s of sides){
      shade(s*2.24,4.2,1.5,7,'#39494686')
      shade(s*1.22,3,.72,4.09,'#243b4088')
      for(let i=0;i<=4;i++){
        const z=stallStart+stallWidth*i
        shade(s*1.58,z,1,.29,'#333c3fa2')
        shade(s*.94,z,.145,.132,'#172422a4')
        if(i!==4)shade(s*1.72,z+stallWidth/2,.523,.382,'#1e272b91')
      }
    }
    shade(-2,6.85,.94,1.44,'#1b292d9e')
    shade(2,7.26,.48,.46,'#48524d96')
    grain(c,w,h,rnd,15)
  })
}

function tileMap(small){
  return paint(512,512,(c,w,h)=>{
    const rnd=randomSource(331)
    const size=small?64:128
    c.fillStyle=small?'#ac9e89':'#abafab';c.fillRect(0,0,w,h)
    for(let x=0;x<w;x+=size)for(let y=0;y<h;y+=size){
      c.fillStyle=small?'#fff3df':'#fefff9';c.fillRect(x,y,size-2,size-2)
      c.fillStyle='rgba(48,57,63,'+rnd()*.044+')';c.fillRect(x,y,size-2,size-2)
      c.fillStyle='#ffffff88';c.fillRect(x,y,size-2,1)
    }
    grain(c,w,h,rnd,7)
  })
}

// Combine the fixtures and architecture by finish. Shading and exposure to
// the large window are stored in vertex colours, independent of floor height.
function batch(group) {
  const box=new T.BoxGeometry(),plane=new T.PlaneGeometry()
  const cylinder=new T.CylinderGeometry(.5,.5,1,12),sphere=new T.SphereGeometry(.5,16,9)
  const batches=new Map()
  const v=new T.Vector3(),n=new T.Vector3(),tint=new T.Color(),q=new T.Quaternion(),up=new T.Vector3(0,1,0)
  function surface(name,map=null,props={}){
    const m=new T.MeshBasicMaterial({map,vertexColors:true,...props})
    m.name=name
    return m
  }
  const base=surface('公共卫生间 · 洁具及隔间')
  function add(shape,color,x,y,z,w,h,d,rot=0,m=base) {
    if(!batches.has(m))batches.set(m,{xyz:[],normal:[],rgb:[],uv:[],indices:[]})
    const {xyz,normal,rgb,uv,indices}=batches.get(m)
    const first=xyz.length/3,at=shape.attributes
    if(rot?.isQuaternion)q.copy(rot)
    else q.setFromAxisAngle(up,rot)
    tint.set(color)
    for(let i=0;i<at.position.count;i++){
      v.fromBufferAttribute(at.position,i)
      v.set(v.x*w,v.y*h,v.z*d).applyQuaternion(q)
      v.x+=x;v.y+=y;v.z+=z
      n.fromBufferAttribute(at.normal,i)
      n.set(n.x/w,n.y/h,n.z/d).normalize().applyQuaternion(q)
      xyz.push(v.x,v.y,v.z);normal.push(n.x,n.y,n.z)
      const k=m.userData.period
      if(k)uv.push((Math.abs(n.x)>.5?v.z:v.x)/k,(Math.abs(n.y)>.5?v.z:v.y)/k)
      else uv.push(at.uv.getX(i),at.uv.getY(i))
      const daylight=1.2-.23*T.MathUtils.smoothstep(v.z,.2,4.35)
      const nearFloor=.65+.35*T.MathUtils.smoothstep(v.y,0,.48)
      const shade=m.userData.flat?1:(.88+.17*n.y-.075*n.z-.046*n.x)*daylight*nearFloor
      rgb.push(tint.r*shade,tint.g*shade,tint.b*shade)
    }
    for(const i of shape.index.array)indices.push(i+first)
  }
  function pipe(color,a,b,r=.014){
    const v=new T.Vector3().subVectors(new T.Vector3(...b),new T.Vector3(...a))
    const len=v.length(),rot=new T.Quaternion().setFromUnitVectors(up,v.normalize())
    add(cylinder,color,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r*2,len,r*2,rot)
  }
  function finish(){
    for(const [m,data] of batches){
      const geo=new T.BufferGeometry()
      for(const [name,field,size] of [['position','xyz',3],['color','rgb',3],['normal','normal',3],['uv','uv',2]])
        geo.setAttribute(name,new T.Float32BufferAttribute(data[field],size))
      geo.setIndex(data.indices)
      const mesh=new T.Mesh(geo,m)
      mesh.name=m.name;group.add(mesh)
    }
  }
  const panel=(m,x,y,z,w,h,yaw=0)=>add(plane,0xffffff,x,y,z,w,h,1,yaw,m)
  return {surface,pipe,finish,panel,box:(...a)=>add(box,...a),oval:(...a)=>add(sphere,...a),
    tube:(...a)=>add(cylinder,...a),floor:m=>add(plane,0xffffff,0,.012,4.05,4.7,8.1,1,
      new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-pi/2),m)}
}

export function buildWashroom(group,water=group) {
  const {surface,pipe,finish,panel,box:b,oval,tube,floor}=batch(group)
  const colliders=[]
  const block=(x,z,w,d)=>colliders.push([x-w/2,x+w/2,z-d/2,z+d/2])
  const ceramic=surface('卫生间 · 釉面白瓷砖',tileMap(false))
  ceramic.userData.period=1.2
  const cream=surface('卫生间 · 走廊小方砖',tileMap(true))
  cream.userData.period=.48
  const ground=surface('卫生间 · 防滑地砖',floorMap())
  ground.userData.flat=true
  const glass=surface('卫生间 · 窗玻璃',null,{transparent:true,opacity:.105,depthWrite:false})
  const lit=surface('卫生间 · 日光灯')
  lit.userData.flat=true
  floor(ground)
  b(0xb5b6ae,0,-.039,4.05,4.7,.08,8.1)
  b(0xfffdf8,0,3.27,4.05,4.7,.06,8.1)
  for(const s of sides){
    b(white,s*2.32,1.65,4.05,.06,3.3,8.1,0,ceramic)
    b(white,s*1.545,1.65,8.1,1.61,3.3,.12,0,cream)
    b(0x746d63,s*.711,1.23,8.098,.062,2.46,.166)
    b(0x9b9182,s*.708,1.23,8.187,.065,2.46,.015)
    b(white,s*2.239,1.78,.05,.222,1.63,.1,0,ceramic)
  }
  b(white,0,2.88,8.1,1.48,.84,.12,0,cream)
  b(0x746d63,0,2.43,8.098,1.478,.06,.167)
  b(0x9b9182,0,2.43,8.187,1.48,.06,.015)
  b(0x929797,0,.018,8.096,1.36,.024,.165)
  const sign=surface('公共卫生间 · 门牌',paint(768,216,(c,w,h)=>{
    c.fillStyle='#225958';c.fillRect(0,0,w,h)
    c.strokeStyle='#a3c1a9';c.lineWidth=5;c.strokeRect(10,10,w-20,h-20)
    c.textAlign='center';c.fillStyle='#fffae6'
    c.font='bold 89px "PingFang SC", sans-serif';c.fillText('公共卫生间',w/2,119)
    c.font='500 34px sans-serif';c.fillText('P U B L I C    R E S T R O O M',w/2,177)
  }))
  sign.userData.flat=true
  b(0xc2c4b7,0,2.694,8.174,1.033,.302,.036)
  panel(sign,0,2.694,8.195,1.011,.284)

  // The window is intentionally clear across the axis of the gallery door.
  b(white,0,.484,.05,4.7,.968,.1,0,ceramic)
  b(white,0,2.94,.05,4.7,.72,.1,0,ceramic)
  b(0xe9e7da,0,.976,.074,4.39,.048,.191)
  for(const y of [1.019,2.562])b(ink,0,y,.045,4.26,.056,.119)
  for(const x of [-2.1,-.7,.7,2.1])b(ink,x,1.79,.044,.057,1.59,.116)
  for(const s of sides){
    b(0xb8deea,1.4*s,1.79,.038,1.4,1.521,.019,0,glass)
    b(0x334546,.749*s,1.662,.113,.034,.197,.034)
  }
  for(const z of [1.79,4,6.72]){
    b(0xadb7b5,0,3.203,z,1.245,.07,.235)
    for(const k of sides)b(0xfffff2,0,3.15,z+k*.05,1.154,.043,.065,0,lit)
  }

  // A privacy partition extends inward from each jamb. The open leaves sit
  // against a divider inside the cubicle and have their own collision box.
  for(const s of sides){
    const x=.925*s
    b(trim,x,2.042,3.02,.078,.063,5.146)
    for(let i=0;i<=4;i++){
      const z=stallStart+stallWidth*i
      b(0xc1d9d0,s*1.615,1.095,z,1.356,1.844,.038)
      b(0x839d98,s*1.615,2.024,z,1.363,.031,.049)
      b(mint,x,1.088,z,.062,1.847,i===0||i===4?.278:.467)
      for(const k of [.981,2.143]){
        tube(metal,s*k,.106,z,.048,.172,.048)
        tube(trim,s*k,.031,z,.098,.035,.098)
      }
      block(s*1.62,z,1.363,.048)
      if(i===4)continue
      const mid=z+stallWidth/2
      const open=i===(s<0?3:1)
      if(open){
        b(0x89b7b0,s*1.335,1.065,mid-.376,.789,1.755,.038)
        b(trim,s*1.335,1.938,mid-.376,.794,.016,.046)
        b(metal,s*1.642,1.077,mid-.332,.078,.082,.048)
        block(s*1.335,mid-.376,.79,.055)
        for(const k of sides)block(x,mid+k*.52,.069,.259)
      }else{
        // Keep the unused cubicles closed; no path through their door panels.
        block(s*1.595,mid,1.4,stallWidth)
        b(0x384d4b,x,1.08,mid,.024,1.772,.819)
        b(i%2?0xaad5c8:0xa1cdc5,x,1.08,mid,.045,1.756,.783)
        for(let j=0;j<4;j++)b(0x81aea3,x-s*.026,.364+.038*j,mid,.012,.017,.411)
        b(metal,x-s*.034,1.07,mid+.292,.032,.116,.082)
        b(0xc37a59,x-s*.056,1.104,mid+.292,.013,.016,.039)
        b(trim,x-s*.071,1.049,mid+.259,.053,.021,.114)
      }
      for(const y of [.321,1.719])tube(metal,x-s*.032,y,mid-.394,.028,.104,.028)
      // Glazed squat pan with raised tread strips, flush valve and water line.
      const cx=s*1.71
      b(0xfdfef9,cx,.046,mid,.714,.068,.486)
      oval(0xe4eeec,cx,.077,mid,.624,.07,.295)
      oval(0x9bafaf,cx-s*.047,.104,mid,.467,.038,.172)
      oval(0x5f8586,cx+s*.118,.123,mid,.094,.012,.091)
      for(const k of sides){
        b(white,cx,.085,mid+.19*k,.627,.031,.108)
        for(let j=-5;j<=5;j++)b(0xdadfda,cx+j*.05,.104,mid+.19*k,.021,.008,.086)
      }
      pipe(metal,[s*2.12,.052,mid],[s*2.12,1.039,mid],.021)
      pipe(metal,[s*2.12,1.039,mid],[s*2.295,1.039,mid],.024)
      b(metal,s*2.123,1.038,mid,.078,.114,.095)
      b(trim,s*2.076,1.041,mid,.031,.054,.044)
      b(white,s*1.53,.872,mid+.552,.242,.193,.128)
      b(trim,s*1.53,.817,mid+.485,.173,.024,.008)
      b(0xf4f4eb,s*1.53,.752,mid+.479,.115,.122,.008)
    }
  }

  const mirror=surface('卫生间 · 洗手镜',paint(768,384,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,h)
    g.addColorStop(0,'#a9c6c6');g.addColorStop(.45,'#e5efeb');g.addColorStop(1,'#a1bfc0')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    c.fillStyle='#fff3'
    for(const x of [161,267,624]){
      c.beginPath();c.moveTo(x,0);c.lineTo(x+63,0);c.lineTo(x-121,h);c.lineTo(x-184,h);c.fill()
    }
  }))
  const sink={x:-1.91,z:6.41}
  block(-1.976,6.84,.642,1.821)
  b(0x99a59f,-2.269,1.717,6.84,.047,.935,1.853)
  panel(mirror,-2.243,1.717,6.84,1.803,.886,pi/2)
  b(0xe8e8dd,-2.22,2.224,6.84,.134,.071,1.81)
  b(0xfff9dc,-2.209,2.184,6.84,.089,.021,1.748,0,lit)
  for(const z of [6,7.68])b(white,-1.999,.426,z,.573,.827,.089,0,ceramic)
  b(0xe0e7e4,-1.974,.801,6.84,.64,.144,1.82)
  b(white,-1.97,.889,6.84,.663,.047,1.844)
  b(0xf6f7f0,-2.262,.964,6.84,.05,.126,1.844)
  for(const z of [sink.z,7.27]){
    // An inset washbasin, rim, drain and curved tap.
    oval(white,-1.924,.922,z,.458,.072,.648)
    oval(0xc9dad8,-1.924,.951,z,.374,.039,.544)
    oval(0xe8f0ed,-1.913,.962,z,.298,.025,.466)
    tube(trim,-1.913,.976,z,.052,.005,.052)
    tube(metal,-2.151,1.004,z,.052,.191,.052)
    tube(trim,-2.151,.923,z,.089,.023,.089)
    for(let j=0;j<10;j++){
      const point=k=>[-2.031-.12*Math.cos(k*pi/10),1.096+.116*Math.sin(k*pi/10),z]
      pipe(metal,point(j),point(j+1),.016)
    }
    tube(trim,sink.x,1.085,z,.042,.036,.042)
    b(metal,-2.159,1.057,z-.06,.038,.017,.109)
    pipe(white,[-1.925,.754,z],[-1.925,.491,z],.036)
    pipe(white,[-1.925,.491,z],[-2.291,.491,z],.036)
  }
  // Hand soap, towel dispenser, bin and wall notice.
  tube(0x76afa4,-2.126,1.016,6.844,.104,.199,.104)
  tube(white,-2.126,1.136,6.844,.041,.049,.041)
  b(white,-2.091,1.165,6.844,.099,.017,.023)
  b(white,2.17,1.454,6.61,.238,.373,.394)
  b(0x77aaab,2.045,1.448,6.61,.013,.161,.046)
  b(ink,2.158,1.26,6.61,.094,.017,.331)
  b(white,2.142,1.198,6.61,.014,.112,.277)
  tube(0x84aca4,2.006,.283,7.26,.398,.534,.398)
  tube(trim,2.006,.554,7.26,.42,.063,.42)
  tube(ink,2.006,.586,7.26,.313,.006,.313)
  block(2.006,7.26,.42,.42)
  const notice=surface('卫生间 · 节水提示',paint(384,512,(c,w,h)=>{
    c.fillStyle='#f9f7e7';c.fillRect(0,0,w,h)
    c.fillStyle='#3b827d';c.fillRect(0,0,w,28);c.fillRect(0,h-28,w,28)
    c.beginPath();c.moveTo(192,74);c.bezierCurveTo(322,229,275,270,192,271)
    c.bezierCurveTo(109,270,62,229,192,74);c.fill()
    c.fillStyle='#c3e5ce';c.beginPath();c.arc(150,213,16,0,2*pi);c.fill()
    c.textAlign='center';c.fillStyle='#316965';c.font='bold 58px "PingFang SC",sans-serif'
    c.fillText('节约用水',w/2,369);c.font='bold 23px sans-serif';c.fillText('SAVE WATER',w/2,426)
  }))
  panel(notice,2.282,1.701,7.267,.417,.556,-pi/2)
  b(trim,-.54,.015,.479,.168,.005,.168)
  for(let j=0;j<6;j++)b(ink,-.54,.02,.426+j*.021,.138,.005,.009)
  finish()

  // One independently switchable stream at the first tap beside the door.
  const waterMat=new T.MeshBasicMaterial({color:0xa8e6f6,transparent:true,opacity:.83,depthWrite:false})
  const stream=new T.Mesh(new T.CylinderGeometry(.007,.011,.094,10),waterMat)
  stream.name='洗手池 · 水流';stream.position.set(sink.x,1.022,sink.z)
  const ripple=new T.Mesh(new T.RingGeometry(.017,.023,20),waterMat)
  ripple.name='洗手池 · 涟漪';ripple.rotation.x=-pi/2
  ripple.position.set(sink.x,.981,sink.z)
  water.add(stream,ripple)
  function setWater(on){stream.visible=ripple.visible=Boolean(on)}
  function update(seconds){
    if(!stream.visible)return
    stream.scale.x=1+.084*Math.sin(seconds*31)
    ripple.scale.setScalar(1+(seconds*2.6%1)*2.56)
  }
  setWater(false)
  return {colliders,sink,setWater,update}
}
