// Local X is right when entering, -Z is ahead. The roots exactly coincide with the exterior shells.
export const teaching={id:'teach',x:89,z:-98,a:-.929,y:3.405,dy:3.85}
export const branch={id:'library',x:83.54+16*Math.cos(.569),z:1.67-16*Math.sin(.569),a:-.569-Math.PI/2,y:.98,dy:3.93}
export function world(f,x,z){
  return [f.x+x*Math.cos(f.a)-z*Math.sin(f.a),f.z+x*Math.sin(f.a)+z*Math.cos(f.a)]
}
export function local(f,x,z){
  x-=f.x;z-=f.z
  return [x*Math.cos(f.a)+z*Math.sin(f.a),z*Math.cos(f.a)-x*Math.sin(f.a)]
}
export function landing(f,x,z,level=0,yaw=0,pitch=0){
  return [...world(f,x,z),yaw-f.a,pitch,f.y+level*f.dy]
}
export const rooms=[
  ['101','103','105','110'],['207','208','211','210'],['307','308','311','315'],
  ['407','409','研讨室','自习室'],['503','508','513','517'],['602','605'],['704','自习室']
]
export const floorNames=['1F','夹层','2F','3F','4F','5F','6F','7F','8F']
export function where(x,y,z){
  for(let f of [teaching,branch]){
    const [u,v]=local(f,x,z),a=Math.abs(u),edu=f===teaching
    const n=Math.max(0,Math.round((y-f.y)/f.dy))
    if(y<f.y-.31)continue
    if(edu){
      if(v< -7.85||a>28.51||v>(a<8.74?6.02:a<17.7?6.01:22.13))continue
      let title='教学楼',area=v< -3&&a<5?'楼梯':v>7.8&&a>17.6?(u<0?0:3):u< -6.95&&v<1.7?1:u>6.95&&v<1.7?2:null
      if(n>4&&v>1.7)area=u<0?0:1
      let place=typeof area==='number'?rooms[n]?.[area]:area
      if(place)title=place+(/^\d+$/.test(place)?' 教室':'')
      else if(a<7)title=n?'教学楼':'教学门厅'
      else title='教学走廊'
      return {f,n,u,v,title,level:(n+1)+'F'}
    }
    if(a>14.1||v< -44.2||v>(a<7.3?1.53:-.08))continue
    return {f,n,u,v,title:a<8&&v< -10&&v> -32?'图书馆中庭':'图书馆',level:floorNames[n]}
  }
  return null
}
