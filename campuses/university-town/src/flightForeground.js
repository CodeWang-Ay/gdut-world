import * as T from 'three'

// Above the roofs, the chase camera still needs to see the nearby
// airframe. Give just the airborne models a short depth range, never the campus.
export function flightForeground(renderer,camera,hemi,campusSun){
  const layer=new T.Scene(),eye=new T.PerspectiveCamera()
  const sky=new T.HemisphereLight(),sun=new T.DirectionalLight()
  layer.add(sky,sun)
  function draw(){
    sky.copy(hemi)
    sun.color.copy(campusSun.color)
    sun.intensity=campusSun.intensity
    sun.position.subVectors(campusSun.position,campusSun.target.position)
    eye.copy(camera,false)
    eye.near=.06
    eye.far=100
    eye.updateProjectionMatrix()
    const clear=renderer.autoClear
    renderer.autoClear=false
    try{
      renderer.clearDepth()
      renderer.render(layer,eye)
    }finally{renderer.autoClear=clear}
  }
  return {layer,draw}
}
