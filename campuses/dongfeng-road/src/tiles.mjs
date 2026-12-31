import * as T from 'three'
import {isRoom,daylight} from './daylight.mjs'

// Preserve the original building groups for export and measuring. The walking
// camera shares their vertex buffers, with indices grouped into smaller bounds.
export function walkTiles(camp){
 const root=new T.Group()
 const pt=new T.Vector3()
 const lights=typeof document==='undefined'?null:daylight(camp)
 for(const obj of camp.children){
   if(isRoom(obj.name)){
     const mesh=new T.Mesh(obj.geometry,lights?.[obj.name.startsWith('馆')?'library':'teach']||obj.material)
     mesh.userData.range=61
     mesh.userData.indoor=true
     mesh.name=obj.name
     root.add(mesh)
     continue
   }
   const src=obj.geometry,ids=src.index.array,pos=src.attributes.position.array
   const bins=new Map()
   for(let i=0;i<ids.length;i+=3){
     const a=ids[i]*3,b=ids[i+1]*3,c=ids[i+2]*3
     const x=pos[a],y=pos[a+1],z=pos[a+2]
     const small=Math.max(Math.abs(x-pos[b]),Math.abs(y-pos[b+1]),Math.abs(z-pos[b+2]),
       Math.abs(x-pos[c]),Math.abs(y-pos[c+1]),Math.abs(z-pos[c+2]))<.75
     const u=Math.floor((x+pos[b]+pos[c])/126), v=Math.floor((z+pos[b+2]+pos[c+2])/126)
     const key=u+v*256+(small?65536:0)
     let bin=bins.get(key)
     if(!bin){bin={indices:[],bounds:new T.Box3(),small};bins.set(key,bin)}
     bin.indices.push(ids[i],ids[i+1],ids[i+2])
     for(let j=i;j<i+3;j++)bin.bounds.expandByPoint(pt.fromArray(pos,ids[j]*3))
   }
   for(const {bounds,indices,small} of bins.values()){
     const g=new T.BufferGeometry()
     for(const [k,a] of Object.entries(src.attributes))g.setAttribute(k,a)
     g.setIndex(indices)
     g.boundingBox=bounds
     g.boundingSphere=bounds.getBoundingSphere(new T.Sphere())
     const mesh=new T.Mesh(g,obj.material)
     mesh.castShadow=mesh.receiveShadow=true
     mesh.userData.range=small?142:436
     root.add(mesh)
   }
 }
 let prev=new T.Vector3(Infinity,0,Infinity)
 function refresh(position){
    if(prev.distanceToSquared(position)<25)return
    prev.copy(position)
    for(let mesh of root.children){
      const d=mesh.geometry.boundingSphere.distanceToPoint(position)
      mesh.visible=d<mesh.userData.range
      mesh.renderOrder=mesh.userData.indoor?-4:Math.floor(Math.max(0,d)/12)
    }
 }
 return {root,refresh}
}
