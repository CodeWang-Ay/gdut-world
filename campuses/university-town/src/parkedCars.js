import * as T from 'three'
import {parts,patch,shadow,clearCoat} from './vehicleParts.js'

// Store poses in the parent street's coordinate system until all local
// transforms have been applied. The fleet owns both rendering and collision.
export function parkCar(group,{x,z,y=0,yaw=0,color,id}){
  const record={x,z,y,yaw,color,id}
  const cars=group.userData.parkedCars??=[]
  cars.push(record)
  return record
}

// Half width, length, roof, axles, tyre, windscreen foot / top, rear glass top / foot.
const shapes={
  a5:  [.925,4.765,1.39,-1.497,1.329,.331,-1.06,-.29,.74,1.87],
  m4:  [.94,4.765,1.38,-1.497,1.329,.335,-1.04,-.30,.64,1.75],
  su7: [.982,4.997,1.45,-1.524,1.476,.36,-1.23,-.34,.68,2.04],
  e300:[.94,4.949,1.48,-1.627,1.334,.348,-1.19,-.42,.87,1.68],
  mx5: [.838,3.97,1.23,-1.19,1.075,.284,-.84,-.32,.8,1.03],
  ae86:[.813,4.205,1.33,-1.23,1.17,.287,-.93,-.27,.69,1.78],
  fsae:[.77,3.52,1.1,-.82,.82,.23]
}
const white=0xffffff,black=0x171b21,glass=0x293d50,silver=0xbac7d1,red=0xb41321
const {PI,cos,sin}=Math

function wheel(trim,s,x,z,r){
  const width=r*.68,y=r
  trim.add(new T.CylinderGeometry(r,r,width,16,1,true),black,s*(x-width/2),y,z,[0,0,PI/2])
  trim.add(new T.CircleGeometry(r,16),black,s*x,y,z,[0,s*PI/2,0])
  trim.add(new T.CircleGeometry(r,16),black,s*(x-width),y,z,[0,s*PI/2,0])
  trim.add(new T.RingGeometry(r*.65,r*.727,16),silver,s*(x+.004),y,z,[0,s*PI/2,0])
  for(let i=0;i<5;i++){
    const a=i*PI*2/5
    trim.add(new T.PlaneGeometry(r*.182,r*.72),silver,
      s*(x+.006),y+r*.32*cos(a),z+r*.32*sin(a),[a,s*PI/2,0])
  }
}

function formula(paint,trim){
  paint.box(white,0,.32,-.56,.32,.27,2.62,0,[.07,0,0])
  paint.box(white,0,.31,.26,1.07,.4,1.12)
  trim.box(black,0,.1,.21,1.14,.055,1.25)
  trim.box(black,0,.5,.14,.54,.14,.89)
  trim.box(black,0,.73,.38,.28,.36,.15,0,[.17,0,0])
  trim.box(black,0,.13,-1.74,1.52,.085,.45)
  trim.box(black,0,.94,1.28,1.12,.17,.4,0,[.18,0,0])
  trim.box(black,0,.41,.89,.59,.41,.34)
  trim.box(red,0,.29,1.072,.1,.08,.025)
  for(const s of [-1,1]){
    trim.box(black,s*.12,.22,-1.71,.052,.26,.14)
    trim.box(black,s*.392,.339,-.303,.268,.249,.022)
    paint.box(white,s*.39,.535,.22,.298,.096,1.039)
    trim.line(silver,[s*.19,.53,.45],[0,1.08,.55],.034)
    trim.line(silver,[s*.24,.45,.96],[0,1.08,.55],.026)
    trim.line(black,[s*.32,.24,.64],[s*.37,.94,1.28],.044)
    paint.box(white,s*.746,.17,-1.74,.034,.23,.47)
    paint.box(white,s*.564,.9,1.28,.037,.49,.52)
    for(const z of [-.82,.82])trim.line(black,[0,.27,z],[s*.69,.23,z],.042)
  }
}

