import * as T from 'three'

export function mirrorGlass(w,h,r){
  const a=w/2,b=h/2
  const shape=new T.Shape()
  shape.moveTo(-a+r,-b)
  shape.lineTo(a-r,-b);shape.quadraticCurveTo(a,-b,a,-b+r)
  shape.lineTo(a,b-r);shape.quadraticCurveTo(a,b,a-r,b)
  shape.lineTo(-a+r,b);shape.quadraticCurveTo(-a,b,-a,b-r)
  shape.lineTo(-a,-b+r);shape.quadraticCurveTo(-a,-b,-a+r,-b)
  return new T.ShapeGeometry(shape,5)
}

// One rear-facing view for all three mirrors. The door mirrors sample the
// outer portions of the image, not a scaled copy of the centre mirror.
export function carMirrors(root,cab,{
  centre=[.002,1.365,-.542,.257,.065,.009],
  door=[.949,.935,-.615,.146,.074,.023],
  eye=[0,1.18,1.47]
}={}){
  const target=new T.WebGLRenderTarget(384,112)
  target.texture.name=root.name+' · 后方路况'
  const camera=new T.PerspectiveCamera(32,target.width/target.height,.15,148)
  const material=new T.MeshBasicMaterial({map:target.texture,toneMapped:false,fog:false})
  function glass(name,[x,y,z,w,h,r,angle=0],left,right,bottom,top){
    const g=mirrorGlass(w,h,r)
    const {position,uv}=g.attributes
    // Reversing U keeps a vehicle on our left on the left in the mirror.
    for(let k=0;k<uv.count;k++)uv.setXY(k,
      right-(right-left)*(.5+position.getX(k)/w),
      bottom+(top-bottom)*(.5+position.getY(k)/h))
    const m=new T.Mesh(g,material)
    m.name=name;m.position.set(x,y,z);m.rotation.y=angle;cab.add(m)
  }
  if(centre)glass('车内后视镜',centre,.18,.82,.202,.758)
  glass('左后视镜',[-door[0],...door.slice(1,6),-(door[6]??0)],.618,.984,.164,.786)
  glass('右后视镜',door,.016,.382,.164,.786)

  const last=new T.Vector3()
  let stamp=-Infinity,yaw=0,sky
  return function render(renderer,scene,now=performance.now()){
    if(!cab.visible||!root.visible||renderer.getRenderTarget()!==null)return
    const motion=last.distanceToSquared(root.position)
    const turn=Math.abs(yaw-root.rotation.y)
    const interval=motion<.0001&&turn<.0001?330:100
    const weather=scene.background?.getHex?.()
    if(now-stamp<interval&&motion<36&&turn<.42&&weather===sky)return
    camera.rotation.set(-.075,root.rotation.y+Math.PI,0,'YXZ')
    camera.position.set(...eye).applyQuaternion(root.quaternion).add(root.position)
    root.visible=false
    try{
      renderer.setRenderTarget(target)
      renderer.render(scene,camera)
      stamp=now;yaw=root.rotation.y;last.copy(root.position);sky=weather
    }finally{
      root.visible=true
      renderer.setRenderTarget(null)
    }
  }
}
