import {landmarks} from './landmarks.mjs'
export const teaching=landmarks.find(f=>f.id==='teaching'),branch=landmarks.find(f=>f.id==='library')
export function world(f,x,z){
  return [f.x+x*Math.cos(f.a)-z*Math.sin(f.a),f.z+x*Math.sin(f.a)+z*Math.cos(f.a)]
}
export function local(f,x,z){
  x-=f.x;z-=f.z
  return [x*Math.cos(f.a)+z*Math.sin(f.a),z*Math.cos(f.a)-x*Math.sin(f.a)]
}
export function landing(f,x,z,level=0,yaw=0,pitch=0){
  return [...world(f,x,z),yaw-f.a,pitch,(f.base??0)+level*(f.dy??0)]
}
export const libraryUses=['中庭花园','作品展区','设计工作室','综合书库','设计学科共享空间','自习区','档案展区','档案展区']
export const roomName=(n,s)=>String(n+1)+(s===1?'08':'05')
export function where(x,y,z){
  for(const f of [teaching,branch]){
    const [u,v]=local(f,x,z)
    if(Math.abs(u)>f.w/2||Math.abs(v)>f.d/2||y>f.base+f.dy*f.floors)continue
    const n=Math.min(f.floors-1,Math.max(0,Math.round((y-f.base)/f.dy)))
    let title
    if(f===teaching){
      title=v>3&&Math.abs(u)>5?roomName(n,Math.sign(u))+' 教室':v< -5&&Math.abs(u)<5?'七号楼楼梯':n?'七号楼走廊':'七号楼门厅'
    }else{
      title=Math.abs(u)<10.5&&Math.abs(v)<10?'图书馆中庭':libraryUses[n]
    }
    return {f,n,u,v,title,level:(n+1)+'F'}
  }
  return null
}