function coachwork(id,paint,trim){
  const [w,length,h,front,rear,r,a,b,c,d]=shapes[id]
  const end=length/2,open=id==='mx5',classic=id==='ae86',ev=id==='su7'
  const sill=h*.64,roof=h-.04,foot=w*.92,top=w*.74
  // Cross sections at the corners and along both wheel arches.
  const sections=[[-end,.68,sill*.77,.21],[-end+.14,.91,sill*.84,.17]]
  for(const z of [front,rear]){
    for(let i=0;i<=8;i++){
      const t=PI*(i-1)/6
      const dz=i===0?-1:i===8?1:-cos(t),gap=r+.038
      const flare=1-.028*dz*dz
      sections.push([z+dz*gap,flare,z<0?sill*(.94+dz*.035):sill,i===0||i===8?.16:r+sin(t)*gap])
    }
  }
  sections.push([end-.16,.93,sill,.17],[end,.74,sill*.94,.21])
  const n=sections.length-1
  for(const s of [-1,1]){
    // Separate ribbons give the belt crease and the lower rocker a hard edge.
    for(let j=0;j<3;j++)patch(paint,j===0?0xd9d9d9:white,n,1,(u,v)=>{
      const [z,width,y,low]=sections[Math.round(u*n)],k=j+v
      return [s*w*width*[.956,1,.91,0][k],[low,y-.048,y+.02,y+.049][k],z]
    })
    trim.box(black,s*w*.93,.19,(front+rear)/2,.049,.096,rear-front-r*2-.1)
    if(classic)trim.box(black,s*w*.951,.42,0,.023,.124,rear-front-r*2-.1)
    paint.box(white,s*(w+.022),sill+.06,a+.3,.201,.094,.131,0,[0,s*.17,0])
    trim.box(black,s*(w+.022),sill+.063,a+.367,.175,.069,.018,0,[0,s*.17,0])
    for(const z of id==='e300'||ev||id==='a5'?[.09,1.07]:[.45])
      trim.box(silver,s*w*.966,sill-.138,z,.018,.03,.163)
    // The outer tips of each lamp follow the wrap of the bumper corners.
    for(const [dir,center,tint,strip] of [[-1,.68,0x53616f,0xecfdff],[1,.8,red,0xff6355]]){
      const edge=sections[dir>0?n:0][1]
      for(const band of [false,true])patch(trim,band?strip:tint,2,1,(u,v)=>{
        const x=[.42,edge,.9][2*u],y=center+.052*u+(v-.5)*(band?.032:classic?.09:.128)
        return [s*w*x,sill*y,dir*(end+(band?.016:.012)-(u===1?.121:0))]
      })
    }
    trim.box(black,s*w*.6,sill*.39,-end+.005,.254,.105,.061,0,[0,s*.168,0])
  }
  for(const s of [-1,1]){
    const [z,width,y,low]=sections[s===1?n:0]
    patch(paint,white,2,1,(u,v)=>[w*width*(2*u-1)*(v?1:.956),v?y+(u===.5?.049:.02):low,z])
    trim.box(black,0,.197,z-s*.02,w*1.37,.085,.125)
    trim.box(ev?0x80d796:0x254b8e,0,s<0?.39:.52,z+s*.051,.426,.123,.015)
  }
  if(id==='m4')for(const s of [-1,1])trim.box(black,.218*s,.47,-end,.39,.442,.093)
  else trim.box(black,0,ev||open?.35:.461,-end,.824,ev||open?.171:.346,.084)
  if(!ev&&!open&&id!=='m4')for(const y of [.487,.552,.612]){
    trim.box(id==='e300'?silver:0x454c55,0,y,-end-.044,.779,.016,.008)
  }
  if(id==='m4'){
    for(const s of [-1,1])for(let i=1;i<5;i++)
      trim.box(0x424953,s*.082*i,.47,-end-.047,.014,.4,.008)
    trim.box(black,0,sill+.076,end-.161,1.524,.05,.123)
  }
  if(ev||id==='a5')trim.box(red,0,sill*.823,end+.011,w*1.47,.053,.028)
  // Continuous glazing, a crowned roof and separate A/C pillars.
  const section=(bottom,upper,t,s)=>[s*(foot+(top-foot)*t),sill+t*(roof-sill),bottom+t*(upper-bottom)]
  for(const [bottom,upper] of open?[[a,b]]:[[a,b],[d,c]]){
    patch(trim,glass,4,1,(u,t)=>{
      const [x,y,z]=section(bottom,upper,t,2*u-1)
      return [x,y+.04*(1-(2*u-1)**2),z]
    })
    for(const s of [-1,1])paint.line(white,section(bottom,upper,0,s),section(bottom,upper,1,s),.044,.037,6)
  }
  if(open){
    trim.line(black,[-top,roof,b],[top,roof,b],.042)
    trim.box(black,0,sill+.05,.25,1.39,.07,1.29)
    for(const s of [-1,1]){
      trim.box(0x895038,s*.356,.94,.52,.41,.287,.159,0,[.23,0,0])
      trim.box(black,s*.356,1.09,.58,.26,.21,.14)
    }
    return
  }
  patch(ev||id==='m4'?trim:paint,ev||id==='m4'?0x1c2934:white,4,1,
    (u,v)=>[(2*u-1)*top,roof+.04*(1-(2*u-1)**2),b+(c-b)*v])
  for(const s of [-1,1]){
    patch(trim,glass,1,1,(u,v)=>section(a+(d-a)*u,b+(c-b)*u,v,s))
    trim.line(black,section(a,b,1,s),section(d,c,1,s),.031,.031,5)
    trim.line(silver,section(a,b,0,s),section(d,c,0,s),.014,.014,5)
    const post=id==='m4'||classic?.55:.24
    trim.line(black,section(post,post,0,s),section(post,post-.052,1,s),.052,.047,6)
  }
}

