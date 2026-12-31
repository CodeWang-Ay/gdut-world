import {inspection,changeInspection,stepInspection,inspectionCamera,thirdPersonCamera} from '../../campuses/university-town/src/playerCamera.js'
import {showcaseControls,playerFov} from './showcase.js'

// Inspection follows the moving subject. Only the lens is detached from the
// normal chase view, so steering, pop-up lamps and boat physics keep running.
export function atlasInspection(canvas,camera,redraw,resize){
  const controls=showcaseControls(canvas,document.querySelector('#walkShot'),end,redraw)
  let state,rides,near
  function begin(subject,show=false){
    if(!state)near=camera.near
    rides=subject
    if(!state||show)state=inspection(rides.kind,innerWidth/innerHeight,show)
    state.returnTime=0
    if(show){
      document.body.dataset.camera='inspect'
      controls.open(state,rides)
    }
    redraw()
  }
  function end(){
    if(!state)return
    if(state.show){
      if(document.body.dataset.camera==='inspect')delete document.body.dataset.camera
      controls.close()
    }
    state=null
    rides.setInspectionAngle(null)
    camera.near=near
    resize()
    redraw()
  }
  function adjust(subject,dx,dy,zoom=0){
    if(!state)begin(subject)
    changeInspection(state,dx,dy,zoom)
    controls.sync()
    redraw()
  }
  function step(dt,moving,dragging){
    if(!state)return
    if(state.kind!==rides.kind)return end()
    if(moving&&!dragging&&!state.show&&!state.returnTime)state.returnTime=.55
    const returning=state.returnTime>0
    stepInspection(state,dt)
    if(returning&&!state.returnTime)return end()
    rides.setInspectionAngle(returning?null:state.angle)
  }
  function frame(p,nav,indoors){
    if(state.kind!==rides.kind)return end()
    const follow=rides.kind?rides.view(p,true):thirdPersonCamera(p,{distance:indoors?2.05:3.2,height:indoors?1.45:1.55})
    const probe=rides.kind==='boat'?()=>p.ground:nav.level
    // University Town's south deck does not exist in the other five scenes.
    const eye=inspectionCamera(p,state,follow,probe,indoors,null)
    if(camera.view?.enabled)camera.clearViewOffset()
    camera.aspect=innerWidth/innerHeight
    camera.near=.045
    camera.fov=playerFov(state.kind,camera.aspect,state.show)
    camera.position.set(eye.x,eye.y,eye.z)
    camera.rotation.set(eye.pitch,eye.yaw,0,'YXZ')
    camera.updateProjectionMatrix()
    controls.sync()
  }
  return {begin,end,adjust,step,frame,get active(){return !!state},get show(){return !!state?.show},
    get animating(){return !!(state?.auto||state?.returnTime)}}
}
