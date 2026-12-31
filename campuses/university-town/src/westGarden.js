import * as T from 'three'
import {boxKit,paint} from './materials.js'

// The view across the west lane from the fifth-floor drying terrace.
export function buildWestGarden(group,trees){
  const garden=new T.Group(),glow=new T.Group()
  garden.name='东八西侧 · 林荫步道'
  glow.name='西侧 · 夜间灯晕'
  garden.add(glow)
  group.add(garden)
  const {box:b,line,done}=boxKit(garden)
  const trim=new T.MeshLambertMaterial({color:0xe9e5d6})
  const tube=new T.MeshLambertMaterial({color:0xf6f4e4})
  const dark='#354b50',stone='#b7ac99',metal='#90a3a5'

  // Instanced light pools on the render surfaces. These do not add lights
  // to the shader used by the rest of the campus.
  const wash=paint(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,63)
    for(const [t,a] of [[0,1],[.32,.64],[.7,.16],[1,0]])g.addColorStop(t,'rgba(255,255,255,'+a+')')
    c.fillStyle=g;c.fillRect(0,0,128,128)
  })
  const pools=[],tmp=new T.Object3D()
  function pool(x,y,z,w,h,nx,ny,nz,color,amount){
    tmp.position.set(x,y,z)
    tmp.scale.set(w,h,1)
    tmp.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(nx,ny,nz))
    tmp.updateMatrix()
    pools.push([tmp.matrix.clone(),new T.Color(color).multiplyScalar(amount)])
  }

  // The near crown frames the left side of the view. Leave a clear gap
  // between this tree and the ones already planted at the road junction.
  b(stone,-52.48,-.018,20.05,5.07,.12,47.2)
  b('#73814b',-51.37,.073,20.1,2.16,.092,45.76)
  for(let i=0;i<38;i++){
    const z=-2.42+i*1.217
    b(trim,-50.08,.059,z,.19,.164,1.205)
    b(trim,-52.53,.067,z,.115,.122,1.205)
  }
  for(const [z,h,seed] of [[14.64,17.62,497],[23.5,14.8,732],[30.5,16.6,431],[38.7,13.9,672]])
    trees.push({x:-51.24,z,h,seed,whitewash:true,pale:true})
  trees.push({x:-53.41,z:1.31,h:7.14,seed:351,whitewash:true})

  const flare=paint(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    for(const [r,v] of [[0,'#fffef8'],[.05,'#fff6da'],[.12,'#ffc571ac'],[.29,'#ff923c48'],[.63,'#fa742a13'],[1,'#fa652200']])
      g.addColorStop(r,v)
    c.fillStyle=g;c.fillRect(0,0,128,128)
  })
  const halo=new T.SpriteMaterial({map:flare,blending:T.AdditiveBlending,depthWrite:false,fog:false})
  for(const z of [12.28,24.29,36.14]){
    const x=-50.57
    line(metal,[x,.08,z],[x,11.02,z],.071)
    line(dark,[x,.09,z],[x,.69,z],.145)
    line(metal,[x,10.89,z],[x+.41,11.34,z],.052)
    line(metal,[x+.41,11.34,z],[x+1.56,11.52,z],.052)
    b(metal,x+1.62,11.504,z,.89,.105,.41)
    b(tube,x+1.65,11.428,z,.807,.077,.36)
    const spark=new T.Sprite(halo)
    spark.position.set(x+1.94,11.686,z)
    spark.scale.set(4.15,4.15,1)
    glow.add(spark)
    pool(-47.4,.022,z,11.36,15.42,0,1,0,0xff9e55,.49)
    pool(-51.06,.133,z,3.16,9.8,0,1,0,0xffb976,.25)
  }
  const light=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({
    map:wash,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false
  }),pools.length)
  pools.forEach(([matrix,col],i)=>{light.setMatrixAt(i,matrix);light.setColorAt(i,col)})
  light.name='路面灯光'
  glow.add(light)
  done()
  function setNight(on){
    if(glow.visible===on)return
    glow.visible=on
    trim.emissive.setHex(on?0x554c3d:0)
    tube.emissive.setHex(on?0xfff3c3:0)
  }
  setNight(false)
  return {setNight}
}