// One tinted shell and one fixed-colour detail mesh per model. No interiors,
// moving parts or independent lighting rigs for vehicles waiting in bays.
function templates(id){
  const group=new T.Group(),paint=parts(group,'车漆'),trim=parts(group,'车窗与车轮')
  const [w,,,front,rear,r]=shapes[id]
  for(const s of [-1,1])for(const z of [front,rear])wheel(trim,s,w,z,r)
  if(id==='fsae')formula(paint,trim)
  else coachwork(id,paint,trim)
  const shell=paint.finish(),details=trim.finish()
  for(const mesh of [shell,details]){
    mesh.material.side=T.DoubleSide
    clearCoat(mesh,mesh===shell?.83:.5)
  }
  return [shell,details]
}

export function renderParkedCars(scene,records){
  const group=new T.Group(),batches=new Map(),pose=new T.Object3D(),paint=new T.Color()
  group.name='校园 · 停放汽车'
  scene.add(group)
  const shade=shadow(new T.Group(),1,1)
  shade.geometry.rotateX(-PI/2)
  function batch(id,list){
    if(!batches.has(id))batches.set(id,{sources:id==='shadow'?[shade]:templates(id),meshes:[]})
    const item=batches.get(id)
    if(!item.meshes.length||item.meshes[0].instanceMatrix.count<list.length){
      for(const mesh of item.meshes){group.remove(mesh);mesh.dispose()}
      const capacity=Math.max(4,2**Math.ceil(Math.log2(list.length)))
      item.meshes=item.sources.map(source=>{
        const mesh=new T.InstancedMesh(source.geometry,source.material,capacity)
        mesh.name=id+' · '+source.name
        // The lake only caches stationary batches in its reflection.
        mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
        mesh.receiveShadow=id!=='shadow'
        group.add(mesh)
        return mesh
      })
    }
    const meshes=item.meshes
    list.forEach(({x,y=0,z,yaw=0,pitch=0,roll=0,color,id:model},i)=>{
      pose.position.set(x,y,z)
      pose.rotation.set(pitch,yaw,roll,'YXZ')
      if(id==='shadow'){
        const [w,length]=shapes[model]??shapes.a5
        pose.scale.set(w*3.42,1,length*1.39)
        pose.translateY(.016)
      }else{
        pose.scale.set(1,1,1)
        meshes[0].setColorAt(i,paint.set(color??white))
      }
      pose.updateMatrix()
      for(const mesh of meshes)mesh.setMatrixAt(i,pose.matrix)
    })
    for(const mesh of meshes){
      mesh.visible=true
      mesh.count=list.length
      mesh.instanceMatrix.needsUpdate=true
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
      mesh.computeBoundingSphere()
    }
  }
  function redraw(next){
    for(const {meshes} of batches.values())for(const mesh of meshes){mesh.visible=false;mesh.count=0}
    const byModel=new Map()
    for(const record of next){
      const id=Object.hasOwn(shapes,record.id)?record.id:'a5'
      if(!byModel.has(id))byModel.set(id,[])
      byModel.get(id).push(record)
    }
    for(const [id,list] of byModel)batch(id,list)
    if(next.length)batch('shadow',next)
  }
  redraw(records)
  return redraw
}
