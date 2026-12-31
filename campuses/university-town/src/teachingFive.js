import * as T from 'three'
import {paint} from './materials.js'

const green=0x36594b,rail=0x405e55,stone=0xe3dac0
function lettering(group,roof){
  const map=typeof document==='undefined'?null:paint(768,256,(c)=>{
    c.font='900 224px "PingFang SC","Microsoft YaHei",sans-serif'
    c.textAlign='center';c.textBaseline='middle'
    c.shadowColor='#372b17';c.shadowOffsetY=6;c.shadowOffsetX=4
    c.fillStyle='#ffe397';c.fillText('教',194,136);c.fillText('5',555,136)
  })
  const material=new T.MeshBasicMaterial({map,alphaTest:.38,color:map?0xffffff:0xffdf96})
  const plane=new T.PlaneGeometry(3.76,1.29)
  for(const [x,z,yaw] of [[1027.68,634.05,0],[1025.06,631.55,-Math.PI/2]]){
    const mesh=new T.Mesh(plane,material)
    mesh.name='教 5 · 屋顶楼号'
    mesh.position.set(x,roof-.05,z);mesh.rotation.y=yaw
    group.add(mesh)
  }
}

// Southwest stair tower. The switchbacks and gates share valleyStairs geometry.
export function teachingFive(k,roof){
  const {box,out,line,solid}=k
  function fence(x,z,u,v,y){
    const n=Math.ceil(Math.hypot(u-x,v-z)/2.5)
    for(let i=0;i<=n;i++){
      const t=i/n
      box(rail,x+(u-x)*t,y+.51,z+(v-z)*t,.064,1.03,.064)
    }
    for(const dy of [.26,.49,.72,.99])line(rail,[x,y+dy,z],[u,y+dy,v],.037)
  }
  for(const x of [1025.62,1028.1,1034.85]){
    out(stone,x,(roof-.4)/2,633.34,.54,roof-.4,.54)
    solid(x,633.34,.54,.54)
  }
  // Keep the ground gallery open up to the first flight.
  solid(1031.42,631.68,7.42,3.64)
  // Cast walls with real square openings, set behind the west handrail.
  for(const [y,a,b,holes] of [
    [4,621,629.44,[[622.3,1.46,.9,1.38],[625.12,2.38,.78,.78],[628,2.04,1.42,1.61]]],
    [8,616,626,[[619,1.6,1,1.1],[622,2.33,.72,.8],[624.5,2,1.18,1.27]]],
    [12,622.7,626,[[624.55,2.2,.75,.85]]],[12,614.4,619,[]]
  ]){
    const panel=(l,r,h=3.65,cy=1.825)=>out(stone,1025.76,y+cy,(l+r)/2,.37,h,r-l)
    let left=a
    for(const [z,cy,w,h] of holes){
      panel(left,z-w/2)
      const base=cy-h/2,top=cy+h/2
      panel(z-w/2,z+w/2,base,base/2)
      panel(z-w/2,z+w/2,3.65-top,(3.65+top)/2)
      left=z+w/2
    }
    panel(left,b)
  }
  for(let y=4;y<roof;y+=4){
    fence(1025.16,630,1025.16,614.1,y)
    box(green,1025.28,y-.18,622,.24,.4,16)
    box(green,1026.55,y-.18,629.92,3.1,.4,.24)
  }
  box(green,1030.34,roof-.34,631.8,10.44,.69,4.32)
  fence(1025.21,633.88,1035.47,633.88,roof)
  fence(1025.21,633.88,1025.21,629.68,roof)
  fence(1035.47,633.88,1035.47,629.68,roof)
  box(green,1025.05,roof-.17,621.8,.2,.52,15.8)
  fence(1025.12,629.69,1025.12,614.05,roof)
  box(green,1073.8,roof-.17,630.03,76.4,.52,.2)
  fence(1035.6,630.06,1111.94,630.06,roof)
  lettering(k.group,roof)
  k.cyl(rail,1025.21,roof+1.33,633.88,.065,.78,.065)
  box(0xcecdc3,1025.21,roof+1.7,634.02,.19,.16,.39)
  k.ell(0x304348,1025.21,roof+1.62,634.17,.14,.14,.14)
  // Warm lobby glazing and the small blue wayfinding plate on the pier.
  for(let j=0;j<10;j++){
    const z=615.91+j*1.11
    box(j<6?0xffdf98:0x2e5260,1026.96,1.68,z,.05,3.24,1.1)
    box(0x293a37,1026.91,1.68,z-.55,.08,3.29,.062)
  }
  for(const y of [.15,2.66,3.32])box(0x293a37,1026.91,y,620.9,.09,.075,11.1)
  box(0x235681,1025.33,2.15,633.34,.06,.96,.36)
  const plate=typeof document==='undefined'?null:paint(128,384,c=>{
    c.fillStyle='#235681';c.fillRect(0,0,128,384)
    c.fillStyle='#ffffff';c.textAlign='center';c.font='bold 82px sans-serif'
    for(const [i,ch] of [...'教五↘'].entries())c.fillText(ch,64,105+i*112)
  })
  const guide=new T.Mesh(new T.PlaneGeometry(.34,.93),new T.MeshBasicMaterial({map:plate}))
  guide.rotation.y=-Math.PI/2;guide.position.set(1025.295,2.15,633.34)
  k.group.add(guide)
  for(const x of [1031.8,1032.97,1037.3,1038.47]){
    const z=x<1035?633.15:627.91
    box(0xdcd9c9,x,.53,z,1.08,.88,.53)
    for(const [r,color] of [[.35,0x455150],[.28,0x748080],[.12,0x394642]])
      k.cyl(color,x-.12,.54,z+.3+(1-r)*.11,r*1.8,.04,r*1.8,0,Math.PI/2)
    solid(x,z,1.08,.53)
  }
  // Meet the west forecourt without carrying the red path across the cycle lane.
  k.floor([[1025,634],[1031,634],[1035,636],[1035,637],[1025,637]],.056,'#af8272')
}
