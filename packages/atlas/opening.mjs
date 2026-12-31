import {FogExp2,PerspectiveCamera} from 'three'
import {opening} from '../opening/opening.js'
import {cloudOpacity,descentProgress} from '../opening/orbit.js'
import {campusDepth} from './camera.mjs'
import {arrivalPose} from './arrival.mjs'

export function atlasOpening({campusId,walker,sites,scene,camp,redraw,back,enter}){
  document.body.append(document.querySelector('#introTemplate').content)
  const spawn=document.querySelector('#spawn')
  for(const site of sites){
    if(!Object.hasOwn(walker.stops,site.id))continue
    const option=new Option(site.title,site.id)
    spawn.add(option,site.id==='gate'?0:null)
  }
  spawn.value='gate'
  const {renderer}=walker,near=campusDepth(camp)
  const camera=new PerspectiveCamera(60,1,.5,3200)
  const context=walker.prepareSurroundings()
  // The street-level sky dome would cut through the far ground during descent.
  const sky=context.userData.sky
  sky.visible=false
  scene.fog=new FogExp2(scene.background,.002)
  const intro=opening({
    campusId,renderer,back,redraw,
    arrival(time,aspect){
      const progress=descentProgress(time)
      return {...arrivalPose(campusId,progress,aspect),opacity:cloudOpacity(progress)}
    },
    draw(p,aspect){
      camera.position.set(p.x,p.y,p.z)
      camera.rotation.set(p.pitch,p.yaw,0,'YXZ')
      camera.aspect=aspect
      camera.fov=p.fov
      camera.near=near(p.y)
      camera.updateProjectionMatrix()
      scene.fog.density=Math.min(.002,.55/p.y)
      renderer.render(scene,camera)
    },
    enter(place){
      window.removeEventListener('keydown',key,true)
      sky.visible=true
      enter(place)
    }
  })
  function key(event){
    if(event.target.closest?.('.prefChoice'))return
    event.stopImmediatePropagation()
    if(!event.altKey&&!event.metaKey&&!event.ctrlKey)intro.key(event)
  }
  window.addEventListener('keydown',key,true)
  return intro
}
