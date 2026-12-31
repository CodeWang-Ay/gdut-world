// Each descent ends looking across the forecourt or water towards the
// landmark's main facade. Distances are in metres in the campus model.
const shots={
  longdong:{site:'教学大楼',target:[104,13,-87],yaw:54,tilt:27,distance:142},
  'dongfeng-road':{site:'七号楼',target:[-36,20,-1],yaw:25,tilt:23,distance:130},
  shahe:{site:'科技园主楼',target:[82,10,19],yaw:-16,tilt:23,distance:132},
  panyu:{site:'学院牌坊',target:[55,5,-18],yaw:-57,tilt:36,distance:81},
  jieyang:{site:'环形图书馆',target:[27,12,254],yaw:157,tilt:33,distance:178}
}

const rad=Math.PI/180
const clamp=t=>Math.max(0,Math.min(1,t))

export function arrivalPose(id,progress,aspect){
  const shot=shots[id],t=clamp(progress)
  const wide=clamp((aspect-.55)/.9),turn=t*t*(3-2*t)
  // Ease out in log distance so the foreground slows down with the sky.
  const approach=1-(1-t)**2.5
  const distance=shot.distance*(1.3-.3*wide)*Math.max(1,.53/aspect)
  const radius=1150*(distance/1150)**approach
  const yaw=(shot.yaw-28*(1-turn))*rad
  const tilt=(88+(shot.tilt-88)*turn)*rad
  const depth=radius*Math.cos(tilt)
  // Leave the lower left clear for the title. Recenter on narrow phones.
  const left=distance*.15*wide*turn
  const [x,y,z]=shot.target
  return {
    x:x*approach+depth*Math.sin(yaw)-left*Math.cos(yaw),
    y:y+radius*Math.sin(tilt),
    z:z*approach+depth*Math.cos(yaw)+left*Math.sin(yaw),
    yaw,pitch:-tilt-(9-5*wide)*turn*rad,
    fov:69-15*wide-5*turn,site:shot.site
  }
}
