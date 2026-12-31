import {node,shadow} from './vehicleParts.js'
import {carMirrors} from './a5Mirrors.js'
import {exhaust} from './exhaust.js'
import {rear} from './e300Shape.js'
import {e300Body} from './e300Body.js'
import {e300Front} from './e300Front.js'
import {e300Rear} from './e300Rear.js'
import {e300Cabin} from './e300Cabin.js'
import {e300Wheels} from './e300Wheels.js'

export {carLength,carWidth,carHeight,wheelbase} from './e300Shape.js'

export function makeE300(parent,studio=false){
  const root=node(parent,'奔驰 E 300'),body=node(root,'车身')
  root.userData.isPlayerVehicle=true
  const shade=shadow(root,3.76,7.44)
  shade.position.y=.012
  shade.material.color.setScalar(.08)
  const shell=e300Body(body),nose=e300Front(body,studio),tail=e300Rear(body)
  const running=e300Wheels(body,studio),cab=e300Cabin(root,studio)
  const plume=exhaust(body,tail.outlets)
  const reflection=node(root,'后视镜画面')
  reflection.visible=false
  const mirrors=studio?null:carMirrors(root,reflection,{
    centre:[0,1.318,-.368,.247,.063,.011],door:[.938,.996,-.546,.155,.081,.025,-.17],
    eye:[0,1.24,1.86]
  })
  return {root,mirrors,rearAxle:{halfTrack:.824,z:rear},
    repaint:shell.repaint,
    cockpit(inside,seat){
      reflection.visible=inside&&!studio
      if(studio)body.visible=!inside
      shell.cockpit(inside)
      cab.cockpit(inside,seat)
      if(studio)shade.visible=!inside
    },
    animate(state,p){
      nose(state);tail.animate(state);running(state)
      cab.animate(state,p);plume(state)
    }}
}
