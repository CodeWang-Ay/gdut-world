import * as T from 'three'

// MeshBasicMaterial combines the baked room colours with a second UV set.
// Project along the room's own axes so the window stays at z=2.14 on both
// rows, even in the north dorms with their different building scales.
export function prepareRoomSurface(geo,mat){
  if(mat.userData.fixed||mat.userData.roomLight)return
  mat.userData.roomLight='surface'
  const p=geo.attributes.position,uv=new Uint16Array(p.count*2)
  for(let i=0;i<p.count;i++){
    uv[2*i]=Math.round(65535*T.MathUtils.clamp(.5+p.getX(i)/4.7,0,1))
    uv[2*i+1]=Math.round(65535*T.MathUtils.clamp(p.getZ(i)/8.1,0,1))
  }
  geo.setAttribute('uv1',new T.BufferAttribute(uv,2,true))
  mat.lightMapIntensity=Math.PI
}

// Four tiny, immutable maps shared by every room. A switch only changes a
// texture reference, preserving each resident's bed and desk colours.
const maps=new Map()
function roomMap(on,night){
  const key=2*Number(night)+Number(on)
  if(maps.has(key))return maps.get(key)
  const w=48,h=84,data=new Uint8Array(w*h*4)
  const {smoothstep}=T.MathUtils
  const outside=night?[98,119,149]:[255,255,255]
  const ambient=on?(night?[255,245,231]:[255,255,255]):night?[44,58,82]:[106,123,146]
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const x=Math.abs((i+.5)/w-.5)*4.7,z=(j+.5)*8.1/h
    const balcony=1-smoothstep(z,2.03,2.45)
    const daylight=(1-smoothstep(z,1.95,5.95))*(1-.22*smoothstep(x,.66,2.3))
    const exposure=Math.max(balcony,on?0:daylight)
    const k=(j*w+i)*4
    for(let c=0;c<3;c++)data[k+c]=Math.round(T.MathUtils.lerp(ambient[c],outside[c],exposure))
    data[k+3]=255
  }
  const map=new T.DataTexture(data,w,h)
  map.channel=1
  map.colorSpace=T.SRGBColorSpace
  map.magFilter=map.minFilter=T.LinearFilter
  map.needsUpdate=true
  maps.set(key,map)
  return map
}

export function setRoomLight(group,on,night=false){
  const map=roomMap(on,night)
  for(const {material} of group.children){
    switch(material?.userData?.roomLight){
      case 'surface':material.lightMap=map;break
      case 'lamp':material.color.set(on?0xffffff:night?0x34415a:0x8894a3);break
      case 'screen':material.color.set(on?0xffffff:night?0x667994:0xa0b1c5);break
      case 'switch':material.color.set(on?0x48d597:0xffa455);break
    }
  }
}
