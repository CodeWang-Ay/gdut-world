// Local +x runs along the fence and +z points into the district.
// The gate centres are also waypoints, so the road, sign and GPS agree.
export function entrance(key,name,avenue,center,dx,dz,depth,region='east',half=5){
  const [x,z]=center,length=Math.hypot(dx,dz),u=dx/length,v=dz/length
  const world=(t,d)=>[x+u*t-v*d,z+v*t+u*d]
  const local=(a,b)=>[(a-x)*u+(b-z)*v,(b-z)*u-(a-x)*v]
  const posts=[world(-half,0),world(half,0)]
  const prefix={east:'东区',west:'西区',culture:'体育区',teaching:'教学区与实验区',leisure:''}[region]
  return {key,name,avenue,center,world,local,posts,depth,region,half,label:prefix+name,yaw:-Math.atan2(dz,dx)}
}

export const northGate=entrance('northGate','北门','大学城内环西路',[1043.5,27.525],10,.19,20)
export const northeastWidth=12
export const northeastGate=entrance('eastEntry','东北门','大学城广工一路',[1186,28+118*272/270],270,272,11,'east',northeastWidth/2+1)
export const northeastBooth={x:northeastGate.half+2.5,z:1.65,w:5.2,d:3.7}
// 广工二路 is itself playable. Its intersection with 东苑二横路
// lies just outside the West gate but still inside the map boundary.
export const eastWestGate=entrance('eastWestGate','西门','大学城广工二路',[785.5,232.5],1,-17,0)
export const eastGates=[northGate,northeastGate,eastWestGate]
