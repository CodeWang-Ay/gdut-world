import * as T from 'three'
import {hallKit} from './campusHallKit.js'
import {archHalfWidth,stoneArch} from './stoneArchPlan.js'
import {gardenArches} from './libraryGardenPlan.js'

export const inletBridges=[
  stoneArch('西湾石拱桥',[979.6,1128.25,.064],[989.2,1146.7,.064],3.92),
  stoneArch('知行亭南石拱桥',[1088.25,1091.34,.285],[1104,1138.55,.108],4.65)
]
export const lakeArches=[...inletBridges,...gardenArches]
export function inletHeight(x,z,r=0){
  if(z<766||z>1149||x<977||x>1136||(z>853&&z<1089))return
  for(const bridge of lakeArches){
    const t=bridge.along(x,z),side=Math.abs(bridge.side(x,z))
    if(Math.abs(t)>bridge.half||side>archHalfWidth+r)continue
    if(Math.abs(t)<bridge.half-.83+r&&side>archHalfWidth-.28-r)return null
    if(side<=archHalfWidth)return bridge.deck(t)
  }
}

export function bridgeBlocksBoat(x,z,r){
  for(const bridge of lakeArches){
    if(Math.abs(bridge.side(x,z))>archHalfWidth+.1+r)continue
    const t=Math.abs(bridge.along(x,z))
    if(t<=bridge.half+r&&bridge.soffit(t+r)<2.4)return true
  }
  return false
}

export function buildInletBridges(scene){
  buildStoneArches(scene,inletBridges)
}

export function buildStoneArches(scene,arches){
  for(const {name,x,z,dx,dz,half,deck,soffit} of arches){
    const k=hallKit(scene,name,x,z)
    k.group.rotation.y=-Math.atan2(dz,dx)
    // One closed vault with a darker intrados and dressed stones
    // projecting from both faces. All strips share the same stations.
    const positions=[],colors=[],tint=new T.Color()
    function quad(color,a,b,c,d){
      tint.setHex(color)
      positions.push(...a,...b,...c,...a,...c,...d)
      for(let i=0;i<6;i++)colors.push(tint.r,tint.g,tint.b)
    }
    const bays=2*Math.ceil(half/1.85),count=bays*4,w=archHalfWidth
    const station=i=>half*(2*i/count-1)
    for(let i=0;i<count;i++){
      const a=station(i),b=station(i+1),y=deck(a),h=deck(b),l=soffit(a),r=soffit(b)
      quad(i%3===0?0xd4c9b4:0xdecfbb,[a,y,-w],[a,y,w],[b,h,w],[b,h,-w])
      quad(0x887e70,[a,l,w],[a,l,-w],[b,r,-w],[b,r,w])
      for(const side of [-1,1]){
        const s=w*side
        quad(0xad9e88,[a,l,s],[a,y,s],[b,h,s],[b,r,s])
        if(l>-.32||r>-.32){
          const outer=s+side*.066
          const col=[0xe3d7c1,0xd6c8ae,0xddceb3,0xeee1c9][i%4]
          quad(col,[a,l,outer],[a,l+.43,outer],[b,r+.43,outer],[b,r,outer])
          for(const d of [0,.43])quad(d?0xf3ead6:0x978b77,[a,l+d,s],[a,l+d,outer],[b,r+d,outer],[b,r+d,s])
        }
      }
    }
    for(const t of [-half,half])quad(0x998c78,[t,-.32,-w],[t,deck(t),-w],[t,deck(t),w],[t,-.32,w])
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geo.computeVertexNormals()
    const vault=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
    vault.name=name+' · 拱券'
    vault.castShadow=vault.receiveShadow=true
    k.group.add(vault)
    // Capped limestone posts, coping, and two dark bronze rails.
    for(const side of [-1,1]){
      const s=side*(w-.15),end=half-.96
      for(let i=0;i<=bays;i++){
        const a=end*(2*i/bays-1),y=deck(a),large=i===0||i===bays||i===bays/2
        const size=large?.255:.18
        k.out(0xded4c1,a,y+.48,s,size,1.21,size)
        k.out(0xf5e9d3,a,y+1.09,s,size+.085,.09,size+.085)
        if(large)k.ell(0xe6dbc6,a,y+1.21,s,.19,.21,.19)
        if(i===bays)continue
        const b=a+2*end/bays,h=deck(b)
        for(const d of [.43,.68])k.line(0x665347,[a,y+d,s],[b,h+d,s],.034)
        const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),Math.atan2(h-y,b-a))
        for(const d of [0,.96])k.out(d?0xf2e6cd:0xc9bba6,(a+b)/2,(y+h)/2+d,s,
          Math.hypot(b-a,h-y)+.03,d?.116:.29,d?.16:.27,q)
        for(const t of [.25,.5,.75])k.out(0x78604a,a+t*(b-a),y+t*(h-y)+.53,s,.04,.82,.04)
      }
    }
    k.finish()
  }
}
